"""Generate neural-voice mp3 clips for every phrase in scripts/phrases.json.

Requires: pip install edge-tts   (uses Microsoft's online neural voices at BUILD time only;
the app itself plays the saved files offline).
Skips files that already exist, so re-running only adds new phrases.
"""
import asyncio
import json
import sys
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "audio"
VOICES = {"ur": "ur-PK-UzmaNeural", "en": "en-US-JennyNeural"}


async def gen(item, sem):
    path = OUT / f"{item['id']}.mp3"
    if path.exists() and path.stat().st_size > 0:
        return "skip"
    async with sem:
        for attempt in range(3):
            try:
                await edge_tts.Communicate(item["text"], VOICES[item["lang"]], rate="-5%").save(str(path))
                return "ok"
            except Exception as e:  # network hiccup: retry
                if attempt == 2:
                    print(f"FAILED {item['id']}: {e}", file=sys.stderr)
                    return "fail"
                await asyncio.sleep(1.5)


async def main():
    OUT.mkdir(parents=True, exist_ok=True)
    items = json.loads((ROOT / "scripts" / "phrases.json").read_text(encoding="utf-8"))
    sem = asyncio.Semaphore(6)
    results = await asyncio.gather(*(gen(i, sem) for i in items))
    print({k: results.count(k) for k in ("ok", "skip", "fail")})


asyncio.run(main())
