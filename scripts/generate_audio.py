#!/usr/bin/env python3
"""Generate Spanish MP3 audios for ROI-AI via ElevenLabs (eleven_v4 + Fenix voice).

Reads ELEVENLABS_API_KEY, ELEVENLABS_VOICE_ID, ELEVENLABS_MODEL_ID from
local .env, environment, or fallback ../europa-fenix-ninja/.env.
"""

from __future__ import annotations

import argparse
import json
import os
import re
import sys
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
AUDIO_DATA_JS = ROOT / "js/audio-data.js"
OUT_DIR = ROOT / "audio"
ENV_FILES = [ROOT / ".env", ROOT.parent / "europa-fenix-ninja/.env"]


def load_dotenv(path: Path) -> None:
    if not path.exists():
        return
    for line in path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))


def extract_scripts(js_path: Path) -> list[tuple[str, str]]:
    text = js_path.read_text(encoding="utf-8")
    pattern = re.compile(
        r"src:\s*'audio/([^']+\.mp3)'.*?script:\s*\n?\s*'((?:\\.|[^'\\])*)'",
        re.DOTALL,
    )
    items: list[tuple[str, str]] = []
    for m in pattern.finditer(text):
        filename = m.group(1)
        script = m.group(2).replace("\\'", "'")
        items.append((filename, script))
    return items


def synthesize(api_key: str, voice_id: str, model_id: str, text: str) -> tuple[bytes, dict[str, str]]:
    url = f"https://api.elevenlabs.io/v1/text-to-speech/{voice_id}?output_format=mp3_44100_128"
    voice_settings: dict[str, object] = {
        "stability": 0.50,
        "similarity_boost": 0.78,
    }
    payload = json.dumps(
        {
            "text": text,
            "model_id": model_id,
            "language_code": "es",
            "voice_settings": voice_settings,
        }
    ).encode("utf-8")
    req = urllib.request.Request(
        url,
        data=payload,
        headers={
            "xi-api-key": api_key,
            "Content-Type": "application/json",
            "Accept": "audio/mpeg",
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=90) as resp:
        headers = {k.lower(): v for k, v in resp.headers.items()}
        return resp.read(), headers


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--force", action="store_true", help="Regenerate existing MP3 files")
    parser.add_argument("--only", type=str, help="Substring filter on filename")
    args = parser.parse_args()

    for env_path in ENV_FILES:
        load_dotenv(env_path)

    api_key = os.environ.get("ELEVENLABS_API_KEY", "").strip()
    voice_id = os.environ.get("ELEVENLABS_VOICE_ID", "go2sPdhRA6jSLdwGHf8d").strip()
    model_id = os.environ.get("ELEVENLABS_MODEL_ID", "eleven_v4").strip()

    if not api_key:
        print("ERROR: ELEVENLABS_API_KEY not found", file=sys.stderr)
        return 1

    scripts = extract_scripts(AUDIO_DATA_JS)
    if args.only:
        scripts = [s for s in scripts if args.only in s[0]]

    if not scripts:
        print("ERROR: No scripts extracted from js/audio-data.js", file=sys.stderr)
        return 1

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    total_chars = sum(len(s[1]) for s in scripts)
    print(f"Generating {len(scripts)} audios ({total_chars:,} chars, model={model_id}, voice={voice_id})")

    from concurrent.futures import ThreadPoolExecutor, as_completed
    import time

    pending = []
    for filename, script in scripts:
        out_path = OUT_DIR / filename
        if out_path.exists() and out_path.stat().st_size > 1024 and not args.force:
            print(f"  [SKIP] {filename} ({out_path.stat().st_size // 1024} KB)")
        else:
            pending.append((filename, script, out_path))

    def worker(item):
        filename, script, out_path = item
        for attempt in range(3):
            try:
                audio_bytes, headers = synthesize(api_key, voice_id, model_id, script)
                out_path.write_bytes(audio_bytes)
                char_cost = int(headers.get("character-cost", "0") or 0)
                return filename, len(audio_bytes) // 1024, char_cost, None
            except urllib.error.HTTPError as e:
                if e.code == 429 and attempt < 2:
                    time.sleep(2 * (attempt + 1))
                    continue
                err_body = e.read().decode("utf-8", errors="replace")
                return filename, 0, 0, f"HTTP {e.code} -> {err_body[:200]}"
            except Exception as exc:
                if attempt < 2:
                    time.sleep(1.5)
                    continue
                return filename, 0, 0, str(exc)
        return filename, 0, 0, "max retries"

    cost_sum = 0
    errors = 0
    with ThreadPoolExecutor(max_workers=3) as pool:
        futs = [pool.submit(worker, it) for it in pending]
        for fut in as_completed(futs):
            fn, kb, cc, err = fut.result()
            if err:
                print(f"  [ERR]  {fn}: {err}", file=sys.stderr)
                errors += 1
            else:
                cost_sum += cc
                print(f"  [OK]   {fn} ({kb} KB, cost={cc})", flush=True)

    print(f"Done! Total ElevenLabs character-cost reported: {cost_sum:,} (errors={errors})")
    return 1 if errors else 0


if __name__ == "__main__":
    raise SystemExit(main())
