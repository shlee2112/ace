import React, { useRef, useState } from 'react'
import { cn } from '../lib/cn'
import { useAceGlowWebgl } from './useAceGlowWebgl'
import type { AceProps } from './types'

export const AceGlow = React.memo(function AceGlow({
  scale = 1,
  className,
  glowing = true,
  glowSize,
}: Pick<AceProps, 'scale' | 'className' | 'glowing' | 'glowSize'>) {
  const [isHovering, setIsHovering] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const baseSize = 144

  // Hover lights up the glow even if `glowing={false}` — the cursor "wakes Ace up".
  useAceGlowWebgl(canvasRef, isHovering || glowing, glowSize)

  return (
    <div
      className={cn('relative cursor-pointer', className)}
      style={{ width: `${baseSize * scale}px`, height: `${baseSize * scale}px` }}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
    >
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
    </div>
  )
})
