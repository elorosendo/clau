import { useRef, useState } from 'react'
import { go, useStore, useT } from '../store'
import { HeroArt, Rings } from '../components/Art'
import { Badge, Btn } from '../components/ui'
import { CAFE } from '../components/Dock'

type Mode = 'idea' | 'direccion' | 'anuncio' | 'pdf'
const MODES: [Mode, string, string][] = [
  ['idea', 'Describe tu idea', 'Quiero abrir una specialty coffee con cocina pequeña en Sant Martí, con unos 100.000 €'],
  ['direccion', 'Dirección', 'Calle, número y ciudad'],
  ['anuncio', 'Enlace de anuncio', 'Pega el enlace de un anuncio de traspaso o alquiler'],
  ['pdf', 'Adjuntar PDF', ''],
]
export function interpret(q: string) {
  const s = q.toLowerCase()
  const out: [string, string][] = []
  if (/caf|coffee/.test(s)) out.push(['Actividad', 'Cafetería specialty'])
  else if (/panad|pan /.test(s)) out.push(['Actividad', 'Panadería'])
  else if (/restaur|bar/.test(s)) out.push(['Actividad', 'Restauración'])
  const m = s.match(/(\d[\d.\s]*)\s*(k|mil|€|euros)/)
  if (m) { let n = Number(m[1].replace(/[.\s]/g, '')); if (m[2] === 'k' || m[2] === 'mil') n *= 1000; out.push(['Presupuesto', n.toLocaleString('es-ES') + ' €']) }
  const z = ['sant martí', 'sant marti', 'gràcia', 'gracia', 'poblenou', 'eixample', 'sants'].find(z => s.includes(z))
  if (z) out.push(['Zona', z.split(' ').map(w => w[0].toUpperCase() + w.slice(1)).join(' ')])
  if (/cocina|comida|cocin/.test(s)) out.push(['Cocina', 'Pequeña, por confirmar'])
  return out
}

export function Home() {
  const t = useT()
  const { d, toast } = useStore()
  const addIdea = (r: [string, string][]) => {
    const act = r.find(x => x[0] === 'Actividad')?.[1]
    const sub = r.filter(x => x[0] !== 'Actividad').map(x => x[1]).join(' · ') || 'Por concretar'
    if (!act || /caf/i.test(act)) d({ t: 'idea', idea: { ...CAFE, sub: act ? sub : CAFE.sub, last: 'intake', at: new Date().toISOString() } })
    else d({ t: 'idea', idea: { id: 'idea-' + act.toLowerCase().replace(/\W+/g, '-'), title: act, sub, route: 'intake', last: 'intake', at: new Date().toISOString() } })
  }
  const [mode, setMode] = useState<Mode>('idea')
  const [q, setQ] = useState('')
  const [err, setErr] = useState('')
  const [file, setFile] = useState('')
  const [read, setRead] = useState<[string, string][] | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const submit = () => {
    setErr('')
    if (mode === 'pdf') { if (!file) return setErr('Elige un PDF para continuar.'); d({ t: 'intake', patch: { files: [file] } }); return go('intake') }
    if (!q.trim()) return setErr('Escribe algo para empezar, o elige el local de demostración.')
    if (mode === 'anuncio' && !/^https?:\/\//.test(q.trim())) return setErr('Eso no parece un enlace. Debe empezar por http:// o https://')
    if (mode === 'anuncio') { toast('Clau no lee anuncios automáticamente. Te pediremos los datos que falten.'); return go('intake') }
    if (mode === 'direccion' && !/barcelona|bcn/i.test(q)) return setErr('Por ahora solo analizamos Barcelona. Añade «Barcelona» a la dirección o usa el local de demostración.')
    if (mode === 'direccion') return go('intake')
    const r = interpret(q); setRead(r); addIdea(r)
  }

  return (
    <main id="main">
      <section className="hero">
        <div className="hero-copy">
          <h1>{t('hero')}</h1>
          <p className="lede">{t('sub')}</p>
          <form className="search" onSubmit={e => { e.preventDefault(); submit() }}>
            <div className="seg" role="tablist" aria-label="Tipo de búsqueda">
              {MODES.map(([m, l]) => <button key={m} role="tab" type="button" aria-selected={mode === m} onClick={() => { setMode(m); setErr(''); setRead(null) }}>{l}</button>)}
            </div>
            {mode === 'pdf' ? (
              <div className="drop">
                <input ref={fileRef} id="pdf" type="file" accept="application/pdf" className="sr" onChange={e => setFile(e.target.files?.[0]?.name ?? '')} />
                <label htmlFor="pdf" className="btn ghost">Elegir PDF</label>
                <span>{file || 'Ficha del anuncio, plano o licencia. Se queda en tu navegador.'}</span>
              </div>
            ) : (
              <>
                <label className="sr" htmlFor="q">{MODES.find(m => m[0] === mode)![1]}</label>
                <textarea id="q" rows={2} value={q} onChange={e => setQ(e.target.value)} placeholder={MODES.find(m => m[0] === mode)![2]} aria-invalid={!!err} aria-describedby={err ? 'q-err' : undefined}
                  onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit() } }} />
              </>
            )}
            {err && <p className="err" id="q-err" role="alert">{err}</p>}
            <div className="search-row">
              <button type="submit" className="btn dark">{mode === 'idea' ? 'Interpretar' : t('analyze')}</button>
              <button type="button" className="link on-color" onClick={() => go('intake')}>Usar el local de demostración SM-01</button>
            </div>
          </form>
          {read && (
            <div className="read" role="status">
              <strong>Clau ha entendido</strong>
              {read.length ? <ul>{read.map(([k, v]) => <li key={k}><span>{k}</span>{v}</li>)}</ul> : <p>No he reconocido actividad, zona ni presupuesto. Puedes completarlo en el siguiente paso.</p>}
              <div className="read-act"><Btn kind="dark" to="intake">Analizar mi local</Btn><Btn kind="ghost" to="mapa">Explorar zonas</Btn></div>
            </div>
          )}
        </div>
        <div className="hero-pic"><HeroArt /><span className="tag">Ilustración</span></div>
      </section>

      <section className="band entries" aria-labelledby="ent">
        <h2 id="ent">¿Por dónde quieres empezar?</h2>
        <div className="grid4">
          {[
            ['Analizar un local', 'Tienes una dirección o un anuncio. Descubre qué puedes abrir y qué necesitas.', 'intake'],
            ['Explorar una idea', 'Sabes qué negocio quieres. Mira qué zonas encajan y dónde hay competencia.', 'mapa'],
            ['Consultar licencias', 'Entiende la diferencia entre una licencia nueva y un cambio de titularidad.', 'pasaporte-licencias'],
            ['Descubrir oportunidades', 'Locales sin actividad observada y categorías que faltan en un barrio.', 'mapa'],
          ].map(([h, p, to], i) => (
            <a key={h} className={'entry e' + i} href={'#' + to}><h3>{h}</h3><p>{p}</p><span aria-hidden="true">→</span></a>
          ))}
        </div>
      </section>

      <section className="band aub how">
        <div className="how-copy">
          <h2>Antes de firmar, entiende qué puedes abrir y qué necesitas para hacerlo.</h2>
          <p>Clau reúne urbanismo, licencias, condiciones técnicas, historial y mercado en un pasaporte por local. Cada dato dice de dónde viene, cuándo se comprobó y si está verificado o solo declarado.</p>
          <ol className="steps">
            <li><strong>Cuéntanos tu idea</strong> Actividad, cocina, horario y presupuesto. Puedes responder «No lo sé».</li>
            <li><strong>Lee el pasaporte</strong> Potencial, condicionantes y lo que falta por comprobar.</li>
            <li><strong>Decide el siguiente paso</strong> Compara locales, pide un informe o consulta a un técnico.</li>
          </ol>
          <div className="row"><Btn to="intake">{t('check')}</Btn><Btn kind="ghost" to="comparar">{t('compare')}</Btn></div>
        </div>
        <div className="how-pic"><Rings size={300} /><p>Área de influencia: lo que pasa a 100, 300 y 500 metros también decide.</p></div>
      </section>

      <section className="band preview">
        <div>
          <h2>Un pasaporte por local, como el historial de un coche.</h2>
          <p>No te damos una nota mágica. Te decimos qué sabemos, cómo lo sabemos y qué no sabemos todavía.</p>
          <Btn to="pasaporte">Ver el pasaporte de demostración</Btn>
        </div>
        <a className="mini-pass" href="#pasaporte" aria-label="Abrir el pasaporte de demostración SM-01">
          <span className="mp-top"><strong>SM-01 · Sant Martí</strong><small>Ficticio</small></span>
          <span className="mp-nums"><span><b>95 m²</b>superficie</span><span><b>€1.450</b>al mes</span><span><b>Sin</b>traspaso</span></span>
          <span className="mp-rows">
            <span>Uso comercial en planta baja <Badge s="verificado" /></span>
            <span>Salida de humos <Badge s="pendiente" /></span>
            <span>Licencia anterior <Badge s="insuficiente" /></span>
          </span>
        </a>
      </section>
    </main>
  )
}
