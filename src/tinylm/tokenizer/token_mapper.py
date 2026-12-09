"""Byte-to-Unicode mapping utilities for byte-level BPE.

Implements the reversible byte-to-unicode character mapping (GPT-2 style).
Every byte (0..255) is mapped to a printable Unicode character so that token
strings can be displayed, debugged, and printed without unprintable control
characters or broken multi-byte sequences.
"""

from typing import Dict


def bytes_to_unicode() -> Dict[int, str]:
    """Return a dictionary mapping raw byte values (0..255) to printable Unicode strings.

    Non-printable control characters, whitespace, and special ranges are mapped
    to dedicated Unicode ranges (offset by 256) so every byte is visually distinct
    and 1-to-1 reversible.
    """
    # Printable ASCII ranges and Latin-1 supplement characters
    bs = (
        list(range(ord("!"), ord("~") + 1))
        + list(range(ord("¡"), ord("¬") + 1))
        + list(range(ord("®"), ord("ÿ") + 1))
    )
    cs = bs[:]
    n = 0
    for b in range(256):
        if b not in bs:
            bs.append(b)
            cs.append(256 + n)
            n += 1
    return {b: chr(c) for b, c in zip(bs, cs)}


def unicode_to_bytes() -> Dict[str, int]:
    """Return the inverse mapping from Unicode characters back to raw byte values."""
    b2u = bytes_to_unicode()
    return {u: b for b, u in b2u.items()}


def format_token_bytes(token_bytes: bytes) -> str:
    """Format raw token bytes as a human-readable string.

    Decodes UTF-8 if valid; otherwise displays escaped hex or byte-to-unicode chars.
    """
    try:
        return token_bytes.decode("utf-8")
    except UnicodeDecodeError:
        b2u = bytes_to_unicode()
        return "".join(b2u.get(b, f"\\x{b:02x}") for b in token_bytes)

