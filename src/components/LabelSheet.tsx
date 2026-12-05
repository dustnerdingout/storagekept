import { Qr } from './Qr'
import { LogoIcon } from './Logo'
import { binUrl } from '../lib/codes'
import type { Bin } from '../lib/types'

export type LabelData = { code: string; bin?: Bin }

/**
 * One US Letter page of 10 labels, 4 x 2 in, laid out to match Avery 5163.
 * Sized in real inches so it prints at 100% scale.
 */
export function LabelSheet({ labels }: { labels: LabelData[] }) {
  return (
    <div className="sheet-page">
      {labels.map((l) => <Label key={l.code} {...l} />)}
    </div>
  )
}

function Label({ code, bin }: LabelData) {
  return (
    <div className="label">
      <div className="label-qr"><Qr text={binUrl(code)} label={`QR code for ${code}`} /></div>
      <div className="label-body">
        <span className="label-code">{code}</span>
        {bin ? (
          <>
            <span className="label-name">{bin.name}</span>
            {bin.location && <span className="label-loc">{bin.location}</span>}
          </>
        ) : (
          <>
            <span className="label-line">Name</span>
            <span className="label-line">Where</span>
          </>
        )}
        <span className="label-foot"><LogoIcon size={10} /> Scan to see what's inside</span>
      </div>
    </div>
  )
}
