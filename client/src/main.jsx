import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { CircuitBoard, Workflow, Presentation, X, Waypoints, BookOpen } from 'lucide-react'
import '@fontsource-variable/inter/index.css'
import '@fontsource-variable/space-grotesk/index.css'
import './style.css'
import { LogicGateLab } from './gates/LogicGateLab'
import { FlowchartSimulator } from './flow/FlowchartSimulator'
import { BridgeView } from './BridgeView'
import { Modal } from './ui'

const modules = {
  compuertas: {
    name: 'Compuertas', title: 'Compuertas lógicas',
    subtitle: 'Elegí una compuerta y cambiá las entradas para ver cómo responde la salida.',
    icon: CircuitBoard, view: LogicGateLab,
    guide: [
      ['Elegí una compuerta', 'Cada símbolo representa una regla diferente. Pasá el cursor sobre él para leer cómo funciona.'],
      ['Cambiá las entradas', 'Tocá A o B para alternar entre 0 (falso) y 1 (verdadero). El LED se enciende cuando la salida Y vale 1.'],
      ['Leé la tabla', 'La fila resaltada muestra la combinación actual. También podés elegir otra fila para probarla en el circuito.'],
      ['Resolvé los desafíos', 'Cada compuerta tiene un reto. La respuesta se comprueba al instante. En modo clase usá las flechas para recorrer las combinaciones.'],
    ],
  },
  diagramas: {
    name: 'Diagramas de flujo', title: 'Diagramas de flujo',
    subtitle: 'Seguí la ejecución de un algoritmo y descubrí cómo se toman las decisiones.',
    icon: Workflow, view: FlowchartSimulator,
    guide: [
      ['Prepará las entradas', 'Elegí un ejemplo y ajustá sus datos. Si cambiás una entrada, el recorrido vuelve al inicio.'],
      ['Seguí el recorrido', 'Avanzá paso a paso o reproducí el algoritmo. Cada bloque se corresponde con una línea de pseudocódigo. El verde indica Sí y el rojo indica No.'],
      ['Creá un ejercicio', 'Definí una variable, una comparación numérica y un mensaje para cada resultado. Al guardarlo, aparecerá en el selector de ejemplos.'],
    ],
  },
  puente: {
    name: 'El Puente', title: 'El Puente',
    subtitle: 'Compará una decisión en un diagrama de flujo con su circuito lógico equivalente.',
    icon: Waypoints, view: BridgeView,
    guide: [
      ['Probá las dos condiciones', 'A indica si la persona tiene entrada. B indica si tiene más de 18 años.'],
      ['Compará los resultados', 'El rombo solo toma la rama Sí cuando ambas respuestas son verdaderas. La compuerta AND aplica la misma regla y enciende el LED.'],
    ],
  },
}

function currentModule() {
  const hash = location.hash.slice(1)
  return Object.hasOwn(modules, hash) ? hash : 'compuertas'
}

function App() {
  const [active, setActive] = useState(currentModule)
  const [presentation, setPresentation] = useState(false)
  const [guide, setGuide] = useState(false)
  const { title, subtitle, view: View, guide: tips } = modules[active]

  useEffect(() => {
    function changeModule() {
      setActive(currentModule())
      setGuide(false)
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
      <header className="topbar">
        <div className="container-width bar-inner">
          <a href="#compuertas" className="brand">
            <img src="/chip.svg" width="40" height="40" alt="" />
            <span>Logic<span className="cyan">Lab</span></span>
          </a>
          <nav aria-label="Módulos">
            {Object.entries(modules).map(([id, { name, icon: Icon }]) => (
              <a key={id} href={'#' + id} aria-current={active === id ? 'page' : undefined}>
                <Icon size={19} />{name}
              </a>
            ))}
          </nav>
          <button className="btn primary class-btn" aria-pressed={presentation}
            title="Modo Clase / Pizarra" onClick={() => setPresentation(!presentation)}>
            {presentation ? <X /> : <Presentation />}
            {presentation ? 'Salir de clase' : 'Modo clase'}
          </button>
        </div>
      </header>
      <main className="container-width">
        {!presentation && (
          <div className="page-title">
            <div><h1>{title}</h1><p>{subtitle}</p></div>
            <button className="btn secondary guide-btn" onClick={() => setGuide(true)}>
              <BookOpen />Guía rápida
            </button>
          </div>
        )}
        <View presentation={presentation} />
      </main>
      {guide && (
        <Modal title="Guía rápida" close={() => setGuide(false)}>
          <div className="grid gap-5">
            {tips.map(([name, text]) => (
              <section key={name}><h3 className="cyan mb-1">{name}</h3><p>{text}</p></section>
            ))}
          </div>
        </Modal>
      )}
    </div>
  )
}

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>)
