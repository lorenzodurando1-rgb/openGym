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
VITE_DEMO=1 npx vite build
node ../scripts/catalogue/stage-media.mjs dist
