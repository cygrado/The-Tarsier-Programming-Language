import os, subprocess, threading
from pathlib import Path
from flask import Flask, jsonify, render_template, request

BASE = Path(__file__).resolve().parent
PROJECT_DIR = Path(os.environ.get("TARSIER_PROJECT_DIR", BASE / "workspace")).resolve()
TRS_EXE = Path(os.environ.get("TARSIER_EXE", PROJECT_DIR / "trs.exe")).resolve()
TIMEOUT = int(os.environ.get("TARSIER_TIMEOUT", "45"))
LOCK = threading.Lock()

app = Flask(__name__)
PROJECT_DIR.mkdir(parents=True, exist_ok=True)

ALLOWED_EXTENSIONS = {".txt", ".trs", ".s", ".lst", ".hex", ".asm"}

def safe_path(name):
    name = (name or "").replace("\\", "/")
    p = (PROJECT_DIR / name).resolve()
    if PROJECT_DIR not in p.parents and p != PROJECT_DIR:
        raise ValueError("Invalid file path.")
    if p.suffix.lower() not in ALLOWED_EXTENSIONS:
        raise ValueError("Unsupported file type.")
    return p

def read_text(path):
    return path.read_text(encoding="utf-8", errors="replace")

@app.get("/")
def home():
    return render_template("index.html")

@app.get("/api/files")
def list_files():
    items = []
    for p in sorted(PROJECT_DIR.iterdir()):
        if p.is_file() and p.suffix.lower() in ALLOWED_EXTENSIONS:
            items.append({"name": p.name, "size": p.stat().st_size})
    return jsonify(items)

@app.get("/api/file")
def get_file():
    try:
        p = safe_path(request.args.get("name"))
        if not p.is_file():
            return jsonify(error="File not found."), 404
        return jsonify(name=p.name, content=read_text(p))
    except ValueError as e:
        return jsonify(error=str(e)), 400

@app.post("/api/file")
def save_file():
    data = request.get_json(force=True)
    try:
        p = safe_path(data.get("name"))
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(data.get("content", ""), encoding="utf-8")
        return jsonify(ok=True, name=p.name)
    except ValueError as e:
        return jsonify(error=str(e)), 400

@app.post("/api/compile")
def compile_source():
    data = request.get_json(force=True)
    source_name = data.get("name", "sample_input.txt")
    try:
        source = safe_path(source_name)
        if not source.is_file():
            return jsonify(error="Save the source file before compiling."), 400
        if not TRS_EXE.is_file():
            return jsonify(error=f"Compiler not found: {TRS_EXE}. Set TARSIER_EXE or copy trs.exe into workspace."), 400

        # Existing Tarsier console menu: L = Load a file, B = binary/hex conversion.
        # The B operation in the user's current compiler produced .s, .lst and .hex.
        # If your menu asks for extra input, adjust this sequence in app.py.
        menu_input = f"L\n{source.name}\nB\nE\n"
        with LOCK:
            result = subprocess.run(
                [str(TRS_EXE)],
                input=menu_input,
                text=True,
                cwd=str(PROJECT_DIR),
                capture_output=True,
                timeout=TIMEOUT,
                errors="replace"
            )

        outputs = {}
        for ext in (".s", ".lst", ".hex"):
            p = PROJECT_DIR / (source.stem + ext)
            if p.is_file():
                outputs[p.name] = read_text(p)

        return jsonify(
            ok=(result.returncode == 0),
            returncode=result.returncode,
            stdout=result.stdout[-30000:],
            stderr=result.stderr[-10000:],
            outputs=outputs,
            note=("Generated output files are shown below." if outputs else
                  "No output files were detected. Check the compiler transcript. "
                  "The console menu may require a different input sequence.")
        )
    except subprocess.TimeoutExpired:
        return jsonify(error=f"Compiler exceeded {TIMEOUT} seconds. Increase TARSIER_TIMEOUT if needed."), 408
    except ValueError as e:
        return jsonify(error=str(e)), 400
    except Exception as e:
        return jsonify(error=str(e)), 500

if __name__ == "__main__":
    print("Tarsier Web IDE starting...")
    print(f"Workspace: {PROJECT_DIR}")
    print(f"Compiler:  {TRS_EXE}")
    app.run(host="127.0.0.1", port=5000, debug=False)
