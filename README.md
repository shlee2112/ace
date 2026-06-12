# Ace

Uplimit's "Ace" animated mascot, rebuilt as a standalone component library with a playground page for testing every animation state.

Ace is a 28×28 SVG face stacked on a 144×144 WebGL canvas. The glow is four Gaussian blobs orbiting on desynchronized frequencies in a fragment shader; the face swaps eye/mouth geometry per state with framer-motion crossfades.

## Run it

```bash
npm install
npm run dev
```

The playground exercises:

- **7 static states** — `idle`, `lookingLeft`, `lookingRight`, `snooze`, `smile`, `shades`, `error`
- **Thinking loop** — the continuous eye-scan sequence (idle → left → right → idle → blink) on a 2s interval
- **AceWithTransitions** — the thinking → success / error / idle orchestrator with 750ms crossfades
- **AMA hover variant** — shades drop in on hover with a bouncy `[0.23, 1.2, 0.32, 1]` bezier
- **Standalone glow** — active toggle + size slider; hover wakes the glow even when inactive

## Exports (`src/ace`)

| Export | Purpose |
|--------|---------|
| `Ace` | Default consumer component — glow + face, state-driven |
| `AceBasic` | Face only |
| `AceGlow` | Glow only |
| `AceThinking` / `AceThinkingBasic` | Looped thinking animation |
| `AceWithTransitions` | Orchestrator: thinking → success / error / idle |
| `AceAMA` / `AceAMABasic` | Hover-to-shades variant |

## Implementation notes

- Glow colors come from `--ai-100/200/400` CSS custom properties as **HSL triplets without the `hsl()` wrapper** (`215 100% 76%`) — the shader parser expects exactly that format.
- The glow's on/off easing is an exponential lerp (`+= (target - current) * 0.04`) inside the RAF loop, not a CSS/framer transition.
- The shader outputs premultiplied alpha (`vec4(rgb * alpha, alpha)`) and blends blob colors as a weighted average to avoid washing overlaps to white.
- Built from `ACE_ANIMATION_PROTOTYPE.md` — exact production coordinates, easings, and shader uniforms.

## Stack

React 18 · framer-motion · WebGL 1.0 (no Three.js) · Vite · Tailwind CSS v4
