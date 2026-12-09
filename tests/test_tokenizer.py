"""Comprehensive unit tests for ByteLevelBPETokenizer.

Tests cover:
- Exact round trips (encode -> decode == original)
- Preservation of whitespace, tabs, and multiple newlines
- Handling of Unicode (accented letters, CJK, Cyrillic, emoji)
- Punctuation and symbols
- Empty text and edge cases
- Repeated sequences and greedy pair merging without corruption
- Deterministic tie-breaking
- Special token encoding and decoding
- Serialization and deserialization (save and load)
- Token bytes reconstruction via build_token_bytes()
"""

import os
import shutil
import tempfile
import unittest

from tinylm.tokenizer.bpe import ByteLevelBPETokenizer
from tinylm.tokenizer.token_mapper import bytes_to_unicode, unicode_to_bytes


class TestByteLevelBPETokenizer(unittest.TestCase):
    """Test suite for ByteLevelBPETokenizer."""

    def setUp(self):
        self.temp_dir = tempfile.mkdtemp()
        self.training_corpus = [
            "The quick brown fox jumps over the lazy dog.",
            "Machine learning and deep neural networks are transforming technology.",
            "Attention is all you need for Transformer models.",
            "def train_model(epochs=10, lr=1e-4):\n    return 'training complete'\n",
            "Byte-pair encoding operates on byte sequences: UTF-8 encoding ensures 100% coverage.",
            "Unicode test: café, résumé, naïve, Москва, 北京, 🚀✨.",
        ]
        self.tokenizer = ByteLevelBPETokenizer(vocab_size=320)
        self.tokenizer.train(self.training_corpus, min_frequency=2)

    def tearDown(self):
        shutil.rmtree(self.temp_dir, ignore_errors=True)

    def test_empty_text(self):
        """Empty string must encode to [] and decode to ''."""
        self.assertEqual(self.tokenizer.encode(""), [])
        self.assertEqual(self.tokenizer.decode([]), "")

    def test_roundtrip_ascii_and_spaces(self):
        """Preserve exact spaces, double spaces, and standard ASCII."""
        samples = [
            "Hello world",
            "  multiple   leading and trailing spaces   ",
            "SingleWord",
            "Line 1\nLine 2\n\nLine 3 with\ttabs and spaces.",
        ]
        for s in samples:
            encoded = self.tokenizer.encode(s)
            decoded = self.tokenizer.decode(encoded)
            self.assertEqual(decoded, s, f"Failed roundtrip for: {s!r}")

    def test_roundtrip_unicode_and_emoji(self):
        """Preserve complex Unicode characters and emoji without loss or corruption."""
        samples = [
            "café résumé naïve",
            "こんにちは世界 (Hello world in Japanese)",
            "Привет, мир! Как дела?",
            "Emoji test: 🤖 🧠 🚀 💻 🔥",
            "Mixed: PyTorch (파이토치) is awesome! 🎉",
        ]
        for s in samples:
            encoded = self.tokenizer.encode(s)
            decoded = self.tokenizer.decode(encoded)
            self.assertEqual(decoded, s, f"Failed roundtrip for Unicode: {s!r}")

    def test_roundtrip_punctuation_and_code(self):
        """Preserve programming syntax, operators, brackets, and quotes."""
        code_sample = (
            "def self_attention(q: torch.Tensor, k: torch.Tensor, v: torch.Tensor) -> torch.Tensor:\n"
            "    scores = torch.matmul(q, k.transpose(-2, -1)) / math.sqrt(d_k)\n"
            "    return torch.matmul(torch.softmax(scores, dim=-1), v)\n"
        )
        encoded = self.tokenizer.encode(code_sample)
        decoded = self.tokenizer.decode(encoded)
        self.assertEqual(decoded, code_sample)

    def test_repeated_characters_merging(self):
        """Handle repeated tokens (e.g. 'aaaa', 'abababab') without corrupting sequence."""
        repeated_corpus = ["aaaa aaaaa aaaaaa", "abababab ababab"]
        tok = ByteLevelBPETokenizer(vocab_size=280)
        tok.train(repeated_corpus, min_frequency=2)

        for text in ["aaaa", "aaaaa", "aaaaaa", "abababab"]:
            ids = tok.encode(text)
            self.assertEqual(tok.decode(ids), text)

    def test_deterministic_tie_breaking(self):
        """Training on identical data must yield identical merges across runs."""
        corpus = ["ab cd ef gh", "ab cd ef gh"]
        tok1 = ByteLevelBPETokenizer(vocab_size=270)
        tok1.train(corpus, min_frequency=2)

        tok2 = ByteLevelBPETokenizer(vocab_size=270)
        tok2.train(corpus, min_frequency=2)

        self.assertEqual(tok1.merges, tok2.merges)
        self.assertEqual(tok1.merge_ranks, tok2.merge_ranks)

    def test_token_bytes_vs_token_ids_separation(self):
        """Ensure token IDs (>255) are never treated as raw byte values."""
        for tid in self.tokenizer.merges.values():
            self.assertGreaterEqual(tid, 256)
            # Must be able to reconstruct bytes
            b = self.tokenizer.build_token_bytes(tid)
            self.assertIsInstance(b, bytes)
            self.assertGreater(len(b), 1)

    def test_special_tokens_roundtrip(self):
        """Verify special tokens can be encoded and decoded without split or merge."""
        specials = {"<s>": 1000, "</s>": 1001, "<pad>": 1002}
        tok = ByteLevelBPETokenizer(vocab_size=1005, special_tokens=specials)
        tok.train(["hello world"], min_frequency=1)

        text = "<s>hello world</s>"
        ids = tok.encode(text, allowed_special="all")
        self.assertEqual(ids[0], 1000)
        self.assertEqual(ids[-1], 1001)
        decoded = tok.decode(ids)
        self.assertEqual(decoded, text)

    def test_save_and_load(self):
        """Verify saved tokenizer can be reloaded and maintains exact behavior."""
        save_path = os.path.join(self.temp_dir, "tokenizer.json")
        self.tokenizer.save(save_path)
        self.assertTrue(os.path.exists(save_path))

        loaded_tok = ByteLevelBPETokenizer.from_file(save_path)
        self.assertEqual(self.tokenizer.vocab_size, loaded_tok.vocab_size)
        self.assertEqual(self.tokenizer.merges, loaded_tok.merges)
        self.assertEqual(self.tokenizer.special_tokens, loaded_tok.special_tokens)

        test_sentence = "Testing persistence of ByteLevelBPETokenizer across serialization!"
        self.assertEqual(
            self.tokenizer.encode(test_sentence),
            loaded_tok.encode(test_sentence),
        )
        self.assertEqual(
            self.tokenizer.decode(self.tokenizer.encode(test_sentence)),
            test_sentence,
        )

    def test_byte_to_unicode_mapping_bijective(self):
        """Verify byte_to_unicode and unicode_to_bytes form a complete bijection."""
        b2u = bytes_to_unicode()
        u2b = unicode_to_bytes()
        self.assertEqual(len(b2u), 256)
        self.assertEqual(len(u2b), 256)
        for b in range(256):
            char = b2u[b]
            self.assertEqual(u2b[char], b)

    def test_fertility_and_metrics(self):
        """Check calculation of fertility and tokens per word."""
        text = "Deep learning models require careful hyperparameter tuning."
        fertility = self.tokenizer.fertility(text)
        self.assertGreater(fertility, 0.5)
        bytes_per_tok = self.tokenizer.bytes_per_token(text)
        self.assertGreater(bytes_per_tok, 0.5)


if __name__ == "__main__":
    unittest.main()

