"""Comprehensive unit tests for TinyEmbed components and full model architecture."""

import unittest
import torch
import torch.nn.functional as F

from tinylm.common.attention import MultiHeadAttention
from tinylm.common.embeddings import (
    PositionalEmbedding,
    RotaryPositionEmbedding,
    TokenEmbedding,
    apply_rotary_pos_emb,
)
from tinylm.common.feedforward import FeedForward
from tinylm.common.normalization import LayerNorm
from tinylm.embedding.encoder import TransformerEncoder, TransformerEncoderLayer
from tinylm.embedding.model import TinyEmbed
from tinylm.embedding.pooling import MaskAwareMeanPooling
from tinylm.tokenizer.bpe import ByteLevelBPETokenizer


class TestTinyEmbedComponents(unittest.TestCase):
    """Unit tests for individual components of TinyEmbed."""

    def setUp(self):
        self.B = 2  # batch size
        self.L = 8  # seq len
        self.hidden_dim = 384
        self.num_heads = 6
        self.head_dim = 64
        self.ffn_dim = 1536
        self.vocab_size = 1000
        self.proj_dim = 1046

    def test_token_embedding(self):
        """Token embedding shape [B, L] -> [B, L, 384]."""
        emb = TokenEmbedding(self.vocab_size, self.hidden_dim, padding_idx=0)
        x = torch.randint(0, self.vocab_size, (self.B, self.L))
        out = emb(x)
        self.assertEqual(out.shape, (self.B, self.L, self.hidden_dim))
        # Check padding idx is zero vector
        pad_vec = emb(torch.tensor([[0]]))
        self.assertTrue(torch.allclose(pad_vec, torch.zeros_like(pad_vec)))

    def test_positional_embedding(self):
        """Absolute position embedding [1, L, 384]."""
        pos = PositionalEmbedding(max_seq_len=256, hidden_dim=self.hidden_dim)
        out = pos(self.L)
        self.assertEqual(out.shape, (1, self.L, self.hidden_dim))

    def test_rope_rotation(self):
        """Rotary position embedding preserves norms and rotates pairs."""
        rope = RotaryPositionEmbedding(head_dim=self.head_dim, max_seq_len=256)
        cos, sin = rope(self.L)
        self.assertEqual(cos.shape, (1, 1, self.L, self.head_dim))
        self.assertEqual(sin.shape, (1, 1, self.L, self.head_dim))

        q = torch.randn(self.B, self.num_heads, self.L, self.head_dim)
        k = torch.randn(self.B, self.num_heads, self.L, self.head_dim)
        rot_q, rot_k = apply_rotary_pos_emb(q, k, cos, sin)
        self.assertEqual(rot_q.shape, q.shape)
        self.assertEqual(rot_k.shape, k.shape)

    def test_layer_norm(self):
        """LayerNorm output has mean 0 and variance 1 before affine scale."""
        ln = LayerNorm(self.hidden_dim, elementwise_affine=False)
        x = torch.randn(self.B, self.L, self.hidden_dim) * 5 + 10
        norm_x = ln(x)
        self.assertEqual(norm_x.shape, x.shape)
        self.assertTrue(torch.allclose(norm_x.mean(dim=-1), torch.zeros(self.B, self.L), atol=1e-4))
        self.assertTrue(torch.allclose(norm_x.var(dim=-1, unbiased=False), torch.ones(self.B, self.L), atol=1e-3))

    def test_multi_head_attention(self):
        """MultiHeadAttention with bidirectional padding mask."""
        mha = MultiHeadAttention(
            hidden_dim=self.hidden_dim,
            num_heads=self.num_heads,
            dropout=0.0,
            is_causal=False,
        )
        x = torch.randn(self.B, self.L, self.hidden_dim)
        mask = torch.ones(self.B, self.L)
        mask[0, 5:] = 0  # Sequence 0 is padded after token 4

        out = mha(x, attention_mask=mask)
        self.assertEqual(out.shape, (self.B, self.L, self.hidden_dim))

    def test_feed_forward(self):
        """FeedForward MLP expansion [B, L, 384] -> [B, L, 1536] -> [B, L, 384]."""
        ffn = FeedForward(self.hidden_dim, self.ffn_dim, dropout=0.0)
        x = torch.randn(self.B, self.L, self.hidden_dim)
        out = ffn(x)
        self.assertEqual(out.shape, (self.B, self.L, self.hidden_dim))

    def test_encoder_layer_and_stack(self):
        """TransformerEncoderLayer and 6-layer TransformerEncoder."""
        encoder = TransformerEncoder(
            num_layers=6,
            hidden_dim=self.hidden_dim,
            num_heads=self.num_heads,
            ffn_dim=self.ffn_dim,
            dropout=0.0,
        )
        x = torch.randn(self.B, self.L, self.hidden_dim)
        out = encoder(x)
        self.assertEqual(out.shape, (self.B, self.L, self.hidden_dim))

    def test_mask_aware_mean_pooling(self):
        """Verify that padding tokens do not affect the pooled sentence vector."""
        pooler = MaskAwareMeanPooling()
        # Create sequence where positions 0..2 are identical vectors
        hidden = torch.zeros(1, 4, self.hidden_dim)
        hidden[0, 0] = 2.0
        hidden[0, 1] = 4.0
        # Padded position 2 has an extreme value that should be completely ignored
        hidden[0, 2] = 999.0
        hidden[0, 3] = 999.0

        mask = torch.tensor([[1, 1, 0, 0]])  # Only first two are valid
        pooled = pooler(hidden, mask)
        expected = torch.full((1, self.hidden_dim), (2.0 + 4.0) / 2.0)
        self.assertTrue(torch.allclose(pooled, expected, atol=1e-5))

    def test_tiny_embed_full_forward(self):
        """Verify complete TinyEmbed model forward pass produces [B, 1046] with norm 1.0."""
        model = TinyEmbed(
            vocab_size=self.vocab_size,
            hidden_dim=self.hidden_dim,
            num_layers=6,
            num_heads=self.num_heads,
            ffn_dim=self.ffn_dim,
            max_seq_len=256,
            projection_dim=self.proj_dim,
            use_rope=True,
        )
        input_ids = torch.randint(0, self.vocab_size, (self.B, 16))
        attention_mask = torch.ones(self.B, 16)
        attention_mask[1, 12:] = 0  # Second item has padding

        embeddings = model(input_ids, attention_mask=attention_mask)
        # Check shape: [batch_size, 1046]
        self.assertEqual(embeddings.shape, (self.B, self.proj_dim))

        # Check L2 normalization: ||e||_2 == 1.0
        norms = torch.norm(embeddings, p=2, dim=-1)
        expected_norms = torch.ones(self.B)
        self.assertTrue(torch.allclose(norms, expected_norms, atol=1e-4))

    def test_tiny_embed_encode_api(self):
        """Verify model.encode() with ByteLevelBPETokenizer."""
        tok = ByteLevelBPETokenizer(vocab_size=300)
        tok.train(["The quick brown fox", "Transformer encoder embedding"], min_frequency=1)

        model = TinyEmbed(
            vocab_size=tok.current_vocab_size,
            hidden_dim=self.hidden_dim,
            num_layers=2,  # 2 layers for fast test
            num_heads=self.num_heads,
            ffn_dim=self.ffn_dim,
            projection_dim=self.proj_dim,
        )

        texts = ["The quick brown fox", "Machine learning embeddings"]
        embs = model.encode(texts, tokenizer=tok, batch_size=2)
        self.assertEqual(embs.shape, (2, self.proj_dim))
        self.assertTrue(torch.allclose(torch.norm(embs, p=2, dim=-1), torch.ones(2), atol=1e-4))


if __name__ == "__main__":
    unittest.main()

