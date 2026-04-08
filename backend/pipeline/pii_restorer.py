"""Stage 6 – PII Restorer: substitutes placeholders back with originals"""

import json
from typing import Dict


class PIIRestorer:

    def restore(self, structured_json: Dict, pii_mapping: Dict[str, str]) -> Dict:
        """Replace all placeholders in the JSON with their original values."""
        s = json.dumps(structured_json)
        for placeholder, original in pii_mapping.items():
            s = s.replace(placeholder, original)
        return json.loads(s)
