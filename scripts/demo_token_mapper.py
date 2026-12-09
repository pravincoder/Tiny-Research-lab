#!/usr/bin/env python3
"""Demonstration and test run of token_mapper utilities.

Shows:
1. How 256 raw bytes map to printable Unicode characters.
2. Original characters vs their Unicode codepoints.
3. Raw UTF-8 bytes vs mapped visual Unicode codepoints.
4. Detailed character-by-character breakdown (char -> Unicode codepoint -> UTF-8 bytes -> mapped Unicode).
5. Lossless bijection roundtrip verification.
"""

import sys
import os

# Add src to Python path
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "src")))

from tinylm.tokenizer.token_mapper import bytes_to_unicode, unicode_to_bytes, format_token_bytes


def codepoints_str(text: str) -> str:
    """Return space-separated Unicode codepoints for a string (e.g. U+0048 U+0069)."""
    return " ".join(f"U+{ord(c):04X}" for c in text)


def main():
    b2u = bytes_to_unicode()
    u2b = unicode_to_bytes()

    print("=" * 80)
    print("1. SPECIAL BYTE-TO-UNICODE VISUAL MAPPINGS (Whitespace & Control Bytes)")
    print("=" * 80)
    
    special_bytes = [
        (0, "0x00", "Null byte (\\x00)"),
        (9, "0x09", "Tab (\\t)"),
        (10, "0x0A", "Newline (\\n)"),
        (13, "0x0D", "Carriage return (\\r)"),
        (32, "0x20", "Space (' ')"),
    ]

    for b, hex_val, desc in special_bytes:
        mapped_char = b2u[b]
        unicode_codepoint = f"U+{ord(mapped_char):04X}"
        print(f"Byte {b:3d} ({hex_val}) | {desc:25s} -> Mapped char: '{mapped_char}' ({unicode_codepoint})")

    print("\n" + "=" * 80)
    print("2. ORIGINAL UNICODE CODEPOINTS VS. MAPPED TO-BYTE UNICODE CODEPOINTS")
    print("=" * 80)

    sample_texts = [
        " Hello world!",
        "def train():\n    return loss\n",
        "café résumé",
        "AI 🚀 2026",
    ]

    for text in sample_texts:
        raw_bytes = text.encode("utf-8")
        visual_repr = "".join(b2u[b] for b in raw_bytes)
        
        orig_cps = codepoints_str(text)
        mapped_cps = codepoints_str(visual_repr)

        print(f"\nOriginal text      : {text!r}")
        print(f"  └─ Original Unicode : {orig_cps}")
        print(f"  └─ Raw UTF-8 bytes  : {list(raw_bytes)}")
        print(f"Mapped visual text : '{visual_repr}'")
        print(f"  └─ Mapped Unicode   : {mapped_cps}")
        
        # Test inverse reconstruction
        reconstructed_bytes = bytes([u2b[c] for c in visual_repr])
        reconstructed_text = reconstructed_bytes.decode("utf-8")
        assert reconstructed_text == text, "Roundtrip failed!"
        print(f"Reconstructed      : {reconstructed_text!r}  ✓ (Exact match)")

    print("\n" + "=" * 80)
    print("3. CHARACTER-BY-CHARACTER DEEP DIVE: 'café 🚀\\n'")
    print("=" * 80)
    print(f"{'Char':<6} | {'Original Codepoint':<18} | {'UTF-8 Bytes (Hex)':<18} | {'Mapped Char':<12} | {'Mapped Codepoint'}")
    print("-" * 80)

    deep_dive_text = "café 🚀\n"
    for char in deep_dive_text:
        char_bytes = char.encode("utf-8")
        orig_cp = f"U+{ord(char):04X}"
        bytes_hex = " ".join(f"0x{b:02X}" for b in char_bytes)
        
        # Displayable char representation
        display_char = repr(char) if char in ("\n", " ") else char
        
        # Mapped representations
        mapped_chars = "".join(b2u[b] for b in char_bytes)
        mapped_cps = " ".join(f"U+{ord(c):04X}" for c in mapped_chars)
        
        print(f"{display_char:<6} | {orig_cp:<18} | {bytes_hex:<18} | {mapped_chars:<12} | {mapped_cps}")

    print("\n" + "=" * 80)
    print("4. FULL 256-BYTE BIJECTION VERIFICATION")
    print("=" * 80)
    
    all_256_bytes = bytes(range(256))
    mapped_unicode = "".join(b2u[b] for b in all_256_bytes)
    recovered_bytes = bytes([u2b[c] for c in mapped_unicode])
    
    assert len(b2u) == 256, f"Expected 256 mappings, got {len(b2u)}"
    assert len(u2b) == 256, f"Expected 256 inverse mappings, got {len(u2b)}"
    assert all_256_bytes == recovered_bytes, "256-byte roundtrip failed!"
    print(f"Total mapped bytes: {len(b2u)}/256")
    print(f"All 256 byte values roundtrip perfectly with zero collisions! ✓")


if __name__ == "__main__":
    main()
