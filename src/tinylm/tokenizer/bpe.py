"""Byte-Level Byte-Pair Encoding (BPE) Tokenizer for TinyLM and TinyEmbed.

Key Design Decisions & Invariants:
1. Base byte vocabulary: IDs 0..255 represent raw single bytes (0x00..0xFF).
2. Merges: New tokens are created by merging adjacent pairs, starting at ID 256.
3. Special tokens: Assigned dedicated IDs without colliding with base bytes or merges.
4. Token ID vs Token Bytes separation: Integer token IDs are NEVER concatenated as byte values.
   Token bytes are reconstructed via build_token_bytes() and merge history.
5. Deterministic tie-breaking: Pair selection ties are broken by (-count, p0, p1).
6. Lossless UTF-8 roundtrip: Any valid UTF-8 string decodes back to the exact input.
"""

from __future__ import annotations

import json
import os
import re
from collections import Counter
from typing import Dict, List, Optional, Set, Tuple, Union


# Default pretokenization pattern (preserves words, numbers, punctuation, contractions, whitespace)
DEFAULT_PATTERN = r"""'(?:[sdmt]|ll|ve|re)| ?\w+| ?[^\s\w]+|\s+(?!\S)|\s+"""


class ByteLevelBPETokenizer:
    """Byte-level BPE tokenizer with deterministic tie-breaking and lossless roundtrip."""

    def __init__(
        self,
        vocab_size: int = 16000,
        pattern: str = DEFAULT_PATTERN,
        special_tokens: Optional[Dict[str, int]] = None,
    ):
        self.vocab_size = vocab_size
        self.pattern = pattern
        self.regex = re.compile(pattern)

        # Special tokens: default to top slots of vocab if not specified
        if special_tokens is None:
            # Reserve 5 special tokens at the top end of the vocabulary
            self.special_tokens: Dict[str, int] = {
                "<pad>": vocab_size - 5,
                "<unk>": vocab_size - 4,
                "<s>": vocab_size - 3,
                "</s>": vocab_size - 2,
                "<mask>": vocab_size - 1,
            }
        else:
            self.special_tokens = dict(special_tokens)

        self.special_tokens_inv: Dict[int, str] = {
            tid: token for token, tid in self.special_tokens.items()
        }

        # Merges: (p0, p1) -> new_token_id
        self.merges: Dict[Tuple[int, int], int] = {}
        # Merge ranks: (p0, p1) -> rank (0, 1, 2, ...)
        self.merge_ranks: Dict[Tuple[int, int], int] = {}
        # Merge constituents: new_token_id -> (p0, p1)
        self.merge_constituents: Dict[int, Tuple[int, int]] = {}

        # Cached token bytes: token_id -> bytes
        self._token_bytes_cache: Dict[int, bytes] = {}
        self._init_base_vocab()

    def _init_base_vocab(self) -> None:
        """Initialize the base 256 single-byte tokens."""
        self._token_bytes_cache.clear()
        for b in range(256):
            self._token_bytes_cache[b] = bytes([b])
        for token, tid in self.special_tokens.items():
            self._token_bytes_cache[tid] = token.encode("utf-8")

    def build_token_bytes(self, token_id: int) -> bytes:
        """Recursively reconstruct the exact byte sequence for any token ID.

        Invariants:
        - 0 <= token_id < 256: returns single byte bytes([token_id]).
        - token_id in special_tokens: returns UTF-8 encoded special token string.
        - token_id >= 256 (merge): returns build_token_bytes(p0) + build_token_bytes(p1).
        """
        if token_id in self._token_bytes_cache:
            return self._token_bytes_cache[token_id]

        if token_id in self.special_tokens_inv:
            b = self.special_tokens_inv[token_id].encode("utf-8")
            self._token_bytes_cache[token_id] = b
            return b

        if 0 <= token_id < 256:
            b = bytes([token_id])
            self._token_bytes_cache[token_id] = b
            return b

        if token_id in self.merge_constituents:
            p0, p1 = self.merge_constituents[token_id]
            b = self.build_token_bytes(p0) + self.build_token_bytes(p1)
            self._token_bytes_cache[token_id] = b
            return b

        raise KeyError(f"Unknown token ID: {token_id}")

    @property
    def vocab(self) -> Dict[int, bytes]:
        """Return full mapping of token_id -> bytes for all known tokens."""
        # Ensure all registered merges and special tokens are populated in cache
        for tid in list(self.merge_constituents.keys()):
            self.build_token_bytes(tid)
        return dict(self._token_bytes_cache)

    @property
    def current_vocab_size(self) -> int:
        """Return the current number of unique tokens in vocabulary."""
        # 256 base bytes + number of merges + number of special tokens
        return 256 + len(self.merges) + len(self.special_tokens)

    def _pretokenize(self, text: str) -> List[str]:
        """Split text into pretoken chunks preserving whitespace, punctuation, and words."""
        return self.regex.findall(text)

    @staticmethod
    def _count_pairs(word_freqs: Dict[Tuple[int, ...], int]) -> Dict[Tuple[int, int], int]:
        """Count adjacent token pairs across all word frequency sequences."""
        pair_counts: Counter[Tuple[int, int]] = Counter()
        for token_seq, freq in word_freqs.items():
            for i in range(len(token_seq) - 1):
                pair = (token_seq[i], token_seq[i + 1])
                pair_counts[pair] += freq
        return dict(pair_counts)

    @staticmethod
    def _merge_tokens(token_seq: Tuple[int, ...], pair: Tuple[int, int], new_id: int) -> Tuple[int, ...]:
        """Replace non-overlapping adjacent occurrences of pair with new_id.

        Handles repeated tokens correctly (e.g. (97, 97) in [97, 97, 97] -> [new_id, 97]).
        """
        new_tokens: List[int] = []
        i = 0
        n = len(token_seq)
        p0, p1 = pair
        while i < n:
            if i < n - 1 and token_seq[i] == p0 and token_seq[i + 1] == p1:
                new_tokens.append(new_id)
                i += 2
            else:
                new_tokens.append(token_seq[i])
                i += 1
        return tuple(new_tokens)

    def train(
        self,
        texts: List[str],
        vocab_size: Optional[int] = None,
        min_frequency: int = 2,
        verbose: bool = False,
    ) -> "ByteLevelBPETokenizer":
        """Train byte-level BPE on a list of texts until target vocab_size or min_frequency is reached.

        Deterministic tie-breaking:
        Ties in pair frequency are resolved by (-count, p0, p1), ensuring 100% reproducible
        token vocabularies across platforms.
        """
        if vocab_size is not None:
            self.vocab_size = vocab_size

        # Maximum allowed merges (leaving room for 256 base bytes and special tokens)
        max_merges = self.vocab_size - 256 - len(self.special_tokens)
        if max_merges <= 0:
            raise ValueError(
                f"vocab_size={self.vocab_size} too small to hold 256 base bytes and {len(self.special_tokens)} special tokens"
            )

        # Stage 1: Pretokenization & UTF-8 byte conversion
        # Group into word frequencies to accelerate pair counting
        word_counter: Counter[str] = Counter()
        for text in texts:
            for chunk in self._pretokenize(text):
                word_counter[chunk] += 1

        # Convert chunk strings into tuples of byte IDs (0..255)
        word_freqs: Dict[Tuple[int, ...], int] = {}
        for chunk, count in word_counter.items():
            byte_ids = tuple(chunk.encode("utf-8"))
            if byte_ids:
                word_freqs[byte_ids] = count

        # Reset merges
        self.merges.clear()
        self.merge_ranks.clear()
        self.merge_constituents.clear()
        self._init_base_vocab()

        # Stage 2: Iterative BPE training
        next_token_id = 256
        for step in range(max_merges):
            pair_counts = self._count_pairs(word_freqs)
            if not pair_counts:
                if verbose:
                    print(f"Stopping at step {step}: No more pairs to merge.")
                break

            # Deterministic tie-breaking:
            # Primary key: highest frequency (-count is minimized)
            # Secondary key: lowest first token ID (p[0])
            # Tertiary key: lowest second token ID (p[1])
            best_pair = min(
                pair_counts.keys(),
                key=lambda p: (-pair_counts[p], p[0], p[1]),
            )
            best_count = pair_counts[best_pair]

            if best_count < min_frequency:
                if verbose:
                    print(
                        f"Stopping at step {step}: Best pair {best_pair} frequency {best_count} < min_frequency {min_frequency}."
                    )
                break

            # Assign new token ID and record merge
            self.merges[best_pair] = next_token_id
            self.merge_ranks[best_pair] = step
            self.merge_constituents[next_token_id] = best_pair

            # Pre-compute and cache token bytes
            self.build_token_bytes(next_token_id)

            if verbose and (step < 10 or (step + 1) % 1000 == 0 or step == max_merges - 1):
                token_repr = self.build_token_bytes(next_token_id)
                print(
                    f"Merge #{step + 1:5d}: {best_pair} -> ID {next_token_id} (count: {best_count}) | bytes: {token_repr!r}"
                )

            # Apply merge to all word frequencies
            new_word_freqs: Dict[Tuple[int, ...], int] = {}
            for token_seq, freq in word_freqs.items():
                if best_pair[0] in token_seq:
                    merged_seq = self._merge_tokens(token_seq, best_pair, next_token_id)
                    new_word_freqs[merged_seq] = freq
                else:
                    new_word_freqs[token_seq] = freq
            word_freqs = new_word_freqs
            next_token_id += 1

        return self

    def _encode_chunk_bytes(self, byte_ids: List[int]) -> List[int]:
        """Encode a single pretoken chunk of byte IDs using learned merge ranks."""
        if len(byte_ids) <= 1:
            return list(byte_ids)

        tokens = list(byte_ids)
        while len(tokens) >= 2:
            # Find all adjacent pairs present in merges
            min_rank = None
            best_pair = None
            for i in range(len(tokens) - 1):
                pair = (tokens[i], tokens[i + 1])
                if pair in self.merge_ranks:
                    rank = self.merge_ranks[pair]
                    if min_rank is None or rank < min_rank:
                        min_rank = rank
                        best_pair = pair

            # If no mergeable pair remains, we are done
            if best_pair is None:
                break

            # Merge the highest-priority pair
            new_id = self.merges[best_pair]
            tokens = list(self._merge_tokens(tuple(tokens), best_pair, new_id))

        return tokens

    def encode(
        self,
        text: str,
        allowed_special: Union[str, Set[str], None] = None,
    ) -> List[int]:
        """Encode text to a list of integer token IDs.

        Preserves whitespace, punctuation, and Unicode. Special tokens can be permitted
        via allowed_special (e.g. {"<s>", "</s>"} or "all").
        """
        if not text:
            return []

        # Handle special tokens
        specials_to_match: List[str] = []
        if allowed_special == "all":
            specials_to_match = list(self.special_tokens.keys())
        elif isinstance(allowed_special, (set, list, tuple)):
            specials_to_match = [s for s in allowed_special if s in self.special_tokens]

        if specials_to_match:
            # Escape special tokens for regex matching
            escaped = [re.escape(s) for s in specials_to_match]
            split_pat = re.compile(f"({'|'.join(escaped)})")
            segments = split_pat.split(text)
        else:
            segments = [text]

        token_ids: List[int] = []
        for segment in segments:
            if not segment:
                continue
            if segment in self.special_tokens:
                token_ids.append(self.special_tokens[segment])
            else:
                chunks = self._pretokenize(segment)
                for chunk in chunks:
                    chunk_bytes = list(chunk.encode("utf-8"))
                    token_ids.extend(self._encode_chunk_bytes(chunk_bytes))

        return token_ids

    def decode(self, token_ids: List[int], errors: str = "replace") -> str:
        """Decode a list of integer token IDs back to a text string.

        Reconstructs the full byte sequence before decoding UTF-8, guaranteeing
        lossless round trips for valid UTF-8.
        """
        if not token_ids:
            return ""

        byte_segments: List[bytes] = []
        for tid in token_ids:
            if tid in self.special_tokens_inv:
                byte_segments.append(self.special_tokens_inv[tid].encode("utf-8"))
            elif tid in self._token_bytes_cache:
                byte_segments.append(self._token_bytes_cache[tid])
            elif 0 <= tid < 256:
                byte_segments.append(bytes([tid]))
            elif tid in self.merge_constituents:
                byte_segments.append(self.build_token_bytes(tid))
            else:
                # Unknown token fallback
                byte_segments.append(f"<unk_{tid}>".encode("utf-8"))

        full_bytes = b"".join(byte_segments)
        return full_bytes.decode("utf-8", errors=errors)

    def tokenize(self, text: str) -> List[str]:
        """Tokenize text into human-readable string pieces."""
        token_ids = self.encode(text)
        pieces: List[str] = []
        for tid in token_ids:
            if tid in self.special_tokens_inv:
                pieces.append(self.special_tokens_inv[tid])
            else:
                b = self.build_token_bytes(tid)
                try:
                    pieces.append(b.decode("utf-8"))
                except UnicodeDecodeError:
                    pieces.append(repr(b))
        return pieces

    def save(self, file_path: str) -> None:
        """Save the tokenizer state (merges, special tokens, pattern, config) to a JSON file."""
        os.makedirs(os.path.dirname(os.path.abspath(file_path)), exist_ok=True)
        # Format merges as list of [p0, p1, new_id, rank]
        merges_data = [
            {
                "p0": p[0],
                "p1": p[1],
                "id": new_id,
                "rank": self.merge_ranks[p],
            }
            for p, new_id in self.merges.items()
        ]

        data = {
            "version": "1.0",
            "vocab_size": self.vocab_size,
            "pattern": self.pattern,
            "special_tokens": self.special_tokens,
            "merges": merges_data,
        }

        with open(file_path, "w", encoding="utf-8") as f:
            json.dump(data, f, indent=2, ensure_ascii=False)

    @classmethod
    def from_file(cls, file_path: str) -> "ByteLevelBPETokenizer":
        """Load a saved ByteLevelBPETokenizer from a JSON file."""
        with open(file_path, "r", encoding="utf-8") as f:
            data = json.load(f)

        tokenizer = cls(
            vocab_size=data.get("vocab_size", 16000),
            pattern=data.get("pattern", DEFAULT_PATTERN),
            special_tokens=data.get("special_tokens"),
        )

        merges_data = data.get("merges", [])
        tokenizer.merges.clear()
        tokenizer.merge_ranks.clear()
        tokenizer.merge_constituents.clear()
        tokenizer._init_base_vocab()

        for item in merges_data:
            p = (item["p0"], item["p1"])
            new_id = item["id"]
            rank = item["rank"]
            tokenizer.merges[p] = new_id
            tokenizer.merge_ranks[p] = rank
            tokenizer.merge_constituents[new_id] = p
            tokenizer.build_token_bytes(new_id)

        return tokenizer

    # Quality & Evaluation Utilities
    def tokens_per_word(self, text: str) -> float:
        """Calculate average tokens per whitespace-separated word."""
        words = text.strip().split()
        if not words:
            return 0.0
        tokens = self.encode(text)
        return len(tokens) / len(words)

    def bytes_per_token(self, text: str) -> float:
        """Calculate average bytes per token for a given text."""
        raw_bytes = text.encode("utf-8")
        tokens = self.encode(text)
        if not tokens:
            return 0.0
        return len(raw_bytes) / len(tokens)

    def fertility(self, text: str) -> float:
        """Calculate token fertility: tokens generated per natural word."""
        return self.tokens_per_word(text)

    def term_coverage(self, terms: List[str]) -> Dict[str, Union[int, List[int], bool]]:
        """Evaluate how technical terms are split into tokens."""
        results = {}
        for term in terms:
            ids = self.encode(term)
            pieces = self.tokenize(term)
            results[term] = {
                "num_tokens": len(ids),
                "token_ids": ids,
                "pieces": pieces,
                "is_single_token": len(ids) == 1,
            }
        return results

