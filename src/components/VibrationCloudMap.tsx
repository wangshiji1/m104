import { useRef, useEffect, useState, useCallback } from 'react'
import type { SimulationResults } from '@/types'

function jetColormap(value: number): string {
  const v = Math.max(0, Math.min(1, value))
  let r = 0, g = 0, b = 0

  if (v < 0.25) {
    r = 0
    g = 4 * v * 255
    b = 255
  } else if (v < 0.5) {
    r = 0
    g = 255
    b = (1 - 4 * (v - 0.25)) * 255
  } else if (v < 0.75) {
    r = 4 * (v - 0.5) * 255
    g = 255
    b = 0
  } else {
    r = 255
    g = (1 - 4 * (v - 0.75)) * 255
    b = 0
  }

  return `rgb(${Math.round(r)},${Math.round(g)},${Math.round(b)})`
}

interface VibrationCloudMapProps {
  results: SimulationResults
  bridgeType: string
}

export function VibrationCloudMap({ results, bridgeType }: VibrationCloudMapProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [frameIndex, setFrameIndex] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [displayMode, setDisplayMode] = useState<'displacement' | 'stress'>('displacement')
  const animRef = useRef<number>(0)

  const totalFrames = results.displacements.length

  const drawFrame = useCallback(
    (frame: number) => {
      const canvas = canvasRef.current
      if (!canvas) return
      const ctx = canvas.getContext('2d')
      if (!ctx) return

      const W = canvas.width
      const H = canvas.height

      ctx.fillStyle = '#0F172A'
      ctx.fillRect(0, 0, W, H)

      const data = displayMode === 'displacement'
        ? results.displacements[frame]
        : results.stresses[frame]

      if (!data) return

      const nodeCount = data.length
      const maxVal = displayMode === 'displacement'
        ? results.maxDisplacement
        : results.maxStress

      const marginX = 60
      const marginY = 80
      const bridgeY = H * 0.45
      const bridgeStartX = marginX
      const bridgeEndX = W - marginX
      const bridgeLen = bridgeEndX - bridgeStartX
      const scale = bridgeLen / (nodeCount - 1)
      const deformScale = displayMode === 'displacement'
        ? (H * 0.3) / (maxVal || 1)
        : (H * 0.15) / (maxVal || 1)

      ctx.strokeStyle = '#334155'
      ctx.lineWidth = 1
      ctx.setLineDash([5, 5])
      ctx.beginPath()
      ctx.moveTo(bridgeStartX, bridgeY)
      ctx.lineTo(bridgeEndX, bridgeY)
      ctx.stroke()
      ctx.setLineDash([])

      if (bridgeType === 'suspension') {
        const towerX1 = bridgeStartX + bridgeLen * 0.2
        const towerX2 = bridgeStartX + bridgeLen * 0.8
        ctx.strokeStyle = '#475569'
        ctx.lineWidth = 3
        ctx.beginPath()
        ctx.moveTo(towerX1, bridgeY - 60)
        ctx.lineTo(towerX1, bridgeY + 20)
        ctx.stroke()
        ctx.beginPath()
        ctx.moveTo(towerX2, bridgeY - 60)
        ctx.lineTo(towerX2, bridgeY + 20)
        ctx.stroke()

        ctx.strokeStyle = '#475569'
        ctx.lineWidth = 1.5
        ctx.beginPath()
        ctx.moveTo(bridgeStartX, bridgeY)
        ctx.quadraticCurveTo(
          (towerX1 + towerX2) / 2,
          bridgeY - 80,
          bridgeEndX,
          bridgeY
        )
        ctx.stroke()

        for (let i = 0; i < nodeCount; i += 3) {
          const x = bridgeStartX + i * scale
          const deformedY = bridgeY + data[i] * deformScale
          ctx.strokeStyle = '#334155'
          ctx.lineWidth = 0.5
          ctx.beginPath()
          ctx.moveTo(x, bridgeY - 80 + Math.abs(i - nodeCount / 2) * 0.5)
          ctx.lineTo(x, deformedY)
          ctx.stroke()
        }
      } else if (bridgeType === 'cable-stayed') {
        const towerX = bridgeStartX + bridgeLen * 0.5
        ctx.strokeStyle = '#475569'
        ctx.lineWidth = 3
        ctx.beginPath()
        ctx.moveTo(towerX, bridgeY - 70)
        ctx.lineTo(towerX, bridgeY + 20)
        ctx.stroke()

        for (let i = 0; i < nodeCount; i += 4) {
          const x = bridgeStartX + i * scale
          const deformedY = bridgeY + data[i] * deformScale
          ctx.strokeStyle = '#334155'
          ctx.lineWidth = 0.5
          ctx.beginPath()
          ctx.moveTo(towerX, bridgeY - 70)
          ctx.lineTo(x, deformedY)
          ctx.stroke()
        }
      }

      for (let i = 1; i < nodeCount; i++) {
        const x1 = bridgeStartX + (i - 1) * scale
        const x2 = bridgeStartX + i * scale
        const y1 = bridgeY + data[i - 1] * deformScale
        const y2 = bridgeY + data[i] * deformScale

        const normVal = maxVal > 0 ? Math.abs(data[i]) / maxVal : 0
        ctx.strokeStyle = jetColormap(normVal)
        ctx.lineWidth = 4
        ctx.beginPath()
        ctx.moveTo(x1, y1)
        ctx.lineTo(x2, y2)
        ctx.stroke()
      }

      const legendX = W - 40
      const legendH = H - 2 * marginY
      for (let i = 0; i < legendH; i++) {
        ctx.fillStyle = jetColormap(1 - i / legendH)
        ctx.fillRect(legendX, marginY + i, 15, 1)
      }
      ctx.fillStyle = '#94A3B8'
      ctx.font = '10px Source Sans 3'
      ctx.textAlign = 'left'
      ctx.fillText(maxVal.toExponential(1), legendX - 5, marginY - 5)
      ctx.fillText('0', legendX + 2, marginY + legendH + 12)

      ctx.fillStyle = '#64748B'
      ctx.font = '11px Rajdhani'
      ctx.textAlign = 'center'
      ctx.fillText('0 m', bridgeStartX, bridgeY + 30)
      ctx.fillText(
        `${((results.timeSteps[frame] || 0) * 0).toFixed(0)} m`,
        bridgeStartX + bridgeLen * 0.25,
        bridgeY + 30
      )
      ctx.fillText(
        `${(results.timeSteps[frame] || 0) * 0} m`,
        bridgeStartX + bridgeLen * 0.5,
        bridgeY + 30
      )
      ctx.fillText(
        `${(results.displacements[0]?.length || 0) > 0 ? 'L' : ''}`,
        bridgeStartX + bridgeLen,
        bridgeY + 30
      )

      ctx.fillStyle = '#94A3B8'
      ctx.font = '12px Rajdhani'
      ctx.textAlign = 'left'
      ctx.fillText(
        `t = ${(results.timeSteps[frame] || 0).toFixed(2)} s`,
        marginX,
        30
      )
      ctx.fillText(
        displayMode === 'displacement' ? '位移云图' : '应力云图',
        marginX,
        50
      )
    },
    [results, bridgeType, displayMode]
  )

  useEffect(() => {
    drawFrame(frameIndex)
  }, [frameIndex, drawFrame])

  useEffect(() => {
    if (!playing) {
      cancelAnimationFrame(animRef.current)
      return
    }

    let lastTime = 0
    const fps = 15
    const interval = 1000 / fps

    const animate = (time: number) => {
      if (time - lastTime >= interval) {
        setFrameIndex((prev) => {
          if (prev >= totalFrames - 1) {
            setPlaying(false)
            return prev
          }
          return prev + 1
        })
        lastTime = time
      }
      animRef.current = requestAnimationFrame(animate)
    }

    animRef.current = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(animRef.current)
  }, [playing, totalFrames])

  return (
    <div className="panel">
      <div className="panel-header flex items-center justify-between">
        <span className="flex items-center gap-2">
          振动云图
        </span>
        <div className="flex items-center gap-2">
          <select
            className="select-field text-xs py-1 w-28"
            value={displayMode}
            onChange={(e) =>
              setDisplayMode(e.target.value as 'displacement' | 'stress')
            }
          >
            <option value="displacement">位移云图</option>
            <option value="stress">应力云图</option>
          </select>
          <button
            onClick={() => setPlaying(!playing)}
            className="btn-secondary text-xs py-1"
          >
            {playing ? '暂停' : '播放'}
          </button>
          <button
            onClick={() => setFrameIndex(0)}
            className="btn-secondary text-xs py-1"
          >
            重置
          </button>
        </div>
      </div>
      <div className="p-2">
        <canvas
          ref={canvasRef}
          width={800}
          height={350}
          className="w-full rounded-md"
        />
        <div className="flex items-center gap-2 mt-2 px-2">
          <input
            type="range"
            min={0}
            max={totalFrames - 1}
            value={frameIndex}
            onChange={(e) => setFrameIndex(Number(e.target.value))}
            className="flex-1 accent-cyan-500"
          />
          <span className="text-xs text-slate-400 font-body w-16 text-right">
            {frameIndex}/{totalFrames - 1}
          </span>
        </div>
      </div>
    </div>
  )
}
