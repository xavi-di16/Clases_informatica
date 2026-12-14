import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { CircuitBoard, Workflow, Presentation, X, Waypoints, BookOpen, GraduationCap, CircleHelp, Share2, Route, QrCode } from 'lucide-react'
import '@fontsource-variable/inter/index.css'
import '@fontsource-variable/space-grotesk/index.css'
import './style.css'
import './teaching.css'
import { LogicGateLab } from './gates/LogicGateLab'
import { FlowchartSimulator } from './flow/FlowchartSimulator'
import { BridgeView } from './BridgeView'
import { Review } from './review/Review'
import { PracticeHome, PracticeTask, PracticeQR, SharePractice, useProgress } from './Practice'
import { LessonGuide } from './LessonGuide'

const modules = {
  compuertas: {
    name: 'Compuertas', title: 'Compuertas lógicas', icon: CircuitBoard,
    subtitle: 'Elegí una compuerta y cambiá las entradas para ver cómo responde la salida.',
  },
  diagramas: {
    name: 'Diagramas de flujo', title: 'Diagramas de flujo', icon: Workflow,
    subtitle: 'Seguí la ejecución del algoritmo y observá los cambios en la memoria.',
  },
  puente: {
    name: 'El Puente', title: 'El Puente', icon: Waypoints,
    subtitle: 'Compará la misma decisión en el diagrama, el circuito y el código JavaScript.',
  },
  repaso: {
    name: 'Repaso', title: 'La alarma', icon: GraduationCap,
    subtitle: 'La alarma suena si el sistema está activo y la puerta o la ventana están abiertas.',
  },
}

const student = new URLSearchParams(location.search).get('modo') === 'estudiante'
const sections = { combinado: 'compuertas', prueba: 'repaso', autoevaluacion: 'repaso' }
const home = student ? 'recorrido' : 'compuertas'

function currentRoute() {
  const hash = location.hash.slice(1)
  return Object.hasOwn(modules, hash) || Object.hasOwn(sections, hash) ? hash : home
}

function Header({ active, presentation, setPresentation, question, setQuestion, showQR }) {
  return (
    <header className="topbar">
      <div className="container-width bar-inner">
        <a href={'#' + home} className="brand">
          <img src="/chip.svg" width="40" height="40" alt="" />
          <span>Logic<span className="cyan">Lab</span><small>Modo {student ? 'estudiante' : 'docente'}</small></span>
        </a>
        <nav aria-label="Módulos">
          {Object.entries(modules).map(([id, { name, icon: Icon }]) => (
            <a key={id} href={'#' + id} aria-current={active === id ? 'page' : undefined}>
              <Icon size={19} />{name}
            </a>
          ))}
        </nav>
        {student ? <a className="btn secondary" href="#recorrido"><Route />Mi recorrido</a> :
          <div className="teaching-tools">
            <button className="btn secondary qr-btn" aria-haspopup="dialog"
              aria-label="Proyectar QR para estudiantes" title="Proyectar QR para estudiantes" onClick={showQR}>
              <QrCode /><span>QR</span>
            </button>
            <button className="btn secondary question-btn" aria-pressed={question} aria-label="Modo Pregunta"
              title="Ocultar resultados hasta tocar el signo de pregunta" onClick={() => setQuestion(!question)}>
              <CircleHelp /><span><span className="mode-prefix">Modo </span>pregunta</span>
            </button>
            <button className="btn primary class-btn" aria-pressed={presentation}
              aria-label={presentation ? 'Salir de clase' : 'Modo clase'} title="Modo Clase / Pizarra"
              onClick={() => setPresentation(!presentation)}>
              {presentation ? <X /> : <Presentation />}
              <span>{presentation ? <>Salir<span className="exit-label"> de clase</span></> :
                <><span className="mode-prefix">Modo </span>clase</>}</span>
            </button>
          </div>}
      </div>
    </header>
  )
}

function App() {
  const [route, setRoute] = useState(currentRoute)
  const [presentation, setPresentation] = useState(false)
  const [question, setQuestion] = useState(false)
  const [modal, setModal] = useState(null)
  const [guidePages, setGuidePages] = useState({})
  const { progress, complete, resetQuiz, tasks, durable } = useProgress(student)
  const active = sections[route] ?? route
  const info = modules[active]
  const common = { presentation, question, student }
  const showQR = () => setModal('qr')

  useEffect(() => {
    function changeModule() {
      setRoute(currentRoute())
      setModal(null)
      window.scrollTo(0, 0)
    }
    function escape(event) {
      if (event.key === 'Escape' && !document.querySelector('dialog[open]')) setPresentation(false)
    }
    window.addEventListener('hashchange', changeModule)
    window.addEventListener('keydown', escape)
    return () => {
      window.removeEventListener('hashchange', changeModule)
      window.removeEventListener('keydown', escape)
    }
  }, [])

  return (
    <div className={presentation ? 'presentation' : ''}>
      <Header {...{ active, presentation, setPresentation, question, setQuestion, showQR }} />
      <main className="container-width">
        {info && !presentation && (
          <div className="page-title">
            <div>
              <h1>{info.title}</h1>
              {student ? <PracticeTask tasks={tasks} id={route === 'prueba' ? 'repaso' : route} /> : <p>{info.subtitle}</p>}
            </div>
            <div className="page-actions">
              <button className="btn secondary guide-btn" onClick={() => setModal('guide')}>
                <BookOpen />{student ? 'Guía de estudio' : 'Guía docente'}
              </button>
              {!student && <button className="btn secondary share-btn" onClick={() => setModal('share')}>
                <Share2 />Compartir práctica
              </button>}
            </div>
          </div>
        )}
        {active === 'recorrido' && <PracticeHome {...{ tasks, durable }} />}
        {active === 'compuertas' && <LogicGateLab {...common} combined={route === 'combinado'}
          completed={progress.compuertas} onSolve={student ? gate => complete('compuertas', gate) : undefined}
          onCombined={student ? () => complete('combinado') : undefined} />}
        {active === 'diagramas' && <FlowchartSimulator {...common} paused={modal !== null}
          onComplete={student ? () => complete('diagramas') : undefined} />}
        {active === 'puente' && <BridgeView {...common} explored={progress.puente} onExplore={gate => complete('puente', gate)} />}
        {active === 'repaso' && <Review {...common} route={route}
          onTrace={() => complete('repaso')} onQuiz={() => complete('autoevaluacion')} onReset={resetQuiz} />}
      </main>
      {modal === 'guide' && <LessonGuide {...{ active, student }} close={() => setModal(null)}
        index={guidePages[active] ?? 0}
        setIndex={index => setGuidePages(previous => ({ ...previous, [active]: index }))} />}
      {modal === 'share' && <SharePractice showQR={showQR} close={() => setModal(null)} />}
      {modal === 'qr' && <PracticeQR close={() => setModal(null)} />}
    </div>
  )
}

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>)
