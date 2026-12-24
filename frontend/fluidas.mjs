// MusculAR: animaciones 3D fluidas (30 cuadros por segundo) en lugar de los dibujos de 2 posiciones.
// Fuente: free-exercise-3d (https://github.com/webmatehq/free-exercise-3d), dominio público (CC0 1.0).
//   node fluidas.mjs dist      formato de la tabla: animación:id,id,...
//   node fluidas.mjs equipo    botón "Mi equipamiento" arriba del mapa muscular (antes del build)
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { execFileSync } from 'node:child_process'

if (process.argv[2] === 'equipo') {
  const cambiar = (f, pares) => {
    let t = fs.readFileSync(f, 'utf8')
    for (const [a, b] of pares) { if (!t.includes(a)) throw new Error(`${f}: no encontré ${a}`); t = t.replace(a, () => b) }
    fs.writeFileSync(f, t)
  }
  cambiar('src/components/MuscleExplorer.jsx', [
    ["import BodyMap from './BodyMap.jsx'\n", "import BodyMap from './BodyMap.jsx'\nimport { equipmentProfileSheet } from '../sheets.jsx'\n"],
    ["  return <>\n    {profile &&", `  return <>
    {!onPick && <Button icon="dumbbell" style={{ marginBottom: 12 }} data-mi-equipo
      onClick={() => equipmentProfileSheet((S.equipProfiles || []).find(p => p.id === S.activeEquipId) || null)}>
      {profile ? 'Cambiar mi equipamiento' : 'Elegir mi equipamiento'}</Button>}
    {profile &&`],
  ])
  // Al guardar un equipamiento, el filtro queda prendido
  cambiar('src/sheets.jsx', [["      s.equipProfiles = s.equipProfiles || []\n      const fields", "      s.equipProfiles = s.equipProfiles || []\n      s.equipFilterOn = true\n      const fields"]])
  process.exit(0)
}

const TABLA = `
dumbbell-biceps-curl:0294,0416 push-up:0662 barbell-back-squat:0043,3593 bodyweight-squat:1197 standing-dumbbell-calf-raise:0417
dumbbell-stiff-leg-deadlift:0432,3340,3894 barbell-deadlift:0032 barbell-front-squat:0042 glute-bridge:2471,3013 barbell-hip-thrust:1060
lying-leg-curl:0586 leg-extension:0585 leg-press:0739,2224 dumbbell-forward-lunge:0336,3341 barbell-romanian-deadlift:0085
dumbbell-bulgarian-split-squat:2290 zercher-squat:0127 barbell-bench-press:0025 dumbbell-bench-press:0289 seated-dumbbell-shoulder-press:0405
triceps-dip:0814,8143 dumbbell-fly:0308 dumbbell-front-raise:0310,0309 incline-dumbbell-press:0314 dumbbell-lateral-raise:0334,2234
standing-dumbbell-triceps-extension:0430 standing-military-press:1162,1165,5328 triceps-pushdown:0201 skull-crusher:0060,0061 barbell-curl:0031
bent-over-barbell-row:0027 seated-cable-row:0861 chin-up:1326 crunch:0274,0275 one-arm-dumbbell-row:0292,20120
face-pull:5656 hammer-curl:0313,0312 hanging-leg-raise:0472,0475 lying-leg-raise:1163 plank:0463
wide-grip-lat-pulldown:2291 pull-up:0652 incline-reverse-fly:0326 dumbbell-shrug:0406 russian-twist:0687
barbell-shrug:0095 close-grip-barbell-bench-press:0030 bent-over-dumbbell-row:0293 good-morning:0044 incline-barbell-bench-press:0047
incline-dumbbell-row:0327 dumbbell-triceps-kickback:0333,0420 dumbbell-reverse-lunge:0381 rope-triceps-pushdown:0200 sumo-deadlift:0117
underhand-lat-pulldown:0245 close-grip-push-up:0259 dumbbell-squat:0413,1555 reverse-barbell-curl:0080 straight-arm-pulldown:0238
superman:3436 barbell-upright-row:0120,0119,0121 bicycle-crunch:6211 barbell-pullover:0073 bench-dip:0129
concentration-curl:0297 dumbbell-upright-row:0437 single-leg-dumbbell-deadlift:1757 standing-dumbbell-shoulder-press:0426 arnold-dumbbell-press:2137
glute-kickback:3034 goblet-squat:1760 cable-rope-overhead-triceps-extension:0194 dumbbell-step-up:0431,4986 cable-lateral-raise:0178
dumbbell-pullover:0375 mountain-climber:0630 side-plank:0715 alternating-dumbbell-front-raise:4341 barbell-glute-bridge:1409
kneeling-cable-crunch:0175 cable-curl:0868 cable-rope-hammer-curl:0165 chest-dip:0251 close-grip-lat-pulldown:1047
dead-bug:0276 ez-bar-curl:0447 ez-bar-skull-crusher:5873 incline-hammer-grip-dumbbell-press:0321 incline-dumbbell-curl:0318,0315
incline-push-up:0493 pallof-press:1202,4356 reverse-crunch:0872 seated-barbell-shoulder-press:0091 seated-rear-delt-raise:20124
single-leg-glute-bridge:2475 v-bar-lat-pulldown:2616 ab-wheel-rollout:0857 band-assisted-pull-up:0970 barbell-walking-lunge:5823
barbell-box-squat:4962 bodyweight-walking-lunge:1460 cable-deadlift:0157 seated-cable-shoulder-press:0219 seated-cable-chest-press:2144
cable-rear-delt-fly:20598 chest-supported-t-bar-row:1194 inverted-row:0499 two-arm-kettlebell-press:0553 one-arm-kettlebell-swing:1568
smith-machine-bench-press:0748 smith-machine-incline-bench-press:0757 smith-machine-shoulder-press:0766,20540 smith-machine-bent-over-row:1359
smith-machine-squat:0770 split-squat-jump:1166 t-bar-row:20177 trap-bar-deadlift:0811 standing-cable-wood-chop:20692
ab-crunch-machine:1452 hip-abduction-machine:0597 hip-adduction-machine:0598 leg-press-calf-raise:1391 hack-squat:0743 lever-high-row:0581
back-extension:0489,4455 lever-shoulder-press:0603 lever-chest-press:0576 machine-chest-press:0577 lever-incline-chest-press:2659 lever-seated-row:1350 smith-machine-bulgarian-split-squat:0768 machine-preacher-curl:0592 machine-triceps-extension:0607
preacher-curl:0070 reverse-machine-fly:0602 seated-calf-raise:0594 seated-leg-curl:0599 standing-calf-raise-machine:0605
`
const SHA = 'f402f9978b16379193d7f80fb55a78035b83ffa3'
const RAW = `https://raw.githubusercontent.com/webmatehq/free-exercise-3d/${SHA}/out/`
const out = path.join(path.resolve(process.argv[2]), 'exercise-media')
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'fluidas-'))
const bajar = async u => { const r = await fetch(u); if (!r.ok) throw new Error(`${u} ${r.status}`); return Buffer.from(await r.arrayBuffer()) }
const ff = a => execFileSync(process.env.FFMPEG, ['-v', 'error', '-y', ...a])
// El fondo gris claro pasa a blanco, como el resto de la app
const BLANCO = 'colorlevels=rimax=0.915:gimax=0.915:bimax=0.905'
let ids = 0
const filas = TABLA.trim().split(/\s+/).map(x => x.split(':'))
for (const [slug, lista] of filas) {
  const v = path.join(tmp, slug + '.mp4'), w = path.join(tmp, slug + '-b.mp4')
  fs.writeFileSync(v, await bajar(`${RAW}${slug}-540.mp4`))
  ff(['-i', v, '-vf', BLANCO + ',format=yuv420p', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '25', '-movflags', '+faststart', '-an', w])
  const mp4 = fs.readFileSync(w)
  const p = path.join(tmp, slug + '.webp'), q = path.join(tmp, slug + '-s.webp')
  fs.writeFileSync(p, await bajar(`${RAW}${slug}.webp`))
  ff(['-i', p, '-vf', 'scale=360:360,' + BLANCO, q])
  for (const id of lista.split(',')) {
    const f = path.resolve('../catalogue/exercises', id + '.json')
    if (!fs.existsSync(f)) throw new Error('falta ' + id)
    const e = JSON.parse(fs.readFileSync(f, 'utf8'))
    for (const x of [id, e.femaleVariant, e.maleVariant].filter(Boolean)) {
      fs.writeFileSync(path.join(out, 'clip', x + '.mp4'), mp4)
      fs.copyFileSync(q, path.join(out, 'still', x + '.webp'))
    }
    ids++
  }
}
console.log(`Animaciones fluidas: ${filas.length} para ${ids} ejercicios`)
