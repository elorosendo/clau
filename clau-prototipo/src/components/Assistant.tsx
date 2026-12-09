import { useEffect, useRef, useState } from 'react'
import { go } from '../store'

type Reply = { text: string; basis: string; actions: { label: string; to: string }[] }
const R: Record<string, Reply> = {
  humos: { text: 'No sabemos aún si existe una salida de humos autorizable. Un técnico debe comprobar el recorrido, las características del edificio y los permisos necesarios.', basis: 'Basado en: evidencia «Salida de humos», estado Pendiente de verificar (demo).', actions: [{ label: 'Ver viabilidad técnica', to: 'pasaporte-tecnica' }, { label: 'Consultar a un técnico', to: 'revision' }] },
  licencia: { text: 'Este local no tiene traspaso y no consta ninguna licencia anterior. Lo previsible es tramitar una actividad nueva, no un cambio de titularidad. Antes, conviene comprobar si el plan de usos permite otra cafetería en este punto por densidad y distancias.', basis: 'Basado en: 2 evidencias de Licencias (Declarado y Pendiente, demo).', actions: [{ label: 'Ver licencias', to: 'pasaporte-licencias' }, { label: 'Solicitar informe', to: 'informe' }] },
  dinero: { text: 'Con los supuestos actuales, el resultado operativo simplificado es positivo pero estrecho: necesitas unos 64 clientes al día para cubrir costes fijos. No es una previsión ni un beneficio neto. Prueba a cambiar ticket o clientes en el simulador.', basis: 'Basado en: simulador de Finanzas con tus parámetros.', actions: [{ label: 'Abrir simulador', to: 'pasaporte-finanzas' }, { label: 'Comparar locales', to: 'comparar' }] },
  historia: { text: 'Hemos observado tres usos desde 2014 y ninguno desde 2024. Son observaciones puntuales, no fechas de apertura o cierre, y no prueban que los negocios anteriores fracasaran.', basis: 'Basado en: 4 observaciones del Historial (demo).', actions: [{ label: 'Ver historial', to: 'pasaporte-historial' }] },
  mercado: { text: 'En 300 m hay 6 cafeterías, 2 de ellas specialty, y bastantes oficinas. Por eso la adecuación para cafetería es alta (85/100). Es un indicador comparativo, no una probabilidad de éxito, y no supera una restricción legal.', basis: 'Basado en: instantánea de mercado simulada, radio 300 m.', actions: [{ label: 'Ver mercado', to: 'pasaporte-mercado' }, { label: 'Abrir mapa', to: 'mapa' }] },
  fallback: { text: 'No tengo datos suficientes para responder a eso con seguridad en este local. Puedo explicarte la evidencia que sí tenemos o ayudarte a pedir una revisión profesional.', basis: 'Sin evidencia relacionada en la demo.', actions: [{ label: 'Ver resumen', to: 'pasaporte' }, { label: 'Consultar a un técnico', to: 'revision' }] },
}
function match(q: string): Reply {
  const s = q.toLowerCase()
  if (/hum|extrac|cocina|chimenea|ventil/.test(s)) return R.humos
  if (/licen|traspas|titular|permiso|legal|plan de usos/.test(s)) return R.licencia
  if (/rentab|dinero|gan|cost|inver|finan|precio|alquiler|cliente/.test(s)) return R.dinero
  if (/histor|antes|cerr|fracas/.test(s)) return R.historia
  if (/compet|mercado|zona|barrio|demanda/.test(s)) return R.mercado
  return R.fallback
}
const SUGGEST = ['¿Puedo cocinar aquí?', '¿Necesito una licencia nueva?', '¿Es rentable con este alquiler?', '¿Qué había antes en el local?']

export function Assistant() {
  const [open, setOpen] = useState(false)
  const [log, setLog] = useState<{ q: string; r: Reply }[]>([])
  const [q, setQ] = useState('')
  const [busy, setBusy] = useState(false)
  const end = useRef<HTMLDivElement>(null)
  useEffect(() => { end.current?.scrollIntoView({ block: 'end' }) }, [log, busy])
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false); addEventListener('keydown', k); return () => removeEventListener('keydown', k) }, [])
  const ask = (text: string) => {
    if (!text.trim()) return
    setQ(''); setBusy(true)
    setTimeout(() => { setLog(l => [...l, { q: text, r: match(text) }]); setBusy(false) }, 650)
  }
  return (
    <>
      <button className="ai-fab" onClick={() => setOpen(true)} aria-haspopup="dialog">
        <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><circle cx="9" cy="9" r="7.5" fill="none" stroke="currentColor" strokeWidth="1.6" /><circle cx="9" cy="9" r="3" fill="currentColor" /></svg>
        Pregunta a Clau
      </button>
      {open && (
        <div className="ai-wrap" onClick={e => e.target === e.currentTarget && setOpen(false)}>
          <section className="ai" role="dialog" aria-modal="true" aria-label="Asistente de Clau">
            <header>
              <div><strong>Asistente Clau</strong><small>Explica la evidencia de este local. Respuestas simuladas.</small></div>
              <button className="icon" onClick={() => setOpen(false)} aria-label="Cerrar asistente">×</button>
            </header>
            <div className="ai-log" aria-live="polite">
              {log.length === 0 && <p className="ai-intro">Pregúntame sobre licencias, la salida de humos, el historial o los números de SM-01. Te diré qué sabemos, cómo lo sabemos y qué falta.</p>}
              {log.map((m, i) => (
                <div key={i}>
                  <p className="ai-q">{m.q}</p>
                  <div className="ai-a"><p>{m.r.text}</p><small>{m.r.basis}</small>
                    <div className="ai-act">{m.r.actions.map(a => <button key={a.to} className="btn ghost sm" onClick={() => { setOpen(false); go(a.to) }}>{a.label}</button>)}</div>
                  </div>
                </div>
              ))}
              {busy && <p className="ai-a busy"><span className="dots" aria-label="Pensando"><i /><i /><i /></span></p>}
              <div ref={end} />
            </div>
            <div className="ai-sug">{SUGGEST.map(s => <button key={s} className="chip" onClick={() => ask(s)}>{s}</button>)}</div>
            <form className="ai-form" onSubmit={e => { e.preventDefault(); ask(q) }}>
              <label className="sr" htmlFor="ai-input">Tu pregunta</label>
              <input id="ai-input" value={q} onChange={e => setQ(e.target.value)} placeholder="Escribe tu pregunta" autoComplete="off" />
              <button className="btn primary" type="submit">Enviar</button>
            </form>
          </section>
        </div>
      )}
    </>
  )
}
