import { useEffect, useRef, useState } from 'react'
import { Button, CheckIcon, ClipboardCheckIcon, DownloadIcon, FeaturedIcon, PiggyBankIcon, RupeeCircleIcon, Skeleton } from '@agenticuix/react'
import type { Pick } from '../lib/compare'
import { track } from '../lib/analytics'
import { addComparison, useUser } from '../lib/store'
import GoogleButton from './GoogleButton'
import IconTile, { type Hue, type IconType } from './IconTile'
import { Modal } from './ui'

const INSIDE: [IconType, Hue, string][] = [
  [RupeeCircleIcon, 'yellow', 'On-road price and EMI, charge by charge'],
  [PiggyBankIcon, 'pink', 'What each car costs you over 5 years'],
  [ClipboardCheckIcon, 'lime', 'All specs, pros and cons, and a dealer checklist'],
]

/** Sign in with Google if needed, then the report is made and downloaded. */
export default function ReportModal({ open, onClose, items, stateCode }: { open: boolean; onClose: () => void; items: Pick[]; stateCode: string }) {
  const user = useUser()
  const [file, setFile] = useState<{ url: string; name: string } | null>(null)
  const [err, setErr] = useState('')
  const [run, setRun] = useState(0)
  const link = useRef<HTMLAnchorElement>(null)
  const key = items.map((i) => i.variant.id).join(',') + stateCode
  const ready = open && !!user
  const cars = items.map((i) => i.car.slug).sort().join(' vs ')

  useEffect(() => {
    if (open) track('report_open', { cars, signed_in: !!user })
  }, [open]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!ready) return
    let on = true
    let url = ''
    setFile(null)
    setErr('')
    ;(async () => {
      try {
        const { makeReport } = await import('../report/ComparisonReport')
        const { blob, file: name } = await makeReport(items, stateCode, user!.name)
        if (!on) return
        url = URL.createObjectURL(blob)
        setFile({ url, name })
        track('report_download', { cars })
        // The report is already made; if keeping it in My Garage fails, the visitor still gets the file.
        addComparison(items.map((i) => i.variant.id), stateCode).catch(() => {})
      } catch {
        if (on) setErr('Could not make the report. Please check your internet and try again.')
      }
    })()
    return () => {
      on = false
      if (url) setTimeout(() => URL.revokeObjectURL(url), 60_000)
    }
  }, [ready, key, run]) // eslint-disable-line react-hooks/exhaustive-deps

  // Start the download as soon as the file exists.
  useEffect(() => {
    if (file) link.current?.click()
  }, [file])

  const names = items.map((i) => i.car.name).join(' vs ')
  return (
    <Modal open={open} onClose={onClose} title="Get your comparison report">
      {!user ? (
        <div className="grid gap-5">
          <div>
            <p className="font-semibold">{names}</p>
            <p className="mt-1 text-fg-secondary">A free PDF you can save, share with family or carry to the showroom.</p>
          </div>
          <ul className="grid gap-3">
            {INSIDE.map(([icon, hue, text]) => (
              <li key={text} className="flex items-center gap-3">
                <IconTile icon={icon} hue={hue} size="sm" />
                <span>{text}</span>
              </li>
            ))}
          </ul>
          <div>
            <GoogleButton onDone={() => {}} />
            <p className="mt-3 text-center text-sm text-fg-secondary">Sign in to download. We only get your name, email and photo.</p>
          </div>
        </div>
      ) : err ? (
        <div className="grid justify-items-center gap-3 text-center">
          <p className="font-medium text-status-danger-text" role="alert">{err}</p>
          <Button variant="primary" onPress={() => setRun(run + 1)}>Try again</Button>
        </div>
      ) : file ? (
        <div className="grid animate-reveal justify-items-center gap-3 text-center">
          <FeaturedIcon icon={CheckIcon} color="success" size="lg" />
          <p className="text-lg font-semibold">Your report is ready</p>
          <p className="text-balance text-fg-secondary">{names}. It is in your downloads, and you can make it again any time from My Garage.</p>
          <a ref={link} className="btn-primary" href={file.url} download={file.name}><DownloadIcon className="size-5" aria-hidden />Download again</a>
          <Button variant="ghost" onPress={onClose}>Done</Button>
        </div>
      ) : (
        <div className="grid gap-3" role="status" aria-label="Making your report">
          <p className="font-medium">Making your report, {user.name.split(' ')[0]}. This takes a few seconds.</p>
          <Skeleton className="h-36 w-full" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      )}
    </Modal>
  )
}
