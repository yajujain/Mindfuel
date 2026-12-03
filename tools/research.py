#!/usr/bin/env python3
"""research.py - what is working on the reference channels this week.

    python3 tools/research.py            # refresh state/research.json and state/research.md if older than 7 days
    python3 tools/research.py --force

Reads the public Shorts and Videos listings of the channels in state/references.json with yt-dlp (no login, public
pages only), ranks every video by how far it beat ITS OWN channel's median (youtube-agent-skill's yt-viral idea), and
writes the top outliers. The output is a guide to the KIND of story and the SHAPE of title that travel. Never copy a
title, a script or a picture from it: take the old tale from its traditional source and write our own.
"""
import json, os, statistics, subprocess, sys, time
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); ST = os.path.join(ROOT, "state")
OUT_J, OUT_M, REFS = os.path.join(ST, "research.json"), os.path.join(ST, "research.md"), os.path.join(ST, "references.json")
def listing(handle, tab):
    try:
        r = subprocess.run(["yt-dlp", "--flat-playlist", "-J", "--playlist-end", "120", f"https://www.youtube.com/@{handle}/{tab}"], capture_output=True, text=True, timeout=180)
        return [e for e in json.loads(r.stdout).get("entries", []) if e and e.get("view_count")] if r.returncode == 0 and r.stdout.strip() else []
    except Exception: return []
def main():
    if "--force" not in sys.argv and os.path.exists(OUT_J) and time.time() - json.load(open(OUT_J)).get("at", 0) < 7 * 86400: print("research is fresh"); return 0
    refs = json.load(open(REFS))["channels"]; rows = []
    for c in refs:
        for tab in c.get("tabs", ["shorts"]):
            vids = listing(c["handle"], tab)
            if len(vids) < 4: continue
            med = statistics.median(v["view_count"] for v in vids)
            for v in vids: rows.append({"channel": c["handle"], "kind": tab, "title": v["title"], "views": v["view_count"], "median": med, "multiple": round(v["view_count"] / max(med, 1), 2), "url": v.get("url")})
    if not rows: print("YouTube could not be read: keeping the last research file"); return 1
    rows.sort(key=lambda r: -r["multiple"]); top = [r for r in rows if r["multiple"] >= 2][:40]
    json.dump({"at": time.time(), "date": time.strftime("%Y-%m-%d"), "videos": len(rows), "top": top}, open(OUT_J, "w"), indent=1)
    with open(OUT_M, "w") as f:
        f.write(f"# What is working on the reference channels ({time.strftime('%Y-%m-%d')})\n\n{len(rows)} public videos read. Ranked by views against the channel's own median. Use for the kind of story and the shape of the title only; never copy.\n\n| x median | views | channel | kind | title |\n|---|---|---|---|---|\n")
        for r in top: f.write(f"| {r['multiple']} | {r['views']:,} | @{r['channel']} | {r['kind']} | {r['title'].replace('|', '/')} |\n")
    print(f"wrote {len(top)} outliers from {len(rows)} videos"); return 0
if __name__ == "__main__": sys.exit(main())
