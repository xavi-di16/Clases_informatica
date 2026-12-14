export const comparisons = {
  '>=': { symbol: '≥', test: (x, limit) => x >= limit },
  '>': { symbol: '>', test: (x, limit) => x > limit },
  '<=': { symbol: '≤', test: (x, limit) => x <= limit },
  '<': { symbol: '<', test: (x, limit) => x < limit },
  '===': { symbol: '=', test: (x, limit) => x === limit },
  '!==': { symbol: '≠', test: (x, limit) => x !== limit },
}

export function initialValues(chart) {
  if (chart.type === 'weather') return { cold: true, rain: false }
  if (chart.type === 'password') return { attempts: ['1111', '2222', '1234'] }
  return { value: String(chart.initial) }
}

export const node = (shape, label, line, x, y, width, height) => ({ shape, label, line, x, y, width, height })
const end = (label, line, y, x = 300) => node('oval', label, line, x, y, 130, 40)
const decision = (label, line, y, x = 300) => node('diamond', label, line, x, y, 250, 82)
const process = (label, line, x, y) => node('rect', label, line, x, y, 190, 44)
const io = (label, line, x, y, width = 250) => node('io', label, line, x, y, width, 52)
export const edge = (from, to, path, answer, x, y) => ({ from, to, path, answer, x, y })
const step = (id, status, memory, answer) => ({ id, status, memory, answer })

function comparison(chart, { value }) {
  const { variable, operator, threshold, yes, no } = chart
  const { test, symbol } = comparisons[operator]
  const condition = `${variable} ${symbol} ${threshold}`
  const answer = test(Number(value), threshold)
  const open = chart.type === 'open-branch'
  const memory = { [variable]: Number(value) }
  const state = `${variable} = ${value}`
  const result = answer ? yes : no
  const trace = [
    step('start', 'Esperando la entrada', { [variable]: null }),
    step('read', state, memory),
    step('compare', state + ' → ' + (answer ? 'Sí' : 'No'), memory, answer),
  ]
  if (open && !answer) {
    trace.push(step('no', 'El recorrido se detuvo. Conectá la rama «No» a una acción o a Fin.', memory))
  } else {
    trace.push(step(answer ? 'yes' : 'no', result, memory), step('finish', result, memory))
  }
  return {
    height: 440,
    nodes: {
      start: end('Inicio', 0, 26),
      read: io('Leer ' + variable, 1, 300, 104),
      compare: decision('¿' + condition + '?', 2, 203),
      yes: io(yes, 3, 140, 306),
      no: open ? node('gap', 'Rama abierta', 5, 460, 306, 0, 0) : io(no, 5, 460, 306),
      finish: end('Fin', 7, 411),
    },
    edges: [
      edge('start', 'read', 'M300 46V78'),
      edge('read', 'compare', 'M300 130V162'),
      edge('compare', 'yes', 'M175 203H140V280', true, 117, 237),
      edge('compare', 'no', 'M425 203H460V280', false, 485, 237),
      edge('yes', 'finish', 'M140 332V361H300V391'),
      ...(open ? [] : [edge('no', 'finish', 'M460 332V361H300V391')]),
    ],
    code: ['Inicio', '  Leer ' + variable, '  Si ' + condition + ' entonces',
      '    Mostrar ' + JSON.stringify(yes), '  Si no',
      open ? '    [Falta la conexión]' : '    Mostrar ' + JSON.stringify(no), '  Fin si', 'Fin'],
    trace,
  }
}

function weather({ cold, rain }) {
  const initial = { haceFrío: null, llueve: null }
  const first = { ...initial, haceFrío: cold }
  const both = { ...first, llueve: rain }
  const result = cold
    ? (rain ? 'Llevá abrigo y paraguas.' : 'Llevá solo abrigo.')
    : (rain ? 'Llevá solo paraguas.' : 'Podés salir sin abrigo ni paraguas.')
  return {
    height: 500,
    nodes: {
      start: end('Inicio', 0, 27),
      cold: decision('¿Hace frío?', 1, 118),
      coat: process('Tomar abrigo', 2, 136, 213),
      rain: decision('¿Llueve?', 4, 297),
      umbrella: process('Tomar paraguas', 5, 136, 388),
      finish: end('Fin', 7, 470),
    },
    edges: [
      edge('start', 'cold', 'M300 47V77'),
      edge('cold', 'coat', 'M175 118H136V191', true, 112, 153),
      edge('cold', 'rain', 'M425 118H464V246H300V256', false, 489, 153),
      edge('coat', 'rain', 'M136 235V246H300V256'),
      edge('rain', 'umbrella', 'M175 297H108V366', true, 85, 333),
      edge('rain', 'finish', 'M425 297H464V470H365', false, 489, 333),
      edge('umbrella', 'finish', 'M136 410V470H235'),
    ],
    code: ['Inicio', '  Si haceFrío entonces', '    Tomar abrigo', '  Fin si',
      '  Si llueve entonces', '    Tomar paraguas', '  Fin si', 'Fin'],
    trace: [
      step('start', 'Preparando la salida', initial),
      step('cold', cold ? 'Hace frío' : 'No hace frío', first, cold),
      ...(cold ? [step('coat', 'Llevás abrigo', first)] : []),
      step('rain', rain ? 'Está lloviendo' : 'No llueve', both, rain),
      ...(rain ? [step('umbrella', 'Llevás paraguas', both)] : []),
      step('finish', result, both),
    ],
  }
}

function password(chart, { attempts }) {
  const trace = [
    step('start', 'Inicio de la validación', { intentos: null, clave: null }),
    step('init', 'intentos = 0', { intentos: 0, clave: null }),
  ]
  for (let i = 0; i < 3; i++) {
    const valid = attempts[i] === chart.password
    const read = { intentos: i, clave: attempts[i] }
    const updated = { ...read, intentos: i + 1 }
    const count = 'intentos = ' + updated.intentos
    trace.push(
      step('read', 'clave = ' + JSON.stringify(read.clave), read),
      step('increment', count, updated),
      step('valid', valid ? 'Clave correcta' : 'Clave incorrecta', updated, valid),
    )
    if (valid) {
      trace.push(step('allow', 'Acceso permitido', updated), step('finish', 'Acceso permitido · ' + count, updated))
      break
    }
    trace.push(step('retry', count, updated, updated.intentos < 3))
    if (updated.intentos === 3) {
      trace.push(step('deny', 'Acceso bloqueado', updated), step('finish', 'Acceso bloqueado · ' + count, updated))
    }
  }
  return {
    height: 604,
    nodes: {
      start: end('Inicio', 0, 26, 220),
      init: process('intentos ← 0', 1, 220, 94),
      read: io('Leer clave', 3, 220, 168, 190),
      increment: process('intentos ← intentos + 1', 4, 220, 242),
      valid: decision('¿Clave correcta?', 5, 332, 220),
      retry: decision('¿intentos < 3?', 8, 442, 220),
      allow: io('Acceso permitido', 6, 478, 442, 210),
      deny: io('Acceso bloqueado', 9, 220, 529, 210),
      finish: end('Fin', 10, 574, 478),
    },
    edges: [
      edge('start', 'init', 'M220 46V72'),
      edge('init', 'read', 'M220 116V142'),
      edge('read', 'increment', 'M220 194V220'),
      edge('increment', 'valid', 'M220 264V291'),
      edge('valid', 'allow', 'M345 332H478V416', true, 410, 316),
      edge('valid', 'retry', 'M220 373V401', false, 245, 388),
      edge('retry', 'read', 'M95 442H42V168H135', true, 65, 424),
      edge('retry', 'deny', 'M220 483V503', false, 245, 493),
      edge('allow', 'finish', 'M478 468V554'),
      edge('deny', 'finish', 'M220 555V574H413'),
    ],
    code: ['Inicio', '  intentos ← 0', '  Repetir', '    Leer clave', '    intentos ← intentos + 1',
      '    Si clave = "' + chart.password + '" entonces', '      Mostrar "Acceso permitido"',
      '      Ir a Fin', '  Mientras intentos < 3', '  Mostrar "Acceso bloqueado"', 'Fin'],
    trace,
  }
}

export function buildExample(chart, values) {
  if (chart.type === 'weather') return weather(values)
  if (chart.type === 'password') return password(chart, values)
  return comparison(chart, values)
}
