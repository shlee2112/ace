import { AnimatePresence, motion, type Transition } from 'framer-motion'
import React, { useEffect, useId, useState, type ReactNode } from 'react'
import { cn } from '../lib/cn'
import { AceGlow } from './AceGlow'
import { FaceCircle, FaceGradientDef } from './states/FaceBase'
import { ShadesBridge } from './states/ShadesBridge'
import { ShadesLeftLens } from './states/ShadesLeftLens'
import { ShadesMouth } from './states/ShadesMouth'
import { ShadesRightLens } from './states/ShadesRightLens'
import { SmileMouth } from './states/SmileMouth'
import type { AceProps, AceState } from './types'

const FACE_COLOR = '#6333FF'

/* ------------------------------------------------------------------ */
/* AceBasic — the face SVG that switches between the 7 primary states  */
/* ------------------------------------------------------------------ */

interface AceBasicProps {
  scale?: number
  className?: string
  state?: AceState
  onStateEnd?: () => void
}

const eyeVariants: Record<AceState, { leftEye: ReactNode; rightEye: ReactNode }> = {
  idle: {
    leftEye: <rect x="9" y="8" width="2" height="6" rx="1" fill={FACE_COLOR} />,
    rightEye: <rect x="17" y="8" width="2" height="6" rx="1" fill={FACE_COLOR} />,
  },
  lookingLeft: {
    leftEye: <rect x="6" y="8" width="2" height="2" rx="1" fill={FACE_COLOR} />,
    rightEye: <rect x="14" y="8" width="2" height="2" rx="1" fill={FACE_COLOR} />,
  },
  lookingRight: {
    leftEye: <rect x="13" y="8" width="2" height="2" rx="1" fill={FACE_COLOR} />,
    rightEye: <rect x="21" y="8" width="2" height="2" rx="1" fill={FACE_COLOR} />,
  },
  snooze: {
    leftEye: <rect x="9" y="13" width="2" height="1" rx="0.5" fill={FACE_COLOR} />,
    rightEye: <rect x="17" y="13" width="2" height="1" rx="0.5" fill={FACE_COLOR} />,
  },
  smile: {
    leftEye: <circle cx="10" cy="8" r="1" fill={FACE_COLOR} />,
    rightEye: <circle cx="18" cy="8" r="1" fill={FACE_COLOR} />,
  },
  error: {
    leftEye: <rect x="9" y="6" width="2" height="4" rx="1" fill={FACE_COLOR} />,
    rightEye: <rect x="17" y="6" width="2" height="4" rx="1" fill={FACE_COLOR} />,
  },
  shades: {
    leftEye: <ShadesLeftLens />,
    rightEye: <ShadesRightLens />,
  },
}

const mouthVariants: Partial<Record<AceState, ReactNode>> = {
  smile: <SmileMouth />,
  shades: <ShadesMouth />,
  error: <circle cx="14" cy="17" r="1" fill={FACE_COLOR} />,
}

const additionalElements: Partial<Record<AceState, ReactNode>> = {
  shades: <ShadesBridge />,
}

export const AceBasic = React.memo(function AceBasic({
  scale = 1,
  className,
  state = 'idle',
  onStateEnd,
}: AceBasicProps) {
  const baseSize = 28
  const gradientId = `ace-grad-${useId().replace(/:/g, '')}`

  return (
    <div
      className={cn('relative', className)}
      style={{ width: baseSize, height: baseSize, transform: `scale(${scale})` }}
    >
      <svg width={baseSize} height={baseSize} viewBox="0 0 28 28" fill="none">
        <title>Ace</title>
        <FaceGradientDef id={gradientId} />
        <FaceCircle gradientId={gradientId} />
        <AnimatePresence>
          <motion.g
            key={state}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onAnimationComplete={onStateEnd}
          >
            {eyeVariants[state].leftEye}
            {eyeVariants[state].rightEye}
            {mouthVariants[state]}
            {additionalElements[state]}
          </motion.g>
        </AnimatePresence>
      </svg>
    </div>
  )
})

/* ------------------------------------------------------------------ */
/* AceThinkingBasic — the looped eye-scan sequence with blink          */
/* ------------------------------------------------------------------ */

type LookState = 'idle' | 'left' | 'right' | 'blink'

const SEQUENCE: readonly LookState[] = ['idle', 'left', 'right', 'idle', 'blink']

const SCAN_EASE: [number, number, number, number] = [0.2, 0, 0.2, 1]

const EYE_X: Record<LookState, number> = { idle: 0, left: -3, right: 3, blink: 0 }
const EYE_HEIGHT: Record<LookState, number> = { idle: 6, left: 2, right: 2, blink: 6 }

function getEyeTransition(from: LookState, to: LookState): Transition {
  if (from === 'idle' && to === 'left') return { duration: 1.2, ease: SCAN_EASE }
  if (from === 'left' && to === 'right') return { duration: 1.8, ease: SCAN_EASE }
  if (from === 'right' && to === 'idle') return { duration: 1.2, ease: SCAN_EASE }
  // idle → blink and blink → idle
  return { duration: 0.3, ease: 'linear' }
}

function ThinkingEye({
  baseX,
  lookState,
  prevState,
}: {
  baseX: number
  lookState: LookState
  prevState: LookState
}) {
  return (
    <motion.rect
      x={baseX}
      y="8"
      width="2"
      rx="1"
      fill={FACE_COLOR}
      initial={false}
      animate={
        lookState === 'blink'
          ? { x: 0, height: [6, 0, 6] }
          : { x: EYE_X[lookState], height: EYE_HEIGHT[lookState] }
      }
      transition={
        lookState === 'blink'
          ? { duration: 0.14, times: [0, 0.5, 1] }
          : getEyeTransition(prevState, lookState)
      }
    />
  )
}

export const AceThinkingBasic = React.memo(function AceThinkingBasic({
  scale = 1,
  className,
}: {
  scale?: number
  className?: string
}) {
  const baseSize = 28
  const gradientId = `ace-grad-${useId().replace(/:/g, '')}`
  const [lookState, setLookState] = useState<LookState>('idle')
  const [prevState, setPrevState] = useState<LookState>('idle')

  useEffect(() => {
    let i = 0
    const interval = setInterval(() => {
      setPrevState(SEQUENCE[i])
      i = (i + 1) % SEQUENCE.length
      setLookState(SEQUENCE[i])
    }, 2000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div
      className={cn('relative', className)}
      style={{ width: baseSize, height: baseSize, transform: `scale(${scale})` }}
    >
      <svg width={baseSize} height={baseSize} viewBox="0 0 28 28" fill="none">
        <title>Ace thinking</title>
        <FaceGradientDef id={gradientId} />
        <FaceCircle gradientId={gradientId} />
        <ThinkingEye baseX={9} lookState={lookState} prevState={prevState} />
        <ThinkingEye baseX={17} lookState={lookState} prevState={prevState} />
      </svg>
    </div>
  )
})

/* ------------------------------------------------------------------ */
/* Ace — glow + face, the default consumer component                   */
/* ------------------------------------------------------------------ */

export const Ace = React.memo(function Ace({
  scale = 1,
  className,
  state = 'idle',
  glowing = true,
  glowSize,
  onStateEnd,
}: AceProps) {
  return (
    <div className={cn('ace-ui relative', className)} style={{ width: 'fit-content', height: 'fit-content' }}>
      <AceGlow scale={scale} glowing={glowing} glowSize={glowSize} />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
        <AceBasic
          scale={scale < 1 ? scale * 4 : scale * 3.25}
          state={state}
          onStateEnd={onStateEnd}
        />
      </div>
    </div>
  )
})

/* ------------------------------------------------------------------ */
/* AceThinking — glow + looped thinking face                           */
/* ------------------------------------------------------------------ */

export const AceThinking = React.memo(function AceThinking({
  scale = 1,
  glowing = true,
  glowSize,
  className,
}: AceProps) {
  return (
    <div className={cn('ace-ui relative', className)} style={{ width: 'fit-content', height: 'fit-content' }}>
      <AceGlow scale={scale} glowing={glowing} glowSize={glowSize} />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
        <AceThinkingBasic scale={scale < 1 ? scale * 4 : scale * 3.25} />
      </div>
    </div>
  )
})

/* ------------------------------------------------------------------ */
/* AceWithTransitions — thinking → success / error / idle orchestrator */
/* ------------------------------------------------------------------ */

export interface AceWithTransitionsProps {
  scale?: number
  className?: string
  glowing?: boolean
  endState?: 'success' | 'error' | 'idle' | null
  onTransitionEnd?: () => void
}

export const AceWithTransitions = React.memo(function AceWithTransitions({
  scale = 1,
  className,
  endState = null,
  onTransitionEnd,
  glowing = true,
}: AceWithTransitionsProps) {
  const [showEndState, setShowEndState] = useState(false)
  const [isTransitioning, setIsTransitioning] = useState(false)

  useEffect(() => {
    if (endState && !isTransitioning) {
      setIsTransitioning(true)
      // 100ms delay so the thinking layer has time to begin fading out
      setTimeout(() => {
        setShowEndState(true)
        onTransitionEnd?.()
      }, 100)
    }
  }, [endState, isTransitioning, onTransitionEnd])

  const endStateComponent =
    endState === 'success' ? <Ace state="smile" scale={scale} glowing={glowing} />
    : endState === 'error' ? <Ace state="error" scale={scale} glowing={glowing} />
    : endState === 'idle' ? <Ace state="idle" scale={scale} glowing={glowing} />
    : <AceThinking scale={scale} />

  return (
    <div className={cn('ace-ui relative', className)} style={{ width: 'fit-content', height: 'fit-content' }}>
      <AnimatePresence mode="wait">
        {showEndState ? (
          <motion.div key="endState" initial={{ opacity: 0.5 }} animate={{ opacity: 1 }} transition={{ duration: 0.75 }}>
            {endStateComponent}
          </motion.div>
        ) : (
          <motion.div key="waiting" initial={{ opacity: 1 }} exit={{ opacity: 0.5 }} transition={{ duration: 0.75 }}>
            <AceThinking scale={scale} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
})

/* ------------------------------------------------------------------ */
/* AceAMABasic / AceAMA — hover-driven shades drop                     */
/* ------------------------------------------------------------------ */

const SHADES_DROP_EASE: [number, number, number, number] = [0.23, 1.2, 0.32, 1]

export const AceAMABasic = React.memo(function AceAMABasic({
  scale = 1,
  className,
  relativeHover,
}: {
  scale?: number
  className?: string
  relativeHover?: boolean
}) {
  const baseSize = 28
  const gradientId = `ace-grad-${useId().replace(/:/g, '')}`
  const [localHovered, setLocalHovered] = useState(false)
  const isHovered = typeof relativeHover === 'boolean' ? relativeHover : localHovered

  return (
    <div
      className={cn('relative', className)}
      style={{ width: baseSize, height: baseSize, transform: `scale(${scale})` }}
      onMouseEnter={() => setLocalHovered(true)}
      onMouseLeave={() => setLocalHovered(false)}
    >
      <svg width={baseSize} height={baseSize} viewBox="0 0 28 28" fill="none">
        <title>Ace</title>
        <FaceGradientDef id={gradientId} />
        <FaceCircle gradientId={gradientId} />
        {/* Each animated element has its own AnimatePresence so the stagger
            reads correctly — eyes swap fast while shades drop slowly. */}
        <AnimatePresence>
          {!isHovered && (
            <motion.g
              key="idleEyes"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <rect x="9" y="8" width="2" height="6" rx="1" fill={FACE_COLOR} />
              <rect x="17" y="8" width="2" height="6" rx="1" fill={FACE_COLOR} />
            </motion.g>
          )}
        </AnimatePresence>
        <AnimatePresence>
          {isHovered && (
            <motion.g
              key="smileEyes"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <circle cx="10" cy="8" r="1" fill={FACE_COLOR} />
              <circle cx="18" cy="8" r="1" fill={FACE_COLOR} />
            </motion.g>
          )}
        </AnimatePresence>
        <AnimatePresence>
          {isHovered && (
            <motion.path
              key="smileMouth"
              d="M10 12C11.3333 13.5092 14.8 15.6222 18 12"
              stroke={FACE_COLOR}
              strokeLinecap="round"
              initial={{ y: 3, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 3, opacity: 0, transition: { duration: 0.2 } }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
            />
          )}
        </AnimatePresence>
        <AnimatePresence>
          {isHovered && (
            <motion.g
              key="shades"
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -10, opacity: 0, transition: { duration: 0.2, delay: 0 } }}
              transition={{ delay: 0.3, duration: 0.4, ease: SHADES_DROP_EASE }}
            >
              <ShadesLeftLens />
              <ShadesRightLens />
              <ShadesBridge />
            </motion.g>
          )}
        </AnimatePresence>
      </svg>
    </div>
  )
})

export const AceAMA = React.memo(function AceAMA({
  scale = 1,
  className,
  glowing = true,
  glowSize,
}: AceProps) {
  const [hovered, setHovered] = useState(false)

  return (
    <div
      className={cn('ace-ui relative', className)}
      style={{ width: 'fit-content', height: 'fit-content' }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <AceGlow scale={scale} glowing={glowing || hovered} glowSize={glowSize} />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none">
        <AceAMABasic scale={scale < 1 ? scale * 4 : scale * 3.25} relativeHover={hovered} />
      </div>
    </div>
  )
})
