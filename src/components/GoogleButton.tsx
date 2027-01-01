import { useEffect, useRef, useState } from 'react'
import { Button, CheckIcon, CopyIcon, Skeleton } from '@agenticuix/react'
import { api } from '../lib/api'
import { signInWithGoogle, type User } from '../lib/store'

// Google draws this button itself (its brand rules ask for that) and hands us a signed ID token,
// which our server checks. Nothing from Google loads until a page shows the button.

interface GoogleId {
  initialize(o: { client_id: string; callback: (r: { credential: string }) => void; ux_mode: 'popup'; use_fedcm_for_button?: boolean }): void
  renderButton(el: HTMLElement, o: Record<string, string | number>): void
}
declare global {
  interface Window {
    google?: { accounts: { id: GoogleId } }
  }
}

let ready: Promise<GoogleId> | undefined
let onCredential: (credential: string) => void = () => {}

function loadGoogle() {
  ready ??= (async () => {
    const { googleClientId } = await api<{ googleClientId: string }>('GET', '/config')
    if (!googleClientId) throw new Error('Google sign-in is being set up. Please try again soon.')
    await new Promise<void>((ok, bad) => {
      const s = document.createElement('script')
      s.src = 'https://accounts.google.com/gsi/client'
      s.async = true
      s.onload = () => ok()
      s.onerror = () => bad(new Error('Could not reach Google. Please check your internet and try again.'))
      document.head.append(s)
    })
    const id = window.google!.accounts.id
    id.initialize({ client_id: googleClientId, callback: (r) => onCredential(r.credential), ux_mode: 'popup', use_fedcm_for_button: true })
    return id
  })()
  // A failed load can be tried again the next time the button shows.
  ready.catch(() => (ready = undefined))
  return ready
}

// Google refuses to sign people in inside other apps' own browsers, and many visitors come from Instagram.
const IN_APP = /Instagram|FBAN|FBAV|FB_IAB|Line\/|Snapchat|; wv\)/.test(navigator.userAgent)
const ANDROID = /Android/.test(navigator.userAgent)

function OpenInBrowser() {
  const [copied, setCopied] = useState(false)
  const here = window.location.href
  return (
    <div className="grid gap-3 rounded-tile border border-line bg-sunken p-4">
      <p className="text-sm">Google does not allow sign-in inside this app. Open this page in {ANDROID ? 'Chrome' : 'Safari or Chrome'} and sign in there.</p>
      {ANDROID ? (
        <a className="btn-primary" href={`intent://${here.replace(/^https?:\/\//, '').replace('#', '%23')}#Intent;scheme=https;package=com.android.chrome;end`}>Open in Chrome</a>
      ) : (
        <Button
          variant="secondary"
          leadingIcon={copied ? CheckIcon : CopyIcon}
          onPress={() => navigator.clipboard.writeText(here).then(() => setCopied(true), () => {})}
        >
          {copied ? 'Link copied' : 'Copy link'}
        </Button>
      )}
    </div>
  )
}

export default function GoogleButton(props: { onDone: (u: User) => void }) {
  return IN_APP ? <OpenInBrowser /> : <Official {...props} />
}

function Official({ onDone }: { onDone: (u: User) => void }) {
  const box = useRef<HTMLDivElement>(null)
  const done = useRef(onDone)
  done.current = onDone
  const [state, setState] = useState<'loading' | 'ready' | 'busy'>('loading')
  const [err, setErr] = useState('')

  useEffect(() => {
    let on = true
    loadGoogle()
      .then((id) => {
        if (!on || !box.current) return
        onCredential = async (credential) => {
          setErr('')
          setState('busy')
          try {
            done.current(await signInWithGoogle(credential))
          } catch (e) {
            if (on) setErr((e as Error).message)
          } finally {
            if (on) setState('ready')
          }
        }
        id.renderButton(box.current, { type: 'standard', theme: 'outline', size: 'large', text: 'continue_with', shape: 'rectangular', logo_alignment: 'center', width: Math.min(400, Math.max(200, box.current.clientWidth)) })
        setState('ready')
      })
      .catch((e: Error) => on && (setErr(e.message), setState('ready')))
    return () => {
      on = false
    }
  }, [])

  return (
    <div>
      <div className={`relative min-h-11 transition-opacity duration-200 ${state === 'busy' ? 'pointer-events-none opacity-50' : ''}`}>
        {state === 'loading' && <Skeleton className="absolute inset-0 h-11 w-full" />}
        <div ref={box} className="grid min-h-11 justify-items-center" />
      </div>
      <p className="sr-only" role="status">{state === 'busy' ? 'Signing you in' : ''}</p>
      {err && <p className="mt-2 text-sm font-medium text-status-danger-text" role="alert">{err}</p>}
    </div>
  )
}
