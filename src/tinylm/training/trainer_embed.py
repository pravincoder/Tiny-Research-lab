"""Contrastive Training Engine for TinyEmbed with in-batch negatives and Colab support."""

from __future__ import annotations

import json
import os
import shutil
import time
from typing import Any, Dict, List, Optional
import torch
import torch.nn as nn
from torch.optim import AdamW
from torch.utils.data import DataLoader

from tinylm.embedding.model import TinyEmbed
from tinylm.training.losses import InfoNCELoss
from tinylm.training.scheduler import get_cosine_schedule_with_warmup


class TinyEmbedTrainer:
    """Trains TinyEmbed using InfoNCE contrastive objective with in-batch negatives."""

    def __init__(
        self,
        model: TinyEmbed,
        train_dataloader: DataLoader,
        val_dataloader: Optional[DataLoader] = None,
        learning_rate: float = 3e-4,
        weight_decay: float = 0.01,
        temperature: float = 0.05,
        max_epochs: int = 5,
        warmup_steps: int = 50,
        gradient_clip: float = 1.0,
        use_amp: bool = True,
        save_dir: str = "artifacts/checkpoints/tinyembed",
        google_drive_dir: Optional[str] = None,
        device: Optional[Union[str, torch.device]] = None,
    ):
        if device is None:
            if torch.cuda.is_available():
                self.device = torch.device("cuda")
            elif hasattr(torch.backends, "mps") and torch.backends.mps.is_available():
                self.device = torch.device("mps")
            else:
                self.device = torch.device("cpu")
        else:
            self.device = torch.device(device)

        self.model = model.to(self.device)
        self.train_dataloader = train_dataloader
        self.val_dataloader = val_dataloader
        self.max_epochs = max_epochs
        self.gradient_clip = gradient_clip
        self.save_dir = save_dir
        self.google_drive_dir = google_drive_dir

        # Mixed precision setup
        self.use_amp = use_amp and (self.device.type in ("cuda", "mps"))
        self.scaler = torch.amp.GradScaler("cuda", enabled=(self.use_amp and self.device.type == "cuda"))

        # Loss function
        self.criterion = InfoNCELoss(temperature=temperature)

        # Optimizer: separate weight decay for biases and layer norms
        decay_params = []
        no_decay_params = []
        for name, param in self.model.named_parameters():
            if not param.requires_grad:
                continue
            if param.ndim <= 1 or "bias" in name or "gamma" in name or "beta" in name:
                no_decay_params.append(param)
            else:
                decay_params.append(param)

        self.optimizer = AdamW(
            [
                {"params": decay_params, "weight_decay": weight_decay},
                {"params": no_decay_params, "weight_decay": 0.0},
            ],
            lr=learning_rate,
        )

        total_steps = len(train_dataloader) * max_epochs
        self.scheduler = get_cosine_schedule_with_warmup(
            self.optimizer,
            num_warmup_steps=warmup_steps,
            num_training_steps=max(total_steps, 1),
        )

        # Tracking state
        self.current_epoch = 0
        self.global_step = 0
        self.best_val_loss = float("inf")
        self.history: List[Dict[str, Any]] = []

        os.makedirs(self.save_dir, exist_ok=True)
        if self.google_drive_dir:
            os.makedirs(self.google_drive_dir, exist_ok=True)

    def train_epoch(self) -> float:
        """Run one training epoch over sentence pairs."""
        self.model.train()
        total_loss = 0.0
        num_batches = len(self.train_dataloader)

        for batch_idx, batch in enumerate(self.train_dataloader):
            ids_a = batch["input_ids_a"].to(self.device)
            mask_a = batch["attention_mask_a"].to(self.device)
            ids_b = batch["input_ids_b"].to(self.device)
            mask_b = batch["attention_mask_b"].to(self.device)

            self.optimizer.zero_grad()

            with torch.amp.autocast(device_type=self.device.type, enabled=self.use_amp):
                # Forward pass: compute sentence embeddings [B, 1046]
                emb_a = self.model(ids_a, attention_mask=mask_a)
                emb_b = self.model(ids_b, attention_mask=mask_b)
                loss = self.criterion(emb_a, emb_b)

            if self.scaler.is_enabled():
                self.scaler.scale(loss).backward()
                self.scaler.unscale_(self.optimizer)
                torch.nn.utils.clip_grad_norm_(self.model.parameters(), self.gradient_clip)
                self.scaler.step(self.optimizer)
                self.scaler.update()
            else:
                loss.backward()
                torch.nn.utils.clip_grad_norm_(self.model.parameters(), self.gradient_clip)
                self.optimizer.step()

            self.scheduler.step()
            self.global_step += 1
            total_loss += loss.item()

        return total_loss / max(num_batches, 1)

    @torch.no_grad()
    def evaluate(self) -> float:
        """Evaluate validation loss on held-out pairs."""
        if self.val_dataloader is None:
            return 0.0

        self.model.eval()
        total_loss = 0.0
        num_batches = len(self.val_dataloader)

        for batch in self.val_dataloader:
            ids_a = batch["input_ids_a"].to(self.device)
            mask_a = batch["attention_mask_a"].to(self.device)
            ids_b = batch["input_ids_b"].to(self.device)
            mask_b = batch["attention_mask_b"].to(self.device)

            emb_a = self.model(ids_a, attention_mask=mask_a)
            emb_b = self.model(ids_b, attention_mask=mask_b)
            loss = self.criterion(emb_a, emb_b)
            total_loss += loss.item()

        return total_loss / max(num_batches, 1)

    def fit(self) -> Dict[str, Any]:
        """Execute complete contrastive training loop across all epochs."""
        start_time = time.time()
        print(f"Starting TinyEmbed training on device: {self.device.type.upper()}")
        print(f"Total Epochs: {self.max_epochs} | Training Batches: {len(self.train_dataloader)}")

        for epoch in range(1, self.max_epochs + 1):
            epoch_start = time.time()
            self.current_epoch = epoch

            train_loss = self.train_epoch()
            val_loss = self.evaluate()
            current_lr = self.scheduler.get_last_lr()[0]
            epoch_duration = time.time() - epoch_start

            record = {
                "epoch": epoch,
                "step": self.global_step,
                "train_loss": round(train_loss, 4),
                "val_loss": round(val_loss, 4),
                "learning_rate": current_lr,
                "epoch_duration_sec": round(epoch_duration, 2),
                "device": self.device.type,
            }
            self.history.append(record)

            is_best = val_loss < self.best_val_loss
            if is_best:
                self.best_val_loss = val_loss

            print(
                f"Epoch {epoch:2d}/{self.max_epochs} | "
                f"Train Loss: {train_loss:.4f} | "
                f"Val Loss: {val_loss:.4f} | "
                f"LR: {current_lr:.6f} | "
                f"Time: {epoch_duration:.1f}s" + (" [BEST]" if is_best else "")
            )

            self.save_checkpoint(epoch=epoch, is_best=is_best)

        total_duration = time.time() - start_time
        summary = {
            "total_duration_sec": round(total_duration, 2),
            "total_steps": self.global_step,
            "best_val_loss": round(self.best_val_loss, 4),
            "history": self.history,
            "device": self.device.type,
        }

        # Save training history JSON
        with open(os.path.join(self.save_dir, "training_history.json"), "w") as f:
            json.dump(summary, f, indent=2)

        return summary

    def save_checkpoint(self, epoch: int, is_best: bool = False) -> str:
        """Save training checkpoint to disk and optionally sync with Google Drive."""
        ckpt_path = os.path.join(self.save_dir, f"checkpoint_epoch_{epoch}.pt")
        state = {
            "epoch": epoch,
            "global_step": self.global_step,
            "model_state_dict": self.model.state_dict(),
            "optimizer_state_dict": self.optimizer.state_dict(),
            "scheduler_state_dict": self.scheduler.state_dict(),
            "best_val_loss": self.best_val_loss,
            "config": {
                "vocab_size": self.model.vocab_size,
                "hidden_dim": self.model.hidden_dim,
                "num_layers": self.model.num_layers,
                "num_heads": self.model.num_heads,
                "ffn_dim": self.model.ffn_dim,
                "projection_dim": self.model.projection_dim,
                "use_rope": self.model.use_rope,
            },
        }
        torch.save(state, ckpt_path)

        if is_best:
            best_path = os.path.join(self.save_dir, "best_model.pt")
            shutil.copyfile(ckpt_path, best_path)

        # Google Drive replication if mounted
        if self.google_drive_dir and os.path.exists(self.google_drive_dir):
            try:
                gdrive_path = os.path.join(self.google_drive_dir, f"checkpoint_epoch_{epoch}.pt")
                shutil.copyfile(ckpt_path, gdrive_path)
                if is_best:
                    shutil.copyfile(ckpt_path, os.path.join(self.google_drive_dir, "best_model.pt"))
            except Exception as e:
                print(f"Warning: Failed to copy checkpoint to Google Drive: {e}")

        return ckpt_path

    def load_checkpoint(self, checkpoint_path: str) -> None:
        """Resume training from a saved checkpoint."""
        ckpt = torch.load(checkpoint_path, map_location=self.device)
        self.model.load_state_dict(ckpt["model_state_dict"])
        self.optimizer.load_state_dict(ckpt["optimizer_state_dict"])
        self.scheduler.load_state_dict(ckpt["scheduler_state_dict"])
        self.current_epoch = ckpt.get("epoch", 0)
        self.global_step = ckpt.get("global_step", 0)
        self.best_val_loss = ckpt.get("best_val_loss", float("inf"))
        print(f"Resumed from checkpoint: {checkpoint_path} (Epoch {self.current_epoch}, Step {self.global_step})")

