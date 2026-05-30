import { useState, useCallback, useRef } from 'react'
import { useStore } from '@/store'
import { runSimulation, isCancelled } from '@/utils/simulation'
import {
  Play,
  Trash2,
  CheckCircle,
  XCircle,
  Loader2,
  Plus,
  Terminal,
  BarChart3,
  StopCircle,
  AlertTriangle,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'

const SIMULATION_TIMEOUT_MS = 120000

export default function SimulationPage() {
  const {
    tasks,
    workConditions,
    createTasksFromConditions,
    updateTask,
    updateTaskStatus,
    addTaskLog,
    removeTasks,
    setActiveTaskId,
  } = useStore()

  const navigate = useNavigate()
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [runningIds, setRunningIds] = useState<Set<string>>(new Set())
  const cancelRefs = useRef<Map<string, () => void>>(new Map())

  const pendingCount = tasks.filter((t) => t.status === 'pending').length

  const handleCreateTasks = () => {
    if (workConditions.length === 0) return
    createTasksFromConditions()
  }

  const runTask = useCallback(
    async (taskId: string) => {
      const task = tasks.find((t) => t.id === taskId)
      if (!task || task.status === 'running') return

      let cancelled = false
      const cancelFn = () => { cancelled = true }
      cancelRefs.current.set(taskId, cancelFn)

      setRunningIds((prev) => new Set(prev).add(taskId))
      updateTaskStatus(taskId, 'running', 0)
      addTaskLog(taskId, '启动仿真任务...')

      await new Promise((resolve) => setTimeout(resolve, 30))

      const timeoutPromise = new Promise<null>((resolve) => {
        setTimeout(() => {
          cancelled = true
          resolve(null)
        }, SIMULATION_TIMEOUT_MS)
      })

      const computePromise = new Promise<void>((resolve, reject) => {
        try {
          const results = runSimulation(
            task.bridgeParams,
            task.windParams,
            task.vehicleLoads,
            task.conditionType,
            (progress, log) => {
              if (cancelled) return
              updateTaskStatus(taskId, 'running', progress)
              addTaskLog(taskId, log)
            },
            () => cancelled
          )

          if (cancelled) {
            reject('cancelled')
          } else {
            updateTask(taskId, {
              status: 'completed',
              progress: 100,
              results,
            })
            addTaskLog(taskId, '仿真计算完成')
            resolve()
          }
        } catch (e) {
          if (isCancelled(e) || cancelled) {
            reject('cancelled')
          } else {
            reject(e)
          }
        }
      })

      try {
        const result = await Promise.race([timeoutPromise, computePromise])
        if (result === null) {
          updateTask(taskId, { status: 'failed', progress: 0 })
          addTaskLog(taskId, `仿真超时 (${SIMULATION_TIMEOUT_MS / 1000}s)，已自动终止`)
        }
      } catch (e) {
        if (e === 'cancelled') {
          updateTask(taskId, { status: 'pending', progress: 0 })
          addTaskLog(taskId, '任务已取消')
        } else {
          updateTask(taskId, { status: 'failed', progress: 0 })
          addTaskLog(taskId, `仿真计算异常: ${String(e)}`)
        }
      } finally {
        cancelRefs.current.delete(taskId)
        setRunningIds((prev) => {
          const next = new Set(prev)
          next.delete(taskId)
          return next
        })
      }
    },
    [tasks, updateTask, updateTaskStatus, addTaskLog]
  )

  const handleCancelTask = useCallback((taskId: string) => {
    const cancelFn = cancelRefs.current.get(taskId)
    if (cancelFn) {
      cancelFn()
    }
  }, [])

  const handleRunSelected = async () => {
    const toRun = tasks.filter(
      (t) => selectedIds.has(t.id) && (t.status === 'pending' || t.status === 'failed')
    )
    for (const task of toRun) {
      await runTask(task.id)
      if (cancelRefs.current.size === 0 && toRun.indexOf(task) < toRun.length - 1) {
        await new Promise((r) => setTimeout(r, 100))
      }
    }
    setSelectedIds(new Set())
  }

  const handleRunAllPending = async () => {
    const toRun = tasks.filter((t) => t.status === 'pending' || t.status === 'failed')
    for (const task of toRun) {
      await runTask(task.id)
      await new Promise((r) => setTimeout(r, 100))
    }
  }

  const handleDeleteSelected = () => {
    const idsToDelete = Array.from(selectedIds)
    idsToDelete.forEach((id) => {
      const cancelFn = cancelRefs.current.get(id)
      if (cancelFn) cancelFn()
    })
    removeTasks(idsToDelete)
    setSelectedIds(new Set())
  }

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const handleViewResults = (taskId: string) => {
    setActiveTaskId(taskId)
    navigate('/results')
  }

  const statusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-emerald-400" />
      case 'running':
        return <Loader2 className="w-4 h-4 text-cyan-400 animate-spin" />
      case 'failed':
        return <XCircle className="w-4 h-4 text-red-400" />
      default:
        return <div className="w-4 h-4 rounded-full bg-slate-600" />
    }
  }

  const statusLabel = (status: string) => {
    switch (status) {
      case 'completed':
        return '已完成'
      case 'running':
        return '运行中'
      case 'failed':
        return '失败'
      default:
        return '待运行'
    }
  }

  const conditionLabel = (type: string) => {
    switch (type) {
      case 'normal':
        return '常态风'
      case 'strong':
        return '强风'
      case 'gust':
        return '阵风'
      case 'typhoon':
        return '台风'
      case 'storm':
        return '强对流'
      default:
        return type
    }
  }

  const conditionColor = (type: string) => {
    switch (type) {
      case 'normal':
        return 'bg-cyan-500/20 text-cyan-400'
      case 'strong':
        return 'bg-flame-500/20 text-flame-400'
      case 'gust':
        return 'bg-yellow-500/20 text-yellow-400'
      case 'typhoon':
        return 'bg-red-500/20 text-red-400'
      case 'storm':
        return 'bg-purple-500/20 text-purple-400'
      default:
        return ''
    }
  }

  const [expandedLog, setExpandedLog] = useState<string | null>(null)

  const failedCount = tasks.filter((t) => t.status === 'failed').length

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <BarChart3 className="w-6 h-6 text-cyan-400" />
          <h1 className="font-display text-2xl font-bold text-white tracking-wide">
            仿真中心
          </h1>
          <span className="text-sm text-slate-400 font-body">
            {tasks.length} 个任务 | {pendingCount} 个待运行
            {runningIds.size > 0 && (
              <span className="text-cyan-400"> | {runningIds.size} 个运行中</span>
            )}
            {failedCount > 0 && (
              <span className="text-red-400"> | {failedCount} 个失败</span>
            )}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handleCreateTasks} className="btn-secondary text-sm">
            <Plus className="w-4 h-4 inline mr-1" />
            从工况创建任务
          </button>
          <button
            onClick={handleRunAllPending}
            disabled={pendingCount === 0 && failedCount === 0}
            className="btn-primary text-sm disabled:opacity-40"
          >
            <Play className="w-4 h-4 inline mr-1" />
            运行全部
          </button>
        </div>
      </div>

      {failedCount > 0 && (
        <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-sm">
          <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
          <span className="text-red-300 font-body">
            {failedCount} 个任务计算失败，可选中后点击"运行选中"重试
          </span>
        </div>
      )}

      {selectedIds.size > 0 && (
        <div className="flex items-center gap-3 p-3 bg-navy-800 border border-navy-700 rounded-lg">
          <span className="text-sm text-slate-300 font-body">
            已选择 {selectedIds.size} 个任务
          </span>
          <button
            onClick={handleRunSelected}
            className="btn-primary text-xs"
          >
            <Play className="w-3 h-3 inline mr-1" />
            运行选中
          </button>
          <button onClick={handleDeleteSelected} className="btn-danger text-xs">
            <Trash2 className="w-3 h-3 inline mr-1" />
            删除选中
          </button>
        </div>
      )}

      {tasks.length === 0 ? (
        <div className="panel p-12 text-center">
          <BarChart3 className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <p className="text-slate-400 font-body">暂无仿真任务</p>
          <p className="text-sm text-slate-500 font-body mt-1">
            请先在参数配置页添加工况，然后点击"从工况创建任务"
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {tasks.map((task) => (
            <div
              key={task.id}
              className={`panel flex items-center gap-4 p-3 transition-colors ${
                selectedIds.has(task.id) ? 'border-cyan-500/40' : ''
              } ${task.status === 'failed' ? 'border-red-500/30' : ''}`}
            >
              <input
                type="checkbox"
                checked={selectedIds.has(task.id)}
                onChange={() => toggleSelect(task.id)}
                className="w-4 h-4 accent-cyan-500 shrink-0"
              />

              <div className="flex items-center gap-2">
                {statusIcon(task.status)}
                <span className="text-sm text-slate-300 font-body">
                  {statusLabel(task.status)}
                </span>
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-display font-semibold text-white truncate">
                    {task.name}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded text-xs font-medium ${conditionColor(
                      task.conditionType
                    )}`}
                  >
                    {conditionLabel(task.conditionType)}
                  </span>
                  <span className="text-xs text-slate-500 font-body">
                    风速 {task.windParams.windSpeed}m/s
                  </span>
                </div>
                {task.status === 'running' && (
                  <div className="w-full bg-navy-900 rounded-full h-1.5 mt-1">
                    <div
                      className="bg-cyan-500 h-1.5 rounded-full transition-all duration-300"
                      style={{ width: `${task.progress}%` }}
                    />
                  </div>
                )}
                {task.status === 'completed' && task.results && (
                  <div className="flex items-center gap-4 text-xs text-slate-500 font-body mt-1">
                    <span>
                      最大位移: {task.results.maxDisplacement.toExponential(2)} m
                    </span>
                    <span>
                      共振风险: {((task.results.resonanceRisk ?? 0) * 100).toFixed(1)}%
                    </span>
                    <span
                      className={`px-1.5 py-0.5 rounded text-xs font-medium ${
                        task.results.riskLevel === 'safe'
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : task.results.riskLevel === 'warning'
                          ? 'bg-yellow-500/20 text-yellow-400'
                          : 'bg-red-500/20 text-red-400'
                      }`}
                    >
                      {task.results.riskLevel === 'safe'
                        ? '安全'
                        : task.results.riskLevel === 'warning'
                        ? '警告'
                        : '危险'}
                    </span>
                  </div>
                )}
                {task.status === 'failed' && (
                  <div className="text-xs text-red-400/80 font-body mt-1">
                    {task.logs.length > 0 ? task.logs[task.logs.length - 1] : '计算异常'}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-1 shrink-0">
                {(task.status === 'pending' || task.status === 'failed') && (
                  <button
                    onClick={() => runTask(task.id)}
                    className="p-1.5 text-cyan-400 hover:bg-cyan-500/10 rounded transition-colors"
                    title={task.status === 'failed' ? '重试' : '运行'}
                  >
                    <Play className="w-4 h-4" />
                  </button>
                )}
                {task.status === 'running' && (
                  <button
                    onClick={() => handleCancelTask(task.id)}
                    className="p-1.5 text-red-400 hover:bg-red-500/10 rounded transition-colors"
                    title="取消"
                  >
                    <StopCircle className="w-4 h-4" />
                  </button>
                )}
                {task.status === 'completed' && (
                  <button
                    onClick={() => handleViewResults(task.id)}
                    className="p-1.5 text-emerald-400 hover:bg-emerald-500/10 rounded transition-colors"
                    title="查看结果"
                  >
                    <BarChart3 className="w-4 h-4" />
                  </button>
                )}
                <button
                  onClick={() =>
                    setExpandedLog(expandedLog === task.id ? null : task.id)
                  }
                  className="p-1.5 text-slate-400 hover:bg-navy-700 rounded transition-colors"
                  title="日志"
                >
                  <Terminal className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {expandedLog && (
        <div className="panel">
          <div className="panel-header flex items-center gap-2">
            <Terminal className="w-4 h-4" />
            计算日志 - {tasks.find((t) => t.id === expandedLog)?.name}
          </div>
          <div className="p-3 bg-black/40 rounded-b-lg max-h-48 overflow-y-auto font-mono text-xs text-green-400">
            {tasks.find((t) => t.id === expandedLog)?.logs.map((log, i) => (
              <div key={i} className="py-0.5">
                <span className="text-slate-600">[{i.toString().padStart(3, '0')}]</span>{' '}
                {log}
              </div>
            )) || (
              <div className="text-slate-500">暂无日志</div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
