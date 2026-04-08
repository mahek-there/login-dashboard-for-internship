"""
Stage 2 – PII Detection & Masking Engine
=========================================
Uses spaCy NER (when available) + regex patterns for:
  PAN, TAN, GSTIN, Aadhaar, Invoice IDs, Phone, Email, Names
"""

import re
from typing import Tuple, Dict

try:
    import spacy
    _SPACY_AVAILABLE = True
except ImportError:
    _SPACY_AVAILABLE = False


class PIIEngine:

    PATTERNS = {
        "PAN":     r"\b[A-Z]{5}[0-9]{4}[A-Z]\b",
        "TAN":     r"\b[A-Z]{4}[0-9]{5}[A-Z]\b",
        "GSTIN":   r"\b[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]\b",
        "AADHAAR": r"\b[0-9]{4}\s[0-9]{4}\s[0-9]{4}\b",
        "INVOICE": r"\b(?:INV|INVOICE|Bill|BL)[-/]?\d{4,12}\b",
        "PHONE":   r"\b(?:\+91|0)?[6-9]\d{9}\b",
        "EMAIL":   r"\b[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}\b",
        "NAME_PREFIX": r"\b(?:Mr\.|Mrs\.|Ms\.|Dr\.|M/s\.?)\s+[A-Z][a-z]+(?:\s+[A-Z][a-z]+)*",
    }

    def __init__(self):
        self._nlp = None
        self._load_spacy()

    def _load_spacy(self):
        if _SPACY_AVAILABLE:
            try:
                self._nlp = spacy.load("en_core_web_sm")
            except OSError:
                pass  # Will use regex fallback only

    # ── Public API ────────────────────────────────────────────────

    def mask_pii(self, text: str) -> Tuple[str, Dict[str, str]]:
        """Returns (anonymised_text, mapping {placeholder: original})."""
        counter: Dict[str, int] = {}
        mapping: Dict[str, str] = {}
        result = text

        # 1. Regex-based (high precision)
        for entity_type, pattern in self.PATTERNS.items():
            result, mapping = self._replace_regex(result, pattern, entity_type, counter, mapping)

        # 2. spaCy NER for PERSON / ORG
        if self._nlp:
            result, mapping = self._apply_ner(result, counter, mapping)

        return result, mapping

    def entity_summary(self, mapping: Dict) -> Dict[str, int]:
        summary: Dict[str, int] = {}
        for ph in mapping:
            etype = ph.strip("[]").split("_")[0]
            summary[etype] = summary.get(etype, 0) + 1
        return summary

    # ── Internal ──────────────────────────────────────────────────

    def _make_placeholder(self, entity_type: str, original: str,
                          counter: Dict, mapping: Dict) -> str:
        # Reuse if already seen
        for ph, val in mapping.items():
            if val == original:
                return ph
        counter[entity_type] = counter.get(entity_type, 0) + 1
        ph = f"[{entity_type}_{counter[entity_type]:04d}]"
        mapping[ph] = original
        return ph

    def _replace_regex(self, text, pattern, etype, counter, mapping):
        for match in reversed(list(re.finditer(pattern, text, re.IGNORECASE))):
            original = match.group()
            ph = self._make_placeholder(etype, original, counter, mapping)
            text = text[: match.start()] + ph + text[match.end() :]
        return text, mapping

    def _apply_ner(self, text, counter, mapping):
        doc = self._nlp(text)
        entities = sorted(
            [(e.start_char, e.end_char, e.text) for e in doc.ents if e.label_ in ("PERSON", "ORG")],
            key=lambda x: x[0], reverse=True
        )
        for start, end, original in entities:
            ph = self._make_placeholder("NAME", original, counter, mapping)
            text = text[:start] + ph + text[end:]
        return text, mapping
