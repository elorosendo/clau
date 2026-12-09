import { EQUIPMENT, type Answers } from '../engine/project'
import { useStore } from '../store'
import { Choice, NumField } from './ui'

type Q = keyof Answers
const ORDER: Q[] = ['prep', 'extraction', 'equipment', 'step', 'toilets', 'capacity', 'power_kw']
/** Progressive questions: shows only what matters for the current concept, unanswered first. */
export function Questions({ limit, all }: { limit?: number; all?: boolean }) {
  const { p, d, toast } = useStore()
  const a = p.answers
  const relevant = ORDER.filter(k => !(k === 'extraction' && p.concept === 'cafe_sin_cocina' && !a.equipment.some(e => ['plancha', 'freidora', 'fogones', 'horno_conv'].includes(e))))
  const unanswered = relevant.filter(k => k === 'equipment' ? a.equipment.length === 0 : a[k] === null)
  const show = all ? relevant : unanswered.slice(0, limit ?? 3)
  const set = (patch: Partial<Answers>) => { if (Object.values(patch).every(v => v === null)) toast('Anotado como pregunta abierta: aparecerá en «Lo que no sabemos».'); d({ t: 'answers', patch }) }
  if (!show.length) return <p className="muted">Has respondido todas las preguntas técnicas de este concepto. Puedes cambiarlas en «Viabilidad técnica».</p>
  return (
    <div className="questions">
      {show.map(k => {
        switch (k) {
          case 'prep': return <Choice key={k} name="prep" legend="¿Cómo vas a preparar la comida?" value={a.prep} onChange={v => set({ prep: v === 'nose' ? null : v })} options={[{ v: 'sin_coccion', l: 'Sin cocción', d: 'Frío, bollería regenerada' }, { v: 'plancha_horno', l: 'Plancha u horno', d: 'Cocina ligera' }, { v: 'fuegos', l: 'Fuegos y freidora', d: 'Cocina completa' }, { v: 'nose', l: 'No lo sé' }]} />
          case 'extraction': return <Choice key={k} name="ext" legend="¿Hay salida de humos a cubierta?" value={a.extraction} onChange={v => set({ extraction: v === 'nose' ? null : v })} options={[{ v: 'si', l: 'Sí' }, { v: 'no', l: 'No' }, { v: 'nose', l: 'No lo sé' }]} />
          case 'equipment': return (
            <fieldset key={k} className="choice"><legend>¿Qué equipos tendrás?</legend>
              <div className="opts checks">{EQUIPMENT.map(e => <label key={e.id} className={'opt' + (a.equipment.includes(e.id) ? ' on' : '')}><input type="checkbox" checked={a.equipment.includes(e.id)} onChange={() => set({ equipment: a.equipment.includes(e.id) ? a.equipment.filter(x => x !== e.id) : [...a.equipment, e.id] })} /><span><b>{e.label}</b></span></label>)}</div>
            </fieldset>)
          case 'step': return <Choice key={k} name="step" legend="¿Hay escalón en la entrada?" value={a.step} onChange={v => set({ step: v === 'nose' ? null : v })} options={[{ v: 'si', l: 'Sí' }, { v: 'no', l: 'No' }, { v: 'nose', l: 'No lo sé' }]} />
          case 'toilets': return <Choice key={k} name="toil" legend="¿Qué aseos tiene?" value={a.toilets} onChange={v => set({ toilets: v === 'nose' ? null : v })} options={[{ v: 'ninguno', l: 'Ninguno' }, { v: 'uno', l: 'Uno, no adaptado' }, { v: 'uno_adaptado', l: 'Uno adaptado' }, { v: 'dos_o_mas', l: 'Dos o más' }, { v: 'nose', l: 'No lo sé' }]} />
          case 'capacity': return <NumField key={k} id="cap" label="¿Cuántas personas quieres acoger a la vez?" value={a.capacity} onCommit={v => set({ capacity: v === null ? null : Math.round(v) })} unit="personas" />
          case 'power_kw': return <NumField key={k} id="pkw" label="Potencia eléctrica contratada" value={a.power_kw} onCommit={v => set({ power_kw: v })} unit="kW" hint="Aparece en la factura de la luz. Vacío si no lo sabes." />
        }
      })}
      {!all && <p className="small muted">Si no sabes una respuesta, déjala: se queda como pregunta abierta. «No lo sé» nunca cuenta como sí ni como no.</p>}
    </div>
  )
}
