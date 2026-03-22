#!/usr/bin/env python3

import os
import signal
import subprocess
import sys
import time
import urllib.error
import urllib.request
import webbrowser
from pathlib import Path


ROOT = Path(__file__).resolve().parent
PORT = int(os.environ.get("PORT", "8000"))
HOST = os.environ.get("HOST", "127.0.0.1")
READY_HOST = "127.0.0.1" if HOST in {"0.0.0.0", "::"} else HOST
URL = f"http://{READY_HOST}:{PORT}"


def wait_for_server(process: subprocess.Popen, url: str, timeout_seconds: float = 20.0) -> bool:
    deadline = time.time() + timeout_seconds
    while time.time() < deadline:
        if process.poll() is not None:
            return False
        try:
            with urllib.request.urlopen(url, timeout=1.5) as response:
                if 200 <= response.status < 500:
                    return True
        except (urllib.error.URLError, TimeoutError):
            time.sleep(0.25)
    return False


def main() -> int:
    process = subprocess.Popen(
        ["npm", "start"],
        cwd=ROOT,
    )

    try:
        if not wait_for_server(process, URL):
            if process.poll() is None:
                print(f"Server did not become ready at {URL}", file=sys.stderr)
                process.terminate()
                process.wait(timeout=5)
                return 1
            return process.returncode or 1

        print(f"Mapr running at {URL}")
        webbrowser.open(URL)

        def handle_signal(signum, _frame):
            process.terminate()

        signal.signal(signal.SIGINT, handle_signal)
        signal.signal(signal.SIGTERM, handle_signal)

        return process.wait()
    except KeyboardInterrupt:
        process.terminate()
        return process.wait(timeout=5)
    finally:
        if process.poll() is None:
            process.terminate()
            try:
                process.wait(timeout=5)
            except subprocess.TimeoutExpired:
                process.kill()


if __name__ == "__main__":
    raise SystemExit(main())
