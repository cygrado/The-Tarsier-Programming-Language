# Tarsier Language IDE (Web)

A simple local web IDE for your existing Tarsier compiler. The browser provides the editor; Flask runs `trs.exe` locally.

## Requirements
- Windows 10/11
- Python 3.9 or newer (`py --version`)
- Existing `trs.exe` built from your Flex 2.5.4 lexer and YACC grammar

## Setup
1. Extract this folder.
2. Copy your working `trs.exe` into `workspace`.
3. Copy `sample_input.txt` and any `.trs` files needed by `gamit` into `workspace`.
4. Double-click `start_ide.bat`.
5. Open `http://127.0.0.1:5000` in Chrome or Edge.

## Use
- New: create a source file.
- Open: open a file already in `workspace`.
- Save: save the current editor contents.
- Compile & Convert: the backend starts `trs.exe`, selects `L` (Load), supplies the source filename, then selects `B` (binary/hex conversion).
- The Compiler tab shows the console transcript.
- MIPS64 shows the generated `.s` file.
- Binary / HEX shows `.lst` and `.hex`.

## Important compiler-menu integration note
The current bridge assumes the console interaction is:
```
L
sample_input.txt
B
E
```
This follows the menu options observed in your compiler and the fact that selecting `B` previously generated `.s`, `.lst`, and `.hex`. If your compiler asks for an additional filename, confirmation, or another menu choice, edit `menu_input` in `app.py` to match the exact prompts.

The IDE does not regenerate your lexer/parser. Keep using your Flex 2.5.4/YACC build:
```
flex l7.l
yacc -d y7.y
gcc lex.yy.c y7.tab.c -o trs.exe
```
Do not add `-lfl` for the current MinGW setup described in the project notes.

## Configure paths
By default, the server expects `workspace\\trs.exe`.
If you prefer another location, set environment variables before starting:
```
set TARSIER_EXE=C:\path\to\trs.exe
set TARSIER_PROJECT_DIR=C:\path\to\TarsierProject
python app.py
```

## Security
This server binds only to `127.0.0.1`, so it is intended for use on your own computer. Do not expose it to the public internet without adding authentication and stronger file-access controls.

## macOS with Docker Desktop

Start Docker Desktop and run these commands from the project directory.

```sh
docker build --platform linux/386 -t tarsier-compiler - < Dockerfile.compiler
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/python app.py
```

Open http://127.0.0.1:5000. Keep Docker running during compilation.
The IDE runs the bundled
`workspace/trs.exe` in a disposable container with networking disabled
and read/write access to the workspace. Only use a trusted compiler.
