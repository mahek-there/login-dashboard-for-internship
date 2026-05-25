"""
Centralized pattern registration for PII masking.
"""

from typing import List, Dict, Optional
from dataclasses import dataclass

@dataclass
class PatternDefinition:
    name: str
    pattern: str
    type: str  # 'regex', 'spacy', 'phrase'
    purpose: str
    example: str

class PatternRegistry:
    def __init__(self):
        self._patterns: List[PatternDefinition] = []
        self._load_defaults()

    def _load_defaults(self):
        # ── REGEX PATTERNS ───────────────────────────────────────────
        self.add_pattern(PatternDefinition(
            name="PAN",
            pattern=r"\b[A-Z]{5}[0-9]{4}[A-Z]\b",
            type="regex",
            purpose="Indian Permanent Account Number",
            example="ABCDE1234F"
        ))
        self.add_pattern(PatternDefinition(
            name="TAN",
            pattern=r"\b[A-Z]{4}[0-9]{5}[A-Z]\b",
            type="regex",
            purpose="Tax Deduction Account Number",
            example="ABCD12345E"
        ))
        self.add_pattern(PatternDefinition(
            name="GSTIN",
            pattern=r"\b[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]\b",
            type="regex",
            purpose="Goods and Services Tax Identification Number",
            example="27AAAAA1234A1Z5"
        ))
        self.add_pattern(PatternDefinition(
            name="AADHAAR",
            pattern=r"\b[0-9]{4}\s[0-9]{4}\s[0-9]{4}\b",
            type="regex",
            purpose="Indian UIDAI Aadhaar Number",
            example="1234 5678 9012"
        ))
        self.add_pattern(PatternDefinition(
            name="INVOICE",
            pattern=r"\b(?:INV|INVOICE|Bill|BL)[-/]?\d{4,12}\b",
            type="regex",
            purpose="Invoice or Billing Identifiers",
            example="INV-2024-001"
        ))
        self.add_pattern(PatternDefinition(
            name="PHONE",
            pattern=r"\b(?:\+91|0)?[6-9]\d{9}\b",
            type="regex",
            purpose="Indian Mobile Numbers",
            example="+919876543210"
        ))
        self.add_pattern(PatternDefinition(
            name="EMAIL",
            pattern=r"\b[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}\b",
            type="regex",
            purpose="Email Addresses",
            example="support@sap.com"
        ))
        self.add_pattern(PatternDefinition(
            name="NAME_PREFIX",
            pattern=r"\b(?:Mr\.|Mrs\.|Ms\.|Dr\.|M/s\.?)\s+[A-Z][a-z]+(?:\s+[A-Z][a-z]+)*",
            type="regex",
            purpose="Common name prefixes to identify possible person names",
            example="Mr. Rakesh Sharma"
        ))

        # ── SPACY MODELS/RULES ────────────────────────────────────────
        self.add_pattern(PatternDefinition(
            name="PERSON",
            pattern="PERSON",
            type="spacy",
            purpose="spaCy NER for Person detection",
            example="Satya Nadella"
        ))
        self.add_pattern(PatternDefinition(
            name="ORG",
            pattern="ORG",
            type="spacy",
            purpose="spaCy NER for Organization detection",
            example="Reliance Industries"
        ))

    def add_pattern(self, definition: PatternDefinition):
        self._patterns.append(definition)

    def get_patterns_by_type(self, ptype: str) -> List[PatternDefinition]:
        return [p for p in self._patterns if p.type == ptype]

    def get_all(self) -> List[PatternDefinition]:
        return self._patterns

# Global registry instance
registry = PatternRegistry()
