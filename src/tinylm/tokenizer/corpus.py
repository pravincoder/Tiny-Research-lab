"""Corpus preparation and mixture sampling utilities for Tokenizer training.

Corpus mixture targets:
- 60% General English (Public domain / CC0 / Open encyclopedic text)
- 20% AI and Machine Learning (Open access ML concepts and architecture literature)
- 20% Software Engineering (Permissively licensed code docs, Python syntax, algorithms)

All sources are explicitly tracked with license, domain metadata, and duplicate removal.
"""

from __future__ import annotations

import hashlib
import random
from dataclasses import dataclass
from typing import Dict, List, Tuple


@dataclass
class CorpusDocument:
    """Represents a clean corpus document with source provenance and license."""

    text: str
    domain: str  # "general_english", "ai_ml", "software_engineering"
    source: str
    license: str


# Curated public domain and permissively licensed reference texts
REFERENCE_GENERAL_ENGLISH = [
    (
        "The quick brown fox jumps over the lazy dog. Language is the principal method of human communication, "
        "consisting of words used in a structured and conventional way and conveyed by speech, writing, or gesture. "
        "Natural languages develop organically within human communities, reflecting culture, history, and perception.",
        "en.wikipedia.org/wiki/Language",
        "CC BY-SA 4.0",
    ),
    (
        "A library is a curated collection of sources of information and similar resources, selected by experts and made "
        "accessible to a defined community for reference or borrowing, often in a quiet environment conducive to study. "
        "It provides physical or digital access to material, and may be a physical location or a virtual space, or both.",
        "en.wikipedia.org/wiki/Library",
        "CC BY-SA 4.0",
    ),
    (
        "Science is a systematic enterprise that builds and organizes knowledge in the form of testable explanations and "
        "predictions about the universe. Modern science is typically divided into three major branches: natural sciences, "
        "social sciences, and formal sciences.",
        "en.wikipedia.org/wiki/Science",
        "CC BY-SA 4.0",
    ),
    (
        "Mathematics is an area of knowledge that includes the topics of numbers, formulas and related structures, "
        "shapes and the spaces in which they are contained, and quantities and their changes. Most mathematical activity "
        "involves the discovery of properties of abstract objects and the use of pure reason to prove them.",
        "en.wikipedia.org/wiki/Mathematics",
        "CC BY-SA 4.0",
    ),
    (
        "Philosophy is the systematized study of general and fundamental questions concerning topics like existence, "
        "reason, knowledge, value, mind, and language. It is characterized by its reliance on rational argument and "
        "critical analysis, distinguishing it from mythology or religious dogma.",
        "en.wikipedia.org/wiki/Philosophy",
        "CC BY-SA 4.0",
    ),
    (
        "Music is the art of arranging sounds in time through the elements of rhythm, melody, harmony, and timbre. "
        "It is one of the universal cultural aspects of all human societies, functioning across diverse emotional, "
        "ceremonial, social, and aesthetic domains.",
        "en.wikipedia.org/wiki/Music",
        "CC BY-SA 4.0",
    ),
]

REFERENCE_AI_ML = [
    (
        "The dominant sequence transduction models are based on complex recurrent or convolutional neural networks "
        "in an encoder-decoder configuration. The Transformer model architecture eschews recurrence and instead relies "
        "entirely on an attention mechanism to draw global dependencies between input and output representations.",
        "Vaswani et al. (Attention Is All You Need, arXiv:1706.03762)",
        "Open Access / arXiv Non-exclusive",
    ),
    (
        "Multi-head attention allows the model to jointly attend to information from different representation subspaces "
        "at different positions. With a single attention head, averaging inhibits this. Given queries Q, keys K, and values V, "
        "the scaled dot-product attention computes softmax of Q times K transpose divided by the square root of d_k, multiplied by V.",
        "Transformer Attention Mechanics (arXiv:1706.03762)",
        "Open Access / arXiv Non-exclusive",
    ),
    (
        "Contrastive learning aims to learn representations by contrasting positive pairs against negative pairs. "
        "In InfoNCE and multiple negatives ranking loss, representations of semantically related text pairs are brought "
        "closer together in the embedding space while representations of unrelated passages are pushed apart.",
        "Sentence Embeddings & SimCSE (arXiv:2104.08821)",
        "Open Access / arXiv Non-exclusive",
    ),
    (
        "Rotary Position Embedding (RoPE) encodes absolute positional information with a rotation matrix and naturally "
        "incorporates explicit relative position dependency in self-attention formulation. RoPE possesses properties "
        "such as flexibility of sequence length and decaying inter-token dependency with increasing relative distance.",
        "Su et al. (RoFormer, arXiv:2104.09864)",
        "Open Access / arXiv Non-exclusive",
    ),
    (
        "Pre-training large language models on causal next-token prediction objectives optimizes the negative log-likelihood "
        "of the target token given preceding context tokens. Layer normalization applied prior to residual blocks (Pre-LN) "
        "ensures stable gradient flow throughout deep Transformer networks.",
        "Language Modeling Principles",
        "Educational Public Domain",
    ),
]

REFERENCE_SOFTWARE_ENGINEERING = [
    (
        "In Python, decorators provide a transparent way to wrap functions and methods to extend or modify their behavior. "
        "Using functools.wraps preserves the original function name, docstrings, and signature metadata across wrapped invocations.",
        "Python Software Foundation Documentation",
        "PSF License",
    ),
    (
        "def binary_search(array: list[int], target: int) -> int:\n"
        "    low, high = 0, len(array) - 1\n"
        "    while low <= high:\n"
        "        mid = (low + high) // 2\n"
        "        if array[mid] == target:\n"
        "            return mid\n"
        "        elif array[mid] < target:\n"
        "            low = mid + 1\n"
        "        else:\n"
        "            high = mid - 1\n"
        "    return -1\n",
        "Algorithms & Data Structures",
        "MIT License",
    ),
    (
        "Continuous integration (CI) is the practice of automating the integration of code changes from multiple contributors "
        "into a single software project. Automated tests, linting, and build verification ensure code quality before merging.",
        "Software Engineering Best Practices",
        "Educational Public Domain",
    ),
    (
        "class LRUCache:\n"
        "    def __init__(self, capacity: int):\n"
        "        self.capacity = capacity\n"
        "        self.cache = {}\n"
        "        self.order = []\n"
        "    def get(self, key):\n"
        "        if key in self.cache:\n"
        "            self.order.remove(key)\n"
        "            self.order.append(key)\n"
        "            return self.cache[key]\n"
        "        return -1\n",
        "Classic Systems Design Patterns",
        "MIT License",
    ),
    (
        "Git is a distributed version control system designed to track changes in source code during software development. "
        "Atomic commits, feature branches, and pull request reviews maintain repository integrity and auditability.",
        "Git Documentation",
        "GPLv2 / MIT docs",
    ),
]


class CuratedCorpus:
    """Manages multi-domain text corpora with deduplication, mixture sampling, and splitting."""

    def __init__(self, seed: int = 42):
        self.seed = seed
        self.rng = random.Random(seed)
        self.documents: List[CorpusDocument] = []
        self._seen_hashes: set[str] = set()

    def add_document(self, text: str, domain: str, source: str, license_info: str) -> bool:
        """Add a document if it is unique (after cleaning and hashing). Returns True if added."""
        clean_text = self.clean_text(text)
        if not clean_text:
            return False

        doc_hash = hashlib.sha256(clean_text.encode("utf-8")).hexdigest()
        if doc_hash in self._seen_hashes:
            return False

        self._seen_hashes.add(doc_hash)
        self.documents.append(
            CorpusDocument(
                text=clean_text,
                domain=domain,
                source=source,
                license=license_info,
            )
        )
        return True

    @staticmethod
    def clean_text(text: str) -> str:
        """Clean text by normalizing whitespace while preserving newlines and structure."""
        text = text.strip()
        # Remove non-printable control characters except standard tabs and newlines
        cleaned_chars = [c for c in text if c in "\t\n\r" or ord(c) >= 32]
        return "".join(cleaned_chars)

    def load_curated_reference_data(self) -> None:
        """Load default reference documents across the three target domains."""
        for text, src, lic in REFERENCE_GENERAL_ENGLISH:
            self.add_document(text, "general_english", src, lic)
        for text, src, lic in REFERENCE_AI_ML:
            self.add_document(text, "ai_ml", src, lic)
        for text, src, lic in REFERENCE_SOFTWARE_ENGINEERING:
            self.add_document(text, "software_engineering", src, lic)

    def sample_mixture(
        self,
        total_samples: int = 100,
        weights: Tuple[float, float, float] = (0.60, 0.20, 0.20),
    ) -> List[str]:
        """Sample texts respecting the target proportions (60% English, 20% AI/ML, 20% SE)."""
        domain_buckets: Dict[str, List[str]] = {
            "general_english": [],
            "ai_ml": [],
            "software_engineering": [],
        }
        for doc in self.documents:
            if doc.domain in domain_buckets:
                domain_buckets[doc.domain].append(doc.text)

        w_eng, w_aiml, w_se = weights
        n_eng = int(round(total_samples * w_eng))
        n_aiml = int(round(total_samples * w_aiml))
        n_se = total_samples - n_eng - n_aiml

        sampled: List[str] = []
        if domain_buckets["general_english"]:
            sampled.extend(self.rng.choices(domain_buckets["general_english"], k=n_eng))
        if domain_buckets["ai_ml"]:
            sampled.extend(self.rng.choices(domain_buckets["ai_ml"], k=n_aiml))
        if domain_buckets["software_engineering"]:
            sampled.extend(self.rng.choices(domain_buckets["software_engineering"], k=n_se))

        self.rng.shuffle(sampled)
        return sampled

    def train_val_split(
        self,
        samples: List[str],
        train_ratio: float = 0.9,
    ) -> Tuple[List[str], List[str]]:
        """Split sampled texts into train and validation partitions."""
        shuffled = list(samples)
        self.rng.shuffle(shuffled)
        n_train = int(len(shuffled) * train_ratio)
        return shuffled[:n_train], shuffled[n_train:]

    def get_source_manifest(self) -> List[Dict[str, str]]:
        """Return full metadata and license manifest for all unique documents."""
        return [
            {
                "domain": doc.domain,
                "source": doc.source,
                "license": doc.license,
                "length_chars": len(doc.text),
            }
            for doc in self.documents
        ]

