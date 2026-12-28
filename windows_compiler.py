"""Run the interactive Tarsier menu in a private Windows terminal."""
import re
import sys


def run_menu(terminal, commands):
    terminal.write(commands)
    chunks = []
    while True:
        try:
            chunk = terminal.read(4096)
        except EOFError:
            break
        if not chunk:
            break
        chunks.append(chunk)
    transcript = re.sub(r"\x1b\[[0-?]*[ -/]*[@-~]", "", "".join(chunks))
    return terminal.wait(), transcript


if __name__ == "__main__":
    from winpty import PtyProcess

    commands = sys.stdin.buffer.read().decode("utf-8")
    terminal = PtyProcess.spawn([sys.argv[1]], dimensions=(50, 160))
    try:
        status, output = run_menu(terminal, commands)
        sys.stdout.buffer.write(output.encode("utf-8"))
    finally:
        terminal.close(force=True)
    sys.exit(status)
