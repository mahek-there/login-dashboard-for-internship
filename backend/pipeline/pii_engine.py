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


import re
from typing import Tuple, Dict
import sys
import os

# Add parent directory to path to allow importing from config (when running app.py)
sys.path.append(os.path.join(os.path.dirname(__file__), ".."))
from config.patterns import registry

try:
    import spacy
    _SPACY_AVAILABLE = True
except ImportError:
    _SPACY_AVAILABLE = False


class PIIEngine:

    def __init__(self):
        self._nlp = None
        self._load_spacy()

    def _load_spacy(self):
        if _SPACY_AVAILABLE:
            try:
                # In a real app we'd load model from config
                import config
                model_name = getattr(config, "SPACY_MODEL", "en_core_web_sm")
                self._nlp = spacy.load(model_name)
            except OSError:
                pass  # Will use regex fallback only

    # ── Public API ────────────────────────────────────────────────

    def mask_pii(self, text: str) -> Tuple[str, Dict[str, str]]:
        """Returns (anonymised_text, mapping {placeholder: original})."""
        counter: Dict[str, int] = {}
        mapping: Dict[str, str] = {}
        result = text

        # 1. Regex-based patterns from Registry
        regex_patterns = registry.get_patterns_by_type("regex")
        for pdef in regex_patterns:
            result, mapping = self._replace_regex(result, pdef.pattern, pdef.name, counter, mapping)

        # 2. spaCy NER (PERSON / ORG etc.) from Registry
        if self._nlp:
            spacy_entities = [p.pattern for p in registry.get_patterns_by_type("spacy")]
            result, mapping = self._apply_ner(result, spacy_entities, counter, mapping)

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

    def _apply_ner(self, text, allowed_labels, counter, mapping):
        doc = self._nlp(text)
        # Filter by allowed labels from registry
        entities = sorted(
            [(e.start_char, e.end_char, e.text, e.label_) 
             for e in doc.ents if e.label_ in allowed_labels],
            key=lambda x: x[0], reverse=True
        )
        for start, end, original, label in entities:
            # Normalize label for placeholder (e.g. PERSON -> NAME)
            placeholder_type = "NAME" if label == "PERSON" else label
            ph = self._make_placeholder(placeholder_type, original, counter, mapping)
            text = text[:start] + ph + text[end:]
        return text, mapping

