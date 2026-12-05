import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Icon } from '../components/Icon'
import { LabelSheet, type LabelData } from '../components/LabelSheet'
import { highestCodeNumber, reserveThrough, sortByCode, useStore } from '../lib/store'

const PER_SHEET = 10
const code = (n: number) => 'SK-' + String(n).padStart(3, '0')
const chunk = <T,>(a: T[], n: number) => Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, i * n + n))

export function LabelsPage() {
  const { ready, bins } = useStore()
  const [params] = useSearchParams()
  const preset = params.get('bins')
  const [mode, setMode] = useState<'blank' | 'bins'>(preset ? 'bins' : 'blank')
  const [sheets, setSheets] = useState(1)
  const [start, setStart] = useState<number | null>(null)
  const [picked, setPicked] = useState<Set<string> | null>(null)
  const [printed, setPrinted] = useState('')

  useEffect(() => {
    if (!ready) return
    if (start === null) setStart(highestCodeNumber() + 1)
    if (picked === null) setPicked(new Set(preset ? preset.split(',') : bins.map((b) => b.id)))
  }, [ready, start, picked, preset, bins])

  const sorted = useMemo(() => [...bins].sort(sortByCode), [bins])

  const labels: LabelData[] = useMemo(() => {
    if (mode === 'blank') {
      if (start === null) return []
      return Array.from({ length: sheets * PER_SHEET }, (_, i) => ({ code: code(start + i) }))
    }
    return sorted.filter((b) => picked?.has(b.id)).map((b) => ({ code: b.code, bin: b }))
  }, [mode, start, sheets, sorted, picked])

  const pages = chunk(labels, PER_SHEET)

  async function print() {
    if (!labels.length) return
    if (mode === 'blank' && start !== null) {
      const last = start + labels.length - 1
      await reserveThrough(last)
      setPrinted(`Printed ${code(start)} to ${code(last)}. Stick them on, then scan one to set up that bin.`)
    }
    window.print()
  }

  function nextBatch() {
    setStart(highestCodeNumber() + 1)
    setPrinted('')
  }

  function toggle(id: string) {
    const next = new Set(picked)
    if (next.has(id)) next.delete(id)
    else next.add(id)
    setPicked(next)
  }

  return (
    <>
      <div className="page labels-page no-print">
        <Link to="/" className="back"><Icon name="back" size={18} />All storage</Link>
        <h1 className="page-title">Print labels</h1>
        <p className="muted">10 labels per letter page, 4 by 2 inches. Fits Avery 5163 sticker sheets, or print on plain paper and cut. Print at 100% scale.</p>

        <div className="segmented" role="tablist" aria-label="Label type">
          <button role="tab" aria-selected={mode === 'blank'} onClick={() => setMode('blank')}>Blank labels</button>
          <button role="tab" aria-selected={mode === 'bins'} onClick={() => setMode('bins')} disabled={!bins.length}>My bins</button>
        </div>

        {mode === 'blank' ? (
          <div className="panel">
            <p>Each label gets its own code. Stick them on your bins, then scan one to name it and add what's inside.</p>
            <div className="field-row center">
              <span className="field-label">Sheets</span>
              <div className="stepper">
                <button aria-label="Fewer sheets" onClick={() => setSheets(Math.max(1, sheets - 1))}>−</button>
                <span>{sheets}</span>
                <button aria-label="More sheets" onClick={() => setSheets(Math.min(10, sheets + 1))}>+</button>
              </div>
              {start !== null && <span className="muted mono small">{code(start)} to {code(start + sheets * PER_SHEET - 1)}</span>}
            </div>
            {printed && (
              <div className="banner ok col">
                <span>{printed}</span>
                <button className="text-btn tight" onClick={nextBatch}>Make the next batch</button>
              </div>
            )}
          </div>
        ) : (
          <div className="panel">
            <div className="actions start">
              <button className="btn" onClick={() => setPicked(new Set(bins.map((b) => b.id)))}>Select all</button>
              <button className="btn" onClick={() => setPicked(new Set())}>Clear</button>
            </div>
            <ul className="list pick">
              {sorted.map((b) => (
                <li key={b.id}>
                  <label>
                    <input type="checkbox" checked={!!picked?.has(b.id)} onChange={() => toggle(b.id)} />
                    <span className="dot" style={{ background: b.color }} />
                    <span className="row-main"><b>{b.name}</b>{b.location && <small>{b.location}</small>}</span>
                    <span className="code">{b.code}</span>
                  </label>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="group-head">
          <h2>{labels.length ? `${pages.length} ${pages.length === 1 ? 'sheet' : 'sheets'} · ${labels.length} ${labels.length === 1 ? 'label' : 'labels'}` : 'Pick at least one bin'}</h2>
        </div>
        <div className="previews">
          {pages.map((p, i) => <Preview key={i} labels={p} />)}
        </div>

        <div className="dock">
          <button className="btn primary big grow" onClick={print} disabled={!labels.length}><Icon name="print" />Print {labels.length === 1 ? "1 label" : labels.length ? `${labels.length} labels` : "labels"}</button>
        </div>
      </div>

      <div className="print-only">
        {pages.map((p, i) => <LabelSheet key={i} labels={p} />)}
      </div>
    </>
  )
}

/** Real size sheet, scaled down to fit the screen. */
function Preview({ labels }: { labels: LabelData[] }) {
  const box = useRef<HTMLDivElement>(null)
  const [z, setZ] = useState(0.4)
  useLayoutEffect(() => {
    const el = box.current!
    const ro = new ResizeObserver(() => setZ(el.clientWidth / 816))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return (
    <div className="preview" ref={box} style={{ height: 1056 * z }}>
      <div style={{ transform: `scale(${z})`, transformOrigin: '0 0' }}>
        <LabelSheet labels={labels} />
      </div>
    </div>
  )
}
