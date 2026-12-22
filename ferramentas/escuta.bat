@echo off
rem Abre a pagina de escuta dos sons (v0.17.0). Deixe esta janela aberta enquanto ouve; feche para parar.
cd /d "%~dp0\.."
start "" cmd /c "timeout /t 2 >nul & start http://127.0.0.1:8140/ferramentas/escuta.html"
python ferramentas\sons\sons.py servir
pause
