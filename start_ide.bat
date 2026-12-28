@echo off
setlocal
pushd "%~dp0"
if not exist "app.py" goto folder
if not exist "requirements.txt" goto folder
set "VENV_PY=.venv\Scripts\python.exe"
if exist "%VENV_PY%" goto check
if exist ".venv\." goto broken

py -3 -c "import sys; sys.exit(sys.version_info < (3,9))" >nul 2>&1
if not errorlevel 1 goto launcher
python -c "import sys; sys.exit(sys.version_info < (3,9))" >nul 2>&1
if errorlevel 1 goto missing
python -m venv .venv
goto created

:launcher
py -3 -m venv .venv
:created
if errorlevel 1 goto createfailed
:check
"%VENV_PY%" -c "import sys; sys.exit(sys.version_info < (3,9) or sys.prefix == sys.base_prefix)"
if errorlevel 1 goto broken
"%VENV_PY%" -m pip install -r requirements.txt
if errorlevel 1 goto dependencies

:run
echo When the server starts, open http://127.0.0.1:5000 in your browser.
"%VENV_PY%" app.py
if errorlevel 1 goto failed
popd
exit /b 0

:folder
echo Extract the full project into a writable folder before running start_ide.bat.
goto failed
:missing
echo Install Python 3.9 or newer from python.org, enable Add Python to PATH, then retry.
goto failed
:broken
echo This .venv is unusable. Rename it to .venv-old and run this launcher again.
goto failed
:createfailed
echo Could not create .venv. Check folder permissions and Python installation.
goto failed
:dependencies
echo Could not install requirements. Check your internet connection and the pip error above.
:failed
pause
exit /b 1
