"""TinyEmbed: 6-layer bidirectional encoder for text embeddings.

Specifications:
- 6 Transformer Encoder Layers (Pre-LN)
- Hidden dimension: 384
- Attention heads: 6 (head_dim = 64)
- Feed-forward dimension: 1,536
- Maximum sequence length: 256
- Shared vocabulary: 16,000
- Mask-aware mean pooling
- Projection layer: 384 -> 1,046 (configurable)
- L2 normalization: ||e||_2 = 1.0
- Final output shape: [batch_size, 1046]
"""

from __future__ import annotations

from typing import List, Optional, Union
import torch
import torch.nn as nn
import torch.nn.functional as F

from tinylm.common.embeddings import (
    PositionalEmbedding,
    RotaryPositionEmbedding,
    TokenEmbedding,
)
from tinylm.common.normalization import LayerNorm
from tinylm.embedding.encoder import TransformerEncoder
from tinylm.embedding.pooling import MaskAwareMeanPooling


class TinyEmbed(nn.Module):
    """Complete TinyEmbed encoder model."""

    def __init__(
        self,
        vocab_size: int = 16000,
        hidden_dim: int = 384,
        num_layers: int = 6,
        num_heads: int = 6,
        ffn_dim: int = 1536,
        max_seq_len: int = 256,
        projection_dim: int = 1046,
        dropout: float = 0.1,
        use_rope: bool = True,
        padding_idx: int = 15995,  # Matches default <pad> id
    ):
        super().__init__()
        self.vocab_size = vocab_size
        self.hidden_dim = hidden_dim
        self.num_layers = num_layers
        self.num_heads = num_heads
        self.ffn_dim = ffn_dim
        self.max_seq_len = max_seq_len
        self.projection_dim = projection_dim
        self.use_rope = use_rope
        # If padding_idx exceeds vocab_size (e.g. in small tests), disable it or set to None
        if padding_idx is not None and padding_idx >= vocab_size:
            padding_idx = None
        self.padding_idx = padding_idx

        # 1. Token Embeddings
        self.token_embedding = TokenEmbedding(
            vocab_size=vocab_size,
            hidden_dim=hidden_dim,
            padding_idx=padding_idx,
        )

        # 2. Position Encodings (RoPE or Learned Absolute)
        if use_rope:
            self.rope = RotaryPositionEmbedding(
                head_dim=hidden_dim // num_heads,
                max_seq_len=max_seq_len,
            )
            self.position_embedding = None
        else:
            self.rope = None
            self.position_embedding = PositionalEmbedding(
                max_seq_len=max_seq_len,
                hidden_dim=hidden_dim,
            )

        self.emb_dropout = nn.Dropout(p=dropout)

        # 3. 6-Layer Transformer Encoder
        self.encoder = TransformerEncoder(
            num_layers=num_layers,
            hidden_dim=hidden_dim,
            num_heads=num_heads,
            ffn_dim=ffn_dim,
            dropout=dropout,
        )

        # 4. Mask-Aware Mean Pooling
        self.pooler = MaskAwareMeanPooling()

        # 5. Projection Head: 384 -> 1,046
        self.projection = nn.Linear(hidden_dim, projection_dim, bias=False)

    def get_rope_freqs(self, seq_len: int, device: torch.device):
        """Compute RoPE cos/sin frequencies if enabled."""
        if self.use_rope and self.rope is not None:
            return self.rope(seq_len, device=device)
        return None

    def forward(
        self,
        input_ids: torch.Tensor,
        attention_mask: Optional[torch.Tensor] = None,
        return_unprojected: bool = False,
    ) -> torch.Tensor:
        """Args:

            input_ids: [batch_size, seq_len]
            attention_mask: [batch_size, seq_len] (1 = valid token, 0 = pad)
            return_unprojected: If True, returns pooled 384-d embedding before projection

        Returns:
            Sentence embeddings of shape [batch_size, 1046] (or [batch_size, 384] if return_unprojected)
        """
        B, L = input_ids.shape
        if attention_mask is None:
            if self.padding_idx is not None:
                attention_mask = (input_ids != self.padding_idx).long()
            else:
                attention_mask = torch.ones((B, L), dtype=torch.long, device=input_ids.device)

        # 1. Embeddings
        x = self.token_embedding(input_ids)
        if not self.use_rope and self.position_embedding is not None:
            x = x + self.position_embedding(L, device=input_ids.device)
        x = self.emb_dropout(x)

        # 2. RoPE frequencies
        rope_freqs = self.get_rope_freqs(L, device=input_ids.device)

        # 3. Pass through 6-layer Transformer Encoder
        hidden_states = self.encoder(x, attention_mask=attention_mask, rope_freqs=rope_freqs)

        # 4. Mask-aware mean pooling: [B, L, 384] -> [B, 384]
        pooled = self.pooler(hidden_states, attention_mask)

        if return_unprojected:
            return F.normalize(pooled, p=2, dim=-1)

        # 5. Linear projection: [B, 384] -> [B, 1046]
        projected = self.projection(pooled)

        # 6. L2 Normalization: ||e||_2 = 1.0
        normalized = F.normalize(projected, p=2, dim=-1)
        return normalized

    @torch.no_grad()
    def encode(
        self,
        texts: Union[str, List[str]],
        tokenizer,
        max_seq_len: Optional[int] = None,
        batch_size: int = 32,
        device: Optional[Union[str, torch.device]] = None,
        normalize_embeddings: bool = True,
    ) -> torch.Tensor:
        """High-level inference interface: encode string or list of strings into embeddings.

        Args:
            texts: Single string or list of text strings
            tokenizer: ByteLevelBPETokenizer instance
            max_seq_len: Maximum token sequence length (defaults to model's max_seq_len)
            batch_size: Evaluation batch size
            device: Target torch device (cuda, mps, cpu)
            normalize_embeddings: Whether to return L2-normalized embeddings

        Returns:
            Tensor of shape [num_texts, 1046]
        """
        self.eval()
        if isinstance(texts, str):
            texts = [texts]

        if device is None:
            device = next(self.parameters()).device
        else:
            device = torch.device(device)
            self.to(device)

        if max_seq_len is None:
            max_seq_len = self.max_seq_len

        all_embeddings: List[torch.Tensor] = []
        pad_id = self.padding_idx if self.padding_idx is not None else 0

        for i in range(0, len(texts), batch_size):
            batch_texts = texts[i : i + batch_size]
            batch_token_ids = [tokenizer.encode(t) for t in batch_texts]

            # Truncate and pad
            max_len = min(max_seq_len, max(len(ids) for ids in batch_token_ids) if batch_token_ids else 1)
            max_len = max(max_len, 1)

            input_ids_list = []
            mask_list = []
            for ids in batch_token_ids:
                truncated = ids[:max_len]
                pad_len = max_len - len(truncated)
                padded_ids = truncated + [pad_id] * pad_len
                attn_mask = [1] * len(truncated) + [0] * pad_len
                input_ids_list.append(padded_ids)
                mask_list.append(attn_mask)

            input_ids = torch.tensor(input_ids_list, dtype=torch.long, device=device)
            attention_mask = torch.tensor(mask_list, dtype=torch.long, device=device)

            emb = self.forward(input_ids, attention_mask=attention_mask)
            if not normalize_embeddings:
                emb = self.projection(self.pooler(self.encoder(self.token_embedding(input_ids), attention_mask=attention_mask), attention_mask))
            all_embeddings.append(emb.cpu())

        return torch.cat(all_embeddings, dim=0)
