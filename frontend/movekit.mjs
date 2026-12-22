// Suma a MusculAR los ejercicios de la base de MoveKit que openGym no tiene.
// Datos: MoveKit Exercise Database (https://movekit.com), licencia CC BY 4.0.
// Solo se usan los datos (nombres, músculos, equipo, descripciones en español), nunca sus videos.
// Versión fija del repositorio para que los ids no cambien entre publicaciones.
import fs from 'node:fs'
import path from 'node:path'

const SHA = 'cbc2d87cd509eee820e0ea661379e3e7842cec09'
const RAW = `https://raw.githubusercontent.com/movekit-dev/exercise-database/${SHA}/data/`
const CAT = path.resolve('../catalogue')
const get = async f => { const r = await fetch(RAW + f); if (!r.ok) throw new Error(f + ' ' + r.status); return r.json() }

const mk = (await get('exercises.json')).exercises
const es = (await get('i18n/es.json')).exercises

const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]/g, '')
const tok = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(w => w && !['the','a','with','con','de','la','el','en','y','and'].includes(w)).sort().join(' ')
const have = new Set()
for (const f of fs.readdirSync(path.join(CAT, 'exercises'))) {
  const e = JSON.parse(fs.readFileSync(path.join(CAT, 'exercises', f), 'utf8'))
  if (e && typeof e.name === 'string') { have.add(norm(e.name)); have.add(tok(e.name)) }
}
const esPath = path.join(CAT, 'i18n/es.json')
const esCat = JSON.parse(fs.readFileSync(esPath, 'utf8'))
for (const v of Object.values(esCat)) if (v && v.name) { have.add(norm(v.name)); have.add(tok(v.name)) }

const SEC = { Adductors: 'adductors', Back: 'upper back', Biceps: 'biceps', Calves: 'calves', Chest: 'chest', Core: 'core', Forearms: 'forearms', Glutes: 'glutes', Hamstrings: 'hamstrings', 'Lower Back': 'lower back', Neck: 'sternocleidomastoid', Quadriceps: 'quadriceps', Shoulders: 'shoulders', Tibialis: 'shins', Trapezius: 'trapezius', Triceps: 'triceps' }
const PART = { abs: 'waist', obliques: 'waist', 'hip flexors': 'waist', pectorals: 'chest', lats: 'back', 'upper back': 'back', spine: 'back', traps: 'back', 'front delts': 'shoulders', 'side delts': 'shoulders', 'rear delts': 'shoulders', delts: 'shoulders', biceps: 'upper arms', triceps: 'upper arms', forearms: 'lower arms', quads: 'upper legs', hamstrings: 'upper legs', glutes: 'upper legs', adductors: 'upper legs', abductors: 'upper legs', calves: 'lower legs', shins: 'lower legs', 'levator scapulae': 'neck', 'cardiovascular system': 'cardio' }
const EQ = [['Barbell', 'barbell'], ['Squat Rack', 'barbell'], ['Dumbbell', 'dumbbell'], ['Kettlebell', 'kettlebell'], ['Cable Machine', 'cable'], ['Machine', 'leverage machine'], ['Landmine', 'landmine'], ['Sled', 'sled machine'], ['Band', 'band'], ['Medicine Ball', 'medicine ball'], ['Weight Plate', 'weight plate'], ['Stability Ball', 'stability ball'], ['Suspension Straps', 'suspension trainer'], ['Battle Ropes', 'rope'], ['Bicycle', 'stationary bike'], ['Foam Roller', 'roller'], ['Backpack', 'weighted'], ['Wrist Roller', 'weighted']]
const KINDS = [[/leg press/, 'leg-press'], [/hack/, 'hack-squat'], [/leg extension/, 'leg-extension'], [/leg curl|hamstring curl/, 'leg-curl'], [/calf|soleus/, 'calf-raise'], [/hip thrust|glute bridge/, 'hip-thrust'], [/abduct/, 'hip-abduction'], [/chest press|bench press/, 'chest-press'], [/pec deck|fly|flye/, 'pec-deck'], [/shoulder press|overhead press/, 'shoulder-press'], [/lateral raise/, 'lateral-raise'], [/tricep|dip/, 'triceps-machine'], [/pulldown|pull-down/, 'lat-pulldown'], [/t-bar/, 't-bar-row'], [/row/, 'seated-row'], [/curl/, 'biceps-curl'], [/back extension|hyperextension/, 'back-extension'], [/crunch|ab /, 'ab-machine']]

function target(m) {
  const n = m.name.toLowerCase(), p = m.primaryMuscles[0], pat = m.movementPattern || []
  if (pat.includes('Cardio')) return 'cardiovascular system'
  switch (p) {
    case 'Adductors': return 'adductors'
    case 'Back': return /pull-?down|pull-?up|chin|pullover|lat /.test(n) ? 'lats' : 'upper back'
    case 'Biceps': return 'biceps'
    case 'Calves': return 'calves'
    case 'Chest': return 'pectorals'
    case 'Core': return /oblique|twist|side|rotation|chop|windmill/.test(n) ? 'obliques' : 'abs'
    case 'Forearms': return 'forearms'
    case 'Glutes': return pat.includes('Hip Abduction') || /abduct|clam|lateral walk/.test(n) ? 'abductors' : 'glutes'
    case 'Hamstrings': return 'hamstrings'
    case 'Lower Back': return 'spine'
    case 'Neck': return 'levator scapulae'
    case 'Quadriceps': return 'quads'
    case 'Shoulders': return /lateral|side raise|y-raise/.test(n) ? 'side delts' : /rear|reverse fly|face pull|external rotation|pull-apart|pull apart/.test(n) ? 'rear delts' : /front raise|press|push/.test(n) ? 'front delts' : 'delts'
    case 'Tibialis': return 'shins'
    case 'Trapezius': return 'traps'
    case 'Triceps': return 'triceps'
  }
  return 'abs'
}
function category(m) {
  const p = m.movementPattern || []
  if (p.includes('Stretch')) return 'stretching'
  if (p.includes('Mobility')) return 'mobility'
  if (p.includes('Plyometric')) return 'plyometrics'
  if (p.includes('Cardio')) return 'cardio'
  return 'strength'
}

let added = 0
for (const m of mk) {
  const t = es[m.slug] || {}
  const names = [m.name, ...(m.aliases || []), t.name, ...(t.aliases || [])].filter(x => typeof x === 'string')
  if (names.some(x => have.has(norm(x)) || have.has(tok(x)))) continue
  const id = String(20000 + Number(m.id))
  const tg = target(m)
  const eqs = m.equipment || []
  const eq = (EQ.find(([k]) => eqs.includes(k)) || [null, 'body weight'])[1]
  const n = m.name.toLowerCase().replace(/—/g, '-').trim()
  const e = { id, name: n, bodyPart: PART[tg], equipment: eq }
  if (eq === 'leverage machine') e.machineKind = (KINDS.find(([r]) => r.test(n)) || [null, 'other'])[1]
  if (eq === 'sled machine') e.machineKind = /leg press/.test(n) ? 'leg-press' : 'push-sled'
  e.target = tg
  e.secondaryMuscles = [...new Set((m.secondaryMuscles || []).map(x => SEC[x]).filter(Boolean))]
  e.category = category(m)
  if (m.isUnilateral) e.side = true
  const needs = []
  if (eqs.includes('Bench')) needs.push('bench')
  if (eqs.includes('Pull-up Bar') || eqs.includes('Dip Bars')) needs.push('pull-up bar')
  if (needs.length) e.needs = needs
  e.description = ''
  e.instructions = []
  e.textSource = 'movekit'
  fs.writeFileSync(path.join(CAT, 'exercises', id + '.json'), JSON.stringify(e, null, 2) + '\n')
  if (t.name) {
    const r = { name: t.name.toLowerCase().replace(/—/g, '-').trim() }
    if (t.description) r.description = t.description.replace(/—/g, ',')
    esCat[id] = r
  }
  names.forEach(x => { have.add(norm(x)); have.add(tok(x)) })
  added++
}
fs.writeFileSync(esPath, JSON.stringify(esCat, null, 2) + '\n')
console.log(`MoveKit: ${added} ejercicios nuevos sumados (de ${mk.length})`)
