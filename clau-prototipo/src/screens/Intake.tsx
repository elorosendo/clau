import { useEffect, useState } from 'react'
import { data, eur, go, useStore, type Intake as IT } from '../store'
import { Btn, Fict } from '../components/ui'
import { CAFE } from '../components/Dock'

type Opt = [string, string, string?]
const Q: { key: keyof IT; title: string; help: string; opts: Opt[] }[] = [
  { key: 'activity', title: '¿Qué negocio quieres abrir?', help: 'La actividad decide qué normas aplican. Puedes cambiarla después.', opts: data.activities.map(a => [a.id, a.name, a.group]) },
  { key: 'food', title: '¿Vas a preparar comida?', help: 'No es lo mismo servir bollería que cocinar a la plancha. Cambia la ventilación, la extracción y el tipo de actividad.', opts: [['bebidas', 'Solo bebidas y productos ya elaborados'], ['ligera', 'Cocina ligera sin humos', 'Horno eléctrico, tostadas, montaje'], ['coccion', 'Cocina con plancha, fuego o freidora'], ['nose', 'No lo sé todavía']] },
  { key: 'extraction', title: '¿El local tiene salida de humos?', help: 'Una chimenea autorizable hasta la cubierta suele ser el punto más delicado de un local de restauración.', opts: [['si', 'Sí, consta en el anuncio o lo he visto'], ['no', 'No tiene'], ['nose', 'No lo sé']] },
  { key: 'hours', title: '¿Qué horario tendrás?', help: 'El horario afecta a la acústica y a algunas normas de usos.', opts: [['dia', 'Diurno, cierre antes de las 21 h'], ['tarde', 'Hasta medianoche'], ['noche', 'Nocturno'], ['nose', 'No lo sé']] },
]
const STEPS = ['Local', 'Actividad', 'Comida', 'Extracción', 'Horario', 'Superficie y presupuesto', 'Documentos']
const SAMPLE_DOCS = ['plano_local_SM-01_demo.pdf', 'fotos_fachada_demo.zip', 'anuncio_SM-01_demo.pdf']

export function Intake() {
  const { s, d } = useStore()
  const [step, setStep] = useState(0)
  const [phase, setPhase] = useState<'form' | 'analyzing' | 'done'>('form')
  const [err, setErr] = useState('')
  const i = s.intake
  const set = (p: Partial<IT>) => { setErr(''); d({ t: 'intake', patch: p }) }
  const last = STEPS.length - 1

  const next = () => {
    if (step >= 1 && step <= 4) { const q = Q[step - 1]; if (!i[q.key]) return setErr('Elige una opción. Si no lo sabes, marca «No lo sé».') }
    if (step === 5 && (!i.budget || Number(i.budget) <= 0)) return setErr('Indica un presupuesto aproximado, aunque sea una horquilla.')
    if (step < last) setStep(step + 1)
    else { setPhase('analyzing') }
  }
  useEffect(() => {
    if (phase !== 'analyzing') return
    const t = setTimeout(() => { setPhase('done'); d({ t: 'set', patch: { intakeDone: true } }); d({ t: 'idea', idea: { ...CAFE, last: 'pasaporte', at: new Date().toISOString() } }) }, 2600)
    return () => clearTimeout(t)
  }, [phase])
  const unit = data.commercial_units.find(u => u.id === i.unit)!
  const unknowns = [i.food, i.extraction, i.hours].filter(v => v === 'nose').length + (i.surface === '' ? 1 : 0)

  if (phase !== 'form') return (
    <main id="main" className="intake">
      <div className="analyzing">
        <h1>{phase === 'done' ? 'Pasaporte listo' : 'Analizando SM-01'}</h1>
        <ul className="checks" aria-live="polite">
          {['Identificando parcela y local por separado', 'Buscando normas aplicables a ' + (data.activities.find(a => a.id === i.activity)?.name ?? 'la actividad'), 'Revisando historial observado', 'Calculando escenario financiero ilustrativo'].map((l, k) => (
            <li key={l} className="tick" style={{ animationDelay: k * 0.55 + 's' }}>{l}</li>
          ))}
        </ul>
        {phase === 'done' && (
          <div className="done">
            <p>Estado inicial: <strong>Viabilidad por determinar</strong>. {unknowns > 0 ? `Has dejado ${unknowns} respuesta${unknowns > 1 ? 's' : ''} como «No lo sé»: aparecen como datos pendientes, no como problemas.` : ''}</p>
            <Btn to="pasaporte">Ver el pasaporte</Btn>
          </div>
        )}
      </div>
    </main>
  )

  return (
    <main id="main" className="intake">
      <div className="progress" aria-label={`Paso ${step + 1} de ${STEPS.length}: ${STEPS[step]}`}>
        <div className="bar"><span style={{ width: ((step + 1) / STEPS.length) * 100 + '%' }} /></div>
        <small>Paso {step + 1} de {STEPS.length} · {STEPS[step]}</small>
      </div>
      <form className="q" onSubmit={e => { e.preventDefault(); next() }}>
        {step === 0 && (
          <fieldset>
            <legend><h1>Confirma el local</h1></legend>
            <p className="help">Clau distingue la parcela (el edificio y sus normas) del local comercial (la unidad que alquilas). Elige el local de demostración.</p>
            <div className="opts">
              {data.commercial_units.map(u => (
                <label key={u.id} className="opt big">
                  <input type="radio" name="unit" checked={i.unit === u.id} onChange={() => set({ unit: u.id, surface: String(u.surface_m2) })} />
                  <span><strong>{u.code} · {u.district}</strong><small>{u.address_label}</small><small>{u.surface_m2} m² · {eur(u.rent_month)}/mes · {u.traspaso ? 'traspaso ' + eur(u.traspaso) : 'sin traspaso'}</small></span>
                </label>
              ))}
            </div>
            <Fict>Locales y direcciones de demostración. No son oportunidades reales.</Fict>
          </fieldset>
        )}
        {step >= 1 && step <= 4 && (() => { const q = Q[step - 1]; return (
          <fieldset>
            <legend><h1>{q.title}</h1></legend>
            <p className="help">{q.help}</p>
            <div className="opts">
              {q.opts.map(([v, l, sub]) => (
                <label key={v} className={'opt' + (v === 'nose' ? ' nose' : '')}>
                  <input type="radio" name={q.key} checked={i[q.key] === v} onChange={() => set({ [q.key]: v })} />
                  <span><strong>{l}</strong>{sub && <small>{sub}</small>}</span>
                </label>
              ))}
            </div>
          </fieldset>
        ) })()}
        {step === 5 && (
          <fieldset>
            <legend><h1>Superficie y presupuesto</h1></legend>
            <p className="help">Usamos estas cifras para el escenario financiero. Son orientativas.</p>
            <div className="fields">
              <label className="field"><span>Superficie útil (m²)</span>
                <input type="number" inputMode="numeric" min="0" value={i.surface} onChange={e => set({ surface: e.target.value })} disabled={i.surface === ''} />
              </label>
              <label className="check"><input type="checkbox" checked={i.surface === ''} onChange={e => set({ surface: e.target.checked ? '' : String(unit.surface_m2) })} /> No lo sé</label>
              <label className="field"><span>Presupuesto máximo (€)</span>
                <input type="number" inputMode="numeric" min="0" step="1000" value={i.budget} onChange={e => set({ budget: e.target.value })} />
              </label>
            </div>
          </fieldset>
        )}
        {step === 6 && (
          <fieldset>
            <legend><h1>¿Tienes documentos?</h1></legend>
            <p className="help">Plano, licencia anterior o fotos ayudan a pasar datos de «Pendiente» a «Declarado». Es opcional. En esta demo nada sale de tu navegador.</p>
            <div className="drop">
              <input id="docs" type="file" multiple className="sr" onChange={e => set({ files: [...i.files, ...Array.from(e.target.files ?? []).map(f => f.name)] })} />
              <label htmlFor="docs" className="btn ghost">Elegir archivos</label>
              <button type="button" className="link" onClick={() => set({ files: Array.from(new Set([...i.files, ...SAMPLE_DOCS])) })}>Añadir documentos de ejemplo</button>
            </div>
            {i.files.length > 0 ? (
              <ul className="files">{i.files.map(f => <li key={f}><span>{f}</span><button type="button" className="link" onClick={() => set({ files: i.files.filter(x => x !== f) })} aria-label={'Quitar ' + f}>Quitar</button></li>)}</ul>
            ) : <p className="muted">Ningún documento añadido. Puedes continuar sin ellos.</p>}
          </fieldset>
        )}
        {err && <p className="err" role="alert">{err}</p>}
        <div className="q-nav">
          <button type="button" className="btn quiet" onClick={() => step ? setStep(step - 1) : go('inicio')}>Atrás</button>
          <button type="submit" className="btn primary">{step === last ? 'Analizar mi local' : 'Continuar'}</button>
        </div>
      </form>
    </main>
  )
}
