@echo off
echo.
echo  =====================================================
echo   SAP FinTech AI Chatbot
echo   API Mode: MOCK  (edit backend\config.py to change)
echo  =====================================================
echo.
echo  Starting Flask server on http://localhost:5000
echo  Press Ctrl+C to stop.
echo.
cd /d "%~dp0backend"
python app.py
pause
