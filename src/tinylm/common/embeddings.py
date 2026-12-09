"""Token and Positional Embedding layers for TinyLM and TinyEmbed.

Mathematical Formulation:
1. Token Embedding:
   Given a sequence of discrete token indices x = [x_1, ..., x_L],
   E_tok(x) = EmbeddingLookup(x, W_emb),  W_emb in R^{V x d_model}
   Output shape: [batch_size, seq_len, d_model]

2. Absolute Positional Embedding:
   Given position indices pos = [0, 1, ..., L-1],
   E_pos(pos) = EmbeddingLookup(pos, W_pos),  W_pos in R^{L_max x d_model}
   Output shape: [1, seq_len, d_model]

3. Rotary Position Embedding (RoPE - Su et al.):
   Rotates adjacent pairs of dimensions in query and key vectors by angles:
   theta_i = base^{-2(i-1)/d}, for i in [1, ..., d/2]
   R_{Theta, m}^d = diag(R_{theta_1, m}, ..., R_{theta_{d/2}, m})
"""

from __future__ import annotations

import math
from typing import Optional, Tuple
import torch
import torch.nn as nn


class TokenEmbedding(nn.Module):
    """Token embedding lookup table with scaled initialization."""

    def __init__(self, vocab_size: int, hidden_dim: int, padding_idx: Optional[int] = None):
        super().__init__()
        self.vocab_size = vocab_size
        self.hidden_dim = hidden_dim
        self.embedding = nn.Embedding(vocab_size, hidden_dim, padding_idx=padding_idx)
        # Normal initialization with std = 1 / sqrt(hidden_dim)
        nn.init.normal_(self.embedding.weight, mean=0.0, std=1.0 / math.sqrt(hidden_dim))
        if padding_idx is not None:
            with torch.no_grad():
                self.embedding.weight[padding_idx].fill_(0.0)

    def forward(self, input_ids: torch.Tensor) -> torch.Tensor:
        """Args:

            input_ids: Tensor of shape [batch_size, seq_len]

        Returns:
            Tensor of shape [batch_size, seq_len, hidden_dim]
        """
        return self.embedding(input_ids)


class PositionalEmbedding(nn.Module):
    """Learned absolute positional embeddings up to max_seq_len."""

    def __init__(self, max_seq_len: int, hidden_dim: int):
        super().__init__()
        self.max_seq_len = max_seq_len
        self.hidden_dim = hidden_dim
        self.embedding = nn.Embedding(max_seq_len, hidden_dim)
        nn.init.normal_(self.embedding.weight, mean=0.0, std=0.02)

    def forward(self, seq_len: int, device: Optional[torch.device] = None) -> torch.Tensor:
        """Args:

            seq_len: Integer length of current sequence (seq_len <= max_seq_len)
            device: Target torch device

        Returns:
            Tensor of shape [1, seq_len, hidden_dim]
        """
        if seq_len > self.max_seq_len:
            raise ValueError(
                f"seq_len ({seq_len}) exceeds maximum configured sequence length ({self.max_seq_len})"
            )
        positions = torch.arange(seq_len, dtype=torch.long, device=device).unsqueeze(0)
        return self.embedding(positions)


class RotaryPositionEmbedding(nn.Module):
    """Rotary Position Embedding (RoPE).

    Precomputes complex rotary frequencies for Query and Key heads:
    cos(m * theta_i) and sin(m * theta_i).
    """

    def __init__(self, head_dim: int, max_seq_len: int = 2048, base: float = 10000.0):
        super().__init__()
        self.head_dim = head_dim
        self.max_seq_len = max_seq_len
        self.base = base

        # inv_freq: shape [head_dim // 2]
        inv_freq = 1.0 / (base ** (torch.arange(0, head_dim, 2).float() / head_dim))
        self.register_buffer("inv_freq", inv_freq, persistent=False)

        # Precompute frequencies up to max_seq_len
        t = torch.arange(max_seq_len, dtype=torch.float32)
        freqs = torch.outer(t, inv_freq)  # [max_seq_len, head_dim // 2]
        emb = torch.cat((freqs, freqs), dim=-1)  # [max_seq_len, head_dim]
        self.register_buffer("cos_cached", emb.cos(), persistent=False)
        self.register_buffer("sin_cached", emb.sin(), persistent=False)

    def forward(self, seq_len: int, device: Optional[torch.device] = None) -> Tuple[torch.Tensor, torch.Tensor]:
        """Returns cos and sin tensors of shape [1, 1, seq_len, head_dim]."""
        cos = self.cos_cached[:seq_len].to(device).unsqueeze(0).unsqueeze(0)
        sin = self.sin_cached[:seq_len].to(device).unsqueeze(0).unsqueeze(0)
        return cos, sin


def rotate_half(x: torch.Tensor) -> torch.Tensor:
    """Rotates half the hidden dimensions of the input."""
    x1 = x[..., : x.shape[-1] // 2]
    x2 = x[..., x.shape[-1] // 2 :]
    return torch.cat((-x2, x1), dim=-1)


def apply_rotary_pos_emb(
    q: torch.Tensor,
    k: torch.Tensor,
    cos: torch.Tensor,
    sin: torch.Tensor,
) -> Tuple[torch.Tensor, torch.Tensor]:
    """Apply RoPE rotation to query and key tensors.

    Args:
        q: [batch_size, num_heads, seq_len, head_dim]
        k: [batch_size, num_heads, seq_len, head_dim]
        cos: [1, 1, seq_len, head_dim]
        sin: [1, 1, seq_len, head_dim]
    Returns:
        Rotated (q, k) of identical shape.
    """
    q_embed = (q * cos) + (rotate_half(q) * sin)
    k_embed = (k * cos) + (rotate_half(k) * sin)
    return q_embed, k_embed


class TransformerEmbedding(nn.Module):
    """Combined Token + Positional Embedding with LayerNorm and Dropout."""

    def __init__(
        self,
        vocab_size: int,
        hidden_dim: int,
        max_seq_len: int,
        dropout: float = 0.1,
        use_rope: bool = False,
        padding_idx: Optional[int] = None,
    ):
        super().__init__()
        self.use_rope = use_rope
        self.token_embedding = TokenEmbedding(vocab_size, hidden_dim, padding_idx=padding_idx)

        if not use_rope:
            self.position_embedding = PositionalEmbedding(max_seq_len, hidden_dim)
        else:
            self.position_embedding = None

        self.dropout = nn.Dropout(p=dropout)

    def forward(self, input_ids: torch.Tensor) -> torch.Tensor:
        """Args:

            input_ids: [batch_size, seq_len]

        Returns:
            [batch_size, seq_len, hidden_dim]
        """
        seq_len = input_ids.size(1)
        x = self.token_embedding(input_ids)

        if not self.use_rope and self.position_embedding is not None:
            pos_emb = self.position_embedding(seq_len, device=input_ids.device)
            x = x + pos_emb

        return self.dropout(x)
