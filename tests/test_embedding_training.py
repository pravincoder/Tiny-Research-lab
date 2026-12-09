"""Unit tests for TinyEmbed data pipeline and contrastive training loop."""

import os
import shutil
import tempfile
import unittest
import torch

from tinylm.data.dataset_embed import (
    ContrastivePairDataset,
    EmbedCollator,
    EmbedDataPipeline,
    TextPair,
)
from tinylm.embedding.model import TinyEmbed
from tinylm.tokenizer.bpe import ByteLevelBPETokenizer
from tinylm.training.losses import InfoNCELoss
from tinylm.training.trainer_embed import TinyEmbedTrainer


class TestEmbeddingTraining(unittest.TestCase):
    """Test suite for contrastive training pipeline and loss."""

    def setUp(self):
        self.temp_dir = tempfile.mkdtemp()
        self.tokenizer = ByteLevelBPETokenizer(vocab_size=300)
        self.tokenizer.train(["hello world", "contrastive learning transformer"], min_frequency=1)

        self.model = TinyEmbed(
            vocab_size=self.tokenizer.current_vocab_size,
            hidden_dim=384,
            num_layers=2,  # 2 layers for fast testing
            num_heads=6,
            ffn_dim=1536,
            projection_dim=1046,
        )

    def tearDown(self):
        shutil.rmtree(self.temp_dir, ignore_errors=True)

    def test_data_pipeline_deduplication_and_split(self):
        """Pipeline must deduplicate identical pairs and split into disjoint sets."""
        pipeline = EmbedDataPipeline(seed=42)
        added1 = pipeline.add_pair("Sentence 1", "Sentence 2", 1.0)
        added2 = pipeline.add_pair("Sentence 1", "Sentence 2", 1.0)  # Duplicate
        self.assertTrue(added1)
        self.assertFalse(added2)
        self.assertEqual(len(pipeline.pairs), 1)

        # Add more pairs
        for i in range(10):
            pipeline.add_pair(f"Query {i}", f"Passage {i}", 1.0)

        train, val, test = pipeline.split(0.6, 0.2, 0.2)
        self.assertEqual(len(train) + len(val) + len(test), len(pipeline.pairs))
        # Ensure disjoint sets
        train_pairs = {(p.text_a, p.text_b) for p in train}
        val_pairs = {(p.text_a, p.text_b) for p in val}
        self.assertTrue(train_pairs.isdisjoint(val_pairs))

    def test_collator_dynamic_padding(self):
        """EmbedCollator produces properly padded tensors with attention masks."""
        collator = EmbedCollator(self.tokenizer, max_seq_len=64)
        batch = [
            TextPair("hello", "world"),
            TextPair("contrastive learning transformer", "embedding"),
        ]
        out = collator(batch)
        self.assertIn("input_ids_a", out)
        self.assertIn("attention_mask_a", out)
        self.assertIn("input_ids_b", out)
        self.assertIn("attention_mask_b", out)

        self.assertEqual(out["input_ids_a"].shape, out["attention_mask_a"].shape)
        # Check padding tokens in mask are 0
        mask_a = out["attention_mask_a"]
        self.assertEqual(mask_a[0, -1].item(), 0)  # Short sequence is padded at the end

    def test_infonce_loss(self):
        """InfoNCE loss is strictly positive and approaches zero for perfectly aligned pairs."""
        criterion = InfoNCELoss(temperature=0.05)
        B = 4
        d = 1046
        # Case 1: Random orthogonal vectors
        u = torch.randn(B, d)
        v = torch.randn(B, d)
        loss_random = criterion(u, v)
        self.assertGreater(loss_random.item(), 0.0)

        # Case 2: Identical vectors (perfect alignment)
        loss_perfect = criterion(u, u)
        self.assertLess(loss_perfect.item(), loss_random.item())

    def test_trainer_fit_and_checkpoint(self):
        """Execute a short 1-epoch training loop and verify checkpoint creation."""
        pipeline = EmbedDataPipeline(seed=42)
        for i in range(4):
            pipeline.add_pair(f"Text A {i}", f"Text B {i}", 1.0)

        train_loader, val_loader, _ = pipeline.build_dataloaders(
            tokenizer=self.tokenizer,
            batch_size=2,
            max_seq_len=32,
            train_ratio=0.5,
            val_ratio=0.5,
        )

        trainer = TinyEmbedTrainer(
            model=self.model,
            train_dataloader=train_loader,
            val_dataloader=val_loader,
            max_epochs=1,
            save_dir=self.temp_dir,
        )
        summary = trainer.fit()

        self.assertIn("best_val_loss", summary)
        self.assertTrue(os.path.exists(os.path.join(self.temp_dir, "best_model.pt")))
        self.assertTrue(os.path.exists(os.path.join(self.temp_dir, "checkpoint_epoch_1.pt")))


if __name__ == "__main__":
    unittest.main()

