import io
import re

try:
    import pdfplumber
    PDFPLUMBER_AVAILABLE = True
except ImportError:
    PDFPLUMBER_AVAILABLE = False

try:
    import pytesseract
    from PIL import Image
    TESSERACT_AVAILABLE = True
except ImportError:
    TESSERACT_AVAILABLE = False


class InputHandler:
    """Stage 1 – Input Processing: text / PDF / image → plain text"""

    def process_text(self, text: str) -> str:
        return self._normalize(text)

    def process_file(self, file, file_type: str = "text") -> str:
        file_bytes = file.read()
        fname = getattr(file, "filename", "")
        if file_type == "pdf" or fname.lower().endswith(".pdf"):
            return self._process_pdf(file_bytes)
        if file_type in ("image", "jpg", "jpeg", "png", "tiff") or any(
            fname.lower().endswith(e) for e in (".jpg", ".jpeg", ".png", ".tiff", ".bmp")
        ):
            return self._process_image(file_bytes)
        return self._normalize(file_bytes.decode("utf-8", errors="ignore"))

    # ── internal ──────────────────────────────────────────────────

    def _process_pdf(self, pdf_bytes: bytes) -> str:
        if not PDFPLUMBER_AVAILABLE:
            return "[PDF processing unavailable — install pdfplumber]"
        try:
            with pdfplumber.open(io.BytesIO(pdf_bytes)) as pdf:
                pages = [p.extract_text() or "" for p in pdf.pages]
            return self._normalize("\n".join(pages))
        except Exception as e:
            return f"PDF extraction error: {e}"

    def _process_image(self, image_bytes: bytes) -> str:
        if not TESSERACT_AVAILABLE:
            return "[OCR unavailable — install pytesseract + Tesseract]"
        try:
            img = Image.open(io.BytesIO(image_bytes))
            return self._normalize(pytesseract.image_to_string(img, config="--psm 6"))
        except Exception as e:
            return f"OCR error: {e}"

    def _normalize(self, text: str) -> str:
        text = text.replace("\r\n", "\n").replace("\r", "\n")
        lines = [l.strip() for l in text.split("\n")]
        out, prev_blank = [], False
        for line in lines:
            if not line:
                if not prev_blank:
                    out.append("")
                prev_blank = True
            else:
                out.append(line)
                prev_blank = False
        return "\n".join(out).strip()
