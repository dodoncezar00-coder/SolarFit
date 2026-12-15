import { useEffect, useRef } from 'react'

/** Smooth 3-D value noise in [-1, 1]; enough for a gently changing flow field. */
function makeNoise(seed: number) {
  const perm = new Uint8Array(512)
  let s = seed
  const p = Array.from({ length: 256 }, (_, i) => i)
  for (let i = 255; i > 0; i--) {
    s = (s * 1664525 + 1013904223) >>> 0
    const j = s % (i + 1)
    ;[p[i], p[j]] = [p[j], p[i]]
  }
  for (let i = 0; i < 512; i++) perm[i] = p[i & 255]
  const val = (x: number, y: number, z: number) => perm[(perm[(perm[x & 255] + y) & 255] + z) & 255] / 127.5 - 1
  const fade = (t: number) => t * t * (3 - 2 * t)
  return (x: number, y: number, z: number) => {
    const xi = Math.floor(x)
    const yi = Math.floor(y)
    const zi = Math.floor(z)
    const xf = fade(x - xi)
    const yf = fade(y - yi)
    const zf = fade(z - zi)
    const lerp = (a: number, b: number, t: number) => a + (b - a) * t
    const c = (dx: number, dy: number, dz: number) => val(xi + dx, yi + dy, zi + dz)
    return lerp(
      lerp(lerp(c(0, 0, 0), c(1, 0, 0), xf), lerp(c(0, 1, 0), c(1, 1, 0), xf), yf),
      lerp(lerp(c(0, 0, 1), c(1, 0, 1), xf), lerp(c(0, 1, 1), c(1, 1, 1), xf), yf),
      zf,
    )
  }
}

const PALETTES = {
  sun: ['212,255,143', '255,214,102', '240,190,90'],
  lime: ['212,255,143', '185,236,103', '230,255,190'],
  sky: ['143,211,255', '190,235,255', '212,255,143'],
} as const

interface Props {
  palette?: keyof typeof PALETTES
  background?: string
  className?: string
  seed?: number
}

/**
 * Thousands of particles drift along a slowly changing noise field and leave glowing trails,
 * like sunlight running through veins. Pauses off screen; draws a still image with reduced motion.
 */
export function FlowField({ palette = 'sun', background = '32,32,27', className = '', seed = 7 }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const noise = makeNoise(seed)
    const colours = PALETTES[palette]
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let w = 0
    let h = 0
    let particles: { x: number; y: number; life: number; c: number }[] = []
    let t = 0
    let raf = 0
    let visible = true

    const spawn = () => ({ x: Math.random() * w, y: Math.random() * h, life: 200 + Math.random() * 400, c: Math.floor(Math.random() * colours.length) })

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = canvas!.clientWidth
      h = canvas!.clientHeight
      canvas!.width = Math.round(w * dpr)
      canvas!.height = Math.round(h * dpr)
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx!.fillStyle = `rgb(${background})`
      ctx!.fillRect(0, 0, w, h)
      const n = Math.min(3200, Math.round((w * h) / 520))
      particles = Array.from({ length: n }, spawn)
    }

    function step() {
      ctx!.globalCompositeOperation = 'source-over'
      ctx!.fillStyle = `rgba(${background},0.02)`
      ctx!.fillRect(0, 0, w, h)
      ctx!.globalCompositeOperation = 'lighter'
      ctx!.lineWidth = 0.9
      const scale = 0.0015
      for (const p of particles) {
        const a = noise(p.x * scale, p.y * scale, t) * Math.PI * 2.2 + Math.PI / 2
        const nx = p.x + Math.cos(a) * 1.6
        const ny = p.y + Math.sin(a) * 1.6
        const glow = 0.16 + 0.42 * Math.max(0, noise(p.x * 0.003, p.y * 0.003, t * 2 + 10))
        ctx!.strokeStyle = `rgba(${colours[p.c]},${glow})`
        ctx!.beginPath()
        ctx!.moveTo(p.x, p.y)
        ctx!.lineTo(nx, ny)
        ctx!.stroke()
        p.x = nx
        p.y = ny
        p.life--
        if (p.life <= 0 || p.x < -5 || p.x > w + 5 || p.y < -5 || p.y > h + 5) Object.assign(p, spawn())
      }
      t += 0.0012
    }

    function loop() {
      if (visible && !document.hidden) step()
      raf = requestAnimationFrame(loop)
    }

    resize()
    if (reduce) {
      for (let i = 0; i < 260; i++) step()
    } else {
      for (let i = 0; i < 140; i++) step()
      raf = requestAnimationFrame(loop)
    }
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
    io.observe(canvas)
    const ro = new ResizeObserver(() => {
      // the observer also fires once right away; only redraw when the size really changed
      if (canvas.clientWidth === w && canvas.clientHeight === h) return
      resize()
      for (let i = 0; i < (reduce ? 260 : 140); i++) step()
    })
    ro.observe(canvas)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
    }
  }, [palette, background, seed])

  return <canvas ref={ref} className={`block h-full w-full ${className}`} aria-hidden />
}
