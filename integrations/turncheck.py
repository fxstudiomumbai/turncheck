"""Run the shared Node.js checker against Python dictionaries or SDK models."""
import json
from pathlib import Path
import subprocess


def inspect_request(payload, *, request=False):
    """Return a diagnostics dictionary. Requires Node.js 20+ on PATH."""
    def convert(obj):
        return obj.model_dump(mode="json", exclude_none=True)

    cmd = ["node", str(Path(__file__).resolve().parents[1] / "cli.cjs")]
    if request:
        cmd.append("--request")
    result = subprocess.run(cmd, input=json.dumps(payload, default=convert, allow_nan=False),
                            capture_output=True, encoding="utf-8", timeout=20)
    if result.returncode not in (0, 1):
        raise RuntimeError("Unable to run Turncheck")
    return json.loads(result.stdout)
