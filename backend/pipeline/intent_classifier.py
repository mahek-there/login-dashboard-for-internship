"""
Stage 4 – Intent Classifier
=============================
TF-IDF + Logistic Regression trained on a bootstrap dataset.
Rule-based overrides applied first for high-confidence cases.
"""

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline


class IntentClassifier:

    INTENTS = ["TDS_PROCESSING", "TCS_PROCESSING", "MIXED_FINANCIAL_STATEMENT", "GENERAL_QUERY"]

    _BOOTSTRAP = [
        # TDS
        ("PART-I TDS deduction 194A interest payment tax deducted at source", "TDS_PROCESSING"),
        ("194C contractor payment TDS deducted ZTDS_Header table", "TDS_PROCESSING"),
        ("form 16 TDS certificate salary deduction section 192", "TDS_PROCESSING"),
        ("TDS deducted bank interest 194A professional services 194J", "TDS_PROCESSING"),
        ("tax deducted source TAN TDS deposited challan", "TDS_PROCESSING"),
        # TCS
        ("PART-VI TCS collected timber sale scrap minerals 206C", "TCS_PROCESSING"),
        ("tax collected at source foreign remittance overseas transfer", "TCS_PROCESSING"),
        ("206C TCS on scrap 1 percent ZTCS_Header table", "TCS_PROCESSING"),
        ("TCS collected at source liquor alcohol forest produce", "TCS_PROCESSING"),
        ("tax collection at source e-commerce operator 206C(1H)", "TCS_PROCESSING"),
        # Mixed
        ("PART-I TDS PART-VI TCS annual statement 26AS income tax", "MIXED_FINANCIAL_STATEMENT"),
        ("form 26AS tax credit statement TDS TCS advance tax self assessment", "MIXED_FINANCIAL_STATEMENT"),
        ("annual financial year PAN TDS TCS both header items", "MIXED_FINANCIAL_STATEMENT"),
        # General
        ("how do I check my tax refund status ITR", "GENERAL_QUERY"),
        ("GST registration SAP configuration ABAP help desk", "GENERAL_QUERY"),
        ("what is the deadline for TDS return filing quarterly", "GENERAL_QUERY"),
        ("SAP FICO configuration chart of accounts", "GENERAL_QUERY"),
    ]

    def __init__(self):
        texts, labels = zip(*self._BOOTSTRAP)
        self._model = Pipeline([
            ("tfidf", TfidfVectorizer(ngram_range=(1, 2), max_features=800)),
            ("clf",   LogisticRegression(max_iter=1000, random_state=42)),
        ])
        self._model.fit(list(texts), list(labels))

    def classify(self, text: str) -> str:
        if not text.strip():
            return "GENERAL_QUERY"
        up = text.upper()
        has_tds = "PART-I" in up or " TDS " in up or "ZTDS" in up
        has_tcs = "PART-VI" in up or " TCS " in up or "ZTCS" in up
        if has_tds and has_tcs:
            return "MIXED_FINANCIAL_STATEMENT"
        if has_tds:
            return "TDS_PROCESSING"
        if has_tcs:
            return "TCS_PROCESSING"
        try:
            return self._model.predict([text])[0]
        except Exception:
            return "GENERAL_QUERY"

    def confidence(self, text: str) -> dict:
        try:
            proba = self._model.predict_proba([text])[0]
            return {c: round(float(p), 3) for c, p in zip(self._model.classes_, proba)}
        except Exception:
            return {i: 0.25 for i in self.INTENTS}
