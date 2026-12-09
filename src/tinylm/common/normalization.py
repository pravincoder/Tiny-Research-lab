"""Layer Normalization implementation for TinyLM and TinyEmbed.

Equation:
    y = (x - mean(x)) / sqrt(var(x) + eps) * gamma + beta
where:
    gamma: learnable scale parameter initialized to 1.0
    beta: learnable shift parameter initialized to 0.0
    eps: numerical stability constant (default: 1e-5)
"""

import torch
import torch.nn as nn


class LayerNorm(nn.Module):
    """Layer Normalization applied over the last hidden dimension."""

    def __init__(self, hidden_dim: int, eps: float = 1e-5, elementwise_affine: bool = True):
        super().__init__()
        self.hidden_dim = hidden_dim
        self.eps = eps
        self.elementwise_affine = elementwise_affine

        if elementwise_affine:
            self.gamma = nn.Parameter(torch.ones(hidden_dim))
            self.beta = nn.Parameter(torch.zeros(hidden_dim))
        else:
            self.register_parameter("gamma", None)
            self.register_parameter("beta", None)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        """Args:

            x: Input tensor of shape [..., hidden_dim]

        Returns:
            Normalized tensor of identical shape [..., hidden_dim]
        """
        mean = x.mean(dim=-1, keepdim=True)
        var = ((x - mean) ** 2).mean(dim=-1, keepdim=True)
        x_norm = (x - mean) / torch.sqrt(var + self.eps)

        if self.elementwise_affine:
            return x_norm * self.gamma + self.beta
        return x_norm
