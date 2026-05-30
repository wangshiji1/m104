import { Link } from 'react-router-dom'
import {
  Settings2,
  PlayCircle,
  FileBarChart2,
  Wind,
  Activity,
  AlertTriangle,
  TrendingUp,
} from 'lucide-react'
import { useStore } from '@/store'

export default function Home() {
  const { tasks, bridgeParams, workConditions } = useStore()
  const completedTasks = tasks.filter((t) => t.status === 'completed')
  const runningTasks = tasks.filter((t) => t.status === 'running')
  const dangerTasks = completedTasks.filter((t) => t.results?.riskLevel === 'danger')
  const warningTasks = completedTasks.filter((t) => t.results?.riskLevel === 'warning')

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-3 mb-2">
        <Wind className="w-8 h-8 text-cyan-400" />
        <div>
          <h1 className="font-display text-3xl font-bold text-white tracking-wide">
            BridgeWind 风致振动仿真系统
          </h1>
          <p className="text-slate-400 font-body text-sm">
            桥梁工程风-桥耦合动力分析平台
          </p>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        <div className="stat-card">
          <Settings2 className="w-6 h-6 text-cyan-400 mb-1" />
          <span className="stat-value text-cyan-400">
            {workConditions.length}
          </span>
          <span className="stat-label">已配置工况</span>
        </div>
        <div className="stat-card">
          <PlayCircle className="w-6 h-6 text-steel-400 mb-1" />
          <span className="stat-value text-steel-400">
            {runningTasks.length}
          </span>
          <span className="stat-label">运行中任务</span>
        </div>
        <div className="stat-card">
          <Activity className="w-6 h-6 text-emerald-400 mb-1" />
          <span className="stat-value text-emerald-400">
            {completedTasks.length}
          </span>
          <span className="stat-label">已完成任务</span>
        </div>
        <div className="stat-card">
          <AlertTriangle className="w-6 h-6 text-flame-400 mb-1" />
          <span className="stat-value text-flame-400">
            {dangerTasks.length + warningTasks.length}
          </span>
          <span className="stat-label">风险预警</span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <Link
          to="/params"
          className="panel p-6 hover:border-cyan-500/40 transition-all group"
        >
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-cyan-500/10 rounded-md group-hover:bg-cyan-500/20 transition-colors">
              <Settings2 className="w-6 h-6 text-cyan-400" />
            </div>
            <h2 className="font-display text-xl font-semibold text-white">
              参数配置
            </h2>
          </div>
          <p className="text-slate-400 text-sm font-body leading-relaxed">
            配置桥梁结构参数、风场条件、车辆荷载，组合为多种仿真工况
          </p>
          <div className="mt-4 text-xs text-slate-500 font-body">
            当前桥型：
            {bridgeParams.bridgeType === 'suspension'
              ? '悬索桥'
              : bridgeParams.bridgeType === 'cable-stayed'
              ? '斜拉桥'
              : '梁桥'}
            {' | '}主跨 {bridgeParams.mainSpan}m
          </div>
        </Link>

        <Link
          to="/simulation"
          className="panel p-6 hover:border-steel-500/40 transition-all group"
        >
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-steel-500/10 rounded-md group-hover:bg-steel-500/20 transition-colors">
              <PlayCircle className="w-6 h-6 text-steel-400" />
            </div>
            <h2 className="font-display text-xl font-semibold text-white">
              仿真中心
            </h2>
          </div>
          <p className="text-slate-400 text-sm font-body leading-relaxed">
            管理仿真任务，批量运行多工况模拟，实时监控计算进度
          </p>
          <div className="mt-4 text-xs text-slate-500 font-body">
            待运行 {tasks.filter((t) => t.status === 'pending').length} 个任务
          </div>
        </Link>

        <Link
          to="/results"
          className="panel p-6 hover:border-emerald-500/40 transition-all group"
        >
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 bg-emerald-500/10 rounded-md group-hover:bg-emerald-500/20 transition-colors">
              <FileBarChart2 className="w-6 h-6 text-emerald-400" />
            </div>
            <h2 className="font-display text-xl font-semibold text-white">
              结果分析
            </h2>
          </div>
          <p className="text-slate-400 text-sm font-body leading-relaxed">
            查看振动云图、应力数据、时程曲线，生成风险评估报告
          </p>
          <div className="mt-4 text-xs text-slate-500 font-body">
            可查看 {completedTasks.length} 份结果
          </div>
        </Link>
      </div>

      {completedTasks.length > 0 && (
        <div className="panel">
          <div className="panel-header flex items-center gap-2">
            <TrendingUp className="w-4 h-4" />
            近期仿真结果
          </div>
          <div className="p-4">
            <table className="w-full text-sm font-body">
              <thead>
                <tr className="text-slate-400 text-left border-b border-navy-700">
                  <th className="pb-2 font-medium">任务名称</th>
                  <th className="pb-2 font-medium">工况类型</th>
                  <th className="pb-2 font-medium">最大位移</th>
                  <th className="pb-2 font-medium">最大应力</th>
                  <th className="pb-2 font-medium">共振风险</th>
                  <th className="pb-2 font-medium">风险等级</th>
                </tr>
              </thead>
              <tbody className="text-slate-300">
                {completedTasks.slice(-5).reverse().map((task) => (
                  <tr
                    key={task.id}
                    className="border-b border-navy-700/50 hover:bg-navy-700/30"
                  >
                    <td className="py-2">{task.name}</td>
                    <td className="py-2">
                      <span
                        className={`px-2 py-0.5 rounded text-xs font-medium ${
                          task.conditionType === 'normal'
                            ? 'bg-cyan-500/20 text-cyan-400'
                            : task.conditionType === 'strong'
                            ? 'bg-flame-500/20 text-flame-400'
                            : 'bg-yellow-500/20 text-yellow-400'
                        }`}
                      >
                        {task.conditionType === 'normal'
                          ? '常态风'
                          : task.conditionType === 'strong'
                          ? '强风'
                          : '阵风'}
                      </span>
                    </td>
                    <td className="py-2">
                      {task.results?.maxDisplacement.toExponential(3)} m
                    </td>
                    <td className="py-2">
                      {task.results?.maxStress.toExponential(3)} Pa
                    </td>
                    <td className="py-2">
                      {((task.results?.resonanceRisk ?? 0) * 100).toFixed(1)}%
                    </td>
                    <td className="py-2">
                      <span
                        className={`px-2 py-0.5 rounded text-xs font-medium ${
                          task.results?.riskLevel === 'safe'
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : task.results?.riskLevel === 'warning'
                            ? 'bg-yellow-500/20 text-yellow-400'
                            : 'bg-red-500/20 text-red-400'
                        }`}
                      >
                        {task.results?.riskLevel === 'safe'
                          ? '安全'
                          : task.results?.riskLevel === 'warning'
                          ? '警告'
                          : '危险'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
