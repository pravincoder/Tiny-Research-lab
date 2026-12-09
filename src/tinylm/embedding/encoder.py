"""Transformer Encoder blocks and multi-layer stack for TinyEmbed.

Architecture:
    Pre-LayerNorm Transformer Encoder Layer:
        x_norm1 = LayerNorm(x)
        attn_out = MultiHeadAttention(x_norm1, attention_mask)
        x = x + attn_out

        x_norm2 = LayerNorm(x)
        ffn_out = FeedForward(x_norm2)
        x = x + ffn_out
"""

from __future__ import annotations

from typing import Optional, Tuple
import torch
import torch.nn as nn

from tinylm.common.attention import MultiHeadAttention
from tinylm.common.feedforward import FeedForward
from tinylm.common.normalization import LayerNorm


class TransformerEncoderLayer(nn.Module):
    """Single Pre-LN Transformer Encoder layer with residual connections."""

    def __init__(
        self,
        hidden_dim: int = 384,
        num_heads: int = 6,
        ffn_dim: int = 1536,
        dropout: float = 0.1,
    ):
        super().__init__()
        self.ln1 = LayerNorm(hidden_dim)
        self.self_attn = MultiHeadAttention(
            hidden_dim=hidden_dim,
            num_heads=num_heads,
            dropout=dropout,
            is_causal=False,  # Bidirectional attention
        )
        self.ln2 = LayerNorm(hidden_dim)
        self.ffn = FeedForward(
            hidden_dim=hidden_dim,
            ffn_dim=ffn_dim,
            dropout=dropout,
        )

    def forward(
        self,
        x: torch.Tensor,
        attention_mask: Optional[torch.Tensor] = None,
        rope_freqs: Optional[Tuple[torch.Tensor, torch.Tensor]] = None,
    ) -> torch.Tensor:
        """Args:

            x: Input tensor [batch_size, seq_len, hidden_dim]
            attention_mask: [batch_size, seq_len] (1 = valid, 0 = pad)
            rope_freqs: Optional tuple of (cos, sin) tensors for RoPE

        Returns:
            Output tensor [batch_size, seq_len, hidden_dim]
        """
        # Pre-LN Self-Attention + Residual
        norm_x1 = self.ln1(x)
        attn_out = self.self_attn(norm_x1, attention_mask=attention_mask, rope_freqs=rope_freqs)
        x = x + attn_out

        # Pre-LN Feed-Forward + Residual
        norm_x2 = self.ln2(x)
        ffn_out = self.ffn(norm_x2)
        x = x + ffn_out

        return x


class TransformerEncoder(nn.Module):
    """Stack of N Pre-LN Transformer Encoder layers with final LayerNorm."""

    def __init__(
        self,
        num_layers: int = 6,
        hidden_dim: int = 384,
        num_heads: int = 6,
        ffn_dim: int = 1536,
        dropout: float = 0.1,
    ):
        super().__init__()
        self.layers = nn.ModuleList(
            [
                TransformerEncoderLayer(
                    hidden_dim=hidden_dim,
                    num_heads=num_heads,
                    ffn_dim=ffn_dim,
                    dropout=dropout,
                )
                for _ in range(num_layers)
            ]
        )
        self.final_ln = LayerNorm(hidden_dim)

    def forward(
        self,
        x: torch.Tensor,
        attention_mask: Optional[torch.Tensor] = None,
        rope_freqs: Optional[Tuple[torch.Tensor, torch.Tensor]] = None,
    ) -> torch.Tensor:
        """Args:

            x: [batch_size, seq_len, hidden_dim]
            attention_mask: [batch_size, seq_len]
            rope_freqs: (cos, sin) for RoPE

        Returns:
            [batch_size, seq_len, hidden_dim]
        """
        for layer in self.layers:
            x = layer(x, attention_mask=attention_mask, rope_freqs=rope_freqs)
        return self.final_ln(x)
