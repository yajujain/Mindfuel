#!/usr/bin/env python3
"""research.py - the reference channels the owner shared, and their best and viral videos.

    python3 tools/research.py                         # refresh VIRAL_REFERENCE.md (skips if refreshed in the last 20 hours)
    python3 tools/research.py --force                 # refresh now
    python3 tools/research.py --add HANDLE "why"      # add a channel the owner shared (handle without @), then refresh

Reads the public Shorts and Videos listings of every channel in state/references.json with yt-dlp (public pages only,
no login), then ranks the videos with the youtube-agent-skill's yt-viral tool (swipe.py): each video is scored as a
multiple of ITS OWN channel's median views, and its title is matched against the skill's hook formulas.
Writes VIRAL_REFERENCE.md (for people and for every run) and state/research.json (the same data).
It is a guide to the KIND of story and the SHAPE of hook and title that travel. Never copy a title, a script or a
picture from it: take the tale from its traditional source and write our own.
"""
import json, os, statistics, subprocess, sys, time
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); ST = os.path.join(ROOT, "state")
OUT_J, OUT_M, REFS = os.path.join(ST, "research.json"), os.path.join(ROOT, "VIRAL_REFERENCE.md"), os.path.join(ST, "references.json")
def skill():
    for p in (os.environ.get("YTSKILL"), os.path.expanduser("~/tools/youtube-agent-skill"), "/home/claude/dl/yt-skill/repo"):
        if p and os.path.exists(os.path.join(p, "skills/yt-viral/swipe.py")): return os.path.join(p, "skills/yt-viral/swipe.py")
def listing(handle, tab):
    try:
        r = subprocess.run(["yt-dlp", "--flat-playlist", "-J", "--playlist-end", "150", f"https://www.youtube.com/@{handle}/{tab}"], capture_output=True, text=True, timeout=240)
        j = json.loads(r.stdout) if r.returncode == 0 and r.stdout.strip() else {}
        return j.get("channel") or j.get("uploader") or handle, [e for e in j.get("entries", []) if e and e.get("view_count")]
    except Exception: return handle, []
def main():
    a = sys.argv[1:]; refs = json.load(open(REFS))
    if "--add" in a:
        h = a[a.index("--add") + 1].lstrip("@"); why = a[a.index("--add") + 2] if len(a) > a.index("--add") + 2 else ""
        if not any(c["handle"].lower() == h.lower() for c in refs["channels"]): refs["channels"].append({"handle": h, "why": why, "added": time.strftime("%Y-%m-%d"), "tabs": ["shorts", "videos"]}); json.dump(refs, open(REFS, "w"), indent=1)
        a.append("--force")
    if "--force" not in a and os.path.exists(OUT_J) and time.time() - json.load(open(OUT_J)).get("at", 0) < 20 * 3600: print("VIRAL_REFERENCE.md is fresh"); return 0
    collected, chans = [], []
    for c in refs["channels"]:
        for tab in c.get("tabs", ["shorts", "videos"]):
            name, vids = listing(c["handle"], tab); label = f"@{c['handle']} ({tab})"
            if len(vids) < 4: continue
            chans.append({"label": label, "handle": c["handle"], "name": name, "tab": tab, "n": len(vids), "median": int(statistics.median(v["view_count"] for v in vids)), "best": max(v["view_count"] for v in vids)})
            for v in vids: collected.append({"channel": label, "title": v["title"], "views": v["view_count"], "url": v.get("url") or f"https://www.youtube.com/watch?v={v.get('id')}", "duration": v.get("duration") or 0})
    if not collected: print("YouTube could not be read: keeping the last VIRAL_REFERENCE.md"); return 1
    cj = os.path.join(ST, "collected.json"); json.dump(collected, open(cj, "w")); sw = skill()
    if sw: rows = json.loads(subprocess.run([sys.executable, sw, cj, "--min", "0", "--json"], capture_output=True, text=True).stdout)["outliers"]
    else:   # the skill is not installed: same ranking, no formula names
        med = {c["label"]: c["median"] for c in chans}; rows = sorted(({**v, "median": med[v["channel"]], "multiple": round(v["views"] / max(med[v["channel"]], 1), 2), "formula": "(skill not installed)"} for v in collected), key=lambda r: -r["multiple"])
    os.remove(cj); top = [r for r in rows if r["multiple"] >= 2][:50]; counts = {}
    for r in top: counts[r["formula"]] = counts.get(r["formula"], 0) + 1
    json.dump({"at": time.time(), "date": time.strftime("%Y-%m-%d"), "channels": chans, "videos": len(collected), "top": top, "formulas": counts}, open(OUT_J, "w"), indent=1)
    esc = lambda s: s.replace("|", "/"); L = []
    L += [f"# Viral reference: the channels the owner shared, and what works on them", "", f"Refreshed {time.strftime('%Y-%m-%d')} by `tools/research.py` from public YouTube listings ({len(collected)} videos), ranked with the youtube-agent-skill's `yt-viral` tool.",
          "Every automated run reads this file before it picks and titles a story. **Use it for the kind of story and the shape of the hook and title only. Never copy a title, a script, a picture or a character design.**", "",
          "## 1. Reference channels", "", "| Channel | Link | Why the owner shared it | Added | Listing | Videos read | Usual views (median) | Best video |", "|---|---|---|---|---|---|---|---|"]
    info = {c["handle"]: c for c in refs["channels"]}
    for c in chans: L.append(f"| {esc(c['name'])} | https://www.youtube.com/@{c['handle']} | {esc(info[c['handle']].get('why', ''))} | {info[c['handle']].get('added', '')} | {c['tab']} | {c['n']} | {c['median']:,} | {c['best']:,} |")
    L += ["", "## 2. Viral videos: how far each beat its own channel", "", "A video at 10x got ten times its channel's usual views. This is the list to learn from: it shows the idea, not the size of the channel.", "", "| x usual | Views | Channel | Title | Hook formula (skill) | Link |", "|---|---|---|---|---|---|"]
    for r in top: L.append(f"| {r['multiple']} | {r['views']:,} | {r['channel']} | {esc(r['title'])} | {r['formula']} | {r['url']} |")
    L += ["", "## 3. Best videos of each channel by views", ""]
    for c in chans:
        L += [f"### {esc(c['name'])} - {c['tab']}", "", "| Views | x usual | Title |", "|---|---|---|"]
        for r in sorted((r for r in rows if r["channel"] == c["label"]), key=lambda r: -r["views"])[:10]: L.append(f"| {r['views']:,} | {r['multiple']} | {esc(r['title'])} |")
        L.append("")
    L += ["## 4. Hook formulas among the viral videos", "", "Counted by the skill from the titles in section 2 (\"Unclassified\" means the title fits none of its 21 formulas).", "", "| Formula | Videos |", "|---|---|"] + [f"| {f} | {n} |" for f, n in sorted(counts.items(), key=lambda x: -x[1])] + [""]
    open(OUT_M, "w").write("\n".join(L)); print(f"wrote VIRAL_REFERENCE.md: {len(chans)} listings, {len(collected)} videos, {len(top)} viral"); return 0
if __name__ == "__main__": sys.exit(main())
