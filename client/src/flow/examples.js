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

const node = (shape, label, line, x, y, width, height) => ({ shape, label, line, x, y, width, height })
const end = (label, line, y, x = 300) => node('oval', label, line, x, y, 130, 40)
const decision = (label, line, y, x = 300) => node('diamond', label, line, x, y, 250, 82)
const process = (label, line, x, y) => node('rect', label, line, x, y, 190, 44)
const io = (label, line, x, y, width = 250) => node('io', label, line, x, y, width, 52)
const edge = (from, to, path, answer, x, y) => ({ from, to, path, answer, x, y })
const step = (id, status, answer) => ({ id, status, answer })

function comparison(chart, { value }) {
  const { variable, operator, threshold, yes, no } = chart
  const { test, symbol } = comparisons[operator]
  const condition = `${variable} ${symbol} ${threshold}`
  const answer = test(Number(value), threshold)
  const state = `${variable} = ${value}`
  const result = answer ? yes : no
  return {
    height: 440,
    nodes: {
      start: end('Inicio', 0, 26),
      read: io('Leer ' + variable, 1, 300, 104),
      compare: decision('¿' + condition + '?', 2, 203),
      yes: io(yes, 3, 140, 306),
      no: io(no, 5, 460, 306),
      finish: end('Fin', 7, 411),
    },
    edges: [
      edge('start', 'read', 'M300 46V78'),
      edge('read', 'compare', 'M300 130V162'),
      edge('compare', 'yes', 'M175 203H140V280', true, 117, 237),
      edge('compare', 'no', 'M425 203H460V280', false, 485, 237),
      edge('yes', 'finish', 'M140 332V361H300V391'),
      edge('no', 'finish', 'M460 332V361H300V391'),
    ],
    code: ['Inicio', '  Leer ' + variable, '  Si ' + condition + ' entonces',
      '    Mostrar ' + JSON.stringify(yes), '  Si no', '    Mostrar ' + JSON.stringify(no), '  Fin si', 'Fin'],
    trace: [
      step('start', 'Esperando la entrada'), step('read', state),
      step('compare', state + ' → ' + (answer ? 'Sí' : 'No'), answer),
      step(answer ? 'yes' : 'no', result), step('finish', result),
    ],
  }
}

function weather({ cold, rain }) {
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
      step('start', 'Preparando la salida'),
      step('cold', cold ? 'Hace frío' : 'No hace frío', cold),
      ...(cold ? [step('coat', 'Llevás abrigo')] : []),
      step('rain', rain ? 'Está lloviendo' : 'No llueve', rain),
      ...(rain ? [step('umbrella', 'Llevás paraguas')] : []),
      step('finish', result),
    ],
  }
}

function password(chart, { attempts }) {
  const trace = [step('start', 'Inicio de la validación'), step('init', 'intentos = 0')]
  for (let i = 0; i < 3; i++) {
    const valid = attempts[i] === chart.password
    const count = 'intentos = ' + (i + 1)
    trace.push(
      step('read', 'clave = ' + JSON.stringify(attempts[i])),
      step('increment', count),
      step('valid', valid ? 'Clave correcta' : 'Clave incorrecta', valid),
    )
    if (valid) {
      trace.push(step('allow', 'Acceso permitido'), step('finish', 'Acceso permitido · ' + count))
      break
    }
    trace.push(step('retry', count, i < 2))
    if (i === 2) trace.push(step('deny', 'Acceso bloqueado'), step('finish', 'Acceso bloqueado · ' + count))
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
