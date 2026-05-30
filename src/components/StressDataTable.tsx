import { useEffect, useRef } from 'react'
import {
  Chart,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js'
import type { SimulationResults } from '@/types'

Chart.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend)

interface StressDataTableProps {
  results: SimulationResults
}

export function StressDataTable({ results }: StressDataTableProps) {
  const chartRef = useRef<HTMLCanvasElement>(null)
  const chartInstanceRef = useRef<Chart | null>(null)

  const nodeCount = results.nodeCount
  const midIdx = Math.floor(nodeCount / 2)
  const quarterIdx = Math.floor(nodeCount / 4)
  const threeQuarterIdx = Math.floor((nodeCount * 3) / 4)

  const keySections = [
    { name: '1/4 跨', idx: quarterIdx },
    { name: '1/2 跨', idx: midIdx },
    { name: '3/4 跨', idx: threeQuarterIdx },
  ]

  const stats = keySections.map((s) => {
    const vals = results.stresses.map((row) => row[s.idx])
    const max = Math.max(...vals.map(Math.abs))
    const min = Math.min(...vals)
    const rms = Math.sqrt(vals.reduce((sum, v) => sum + v * v, 0) / vals.length)
    return { ...s, max, min, rms }
  })

  useEffect(() => {
    if (!chartRef.current) return

    if (chartInstanceRef.current) {
      chartInstanceRef.current.destroy()
    }

    const labels = keySections.map((s) => s.name)
    chartInstanceRef.current = new Chart(chartRef.current, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: '最大应力',
            data: stats.map((s) => s.max),
            backgroundColor: 'rgba(6, 182, 212, 0.6)',
            borderColor: '#06B6D4',
            borderWidth: 1,
          },
          {
            label: 'RMS 应力',
            data: stats.map((s) => s.rms),
            backgroundColor: 'rgba(59, 130, 246, 0.6)',
            borderColor: '#3B82F6',
            borderWidth: 1,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            labels: { color: '#94A3B8', font: { family: 'Source Sans 3', size: 11 } },
          },
          title: {
            display: true,
            text: '关键截面应力统计',
            color: '#E2E8F0',
            font: { family: 'Rajdhani', size: 14, weight: 'bold' as const },
          },
        },
        scales: {
          x: {
            ticks: { color: '#64748B' },
            grid: { color: '#1E293B' },
          },
          y: {
            ticks: { color: '#64748B' },
            grid: { color: '#1E293B' },
          },
        },
      },
    })

    return () => {
      chartInstanceRef.current?.destroy()
    }
  }, [results])

  return (
    <div className="panel">
      <div className="panel-header">
        应力数据
      </div>
      <div className="p-4">
        <div style={{ height: '200px' }} className="mb-4">
          <canvas ref={chartRef} />
        </div>

        <table className="w-full text-sm font-body">
          <thead>
            <tr className="text-slate-400 text-left border-b border-navy-700">
              <th className="pb-2 font-medium">截面位置</th>
              <th className="pb-2 font-medium">最大应力 (Pa)</th>
              <th className="pb-2 font-medium">最小应力 (Pa)</th>
              <th className="pb-2 font-medium">RMS 应力 (Pa)</th>
            </tr>
          </thead>
          <tbody className="text-slate-300">
            {stats.map((s) => (
              <tr
                key={s.name}
                className="border-b border-navy-700/50 hover:bg-navy-700/30"
              >
                <td className="py-2 font-display font-semibold">{s.name}</td>
                <td className="py-2 text-cyan-400 font-mono text-xs">
                  {s.max.toExponential(4)}
                </td>
                <td className="py-2 font-mono text-xs">
                  {s.min.toExponential(4)}
                </td>
                <td className="py-2 text-steel-400 font-mono text-xs">
                  {s.rms.toExponential(4)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-4 grid grid-cols-3 gap-3">
          <div className="bg-navy-900 rounded-md p-3 text-center">
            <div className="text-xs text-slate-400 mb-1">全局最大应力</div>
            <div className="font-display font-bold text-cyan-400">
              {results.maxStress.toExponential(3)} Pa
            </div>
          </div>
          <div className="bg-navy-900 rounded-md p-3 text-center">
            <div className="text-xs text-slate-400 mb-1">最大位移</div>
            <div className="font-display font-bold text-steel-400">
              {results.maxDisplacement.toExponential(3)} m
            </div>
          </div>
          <div className="bg-navy-900 rounded-md p-3 text-center">
            <div className="text-xs text-slate-400 mb-1">最大加速度</div>
            <div className="font-display font-bold text-emerald-400">
              {results.maxAcceleration.toExponential(3)} m/s²
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
