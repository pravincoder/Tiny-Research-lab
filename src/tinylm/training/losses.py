"""Loss functions for TinyEmbed contrastive representation learning.

Mathematical Foundations:
1. In-Batch Negatives Contrastive Loss (InfoNCE / Multiple Negatives Ranking):
   Given a batch of B positive pairs (u_i, v_i) where u_i and v_i are L2-normalized:
       ||u_i||_2 = 1.0,  ||v_i||_2 = 1.0
   The cosine similarity matrix is computed as:
       S_{ij} = (u_i . v_j) / tau
   where tau is the temperature parameter (default: 0.05).
   The diagonal elements S_{ii} represent positive pairs, while off-diagonal elements S_{ij} (i != j)
   serve as in-batch negative examples.

   The cross-entropy loss over the batch is:
       L_{u->v} = - 1/B sum_{i=1}^B log( exp(S_{ii}) / sum_{j=1}^B exp(S_{ij}) )
       L_{v->u} = - 1/B sum_{j=1}^B log( exp(S_{jj}) / sum_{i=1}^B exp(S_{ij}) )
       L_{total} = (L_{u->v} + L_{v->u}) / 2
"""

from __future__ import annotations

import torch
import torch.nn as nn
import torch.nn.functional as F


class InfoNCELoss(nn.Module):
    """Symmetric InfoNCE contrastive loss using in-batch negatives with temperature scaling."""

    def __init__(self, temperature: float = 0.05):
        super().__init__()
        assert temperature > 0.0, "Temperature must be strictly positive"
        self.temperature = temperature
        self.cross_entropy = nn.CrossEntropyLoss()

    def forward(self, u: torch.Tensor, v: torch.Tensor) -> torch.Tensor:
        """Args:

            u: Tensor of shape [batch_size, embedding_dim] (L2-normalized)
            v: Tensor of shape [batch_size, embedding_dim] (L2-normalized)

        Returns:
            Scalar contrastive loss tensor.
        """
        # Ensure vectors are L2-normalized
        u_norm = F.normalize(u, p=2, dim=-1)
        v_norm = F.normalize(v, p=2, dim=-1)

        B = u.size(0)
        # Target labels: diagonal indices [0, 1, ..., B-1]
        labels = torch.arange(B, device=u.device)

        # Cosine similarity matrix: [B, B]
        sim_matrix = torch.matmul(u_norm, v_norm.transpose(0, 1)) / self.temperature

        # Symmetrized cross-entropy loss
        loss_u2v = self.cross_entropy(sim_matrix, labels)
        loss_v2u = self.cross_entropy(sim_matrix.transpose(0, 1), labels)

        return (loss_u2v + loss_v2u) / 2.0


class CosineSimilarityLoss(nn.Module):
    """Mean Squared Error loss between predicted cosine similarity and continuous target scores."""

    def __init__(self):
        super().__init__()
        self.mse = nn.MSELoss()

    def forward(self, u: torch.Tensor, v: torch.Tensor, targets: torch.Tensor) -> torch.Tensor:
        """Args:

            u: [B, d]
            v: [B, d]
            targets: [B] target similarity scores in range [0, 1] or [-1, 1]
        """
        u_norm = F.normalize(u, p=2, dim=-1)
        v_norm = F.normalize(v, p=2, dim=-1)
        cosine_sim = torch.sum(u_norm * v_norm, dim=-1)
        return self.mse(cosine_sim, targets)

