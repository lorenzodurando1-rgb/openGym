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
# Pantalla de ingreso (usuario 1 / contraseña 1) con opción de recordar
cat > public/gate.js <<'JS'
(function(){
var L=window.localStorage,S=window.sessionStorage;
try{if(L.getItem('musculAR_ok')==='1'||S.getItem('musculAR_ok')==='1')return}catch(e){}
var su='',sp='';try{su=L.getItem('musculAR_u')||'';sp=L.getItem('musculAR_p')||''}catch(e){}
var inp='font-size:17px;padding:13px;border-radius:12px;border:1px solid #3a3a3c;background:#000;color:#fff';
var d=document.createElement('div');d.id='mx-gate';
d.innerHTML='<form autocomplete="on" style="width:min(340px,90vw);background:#1c1c1e;border-radius:20px;padding:28px 22px;display:grid;gap:12px;text-align:center;font-family:system-ui,sans-serif"><div style="font:700 34px system-ui;color:#fff">MusculAR</div><div style="color:#8e8e93;font-size:15px;margin-bottom:6px">Ingresá para continuar</div><input name="u" id="mx-u" placeholder="Usuario" autocomplete="username" style="'+inp+'"><input name="p" id="mx-p" type="password" placeholder="Contraseña" autocomplete="current-password" style="'+inp+'"><label style="display:flex;gap:10px;align-items:center;color:#e5e5ea;font-size:15px;text-align:left;cursor:pointer"><input name="r" type="checkbox" checked style="width:20px;height:20px;accent-color:#a3e635">Recordar usuario y contraseña</label><div id="mx-err" style="color:#ff453a;font-size:14px;min-height:18px"></div><button style="font:600 17px system-ui;padding:14px;border:0;border-radius:12px;background:#a3e635;color:#000;cursor:pointer">Entrar</button></form>';
d.style.cssText='position:fixed;inset:0;z-index:99999;background:#000;display:grid;place-items:center';
document.body.appendChild(d);
var f=d.querySelector('form');f.u.value=su;f.p.value=sp;
f.onsubmit=function(e){e.preventDefault();
if(f.u.value.trim()==='1'&&f.p.value==='1'){
try{if(f.r.checked){L.setItem('musculAR_ok','1');L.setItem('musculAR_u',f.u.value.trim());L.setItem('musculAR_p',f.p.value)}else{L.removeItem('musculAR_ok');L.removeItem('musculAR_u');L.removeItem('musculAR_p');S.setItem('musculAR_ok','1')}}catch(x){}
d.remove()}
else{document.getElementById('mx-err').textContent='Usuario o contraseña incorrectos';f.p.value=''}};
})();
JS
sed -i 's#</body>#<script src="./gate.js"></script></body>#' index.html
# Ejercicios extra de MoveKit (CC BY 4.0): solo datos, sin videos
sed -i "s/if (e.textSource !== 'exercisedb') {/if (e.textSource !== 'exercisedb' \&\& e.textSource !== 'movekit') {/" ../scripts/catalogue/validate.mjs
node movekit.mjs
node mejoras.mjs repetidos
sed -i 's#</span></a>, gymvisual.com.#</span></a>, gymvisual.com. Ejercicios extra: datos de <a href="https://movekit.com" target="_blank" rel="noopener"><span>MoveKit</span></a>, licencia CC BY 4.0. Fotos extra: free-exercise-db, dominio público. Animaciones 3D: free-exercise-3d (CC0).#' src/views/Settings.jsx
node ../scripts/catalogue/build.mjs
node fluidas.mjs equipo
VITE_DEMO=1 npx vite build
node ../scripts/catalogue/stage-media.mjs dist
# Fotos libres para ejercicios sin animación
npm i --prefix /tmp/ff --no-audit --no-fund @ffmpeg-installer/linux-x64@4.1.0
FFMPEG=/tmp/ff/node_modules/@ffmpeg-installer/linux-x64/ffmpeg node mejoras.mjs fotos dist
# Animaciones 3D fluidas de dominio público
FFMPEG=/tmp/ff/node_modules/@ffmpeg-installer/linux-x64/ffmpeg node fluidas.mjs dist
