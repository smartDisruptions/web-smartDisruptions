#!/bin/bash
# How the files in public/models/lantern were made (November 2026; the six
# with a surface were redone in December to match the game). Kept so a
# new model, or a new move, is a re-run and not a rediscovery.
#
# Needs: Blender 5.x, and a scratch folder with `npm i @gltf-transform/cli`
# (it brings sharp). Nothing here is a dependency of the site.
#
#   GAME=~/path/to/app-lantern-district  ART=~/path/to/asset-forge/out/fps-monsters/lantern \
#   GT=/scratch/node_modules/.bin/gltf-transform  WORK=/scratch/work  WEAR=/scratch/wear \
#   scripts/models/build.sh
#
# 1. Characters. bake_char.py opens the Tripo .glb (it already holds the stock
#    moves), then plays each Mixamo .fbx on its own skeleton and copies the
#    pose across bone by bone in world space, so the two tools' different
#    ideas of up and forward don't matter. Mixamo faces -Y, Tripo +X: the
#    script turns the source a quarter turn. One .glb comes out with every
#    move in it.
# 1b. Four yokai, the bow and the katana get the surface they have in the game
#    (dress.mjs): bumps, roughness and metal from the game's own pictures, a
#    clear coat on the kappa, a glow picture for the bow's lanterns
#    (bow_glow.py), and the shackles and ropes the game builds in code
#    (wear_export.gd writes them to $WEAR first). The Red Oni also gets the
#    body he never had under his clothes (torso.py).
# 2. Everything goes through `gltf-transform optimize`: meshopt geometry and
#    animation, WebP paint (2048 for characters and weapons, 1024 for props).
#    Simplify is off, so the triangle counts on the page are the real ones.
# 3. The break-apart pieces only get `gltf-transform meshopt`: optimize would
#    drop their texture coordinates and merge the inner and outer materials,
#    and the viewer needs both.
# 4. render_thumb.py renders the shelf pictures (transparent PNG; convert to
#    280px WebP). Drawings and second paints are resized with sharp.
# 5. Measure triangles, bones and file size from the shipped .glb and put
#    them in src/data/models.ts. Don't type them from memory.
set -euo pipefail
: "${GAME:?}" "${GT:?}" "${WORK:?}" "${WEAR:?}"
B=${BLENDER:-/Applications/Blender.app/Contents/MacOS/Blender}
OUT=public/models/lantern
M=$GAME/models
mkdir -p "$WORK" "$OUT"
fbx() { local d=$1; shift; for c in "$@"; do printf '%s=%s ' "${c%%:*}" "$d/${c#*:}.fbx"; done; }
bake() { "$B" -b --python scripts/models/bake_char.py -- "$@" >/dev/null; }
opt() { "$GT" optimize "$1" "$OUT/$2.glb" --compress meshopt --texture-compress webp \
  --texture-size "$3" --simplify false --join false --palette false; }
# dress IN NAME MAPS [more options]: MAPS is the path the two pictures share
dress() { MODULES=$(cd "$(dirname "$GT")/.." && pwd) node scripts/models/dress.mjs "$1" \
  "$WORK/$2-dressed.glb" "{\"normal\":\"$3_normal.png\",\"orm\":\"$3_orm.png\"${4:+,$4}}"
  opt "$WORK/$2-dressed.glb" "$2" 2048; }

bake "$M/oni/oni.glb" "$WORK/oni.glb" "glb:$M/oni/oni_moves2.glb" $(fbx "$M/oni/mixamo" \
  roar:mutant_roaring flex:flex smash:great_sword_slash combo:club_combo spin:spin_attack \
  kick:kick leap:mutant_jump_attack power_up:power_up injured_walk:injured_walk throw:throw \
  backhand:backhand dodge:dodge_left swipe:mutant_swiping punch:mutant_punch)
bake "$M/ko_oni/ko_oni.glb" "$WORK/ko_oni.glb" $(fbx "$M/ko_oni/mixamo" \
  attack:attack cast:cast smash:smash hit:hit blown_back:blown_back scurry:run) \
  $(fbx "$M/oni/mixamo" jab:mutant_punch kick:kick backhand:backhand \
  rake:mutant_swiping pounce:mutant_jump_attack)
bake "$M/kappa/kappa.glb" "$WORK/kappa.glb" $(fbx "$M/kappa/mixamo" \
  leap:leap swipe:swipe hit:hit blown_back:blown_back scurry:run) \
  $(fbx "$M/oni/mixamo" jab:mutant_punch kick:kick backhand:backhand spin:spin_attack) \
  "cast=$M/ko_oni/mixamo/cast.fbx"
bake "$M/tengu/tengu.glb" "$WORK/tengu.glb" $(fbx "$M/tengu/mixamo" \
  look_around:look_around yawn:yawn talk:talk laugh:laugh warm:warm sit:sit sleep:sleep \
  get_up:get_up battlecry:battlecry throw:throw dodge:dodge react:react nod:nod sword:slash)
bake "$M/keeper/keeper.glb" "$WORK/keeper.glb" $(fbx "$M/keeper/mixamo" \
  bow:bow plead:plead relief:relief tell:tell worried:worried)

opt "$WORK/keeper.glb" keeper 2048
"$B" -b --python scripts/models/torso.py -- "$WORK/oni.glb" "$WORK/oni_torso.json" >/dev/null
dress "$WORK/oni.glb" oni "$M/oni/oni" \
  "\"metal\":0,\"wear\":\"$WEAR/oni.json\",\"torso\":\"$WORK/oni_torso.json\""
dress "$WORK/ko_oni.glb" ko_oni "$M/ko_oni/ko_oni" "\"metal\":0,\"wear\":\"$WEAR/ko_oni.json\""
dress "$WORK/kappa.glb" kappa "$M/kappa/kappa" '"metal":0,"bump":1.1,"wet":0.75'
dress "$WORK/tengu.glb" tengu "$M/tengu/tengu" '"metal":0,"bump":0.8'
python3 scripts/models/bow_glow.py "$M/weapons/bow.glb" "$M"/weapons/bow_Color_*.jpg "$WORK/bow_glow.png"
dress "$M/weapons/bow.glb" bow "$M/weapons/bow" "\"glow\":\"$WORK/bow_glow.png\""
dress "$M/weapons/katana.glb" katana "$M/weapons/katana" "\"paint\":\"$M/weapons/katana_sharp.jpg\""
for w in shotgun rifle kanabo; do opt "$M/weapons/$w.glb" "$w" 2048; done
for p in bell brazier buddha drum guardian jar keg stone_lantern weapon_rack; do
  opt "$M/props/$p.glb" "$p" 1024
done
for p in jar_shards keg_shards; do "$GT" meshopt "$M/props/$p.glb" "$OUT/$p.glb"; done
# The hunter's arms are four loose pieces in the game's file. For the page
# each forearm is hung from its wrist marker and the pair set 0.24 apart
# (a few lines with @gltf-transform/core) before the same optimize, 2048.
