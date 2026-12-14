import { useState } from 'react'
import { BellRing, ChevronLeft, ChevronRight, CircleCheck, CircleX, ListChecks, RotateCcw, Trophy } from 'lucide-react'
import { RevealButton, useAnswer } from '../ui'
import './quiz.css'

const questions = [
  {
    prompt: 'Si P = 1 y V = 0, ¿cuánto valen ¬P, P ∧ V y P ∨ V, en ese orden?',
    options: ['0, 1 y 1', '0, 0 y 1', '1, 0 y 1'],
    correct: 1,
    why: 'NOT invierte el 1 de P y da 0. AND exige dos unos, así que 1 ∧ 0 da 0. A OR le alcanza con un 1 y da 1.',
  },
  {
    prompt: '¿Qué expresión indica que ambas aberturas están cerradas? ¿Cuánto vale si solo la ventana está abierta?',
    options: ['¬P ∨ ¬V da 1', 'P ∧ V da 0', '¬P ∧ ¬V da 0'],
    correct: 2,
    why: '¬P ∧ ¬V equivale a ¬(P ∨ V). Con V = 1, la expresión da 0. En cambio, ¬P ∨ ¬V se cumple con una sola abertura cerrada.',
  },
  {
    prompt: 'Con el sistema activo, ¿qué entradas te permiten distinguir una AND de una OR entre P y V?',
    options: ['P = 1 y V = 0', 'P = 1 y V = 1', 'P = 0 y V = 0'],
    correct: 0,
    why: 'Con 11 ambas dan 1 y con 00 ambas dan 0. Usá 10 o 01 para distinguirlas. AND da 0 y OR da 1.',
  },
  {
    prompt: 'Reconstruí las ocho filas de la tabla en el orden A, P, V. ¿En cuáles suena la alarma?',
    options: ['En dos filas, 101 y 110', 'En tres filas, 101, 110 y 111', 'En cuatro filas, 100, 101, 110 y 111'],
    correct: 1,
    why: 'A debe valer 1 y al menos una abertura debe estar abierta. El caso 100 queda afuera porque P y V valen 0. En 111, la OR también da 1.',
  },
  {
    prompt: 'Un diagrama va directo a «Silenciar» si la puerta está cerrada. ¿En qué caso se equivoca?',
    options: ['001', '100', '101'],
    correct: 2,
    why: 'En 101, el sistema está activo y la ventana está abierta. La alarma debe sonar. Preguntá primero por A y, si vale 1, evaluá P ∨ V.',
  },
  {
    prompt: 'El primer rombo pregunta si A vale 1 y el segundo si P ∨ V vale 1. ¿Qué caminos siguen 100 y 110?',
    options: ['100 → Sí → No  ·  110 → Sí → Sí', '100 → No  ·  110 → Sí → No', '100 → Sí → Sí  ·  110 → Sí → No'],
    correct: 0,
    why: 'Ambos casos pasan el primer rombo. En 100 las dos aberturas están cerradas y la alarma queda en silencio. En 110 la puerta está abierta y la alarma suena.',
  },
]

const storageKey = 'logiclab:quiz:v1'
const start = { index: 0, answers: [] }

function readProgress(student) {
  if (!student) return start
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey))
    if (!saved || !Array.isArray(saved.answers)) return start
    const { index, answers } = saved
    if (!Number.isInteger(index) || index < 0 || index >= questions.length || index > answers.length) return start
    if (answers.length > questions.length || !answers.every((choice, i) =>
      Number.isInteger(choice) && choice >= 0 && choice < questions[i].options.length
    )) return start
    return saved
  } catch {
    return start
  }
}

function AlarmReference() {
  return (
    <aside className="panel quiz-reference">
      <h2 className="panel-heading"><BellRing />Regla de la alarma</h2>
      <div className="quiz-reference-body">
        <code>S = A ∧ (P ∨ V)</code>
        <dl>
          <div><dt>A = 1</dt><dd>Sistema activo</dd></div>
          <div><dt>P = 1</dt><dd>Puerta abierta</dd></div>
          <div><dt>V = 1</dt><dd>Ventana abierta</dd></div>
          <div><dt>S = 1</dt><dd>Suena la alarma</dd></div>
        </dl>
        <p>Leé cada caso de izquierda a derecha en el orden <strong>A, P, V</strong>.</p>
        <div className="quiz-symbols">
          <span><b>¬</b> NOT</span><span><b>∧</b> AND</span><span><b>∨</b> OR</span>
        </div>
      </div>
    </aside>
  )
}

export function SelfAssessment({ student, ...props }) {
  return <Quiz key={student ? 'student' : 'teacher'} student={student} {...props} />
}

function Quiz({ student, presentation, question, onComplete, onReset }) {
  const [{ index, answers }, setProgress] = useState(() => readProgress(student))
  const item = questions[index]
  const answer = answers[index]
  const { hidden, reveal, hide } = useAnswer(question, index + '-' + answer)
  const answered = answer !== undefined
  const checked = answered && !hidden
  const correct = answer === item.correct
  const last = index === questions.length - 1
  const score = questions.filter((q, i) => answers[i] === q.correct).length

  function update(nextIndex, nextAnswers = answers) {
    const next = { index: nextIndex, answers: nextAnswers }
    setProgress(next)
    if (!student) return
    try {
      if (nextAnswers.length) localStorage.setItem(storageKey, JSON.stringify(next))
      else localStorage.removeItem(storageKey)
    } catch {
      // Con el almacenamiento bloqueado, el ejercicio sigue funcionando en memoria.
    }
  }

  function select(choice) {
    const next = [...answers]
    next[index] = choice
    update(index, next)
    if (student && last) onComplete?.()
  }

  function restart() {
    update(0, [])
    hide()
    if (student) onReset?.()
  }

  return (
    <div className={presentation ? 'quiz-layout quiz-projector' : 'quiz-layout'}>
      <section className="panel quiz-main" aria-labelledby="quiz-title">
        <div className="panel-heading">
          <h2 id="quiz-title"><ListChecks />Pregunta {index + 1} de {questions.length}</h2>
          <button className="text-btn" onClick={restart}><RotateCcw />Reiniciar</button>
        </div>
        <div className="quiz-body">
          <h3 id="quiz-prompt" aria-live="polite">{item.prompt}</h3>
          <div className="quiz-options" role="group" aria-labelledby="quiz-prompt">
            {item.options.map((option, i) => {
              const selected = i === answer
              const isRight = checked && i === item.correct
              const isWrong = checked && selected && !correct
              return (
                <button key={option} className="quiz-option" disabled={checked} aria-pressed={selected}
                  data-correct={isRight || isWrong ? isRight : undefined}
                  onClick={() => select(i)}>
                  {isRight ? <CircleCheck aria-label="Correcta" /> :
                    isWrong ? <CircleX aria-label="Incorrecta" /> : <span aria-hidden="true" />}
                  {option}
                </button>
              )
            })}
          </div>
          <div className="quiz-review" role="status">
            {checked && (
              <p className={correct ? 'quiz-pass' : 'quiz-miss'}>
                <strong>{correct ? '¡Correcto!' : 'Revisá tu respuesta.'}</strong> {item.why}
              </p>
            )}
          </div>
        </div>
        <div className="quiz-footer">
          <button className="btn secondary" disabled={index === 0} onClick={() => update(index - 1)}>
            <ChevronLeft />Anterior
          </button>
          {answered && hidden ? (
            <div className="quiz-reveal">
              <span>Revelar respuesta</span>
              <RevealButton onReveal={reveal} />
            </div>
          ) : last && checked ? (
            <strong className="quiz-score" role="status">
              <Trophy />Puntaje final {score} de {questions.length}
            </strong>
          ) : (
            <button className="btn primary" disabled={!checked} onClick={() => update(index + 1)}>
              Siguiente<ChevronRight />
            </button>
          )}
        </div>
      </section>
      <AlarmReference />
    </div>
  )
}
