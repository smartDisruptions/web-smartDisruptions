#!/usr/bin/env python3
"""What the hand on /models/hunter-hand knows: its signs, its holds, its thumb.

  python3 scripts/models/hand_data.py GAME HANDS

GAME   the app-lantern-district checkout (models/hands/hunter_hand_poses.json)
HANDS  asset-forge/out/fps-monsters/lantern/hands (v1/signs/hand_m-signs.json)

Writes src/app/models/hunter-hand/hand-data.json. Every number in it is the
game's own; this only gathers and rounds them. "first" is the sword hold as it
was before the hand was fitted to the real sword (commit 5e1da81), kept so the
page can show the two side by side.

The model itself, public/models/hunter-hand/hand.glb, is the game's
hunter_hand.glb through `gltf-transform optimize --compress meshopt
--texture-compress webp --texture-size 2048` with simplify, join, palette,
flatten, instance and prune off, so the triangles and the bones are the real ones.
"""
import json, os, subprocess, sys

game, hands = sys.argv[1:3]
here = os.path.dirname(os.path.abspath(__file__))
out = os.path.join(here, "../../src/app/models/hunter-hand/hand-data.json")
FINGERS = ("index_", "middle_", "ring_", "little_", "thumb_")

r = lambda v, n=4: [round(float(x), n) for x in v]
turns = lambda t: {b: r(q) for b, q in t.items() if b.startswith(FINGERS)}

signs = json.load(open(os.path.join(hands, "v1/signs/hand_m-signs.json")))
poses = json.load(open(os.path.join(game, "models/hands/hunter_hand_poses.json")))
first = json.loads(subprocess.run(
    ["git", "-C", game, "show", "5e1da81:models/hands/hunter_hand_poses.json"],
    capture_output=True, text=True, check=True).stdout)


def hold(h):
    d = {"turn": turns(h["turn"]), "o": r(h["origin"], 5), "x": r(h["x"], 5), "y": r(h["y"], 5), "z": r(h["z"], 5)}
    if "place" in h:
        d["place"] = {k: r(v, 5) for k, v in h["place"].items()}
    return d


data = {
    "size": poses["size"],
    "elbow": poses["forearm"],
    "side": signs["side"],
    "restFlex": {k: r(v, 2) for k, v in signs["rest_flex"].items()},
    "signs": {s["id"]: {"turn": turns(s["turn"]), "curl": s["curl"], "wrist": s["wrist"], "over": bool(s.get("over"))}
              for s in signs["signs"]},
    "thumbs": {k: turns(signs["thumbs"][k]) for k in ("out", "wide")},
    "closed": {"grid": signs["closed"]["grid"], "turns": [[r(t[b]) for b in ("thumb_1", "thumb_2", "thumb_3")] for t in signs["closed"]["turns"]]},
    "holds": {**{k: hold(poses["holds"][k]) for k in ("sword", "bow", "draw", "ledge")}, "first": hold(first["holds"]["sword"])},
}
json.dump(data, open(out, "w"), separators=(",", ":"))
print(os.path.relpath(out), os.path.getsize(out), "bytes")
