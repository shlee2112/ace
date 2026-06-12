import { useState, type ReactNode } from 'react'
import {
  Ace,
  AceAMA,
  AceBasic,
  AceGlow,
  AceThinking,
  AceWithTransitions,
  type AceState,
} from './ace'

const STATE_CARDS: { state: AceState; glow: boolean; note: string }[] = [
  { state: 'idle', glow: true, note: 'Default rest — tall pill eyes, no mouth' },
  { state: 'lookingLeft', glow: true, note: 'Eyes shrink to 2×2, shift left by 3' },
  { state: 'lookingRight', glow: true, note: 'Eyes shrink to 2×2, shift right by 4' },
  { state: 'smile', glow: true, note: 'Success — dot eyes, mouth slides up' },
  { state: 'shades', glow: true, note: 'Lenses drop in, bridge draws itself' },
  { state: 'error', glow: false, note: 'Raised short eyes + "o" mouth, glow off' },
  { state: 'snooze', glow: false, note: 'Drooping line eyes at y=13, glow off' },
]

function Section({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle?: string
  children: ReactNode
}) {
  return (
    <section className="mb-14">
      <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
      {subtitle && <p className="mt-1 max-w-2xl text-sm text-zinc-500">{subtitle}</p>}
      <div className="mt-5">{children}</div>
    </section>
  )
}

function Card({
  label,
  note,
  onReplay,
  children,
}: {
  label: string
  note?: string
  onReplay?: () => void
  children: ReactNode
}) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
      <div className="flex h-44 items-center justify-center">{children}</div>
      <div className="mt-2 flex items-center gap-2">
        <span className="font-mono text-sm font-medium text-zinc-800">{label}</span>
        {onReplay && (
          <button
            onClick={onReplay}
            className="rounded-md border border-zinc-200 px-2 py-0.5 text-xs text-zinc-500 hover:bg-zinc-50"
            title="Remount to replay the entrance animation"
          >
            replay
          </button>
        )}
      </div>
      {note && <p className="mt-1 text-center text-xs text-zinc-400">{note}</p>}
    </div>
  )
}

function StateCard({
  state,
  glow,
  note,
  glowing,
  scale,
  glowSize,
}: {
  state: AceState
  glow: boolean
  note: string
  glowing: boolean
  scale: number
  glowSize: number
}) {
  const [runKey, setRunKey] = useState(0)
  return (
    <Card label={state} note={note} onReplay={() => setRunKey((k) => k + 1)}>
      <Ace key={runKey} state={state} glowing={glowing && glow} scale={scale} glowSize={glowSize} />
    </Card>
  )
}

function TransitionsDemo({ scale }: { scale: number }) {
  const [endState, setEndState] = useState<'success' | 'error' | 'idle' | null>(null)
  const [runKey, setRunKey] = useState(0)

  const restart = () => {
    setEndState(null)
    setRunKey((k) => k + 1)
  }

  const buttons: { label: string; value: 'success' | 'error' | 'idle' }[] = [
    { label: '→ Success (smile)', value: 'success' },
    { label: '→ Error', value: 'error' },
    { label: '→ Idle', value: 'idle' },
  ]

  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:gap-10">
      <div className="flex h-44 w-44 items-center justify-center">
        <AceWithTransitions key={runKey} endState={endState} glowing={endState !== 'error'} scale={scale} />
      </div>
      <div className="flex flex-col gap-3">
        <p className="text-sm text-zinc-600">
          Status: <span className="font-mono font-medium">{endState ?? 'thinking…'}</span>
        </p>
        <div className="flex flex-wrap gap-2">
          {buttons.map((b) => (
            <button
              key={b.value}
              onClick={() => setEndState(b.value)}
              disabled={endState !== null}
              className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-40"
            >
              {b.label}
            </button>
          ))}
          <button
            onClick={restart}
            className="rounded-lg bg-[#6333FF] px-3 py-1.5 text-sm font-medium text-white hover:bg-[#5429e0]"
          >
            ↺ Restart thinking
          </button>
        </div>
        <p className="max-w-sm text-xs text-zinc-400">
          Thinking → terminal state crossfades over 750ms. Pick a terminal state while thinking,
          then restart to run another transition. Glow turns off automatically for errors.
        </p>
      </div>
    </div>
  )
}

function GlowDemo({ scale }: { scale: number }) {
  const [active, setActive] = useState(true)
  const [size, setSize] = useState(0.5)
  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:flex-row sm:gap-10">
      <div className="flex h-44 w-44 items-center justify-center">
        <AceGlow glowing={active} glowSize={size} scale={scale} />
      </div>
      <div className="flex flex-col gap-3 text-sm text-zinc-600">
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} />
          active (orbiting)
        </label>
        <label className="flex items-center gap-3">
          glowSize
          <input
            type="range"
            min="0.1"
            max="1"
            step="0.05"
            value={size}
            onChange={(e) => setSize(Number(e.target.value))}
          />
          <span className="font-mono text-xs">{size.toFixed(2)}</span>
        </label>
        <p className="max-w-sm text-xs text-zinc-400">
          Toggling active eases over ~400ms (exponential lerp, never snaps). Hovering the canvas
          wakes the glow even when inactive. Blobs collapse to center as size shrinks.
        </p>
      </div>
    </div>
  )
}

export default function App() {
  const [glowing, setGlowing] = useState(true)
  const [scale, setScale] = useState(1)
  const [glowSize, setGlowSize] = useState(0.5)
  const [facesKey, setFacesKey] = useState(0)

  return (
    <div className="mx-auto max-w-5xl px-6 py-12">
      <header className="mb-12">
        <h1 className="text-3xl font-bold tracking-tight">Ace Animation Playground</h1>
        <p className="mt-2 max-w-2xl text-zinc-500">
          Every state of Uplimit's Ace mascot — WebGL orbital glow, framer-motion face states, the
          thinking loop, the transitions state machine, and the hover-driven AMA variant.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-6 rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-600 shadow-sm">
          <span className="font-medium text-zinc-800">Global controls</span>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={glowing} onChange={(e) => setGlowing(e.target.checked)} />
            glowing
          </label>
          <label className="flex items-center gap-2">
            scale
            <input
              type="range"
              min="0.5"
              max="1.5"
              step="0.25"
              value={scale}
              onChange={(e) => setScale(Number(e.target.value))}
            />
            <span className="font-mono text-xs">{scale.toFixed(2)}</span>
          </label>
          <label className="flex items-center gap-2">
            glowSize
            <input
              type="range"
              min="0.1"
              max="1"
              step="0.05"
              value={glowSize}
              onChange={(e) => setGlowSize(Number(e.target.value))}
            />
            <span className="font-mono text-xs">{glowSize.toFixed(2)}</span>
          </label>
        </div>
      </header>

      <Section
        title="Static states"
        subtitle="The 7 primary face states composed with the glow. Hover any card's canvas — the glow intensifies even when the glowing prop is off (the cursor wakes Ace up). Hit replay to re-watch entrance animations like the shades drop + bridge draw."
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {STATE_CARDS.map((c) => (
            <StateCard
              key={c.state}
              state={c.state}
              glow={c.glow}
              note={c.note}
              glowing={glowing}
              scale={scale}
              glowSize={glowSize}
            />
          ))}
        </div>
      </Section>

      <Section
        title="Thinking loop"
        subtitle="Continuous scan sequence on a 2s interval: idle → left → right → idle → blink. Eyes squint to height 2 while scanning; the left → right sweep takes 1.8s with a slow-in/slow-out bezier. A 140ms blink lands roughly every 10 seconds."
      >
        <div className="flex justify-center rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:w-fit">
          <AceThinking glowing={glowing} scale={scale} glowSize={glowSize} />
        </div>
      </Section>

      <Section
        title="State machine — AceWithTransitions"
        subtitle="The orchestrator that owns the thinking → terminal-state lifecycle, as wired to a real generating flow."
      >
        <TransitionsDemo scale={scale} />
      </Section>

      <Section
        title="AMA hover variant"
        subtitle="Hover Ace: idle eyes fade out (200ms), smile eyes + mouth fade in, then the shades drop 300ms later with a bouncy overshoot bezier [0.23, 1.2, 0.32, 1] and the bridge draws between the lenses. Mouse out and the shades fly back up."
      >
        <div className="flex justify-center rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm sm:w-fit">
          <AceAMA glowing={glowing} scale={scale} glowSize={glowSize} />
        </div>
      </Section>

      <Section
        title="Glow only — AceGlow"
        subtitle="The WebGL layer in isolation: four Gaussian blobs orbiting on desynchronized frequencies, premultiplied alpha, weighted-average color blending."
      >
        <GlowDemo scale={scale} />
      </Section>

      <Section
        title="Faces only — AceBasic"
        subtitle="The raw 28×28 SVG states without the glow canvas, upscaled 2× for inspection."
      >
        <div className="flex flex-wrap items-end gap-6 rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm">
          {STATE_CARDS.map((c) => (
            <div key={c.state} className="flex flex-col items-center gap-3">
              <div className="grid h-16 w-16 place-items-center">
                <AceBasic key={`${c.state}-${facesKey}`} state={c.state} scale={2} />
              </div>
              <span className="font-mono text-xs text-zinc-500">{c.state}</span>
            </div>
          ))}
          <button
            onClick={() => setFacesKey((k) => k + 1)}
            className="mb-1 rounded-md border border-zinc-200 px-2 py-1 text-xs text-zinc-500 hover:bg-zinc-50"
          >
            replay all
          </button>
        </div>
      </Section>

      <footer className="border-t border-zinc-200 pt-6 text-xs text-zinc-400">
        Built from ACE_ANIMATION_PROTOTYPE.md — exact SVG coordinates, shader uniforms, and easing
        curves from production.
      </footer>
    </div>
  )
}
