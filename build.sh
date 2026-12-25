#!/bin/sh
# Joins src/ into index.html, the whole game in one file.
# ./build.sh dev also writes dev.html, with window.D and tools/checks.js for testing in the browser console.
set -e
cd "$(dirname "$0")"
cat src/0-page.html src/1-util.js src/2-horse.js src/3-gait.js src/4-props.js src/5-world.js src/6-game.js src/7-end.html > index.html
if command -v node >/dev/null; then
  T=$(mktemp -d)
  sed -n '/^<script type="module">$/,/^<\/script>$/p' index.html | sed '1d;$d' > "$T/game.mjs"
  node --check "$T/game.mjs"
  rm -r "$T"
fi
echo "Built index.html"
[ "$1" = dev ] || exit 0
python3 - <<'PY'
s = open('index.html').read(); i = s.rindex('</script>')
hook = """
window.D={S,CAM,ptr,setPace,travel,setCoat,sim,addDirt,brushAt,pick,GAITS,PLACES,scene,renderer,camera,get busy(){return busy},get X(){return X},get horse(){return horse},get gait(){return gait},get world(){return world},get dirt(){return dirtMean},get pr(){return pr},get steady(){return steady},get lush(){return lush},get speed(){return speed},set speed(v){speed=v},snd,
 step(n,dt=1/60){for(let i=0;i<n;i++)sim(dt);renderer.render(scene,camera)}};
"""
s = s[:i] + hook + s[i:]
open('dev.html', 'w').write(s.replace('</body>', '<script src="tools/checks.js"></script></body>'))
PY
echo "Built dev.html"
