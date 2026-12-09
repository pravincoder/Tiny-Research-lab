"""Position-wise Feed-Forward Network for Transformer blocks.

Architecture:
    FFN(x) = W_2 * GELU(W_1 * x + b_1) + b_2
Dimensions:
    Hidden: 384
    Intermediate: 1,536 (4x expansion)
"""

import torch
import torch.nn as nn


class FeedForward(nn.Module):
    """Two-layer MLP with GELU activation and dropout."""

    def __init__(
        self,
        hidden_dim: int = 384,
        ffn_dim: int = 1536,
        dropout: float = 0.1,
        bias: bool = True,
    ):
        super().__init__()
        self.fc1 = nn.Linear(hidden_dim, ffn_dim, bias=bias)
        self.act = nn.GELU()
        self.fc2 = nn.Linear(ffn_dim, hidden_dim, bias=bias)
        self.dropout = nn.Dropout(p=dropout)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        """Args:

            x: Input tensor of shape [batch_size, seq_len, hidden_dim]

        Returns:
            Output tensor of shape [batch_size, seq_len, hidden_dim]
        """
        # [B, L, hidden_dim] -> [B, L, ffn_dim]
        h = self.act(self.fc1(x))
        # [B, L, ffn_dim] -> [B, L, hidden_dim]
        out = self.fc2(h)
        return self.dropout(out)

