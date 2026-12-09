"""Pooling operations for text embeddings."""

from __future__ import annotations

import torch
import torch.nn as nn


class MaskAwareMeanPooling(nn.Module):
    """Computes mean pooling across sequence length while strictly ignoring padding tokens.

    Mathematical formulation:
        mask_expanded = attention_mask.unsqueeze(-1)  # [B, L, 1]
        sum_embeddings = sum(hidden_states * mask_expanded, dim=1)  # [B, d]
        sum_mask = clamp(sum(mask_expanded, dim=1), min=1e-9)  # [B, 1]
        pooled = sum_embeddings / sum_mask  # [B, d]
    """

    def __init__(self, eps: float = 1e-9):
        super().__init__()
        self.eps = eps

    def forward(self, hidden_states: torch.Tensor, attention_mask: torch.Tensor) -> torch.Tensor:
        """Args:

            hidden_states: Tensor of shape [batch_size, seq_len, hidden_dim]
            attention_mask: Tensor of shape [batch_size, seq_len] (1 for valid token, 0 for pad)

        Returns:
            Tensor of shape [batch_size, hidden_dim]
        """
        # [B, L] -> [B, L, 1]
        input_mask_expanded = attention_mask.unsqueeze(-1).expand(hidden_states.size()).float()

        # Sum of hidden vectors for non-padding tokens
        sum_embeddings = torch.sum(hidden_states * input_mask_expanded, dim=1)

        # Count of non-padding tokens per sequence
        sum_mask = input_mask_expanded.sum(dim=1)
        sum_mask = torch.clamp(sum_mask, min=self.eps)

        return sum_embeddings / sum_mask
