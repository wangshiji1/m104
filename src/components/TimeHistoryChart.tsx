import { useEffect, useRef } from 'react'
import {
  Chart,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js'
import type { SimulationResults } from '@/types'

Chart.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
)

interface TimeHistoryChartProps {
  results: SimulationResults
}

export function TimeHistoryChart({ results }: TimeHistoryChartProps) {
  const dispChartRef = useRef<HTMLCanvasElement>(null)
  const accChartRef = useRef<HTMLCanvasElement>(null)
  const windChartRef = useRef<HTMLCanvasElement>(null)
  const chartsRef = useRef<Chart[]>([])

  useEffect(() => {
    const labels = results.timeSteps.map((t) => t.toFixed(1))

    const maxDisp = results.displacements.map(
      (row) =>
        row.reduce((max, v) => (Math.abs(v) > Math.abs(max) ? v : max), 0)
    )
    const maxAcc = results.accelerations.map(
      (row) =>
        row.reduce((max, v) => (Math.abs(v) > Math.abs(max) ? v : max), 0)
    )

    const commonOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false,
        },
      },
      scales: {
        x: {
          ticks: { color: '#64748B', maxTicksLimit: 10 },
          grid: { color: '#1E293B' },
        },
        y: {
          ticks: { color: '#64748B' },
          grid: { color: '#1E293B' },
        },
      },
    }

    chartsRef.current.forEach((c) => c.destroy())
    chartsRef.current = []

    if (dispChartRef.current) {
      chartsRef.current.push(
        new Chart(dispChartRef.current, {
          type: 'line',
          data: {
            labels,
            datasets: [
              {
                label: '最大位移',
                data: maxDisp,
                borderColor: '#06B6D4',
                backgroundColor: 'rgba(6, 182, 212, 0.1)',
                borderWidth: 1.5,
                pointRadius: 0,
                fill: true,
                tension: 0.3,
              },
            ],
          },
          options: {
            ...commonOptions,
            plugins: {
              ...commonOptions.plugins,
              title: {
                display: true,
                text: '位移时程',
                color: '#E2E8F0',
                font: { family: 'Rajdhani', size: 14, weight: 'bold' as const },
              },
            },
          },
        })
      )
    }

    if (accChartRef.current) {
      chartsRef.current.push(
        new Chart(accChartRef.current, {
          type: 'line',
          data: {
            labels,
            datasets: [
              {
                label: '最大加速度',
                data: maxAcc,
                borderColor: '#10B981',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                borderWidth: 1.5,
                pointRadius: 0,
                fill: true,
                tension: 0.3,
              },
            ],
          },
          options: {
            ...commonOptions,
            plugins: {
              ...commonOptions.plugins,
              title: {
                display: true,
                text: '加速度时程',
                color: '#E2E8F0',
                font: { family: 'Rajdhani', size: 14, weight: 'bold' as const },
              },
            },
          },
        })
      )
    }

    if (windChartRef.current) {
      chartsRef.current.push(
        new Chart(windChartRef.current, {
          type: 'line',
          data: {
            labels,
            datasets: [
              {
                label: '风速',
                data: results.windTimeHistory.slice(0, labels.length),
                borderColor: '#F97316',
                backgroundColor: 'rgba(249, 115, 22, 0.1)',
                borderWidth: 1.5,
                pointRadius: 0,
                fill: true,
                tension: 0.3,
              },
            ],
          },
          options: {
            ...commonOptions,
            plugins: {
              ...commonOptions.plugins,
              title: {
                display: true,
                text: '风速时程 (m/s)',
                color: '#E2E8F0',
                font: { family: 'Rajdhani', size: 14, weight: 'bold' as const },
              },
            },
          },
        })
      )
    }

    return () => {
      chartsRef.current.forEach((c) => c.destroy())
    }
  }, [results])

  return (
    <div className="grid grid-cols-3 gap-3">
      <div className="panel">
        <div className="p-2" style={{ height: '180px' }}>
          <canvas ref={dispChartRef} />
        </div>
      </div>
      <div className="panel">
        <div className="p-2" style={{ height: '180px' }}>
          <canvas ref={accChartRef} />
        </div>
      </div>
      <div className="panel">
        <div className="p-2" style={{ height: '180px' }}>
          <canvas ref={windChartRef} />
        </div>
      </div>
    </div>
  )
}
