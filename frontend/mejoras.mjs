// MusculAR: dos ajustes sobre los ejercicios sumados de MoveKit.
//   node mejoras.mjs repetidos    los que openGym ya trae animados pasan a ser alias de ese ejercicio
//   node mejoras.mjs fotos dist   fotos inicio/final para los que no tienen animación
// Fotos: free-exercise-db (https://github.com/yuhonas/free-exercise-db), dominio público (Unlicense).
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
import { execFileSync } from 'node:child_process'

const REP = `20687:1181 20668:5876 20595:4384 20552:3506 20544:0414 20527:10065 20494:2415 20466:10041 20465:0396 20464:0396
20443:4607 20404:0113 20382:3048 20234:3048 20379:10906 20355:4343 20354:11279 20353:1204 20350:6219 20312:2951 20276:3181 20264:4732
20247:0106 20242:1590 20240:1724 20226:0788 20188:1873 20186:1030 20181:1452 20168:0541 20158:5857 20147:3470 20142:0401
20140:0333 20136:1671 20135:1670 20097:0306 20093:10199 20052:1182 20050:3812 20045:2972 20030:1162 20613:5576 20700:2954
20445:4115 20403:0122 20357:1757 20123:7892 20616:1425 20396:4103 20370:1164 20306:0586 20485:3411 20551:11572 20328:4951
20322:7583 20274:3668 20246:1194 20178:4455 20648:1083 20500:0248 20490:0521 20488:0492 20446:4356 20338:0602 20325:0979
20309:1869 20300:4757 20284:4292 20261:5702 20231:0235 20220:3724 20165:0528 20074:0200 20044:0812 20708:5904 20686:3418
20664:1126 20662:1124 20656:7274 20640:5737 20624:5699 20278:0463 20442:0105 20392:3891 20374:1535 20366:9939 20307:0017
20293:3666 20286:5704 20539:0753 20495:3502 20493:0335 20680:4164 20287:1522 20039:4401 20291:2289 20581:1385 20372:0765
20362:3973 20691:0278 20358:2475 20195:8143 20478:5873`
const FOTOS = `20629:Calf-Machine_Shoulder_Shrug 20590:Internal_Rotation_with_Band 20482:Kneeling_Hip_Flexor
20601:Seated_One-arm_Cable_Pulley_Rows 20540:Smith_Machine_Overhead_Shoulder_Press 20692:Standing_Cable_Wood_Chop
20003:Standing_Lateral_Stretch 20332:Power_Jerk 20381:Stairmaster 20562:Incline_Push-Up_Wide 20501:Lying_One-Arm_Lateral_Raise
20367:Sled_Push 20550:Straight_Bar_Bench_Mid_Rows 20461:Bent_Over_Two-Dumbbell_Row_With_Palms_In 20415:Alternate_Hammer_Curl
20329:Front_Plate_Raise`
const pares = s => s.trim().split(/\s+/).map(x => x.split(':'))
const CAT = path.resolve('../catalogue')

if (process.argv[2] === 'repetidos') {
  const esP = path.join(CAT, 'i18n/es.json')
  const es = JSON.parse(fs.readFileSync(esP, 'utf8'))
  const alias = {}
  let n = 0
  for (const [id, de] of pares(REP)) {
    const f = path.join(CAT, 'exercises', id + '.json')
    const orig = JSON.parse(fs.readFileSync(path.join(CAT, 'exercises', de + '.json'), 'utf8'))
    if (!fs.existsSync(f)) throw new Error('falta ' + id)
    fs.unlinkSync(f)
    alias[id] = orig.variantOf || de
    delete es[id]
    n++
  }
  fs.writeFileSync(esP, JSON.stringify(es, null, 2) + '\n')
  // El id viejo sigue abriendo el ejercicio animado, por si ya está en una rutina
  const bP = '../scripts/catalogue/build.mjs'
  const b = fs.readFileSync(bP, 'utf8')
  if (!b.includes('jsonLiteral(alias)')) throw new Error('build.mjs cambió')
  fs.writeFileSync(bP, b.replace('jsonLiteral(alias)', () => `jsonLiteral({ ...alias, ...${JSON.stringify(alias)} })`))
  console.log(`Repetidos unificados: ${n}`)
} else {
  const RAW = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/1970b4a8326c2e2f65d289aca7f9b7420fddf48e/exercises/'
  const out = path.join(path.resolve(process.argv[3]), 'exercise-media')
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'fotos-'))
  const ff = a => execFileSync(process.env.FFMPEG, ['-v', 'error', '-y', ...a])
  const fit = 'scale=360:360:force_original_aspect_ratio=decrease,pad=360:360:-1:-1:white,setsar=1'
  let n = 0
  for (const [id, dir] of pares(FOTOS)) {
    for (const k of [0, 1]) {
      const r = await fetch(`${RAW}${dir}/${k}.jpg`)
      if (!r.ok) throw new Error(`${dir} ${r.status}`)
      fs.writeFileSync(path.join(tmp, k + '.jpg'), Buffer.from(await r.arrayBuffer()))
    }
    const [a, b] = [0, 1].map(k => path.join(tmp, k + '.jpg'))
    ff(['-i', a, '-vf', fit, '-frames:v', '1', path.join(out, 'still', id + '.webp')])
    ff(['-loop', '1', '-t', '1.2', '-r', '10', '-i', a, '-loop', '1', '-t', '1.2', '-r', '10', '-i', b,
      '-filter_complex', `[0]${fit}[x];[1]${fit}[y];[x][y]concat=n=2,format=yuv420p`,
      '-c:v', 'libx264', '-crf', '26', '-movflags', '+faststart', '-an', path.join(out, 'clip', id + '.mp4')])
    n++
  }
  console.log(`Fotos libres sumadas: ${n}`)
}
