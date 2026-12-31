import { useEffect, useRef, type CSSProperties } from 'react'
import { weaponGlow, type Glow } from '../game/enchant'
import { ArcanaMace } from './ArcanaMace'

const WIDTH = 300
const HEIGHT = 560
/** The glow is around the head of the weapon and becomes thin along the shaft. */
const HEAD = { x: 150, top: 30, bottom: 200, radius: 48 }
const SHAFT_BOTTOM = 370

const COLORS = {
  blue: { css: 'rgb(80 140 255)', wisp: '70,130,255', spark: '190,220,255' },
  red: { css: 'rgb(255 45 30)', wisp: '255,40,20', spark: '255,190,140' },
} as const

interface Particle {
  spark: boolean
  x: number
  y: number
  speed: number
  /** The start of the sideways movement. */
  phase: number
  size: number
  age: number
  life: number
}

function newParticle(spark: boolean): Particle {
  const onHead = Math.random() < 0.7
  const radius = onHead ? HEAD.radius : 7
  return {
    spark,
    x: HEAD.x + (Math.random() * 2 - 1) * radius,
    y: onHead
      ? HEAD.top + 20 + Math.random() * (HEAD.bottom - HEAD.top)
      : HEAD.bottom + Math.random() * (SHAFT_BOTTOM - HEAD.bottom),
    speed: (spark ? 35 : 18) + Math.random() * 25,
    phase: Math.random() * Math.PI * 2,
    size: spark ? 1.2 + Math.random() * 1.6 : 12 + Math.random() * 16,
    age: 0,
    life: 0.7 + Math.random() * 0.9,
  }
}

/** Draws flame wisps and sparks that go up from the weapon. Returns the function that stops them. */
function animate(canvas: HTMLCanvasElement, { color, power }: Glow): () => void {
  const context = canvas.getContext('2d')
  if (!context) return () => {}
  const colors = COLORS[color]
  const particles: Particle[] = []
  let last = performance.now()
  let missing = 0
  let frame = requestAnimationFrame(function draw(now) {
    // A hidden tab gives a long pause.
    const seconds = Math.min(0.05, (now - last) / 1000)
    last = now
    missing += seconds * (15 + 65 * power)
    for (; missing >= 1; missing--) particles.push(newParticle(Math.random() < 0.45))

    context.clearRect(0, 0, WIDTH, HEIGHT)
    context.globalCompositeOperation = 'lighter'
    for (let i = particles.length - 1; i >= 0; i--) {
      const particle = particles[i]!
      particle.age += seconds
      if (particle.age >= particle.life) {
        particles.splice(i, 1)
        continue
      }
      particle.y -= particle.speed * seconds
      const progress = particle.age / particle.life
      const alpha = Math.sin(progress * Math.PI) * (particle.spark ? 1 : 0.25 + 0.3 * power)
      const x = particle.x + Math.sin(particle.phase + particle.age * 4) * (particle.spark ? 6 : 3)
      const rgb = particle.spark ? colors.spark : colors.wisp
      context.save()
      context.translate(x, particle.y)
      // A wisp is a tall flame.
      if (!particle.spark) context.scale(0.5, 1.5)
      const gradient = context.createRadialGradient(0, 0, 0, 0, 0, particle.size)
      gradient.addColorStop(0, `rgba(${rgb},${alpha})`)
      gradient.addColorStop(1, `rgba(${rgb},0)`)
      context.fillStyle = gradient
      context.fillRect(-particle.size, -particle.size, particle.size * 2, particle.size * 2)
      context.restore()
    }
    frame = requestAnimationFrame(draw)
  })
  return () => {
    cancelAnimationFrame(frame)
    context.clearRect(0, 0, WIDTH, HEIGHT)
  }
}

const canAnimate = () =>
  typeof window.matchMedia === 'function' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches

interface Props {
  level: number
  /** Changes with each successful enchant. 0 shows no flash. */
  flash: number
}

/** The weapon with the glow of its enchant level. */
export function WeaponView({ level, flash }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const glow = weaponGlow(level)

  useEffect(() => {
    const current = weaponGlow(level)
    if (!canvasRef.current || !current?.particles || !canAnimate()) return
    return animate(canvasRef.current, current)
  }, [level])

  return (
    <div
      role="img"
      aria-label={`Arcana Mace +${level}`}
      data-glow={glow?.color ?? 'none'}
      className="weapon-view"
      style={glow ? ({ '--glow': COLORS[glow.color].css, '--power': glow.power } as CSSProperties) : undefined}
    >
      <ArcanaMace className={glow ? 'weapon-aura' : undefined} />
      <canvas ref={canvasRef} width={WIDTH} height={HEIGHT} />
      {flash > 0 && <span key={flash} className="weapon-flash" />}
    </div>
  )
}
