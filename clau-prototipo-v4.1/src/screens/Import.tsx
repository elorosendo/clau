/* V4 · «Pegar enlace». Clau never reads the listing: it checks the link, says so, and asks for the data.
   The data stays labelled as typed by the person; nothing about licences comes from a listing. */
import { useEffect, useRef, useState } from 'react'
import { Crumbs, NumField } from '../components/ui'
import { bcnReady, loadBcn } from '../data/bcn'
import { findPlaces } from '../data/barrios'
import { linkCurated } from '../data/dynamic'
import { unitsOf } from '../data/model'
import { checkUrl, type ListingReference, type UrlCheck } from '../engine/listing'
import { handoff, session } from '../engine/search'
import { resolve_address, ToolError, type Resolve } from '../engine/tools'
import { go, useStore } from '../store'
import { ConceptPicker, type Pick } from './Home'

export function ImportListing() {
  const { d } = useStore()
  // V4.1 · the link survives a reload of this tab (sessionStorage), never the URL bar
  const [url, setUrl] = useState(handoff.url ?? session.get('import.url') ?? '')
  const [chk, setChk] = useState<UrlCheck | null>(null)
  const [manual, setManual] = useState(false)
  const [address, setAddress] = useState('')
  const [rent, setRent] = useState<number | null>(null)
  const [surface, setSurface] = useState<number | null>(null)
  const [transfer, setTransfer] = useState<number | null>(null)
  const [declared, setDeclared] = useState('')
  const [pick, setPick] = useState<Pick | null>(null)
  const [res, setRes] = useState<Resolve | null>(null)
  const [err, setErr] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const addrRef = useRef<HTMLInputElement>(null)
  // a link typed on the home arrives already checked
  useEffect(() => { const u = handoff.url ?? session.get('import.url'); if (u) { const c = checkUrl(u); setChk(c); if (!c.ok) session.set('import.url', null) } handoff.url = null }, [])
  useEffect(() => { if (chk?.ok || manual) addrRef.current?.focus() }, [chk, manual])

  const listing = (parcel: string | null, zone: string | null, conf: ListingReference['link_confidence']): ListingReference => ({
    id: 'lst-' + Date.now().toString(36), url: chk?.ok ? chk.url : null, host: chk?.ok ? chk.host : null, portal: chk?.ok ? chk.portal : null,
    read_status: 'not_read', fields: { address: address.trim(), rent_eur_month: rent, surface_m2: surface, transfer_price_eur: transfer, declared_activity: declared.trim() || null },
    fields_source: 'declarado por la persona usuaria', saved_at: new Date().toISOString(), parcel_id: parcel, link_confidence: conf, zone_slug: zone,
  })
  const analyse = async (addr = address) => {
    setErr(null); setRes(null)
    if (!addr.trim()) { setErr('Escribe la dirección del local. Si no la sabes exacta, escribe la calle o el barrio.'); return }
    // only a barrio or district: open the zone and keep the listing as approximate
    const places = /\d/.test(addr) ? [] : findPlaces(addr)
    const zone = places.find(x => x.exact && x.kind === 'barrio')
    if (zone?.slug) { d({ t: 'listing', l: listing(null, zone.slug, 'aproximada') }); session.set('import.url', null); go('barrio-' + zone.slug); return }
    if (!bcnReady()) { setBusy(true); try { await loadBcn(); linkCurated() } catch { setBusy(false); setErr('No se pudo cargar el censo en este navegador.'); return } setBusy(false) }
    try {
      const r = resolve_address({ address: addr })
      if (r.status !== 'ok') { setRes(r); return }
      const units = unitsOf(r.parcel_id)
      const unit = units.find(u => /unk$/.test(u.id)) ?? units[0]
      d({ t: 'entry', v: 'local' })
      d({ t: 'loc', loc: { parcel_id: r.parcel_id, unit_id: unit.id } })
      d({ t: 'listing', l: listing(r.parcel_id, null, 'declarada') })
      if (rent !== null) d({ t: 'rent', unit: unit.id, v: rent })
      if (pick && pick !== 'nose') { d({ t: 'concept', c: pick }); d({ t: 'snapshot', reason: 'Primer análisis (desde un anuncio)' }) } else d({ t: 'concept', c: null })
      session.set('import.url', null); go('pasaporte')
    } catch (e) { setErr(e instanceof ToolError ? e.message : 'No se pudo interpretar la dirección.') }
  }
  const showForm = manual || chk?.ok
  return (
    <main id="main" tabIndex={-1} className="band import">
      <Crumbs items={[['Analizar', 'analizar'], ['Pegar enlace', null]]} />
      <h1>Pega el enlace de un anuncio</h1>
      <p className="lead">Lo guardamos como fuente de tu análisis. Clau no lee el anuncio ni copia sus fotos o textos: los datos los confirmas tú.</p>
      <form className="entry imp-url" onSubmit={e => { e.preventDefault(); const c = checkUrl(url); setChk(c); session.set('import.url', c.ok ? url.trim() : null) }} noValidate>
        <label htmlFor="lurl">Enlace del anuncio</label>
        <div className="us-row"><input id="lurl" value={url} onChange={e => { setUrl(e.target.value); setChk(null) }} placeholder="https://www.idealista.com/inmueble/…" inputMode="url" autoComplete="off" aria-invalid={chk ? !chk.ok : undefined} />
          <button className={'btn' + (showForm ? '' : ' warm')} type="submit">Continuar</button></div>
        {chk && !chk.ok && <p className="err small" role="alert">{chk.reason}</p>}
        {!showForm && <p className="small"><button type="button" className="link sm" onClick={() => setManual(true)}>No tengo el enlace: escribir los datos</button></p>}
      </form>
      {showForm && (
        <section className="imp-data" aria-labelledby="imp-h">
          {chk?.ok && <div className="note" role="status"><b>No hemos podido leer el anuncio.</b> Confirma la dirección y añade los datos que conozcas.<br /><span className="small muted">Enlace guardado: {chk.portal ?? chk.host}. Clau no tiene acceso autorizado a portales de anuncios.</span></div>}
          <h2 id="imp-h" className="h4">Añadir datos del anuncio</h2>
          <p className="small muted">Solo lo que sepas. La dirección es lo único necesario; el resto mejora el análisis.</p>
          <form className="entry" onSubmit={e => { e.preventDefault(); void analyse() }} noValidate>
            <label htmlFor="laddr">Dirección del local *</label>
            <input id="laddr" ref={addrRef} value={address} onChange={e => { setAddress(e.target.value); setRes(null); setErr(null) }} placeholder="Calle y número, o el barrio si el anuncio no lo dice" autoComplete="off" aria-invalid={!!err} />
            {err && <p className="err small" role="alert">{err}</p>}
            {res && res.status !== 'ok' && <div className="issue" role="alert"><p className="small">{res.message}</p>{'options' in res && res.options.length > 0 && <div className="row">{res.options.map(o => <button type="button" key={o} className="chip" onClick={() => { setAddress(o); void analyse(o) }}>{o}</button>)}</div>}</div>}
            {busy && <p className="us-busy small" role="status"><span className="dot" aria-hidden="true" /> Cargando el censo de locales de Barcelona…</p>}
            <div className="imp-grid">
              <NumField id="lrent" label="Alquiler" unit="€/mes" value={rent} onCommit={setRent} />
              <NumField id="lsurf" label="Superficie" unit="m²" value={surface} onCommit={setSurface} />
              <NumField id="ltr" label="Precio de traspaso" unit="€" value={transfer} onCommit={setTransfer} />
              <div className="field imp-act"><label htmlFor="lact">Actividad que indica el anuncio</label><input id="lact" value={declared} onChange={e => setDeclared(e.target.value)} placeholder="p. ej. bar restaurante" maxLength={80} /><small className="muted">Que el anuncio diga «bar» no confirma que haya licencia.</small></div>
            </div>
            <ConceptPicker value={pick} onChange={setPick} name="imp-concept" legend="¿Qué quieres abrir tú? (opcional)" />
            <div className="entry-actions"><button className="btn warm" type="submit">Analizar con estos datos</button></div>
            <p className="small muted">Guardamos estos datos como «declarados por ti», con la fecha de hoy, solo en este navegador. Si la dirección es aproximada, te llevamos al barrio y te pedimos confirmarla antes de analizar un local.</p>
          </form>
        </section>
      )}
    </main>
  )
}
