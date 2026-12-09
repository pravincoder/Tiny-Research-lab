"""Dataset interfaces and data pipelines for TinyEmbed contrastive training.

Supports:
1. Sentence Pairs with similarity scores (STS style: [sentence_a, sentence_b, score])
2. Positive Pairs for in-batch negatives (SimCSE / sentence-transformers style: [query, positive])
3. Triplets (Anchor, Positive, Negative for ranking / TripletMarginLoss)
4. Query-Passage Retrieval pairs (MS-MARCO style: [query, passage])

Includes text cleaning, SHA-256 deduplication, train/val/test splits, dynamic padding collation,
and PyTorch DataLoader construction.
"""

from __future__ import annotations

import hashlib
import json
import random
from dataclasses import dataclass
from typing import Any, Dict, List, Optional, Tuple, Union
import torch
from torch.utils.data import DataLoader, Dataset

from tinylm.tokenizer.bpe import ByteLevelBPETokenizer


@dataclass
class TextPair:
    """Represents a pair of texts with an optional similarity score (0.0 to 1.0) or label."""

    text_a: str
    text_b: str
    score: Optional[float] = None
    domain: str = "general"


@dataclass
class TextTriplet:
    """Represents an (anchor, positive, negative) triplet."""

    anchor: str
    positive: str
    negative: str
    domain: str = "general"


class ContrastivePairDataset(Dataset):
    """PyTorch Dataset for text pairs (positive pairs, in-batch negatives, or similarity pairs)."""

    def __init__(self, pairs: List[TextPair]):
        self.pairs = pairs

    def __len__(self) -> int:
        return len(self.pairs)

    def __getitem__(self, idx: int) -> TextPair:
        return self.pairs[idx]


class TripletDataset(Dataset):
    """PyTorch Dataset for (anchor, positive, negative) triplets."""

    def __init__(self, triplets: List[TextTriplet]):
        self.triplets = triplets

    def __len__(self) -> int:
        return len(self.triplets)

    def __getitem__(self, idx: int) -> TextTriplet:
        return self.triplets[idx]


class EmbedCollator:
    """Dynamic padding batch collator for TinyEmbed sentence pairs and triplets.

    Tokenizes, truncates to max_seq_len, pads to longest sequence in the batch,
    and returns PyTorch tensors with attention masks.
    """

    def __init__(
        self,
        tokenizer: ByteLevelBPETokenizer,
        max_seq_len: int = 256,
        padding_idx: int = 15995,
    ):
        self.tokenizer = tokenizer
        self.max_seq_len = max_seq_len
        self.padding_idx = padding_idx

    def _tokenize_and_pad(self, texts: List[str]) -> Tuple[torch.Tensor, torch.Tensor]:
        """Convert list of texts into padded [B, L] input_ids and attention_mask."""
        tokenized = [self.tokenizer.encode(t) for t in texts]

        # Determine batch max length (capped by max_seq_len)
        max_len = max(len(ids) for ids in tokenized) if tokenized else 1
        max_len = min(self.max_seq_len, max(max_len, 1))

        input_ids_batch: List[List[int]] = []
        mask_batch: List[List[int]] = []

        for ids in tokenized:
            truncated = ids[:max_len]
            pad_len = max_len - len(truncated)
            padded = truncated + [self.padding_idx] * pad_len
            mask = [1] * len(truncated) + [0] * pad_len
            input_ids_batch.append(padded)
            mask_batch.append(mask)

        return (
            torch.tensor(input_ids_batch, dtype=torch.long),
            torch.tensor(mask_batch, dtype=torch.long),
        )

    def __call__(self, batch: List[Union[TextPair, TextTriplet]]) -> Dict[str, torch.Tensor]:
        if not batch:
            return {}

        first = batch[0]
        if isinstance(first, TextPair):
            texts_a = [item.text_a for item in batch]  # type: ignore
            texts_b = [item.text_b for item in batch]  # type: ignore

            ids_a, mask_a = self._tokenize_and_pad(texts_a)
            ids_b, mask_b = self._tokenize_and_pad(texts_b)

            result: Dict[str, torch.Tensor] = {
                "input_ids_a": ids_a,
                "attention_mask_a": mask_a,
                "input_ids_b": ids_b,
                "attention_mask_b": mask_b,
            }

            if first.score is not None:
                scores = [item.score if item.score is not None else 1.0 for item in batch]  # type: ignore
                result["scores"] = torch.tensor(scores, dtype=torch.float32)

            return result

        elif isinstance(first, TextTriplet):
            anchors = [item.anchor for item in batch]  # type: ignore
            positives = [item.positive for item in batch]  # type: ignore
            negatives = [item.negative for item in batch]  # type: ignore

            ids_anc, mask_anc = self._tokenize_and_pad(anchors)
            ids_pos, mask_pos = self._tokenize_and_pad(positives)
            ids_neg, mask_neg = self._tokenize_and_pad(negatives)

            return {
                "input_ids_a": ids_anc,
                "attention_mask_a": mask_anc,
                "input_ids_b": ids_pos,
                "attention_mask_b": mask_pos,
                "input_ids_neg": ids_neg,
                "attention_mask_neg": mask_neg,
            }

        raise TypeError(f"Unsupported batch item type: {type(first)}")


class EmbedDataPipeline:
    """Manages loading, cleaning, deduplication, and splitting of contrastive datasets."""

    def __init__(self, seed: int = 42):
        self.seed = seed
        self.rng = random.Random(seed)
        self.pairs: List[TextPair] = []
        self._seen_pairs: set[str] = set()

    @staticmethod
    def clean_text(text: str) -> str:
        """Strip redundant whitespace while preserving valid punctuation and tokens."""
        return " ".join(text.strip().split())

    def add_pair(self, text_a: str, text_b: str, score: Optional[float] = None, domain: str = "general") -> bool:
        """Add a text pair with SHA-256 deduplication."""
        c_a = self.clean_text(text_a)
        c_b = self.clean_text(text_b)
        if not c_a or not c_b or c_a == c_b:
            return False

        pair_hash = hashlib.sha256(f"{c_a} <-> {c_b}".encode("utf-8")).hexdigest()
        if pair_hash in self._seen_pairs:
            return False

        self._seen_pairs.add(pair_hash)
        self.pairs.append(TextPair(text_a=c_a, text_b=c_b, score=score, domain=domain))
        return True

    def load_curated_contrastive_data(self) -> None:
        """Populate high-quality openly licensed pairs across semantic similarity and retrieval."""
        curated_samples = [
            # 1. AI / ML Semantic Equivalences (Positive Pairs)
            (
                "Self-attention allows tokens in a sequence to dynamically attend to all other positions.",
                "In self-attention mechanisms, each representation is computed as a weighted sum of all sequence tokens.",
                1.0,
                "ai_ml",
            ),
            (
                "Rotary Position Embedding encodes relative token distance via complex rotations.",
                "RoPE applies a rotation matrix to query and key vectors to capture relative positional relationships.",
                1.0,
                "ai_ml",
            ),
            (
                "Mask-aware mean pooling aggregates token representations while disregarding padding tokens.",
                "By masking out padding vectors before computing the sequence average, mean pooling prevents padding dilution.",
                1.0,
                "ai_ml",
            ),
            (
                "Contrastive learning with in-batch negatives maximizes similarity of positive pairs against others in the batch.",
                "InfoNCE loss pushes positive sentence representations closer together while repelling all other batch entries.",
                1.0,
                "ai_ml",
            ),
            (
                "Pre-LayerNorm stabilizes training in deep Transformer neural networks.",
                "Applying layer normalization before the attention and feed-forward sublayers prevents gradient vanishing.",
                1.0,
                "ai_ml",
            ),
            # 2. Software Engineering Query-Passage Pairs
            (
                "How to perform binary search in Python?",
                "Binary search divides the sorted search space in half at each iteration, achieving O(log N) time complexity.",
                1.0,
                "software_engineering",
            ),
            (
                "What is the difference between shallow copy and deep copy?",
                "A shallow copy creates a new object referencing child elements, whereas deep copy recursively duplicates all nested structures.",
                1.0,
                "software_engineering",
            ),
            (
                "Explain the role of Docker containers in modern deployment.",
                "Docker packages an application along with all its system dependencies into an isolated, reproducible container image.",
                1.0,
                "software_engineering",
            ),
            (
                "How does continuous integration improve software development?",
                "Automated testing and linting during CI prevent regressions and ensure code stability across team contributions.",
                1.0,
                "software_engineering",
            ),
            # 3. General English Paraphrases
            (
                "The weather was pleasant and sunny throughout the morning.",
                "Clear blue skies and gentle warm breezes made for a delightful start to the day.",
                0.95,
                "general_english",
            ),
            (
                "A vast library provides quiet reading spaces and access to knowledge.",
                "Public libraries offer communities curated books, digital archives, and quiet study environments.",
                0.92,
                "general_english",
            ),
            (
                "Traveling to new destinations broadens personal perspectives and cultural understanding.",
                "Exploring unfamiliar countries and encountering diverse cultures enriches how people view the world.",
                0.90,
                "general_english",
            ),
            (
                "Regular physical exercise promotes cardiovascular health and mental well-being.",
                "Staying physically active strengthens the heart and reduces feelings of stress and anxiety.",
                0.94,
                "general_english",
            ),
            # 4. Partial / Negative Similarity Pairs (for STS benchmark testing)
            (
                "The cat slept soundly on the living room rug.",
                "A spacecraft launched into orbit carrying commercial communication satellites.",
                0.05,
                "general_english",
            ),
            (
                "Python functions can return multiple values as a tuple.",
                "Ancient Greek philosophers debated the nature of ethics and reality.",
                0.02,
                "mixed",
            ),
        ]

        for text_a, text_b, score, domain in curated_samples:
            self.add_pair(text_a, text_b, score=score, domain=domain)

    def split(
        self,
        train_ratio: float = 0.70,
        val_ratio: float = 0.15,
        test_ratio: float = 0.15,
    ) -> Tuple[List[TextPair], List[TextPair], List[TextPair]]:
        """Perform disjoint train/val/test splitting with no data leakage."""
        assert abs((train_ratio + val_ratio + test_ratio) - 1.0) < 1e-5

        shuffled = list(self.pairs)
        self.rng.shuffle(shuffled)

        n_total = len(shuffled)
        n_train = int(n_total * train_ratio)
        n_val = int(n_total * val_ratio)

        train_pairs = shuffled[:n_train]
        val_pairs = shuffled[n_train : n_train + n_val]
        test_pairs = shuffled[n_train + n_val :]

        return train_pairs, val_pairs, test_pairs

    def build_dataloaders(
        self,
        tokenizer: ByteLevelBPETokenizer,
        batch_size: int = 16,
        max_seq_len: int = 256,
        padding_idx: int = 15995,
        train_ratio: float = 0.70,
        val_ratio: float = 0.15,
    ) -> Tuple[DataLoader, DataLoader, DataLoader]:
        """Construct train, validation, and test DataLoaders."""
        train_pairs, val_pairs, test_pairs = self.split(
            train_ratio=train_ratio,
            val_ratio=val_ratio,
            test_ratio=1.0 - train_ratio - val_ratio,
        )

        collator = EmbedCollator(
            tokenizer=tokenizer,
            max_seq_len=max_seq_len,
            padding_idx=padding_idx,
        )

        train_loader = DataLoader(
            ContrastivePairDataset(train_pairs),
            batch_size=batch_size,
            shuffle=True,
            collate_fn=collator,
        )
        val_loader = DataLoader(
            ContrastivePairDataset(val_pairs),
            batch_size=batch_size,
            shuffle=False,
            collate_fn=collator,
        )
        test_loader = DataLoader(
            ContrastivePairDataset(test_pairs),
            batch_size=batch_size,
            shuffle=False,
            collate_fn=collator,
        )

        return train_loader, val_loader, test_loader

