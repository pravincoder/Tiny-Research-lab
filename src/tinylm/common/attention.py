"""Multi-Head Attention supporting both bidirectional (TinyEmbed) and causal (TinyLM) modes.

Mathematical Operations:
1. Linear projections:
   Q = x * W_q,  K = x * W_k,  V = x * W_v
   Shape: [B, L, H, d_k] -> Transposed to [B, H, L, d_k]
   where:
     H = 6 heads
     d_k = 64 head dimension
     H * d_k = 384 hidden dimension

2. Rotary Position Embedding (optional):
   (Q, K) = apply_rotary_pos_emb(Q, K, cos, sin)

3. Attention score computation:
   Scores = (Q @ K^T) / sqrt(d_k)
   Shape: [B, H, L, L]

4. Masking:
   If padding mask provided (0 at pad), Scores = Scores.masked_fill(mask == 0, -1e9)
   If causal is True, Scores = Scores.masked_fill(causal_mask == 0, -1e9)

5. Attention weights:
   Weights = softmax(Scores, dim=-1)
   Dropout applied to weights

6. Context aggregation and output projection:
   Context = Weights @ V  # [B, H, L, d_k]
   Reshape to [B, L, hidden_dim]
   Output = Context * W_o
"""

from __future__ import annotations

import math
from typing import Optional, Tuple
import torch
import torch.nn as nn

from tinylm.common.embeddings import apply_rotary_pos_emb


class MultiHeadAttention(nn.Module):
    """Multi-Head Attention block with optional causal masking and RoPE."""

    def __init__(
        self,
        hidden_dim: int = 384,
        num_heads: int = 6,
        dropout: float = 0.1,
        bias: bool = True,
        is_causal: bool = False,
    ):
        super().__init__()
        assert (
            hidden_dim % num_heads == 0
        ), f"hidden_dim ({hidden_dim}) must be divisible by num_heads ({num_heads})"

        self.hidden_dim = hidden_dim
        self.num_heads = num_heads
        self.head_dim = hidden_dim // num_heads  # 64
        self.is_causal = is_causal
        self.scale = 1.0 / math.sqrt(self.head_dim)

        # Projections
        self.q_proj = nn.Linear(hidden_dim, hidden_dim, bias=bias)
        self.k_proj = nn.Linear(hidden_dim, hidden_dim, bias=bias)
        self.v_proj = nn.Linear(hidden_dim, hidden_dim, bias=bias)
        self.out_proj = nn.Linear(hidden_dim, hidden_dim, bias=bias)

        self.attn_dropout = nn.Dropout(p=dropout)
        self.out_dropout = nn.Dropout(p=dropout)

    def forward(
        self,
        x: torch.Tensor,
        attention_mask: Optional[torch.Tensor] = None,
        rope_freqs: Optional[Tuple[torch.Tensor, torch.Tensor]] = None,
    ) -> torch.Tensor:
        """Args:

            x: Input tensor [batch_size, seq_len, hidden_dim]
            attention_mask: Optional padding mask [batch_size, seq_len], 1 for valid, 0 for pad
            rope_freqs: Optional tuple of (cos, sin) tensors from RotaryPositionEmbedding

        Returns:
            Output tensor [batch_size, seq_len, hidden_dim]
        """
        B, L, _ = x.shape

        # 1. Linear projections: [B, L, hidden_dim] -> [B, L, num_heads, head_dim] -> [B, num_heads, L, head_dim]
        q = self.q_proj(x).view(B, L, self.num_heads, self.head_dim).transpose(1, 2)
        k = self.k_proj(x).view(B, L, self.num_heads, self.head_dim).transpose(1, 2)
        v = self.v_proj(x).view(B, L, self.num_heads, self.head_dim).transpose(1, 2)

        # 2. Rotary position embedding (if provided)
        if rope_freqs is not None:
            cos, sin = rope_freqs
            q, k = apply_rotary_pos_emb(q, k, cos, sin)

        # 3. Scaled dot-product scores: [B, num_heads, L, L]
        scores = torch.matmul(q, k.transpose(-2, -1)) * self.scale

        # 4. Masking
        # 4a. Padding mask: [B, L] -> [B, 1, 1, L]
        if attention_mask is not None:
            if attention_mask.dim() == 2:
                # [B, 1, 1, L]
                pad_mask = attention_mask[:, None, None, :].bool()
            elif attention_mask.dim() == 3:
                # [B, 1, L, L]
                pad_mask = attention_mask[:, None, :, :].bool()
            else:
                pad_mask = attention_mask.bool()
            scores = scores.masked_fill(~pad_mask, -1e9)

        # 4b. Causal mask (for autoregressive decoder)
        if self.is_causal:
            causal_mask = torch.tril(torch.ones((L, L), device=x.device, dtype=torch.bool))
            scores = scores.masked_fill(~causal_mask[None, None, :, :], -1e9)

        # 5. Attention probabilities
        probs = torch.softmax(scores, dim=-1)
        probs = self.attn_dropout(probs)

        # 6. Context combination & projection
        context = torch.matmul(probs, v)  # [B, num_heads, L, head_dim]
        context = context.transpose(1, 2).contiguous().view(B, L, self.hidden_dim)

        out = self.out_proj(context)
        return self.out_dropout(out)
