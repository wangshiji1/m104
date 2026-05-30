import { useStore } from '@/store'
import { VibrationCloudMap } from '@/components/VibrationCloudMap'
import { TimeHistoryChart } from '@/components/TimeHistoryChart'
import { StressDataTable } from '@/components/StressDataTable'
import { RiskReport } from '@/components/RiskReport'
import { FileBarChart2 } from 'lucide-react'

export default function ResultsPage() {
  const { tasks, activeTaskId } = useStore()

  const completedTasks = tasks.filter((t) => t.status === 'completed')
  const selectedTask = activeTaskId
    ? tasks.find((t) => t.id === activeTaskId)
    : completedTasks[completedTasks.length - 1]

  if (!selectedTask || !selectedTask.results) {
    return (
      <div className="p-6">
        <div className="flex items-center gap-3 mb-4">
          <FileBarChart2 className="w-6 h-6 text-cyan-400" />
          <h1 className="font-display text-2xl font-bold text-white tracking-wide">
            结果分析
          </h1>
        </div>
        <div className="panel p-12 text-center">
          <FileBarChart2 className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <p className="text-slate-400 font-body">暂无仿真结果</p>
          <p className="text-sm text-slate-500 font-body mt-1">
            请先在仿真中心运行仿真任务
          </p>
        </div>
      </div>
    )
  }

  const results = selectedTask.results

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <FileBarChart2 className="w-6 h-6 text-cyan-400" />
          <h1 className="font-display text-2xl font-bold text-white tracking-wide">
            结果分析
          </h1>
          <span className="text-sm text-slate-400 font-body">
            {selectedTask.name}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-3">
        <div className="stat-card">
          <span className="stat-value text-cyan-400">
            {results.maxDisplacement.toExponential(2)}
          </span>
          <span className="stat-label">最大位移 (m)</span>
        </div>
        <div className="stat-card">
          <span className="stat-value text-emerald-400">
            {results.maxAcceleration.toExponential(2)}
          </span>
          <span className="stat-label">最大加速度 (m/s²)</span>
        </div>
        <div className="stat-card">
          <span className="stat-value text-steel-400">
            {results.maxStress.toExponential(2)}
          </span>
          <span className="stat-label">最大应力 (Pa)</span>
        </div>
        <div className="stat-card">
          <span
            className={`stat-value ${
              results.riskLevel === 'safe'
                ? 'text-emerald-400'
                : results.riskLevel === 'warning'
                ? 'text-yellow-400'
                : 'text-red-400'
            }`}
          >
            {results.riskLevel === 'safe'
              ? '安全'
              : results.riskLevel === 'warning'
              ? '警告'
              : '危险'}
          </span>
          <span className="stat-label">
            风险等级 ({(results.resonanceRisk * 100).toFixed(1)}%)
          </span>
        </div>
      </div>

      <VibrationCloudMap
        results={results}
        bridgeType={selectedTask.bridgeParams.bridgeType}
      />

      <TimeHistoryChart results={results} />

      <div className="grid grid-cols-2 gap-4">
        <StressDataTable results={results} />
        <RiskReport task={selectedTask} results={results} />
      </div>
    </div>
  )
}
