@echo off
echo.
echo  =====================================================
echo   SAP FinTech AI Chatbot — Setup
echo  =====================================================
echo.
echo  Installing Python dependencies...
cd /d "%~dp0backend"
pip install -r requirements.txt
echo.
echo  Downloading spaCy NLP model (12 MB)...
python -m spacy download en_core_web_sm
echo.
echo  =====================================================
echo   Setup complete! Run:  run.bat
echo  =====================================================
echo.
pause
