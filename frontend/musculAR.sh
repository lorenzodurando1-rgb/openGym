#!/bin/sh
# Personalización MusculAR sobre openGym (se aplica en cada build de Vercel)
set -e
S=src/store/useStore.js
# Arranca limpio: sin datos de ejemplo
sed -i 's/!localStorage.getItem(DEMO_SEEDED)/false/;s/resetDemo() {/resetDemo() { return/' $S
# Español por defecto
sed -i "s/s.lang = detectedLang()/s.lang = 'es'/;s/^  s.langAuto = true$/  s.langAuto = false/" $S
# Nombre de la app
sed -i 's/<title>openGym</<title>MusculAR</;s/content="openGym"/content="MusculAR"/' index.html
sed -i 's/"openGym"/"MusculAR"/g' public/manifest.json
sed -i "s/: 'openGym'}<\/h1>/: 'MusculAR'}<\/h1>/" src/views/Home.jsx
sed -i 's/<span>openGym<\/span>/<span>MusculAR<\/span>/' src/components/LiveGlance.jsx
# Sin temáticas de temporada (Navidad, Halloween, calendario de Adviento)
sed -i 's/^export function available(theme, now = seasonNow()) {$/export function available(theme, now = seasonNow()) { return false/' src/lib/seasonal.js
# Inicio: nombre y fecha centrados y más grandes
sed -i 's/<div className="hdr">/<div className="hdr home-hdr">/' src/views/Home.jsx
cat >> src/index.css <<'CSS'
.home-hdr{position:relative;justify-content:center;align-items:center;text-align:center;margin:14px 0 22px}
.home-hdr h1{font-size:2.6rem;letter-spacing:-.02em}
.home-hdr .sub{font-size:1.1rem;margin-top:6px}
.home-hdr>.iconbtn{position:absolute;right:0;top:50%;transform:translateY(-50%)}
CSS
# Ejercicios: abre directo el mapa muscular, con el frente arriba y el dorso abajo, grandes
sed -i "s#switchTab('/library')#switchTab('/muscles')#" src/components/TabBar.jsx
sed -i 's/<BodyMap className="tappable" body={S.body} selected={lit} onMuscle={pick} \/>/<BodyMap className="tappable mx-big" body={S.body} selected={lit} onMuscle={pick} \/>/' src/components/MuscleExplorer.jsx
cat >> src/index.css <<'CSS'
.bodymap.mx-big{flex-direction:column;align-items:center;gap:18px}
.bodymap.mx-big .bm-v{flex:none;width:auto;height:min(72vh,620px);max-width:100%;max-height:none}
CSS
VITE_DEMO=1 npx vite build
node ../scripts/catalogue/stage-media.mjs dist
