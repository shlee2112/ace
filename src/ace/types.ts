export type AceState =
  | 'idle'
  | 'lookingLeft'
  | 'lookingRight'
  | 'snooze'
  | 'smile'
  | 'shades'
  | 'error'

export interface AceProps {
  scale?: number
  className?: string
  state?: AceState
  glowing?: boolean
  glowSize?: number
  onStateEnd?: () => void
}
