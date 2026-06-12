import { useEffect, useRef, type RefObject } from 'react'

const VERT_SRC = `
attribute vec2 a_position;
varying vec2 v_uv;
void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`

const FRAG_SRC = `
precision highp float;
varying vec2 v_uv;

uniform float u_time;
uniform float u_active;
uniform float u_size;
uniform vec3 u_color1;
uniform vec3 u_color2;
uniform vec3 u_color3;

float blob(vec2 uv, vec2 center, vec2 size) {
  vec2 d = (uv - center) / size;
  return exp(-dot(d, d) * 0.8);
}

void main() {
  vec2 uv = v_uv;
  float t = u_time;
  float a = u_active;
  vec2 centre = vec2(0.5);
  float s = u_size;

  // Idle centres collapse toward (0.5, 0.5) when s is small
  vec2 idle1 = mix(centre, vec2(0.45, 0.48),  s);
  vec2 idle2 = mix(centre, vec2(0.56, 0.48),  s);
  vec2 idle3 = mix(centre, vec2(0.52, 0.55),  s);
  vec2 idle4 = mix(centre, vec2(0.48, 0.555), s);

  // ~6-second orbital period — matches the original framer-motion timing
  float w = 1.0472;

  vec2 pos1 = idle1 + a * s * vec2(0.15 * sin(w * t),               0.18 * cos(w * t * 0.8));
  vec2 pos2 = idle2 + a * s * vec2(0.18 * cos(w * t * 0.9 + 1.0),   0.15 * sin(w * t * 1.1 + 2.0));
  vec2 pos3 = idle3 + a * s * vec2(0.16 * sin(w * t * 0.7 + 3.0),   0.17 * cos(w * t * 0.85 + 1.5));
  vec2 pos4 = idle4 + a * s * vec2(0.14 * cos(w * t * 1.05 + 4.0),  0.19 * sin(w * t * 0.75 + 0.5));

  vec2 r1 = vec2(0.40, 0.40) * s;
  vec2 r2 = vec2(0.35, 0.36) * s;
  vec2 r3 = vec2(0.36, 0.36) * s;
  vec2 r4 = vec2(0.36, 0.40) * s;

  float b1 = blob(uv, pos1, r1);
  float b2 = blob(uv, pos2, r2);
  float b3 = blob(uv, pos3, r3);
  float b4 = blob(uv, pos4, r4);

  float total = b1 + b2 + b3 + b4;
  float alpha = min(total, 1.0) * 0.6;

  vec3 rgb = total > 0.001
    ? (u_color1 * b1 + u_color2 * (b2 + b3) + u_color3 * b4) / total
    : vec3(0.0);

  gl_FragColor = vec4(rgb * alpha, alpha);
}
`

const HSL_RE = /([\d.]+)\s+([\d.]+)%\s+([\d.]+)%(?:\s*\/\s*([\d.]+))?/

function parseHslToRgba(hsl: string, defaultAlpha = 1): Float32Array {
  const m = hsl.match(HSL_RE)
  if (!m) return new Float32Array([0, 0, 0, 0])
  const h = Number(m[1]) / 360
  const s = Number(m[2]) / 100
  const l = Number(m[3]) / 100
  const alpha = m[4] !== undefined ? Number(m[4]) : defaultAlpha
  if (s === 0) return new Float32Array([l, l, l, alpha])
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s
  const p = 2 * l - q
  const hue2rgb = (t: number) => {
    const tt = ((t % 1) + 1) % 1
    if (tt < 1 / 6) return p + (q - p) * 6 * tt
    if (tt < 0.5) return q
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6
    return p
  }
  return new Float32Array([hue2rgb(h + 1 / 3), hue2rgb(h), hue2rgb(h - 1 / 3), alpha])
}

function compileShader(gl: WebGLRenderingContext, type: number, src: string) {
  const shader = gl.createShader(type)!
  gl.shaderSource(shader, src)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader)
    return null
  }
  return shader
}

export function useAceGlowWebgl(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  active: boolean,
  glowSize = 0.5,
) {
  const activeTargetRef = useRef(active ? 1 : 0)
  const smoothActiveRef = useRef(active ? 1 : 0)
  const sizeRef = useRef(glowSize)

  activeTargetRef.current = active ? 1 : 0
  sizeRef.current = glowSize

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false })
    if (!gl) return

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC)
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC)
    if (!vs || !fs) return
    const program = gl.createProgram()!
    gl.attachShader(program, vs)
    gl.attachShader(program, fs)
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return
    gl.useProgram(program)

    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW)
    const aPos = gl.getAttribLocation(program, 'a_position')
    gl.enableVertexAttribArray(aPos)
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0)

    const uTime = gl.getUniformLocation(program, 'u_time')
    const uActive = gl.getUniformLocation(program, 'u_active')
    const uSize = gl.getUniformLocation(program, 'u_size')
    const style = getComputedStyle(canvas)
    const c1 = parseHslToRgba(style.getPropertyValue('--ai-100').trim())
    const c2 = parseHslToRgba(style.getPropertyValue('--ai-200').trim())
    const c3 = parseHslToRgba(style.getPropertyValue('--ai-400').trim())
    gl.uniform3f(gl.getUniformLocation(program, 'u_color1'), c1[0], c1[1], c1[2])
    gl.uniform3f(gl.getUniformLocation(program, 'u_color2'), c2[0], c2[1], c2[2])
    gl.uniform3f(gl.getUniformLocation(program, 'u_color3'), c3[0], c3[1], c3[2])

    const syncSize = () => {
      const dpr = window.devicePixelRatio || 1
      const rect = canvas.getBoundingClientRect()
      const w = Math.round(rect.width * dpr)
      const h = Math.round(rect.height * dpr)
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
        gl.viewport(0, 0, w, h)
      }
    }
    syncSize()
    const observer = new ResizeObserver(syncSize)
    observer.observe(canvas)

    const t0 = performance.now() / 1000
    let raf = 0
    const frame = () => {
      const t = performance.now() / 1000 - t0
      // exponential ease toward target — ~0.4s time-constant at 60fps
      smoothActiveRef.current += (activeTargetRef.current - smoothActiveRef.current) * 0.04
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.uniform1f(uTime, t)
      gl.uniform1f(uActive, smoothActiveRef.current)
      gl.uniform1f(uSize, sizeRef.current)
      gl.drawArrays(gl.TRIANGLES, 0, 6)
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
    }
  }, [canvasRef])
}
