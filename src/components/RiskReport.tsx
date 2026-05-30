import type { SimulationResults, SimulationTask, RiskAdvice, ResonanceZone } from '@/types'
import { Shield, AlertTriangle, CheckCircle, Download, Wind, Construction, Activity, Eye, Zap } from 'lucide-react'

interface RiskReportProps {
  task: SimulationTask
  results: SimulationResults
}

const categoryIcons: Record<RiskAdvice['category'], typeof Wind> = {
  aerodynamic: Wind,
  structural: Construction,
  monitoring: Eye,
  mitigation: Zap,
}

const categoryLabels: Record<RiskAdvice['category'], string> = {
  aerodynamic: '气动优化',
  structural: '结构减振',
  monitoring: '监测建议',
  mitigation: '减震措施',
}

function ResonanceZoneBar({ zone }: { zone: ResonanceZone }) {
  const minSpeed = 0
  const maxSpeed = 100
  const left = ((zone.windSpeedStart - minSpeed) / (maxSpeed - minSpeed)) * 100
  const width = ((zone.windSpeedEnd - zone.windSpeedStart) / (maxSpeed - minSpeed)) * 100

  const colorClass =
    zone.severity === 'high'
      ? 'bg-red-500'
      : zone.severity === 'medium'
      ? 'bg-yellow-500'
      : 'bg-cyan-500'

  return (
    <div className="flex items-center gap-3 text-xs">
      <span className="w-16 text-slate-400 font-body">
        第{zone.mode}阶
      </span>
      <div className="flex-1 relative h-6 bg-navy-900 rounded">
        <div
          className={`absolute top-1 h-4 ${colorClass} rounded opacity-80`}
          style={{
            left: `${Math.max(left, 0)}%`,
            width: `${Math.min(width, 100 - left)}%`,
          }}
        />
        <div className="absolute top-0 left-0 w-full h-full flex items-center justify-center">
          <span className="text-[10px] text-slate-500 font-mono">
            {zone.windSpeedStart.toFixed(0)} - {zone.windSpeedEnd.toFixed(0)} m/s
          </span>
        </div>
      </div>
      <span
        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
          zone.severity === 'high'
            ? 'bg-red-500/20 text-red-400'
            : zone.severity === 'medium'
            ? 'bg-yellow-500/20 text-yellow-400'
            : 'bg-cyan-500/20 text-cyan-400'
        }`}
      >
        {zone.severity === 'high' ? '高危' : zone.severity === 'medium' ? '中危' : '低危'}
      </span>
    </div>
  )
}

function AdviceCard({ advice }: { advice: RiskAdvice }) {
  const Icon = categoryIcons[advice.category]
  return (
    <div
      className={`p-3 rounded-lg border ${
        advice.priority === 'high'
          ? 'border-red-500/30 bg-red-500/5'
          : advice.priority === 'medium'
          ? 'border-yellow-500/30 bg-yellow-500/5'
          : 'border-navy-700 bg-navy-900/50'
      }`}
    >
      <div className="flex items-center gap-2 mb-1.5">
        <div
          className={`p-1.5 rounded ${
            advice.priority === 'high'
              ? 'bg-red-500/20 text-red-400'
              : advice.priority === 'medium'
              ? 'bg-yellow-500/20 text-yellow-400'
              : 'bg-navy-700 text-slate-400'
          }`}
        >
          <Icon className="w-3.5 h-3.5" />
        </div>
        <span className="text-sm font-semibold text-white font-display">
          {advice.title}
        </span>
        {advice.priority === 'high' && (
          <span className="ml-auto px-1.5 py-0.5 bg-red-500/20 text-red-400 rounded text-[10px] font-bold">
            优先
          </span>
        )}
      </div>
      <p className="text-xs text-slate-400 font-body leading-relaxed pl-9">
        {advice.description}
      </p>
    </div>
  )
}

export function RiskReport({ task, results }: RiskReportProps) {
  const riskPercent = (results.resonanceRisk * 100).toFixed(1)
  const riskLevel = results.riskLevel

  const riskColor =
    riskLevel === 'safe'
      ? 'text-emerald-400'
      : riskLevel === 'warning'
      ? 'text-yellow-400'
      : 'text-red-400'

  const riskBg =
    riskLevel === 'safe'
      ? 'bg-emerald-500/20'
      : riskLevel === 'warning'
      ? 'bg-yellow-500/20'
      : 'bg-red-500/20'

  const riskStroke =
    riskLevel === 'safe' ? '#10B981' : riskLevel === 'warning' ? '#EAB308' : '#EF4444'

  const conditionLabel =
    task.conditionType === 'normal'
      ? '常态风'
      : task.conditionType === 'strong'
      ? '强风'
      : task.conditionType === 'gust'
      ? '阵风'
      : task.conditionType === 'typhoon'
      ? '台风'
      : '强对流'

  const bridgeLabel =
    task.bridgeParams.bridgeType === 'suspension'
      ? '悬索桥'
      : task.bridgeParams.bridgeType === 'cable-stayed'
      ? '斜拉桥'
      : '梁桥'

  const circumference = 2 * Math.PI * 52
  const dashOffset = circumference * (1 - results.resonanceRisk)

  const handleExport = () => {
    const lines: string[] = []
    lines.push('='.repeat(60))
    lines.push('    桥梁工程风致振动仿真 - 风险评估报告')
    lines.push('='.repeat(60))
    lines.push('')
    lines.push(`报告生成时间: ${new Date().toLocaleString('zh-CN')}`)
    lines.push(`任务名称: ${task.name}`)
    lines.push('')
    lines.push('--- 桥梁结构参数 ---')
    lines.push(`桥型: ${bridgeLabel}`)
    lines.push(`主跨长度: ${task.bridgeParams.mainSpan} m`)
    lines.push(`桥宽: ${task.bridgeParams.bridgeWidth} m`)
    lines.push(`塔高: ${task.bridgeParams.towerHeight} m`)
    lines.push(`梁高: ${task.bridgeParams.beamHeight} m`)
    lines.push(`弹性模量: ${task.bridgeParams.elasticModulus} Pa`)
    lines.push(`密度: ${task.bridgeParams.density} kg/m³`)
    lines.push(`阻尼比: ${task.bridgeParams.dampingRatio}`)
    lines.push('')
    lines.push('--- 风场参数 ---')
    lines.push(`工况类型: ${conditionLabel}`)
    lines.push(`风速: ${task.windParams.windSpeed} m/s`)
    lines.push(`风向角: ${task.windParams.windDirection}°`)
    lines.push(`风谱类型: ${task.windParams.spectrumType}`)
    if (task.windParams.turbulenceIntensity) {
      lines.push(`湍流强度: ${task.windParams.turbulenceIntensity}`)
    }
    lines.push('')
    lines.push('--- 仿真结果 ---')
    lines.push(`最大位移: ${results.maxDisplacement.toExponential(4)} m`)
    lines.push(`最大加速度: ${results.maxAcceleration.toExponential(4)} m/s²`)
    lines.push(`最大应力: ${results.maxStress.toExponential(4)} Pa`)
    lines.push(`共振风险指数: ${riskPercent}%`)
    lines.push(`风险等级: ${riskLevel === 'safe' ? '安全' : riskLevel === 'warning' ? '警告' : '危险'}`)
    lines.push('')
    lines.push('--- 固有频率 ---')
    results.naturalFrequencies.forEach((f, i) => {
      lines.push(`  第 ${i + 1} 阶: ${f.toFixed(4)} Hz`)
    })
    lines.push('')
    lines.push('--- 共振高危区间 ---')
    results.resonanceZones.forEach((z) => {
      const sev = z.severity === 'high' ? '高危' : z.severity === 'medium' ? '中危' : '低危'
      lines.push(`  第 ${z.mode} 阶: ${z.windSpeedStart.toFixed(1)}-${z.windSpeedEnd.toFixed(1)} m/s [${sev}]`)
    })
    lines.push('')
    lines.push('--- 风险建议 ---')
    results.riskAdvices.forEach((a, i) => {
      const pri = a.priority === 'high' ? '[优先]' : a.priority === 'medium' ? '[中等]' : '[低]'
      lines.push(`  ${pri} [${categoryLabels[a.category]}] ${a.title}`)
      lines.push(`     ${a.description}`)
    })
    lines.push('')
    lines.push('--- 评估结论 ---')

    if (riskLevel === 'safe') {
      lines.push('桥梁结构在当前风荷载工况下响应正常，共振风险低，结构安全。')
    } else if (riskLevel === 'warning') {
      lines.push('桥梁结构在当前风荷载工况下存在一定共振风险，建议进行进一步分析与监测。')
    } else {
      lines.push('桥梁结构在当前风荷载工况下共振风险较高，建议采取减振措施或调整结构参数。')
    }

    lines.push('')
    lines.push('='.repeat(60))

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `风险评估报告_${task.name}_${new Date().toISOString().slice(0, 10)}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="panel">
      <div className="panel-header flex items-center justify-between">
        <span className="flex items-center gap-2">
          <Shield className="w-4 h-4" />
          风险评估报告
        </span>
        <button onClick={handleExport} className="btn-secondary text-xs py-1">
          <Download className="w-3 h-3 inline mr-1" />
          导出报告
        </button>
      </div>
      <div className="p-4 space-y-5">
        <div className="flex items-start gap-6">
          <div className="shrink-0 flex items-center justify-center">
            <svg width="130" height="130" viewBox="0 0 130 130">
              <circle
                cx="65"
                cy="65"
                r="52"
                fill="none"
                stroke="#1E293B"
                strokeWidth="10"
              />
              <circle
                cx="65"
                cy="65"
                r="52"
                fill="none"
                stroke={riskStroke}
                strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                transform="rotate(-90 65 65)"
                className="transition-all duration-1000"
              />
              <text
                x="65"
                y="58"
                textAnchor="middle"
                className={riskColor}
                fontSize="22"
                fontFamily="Rajdhani"
                fontWeight="bold"
                fill="currentColor"
              >
                {riskPercent}%
              </text>
              <text
                x="65"
                y="78"
                textAnchor="middle"
                fill="#64748B"
                fontSize="11"
                fontFamily="Source Sans 3"
              >
                共振风险
              </text>
            </svg>
          </div>

          <div className="flex-1 space-y-3">
            <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-md ${riskBg}`}>
              {riskLevel === 'safe' ? (
                <CheckCircle className={`w-5 h-5 ${riskColor}`} />
              ) : (
                <AlertTriangle className={`w-5 h-5 ${riskColor}`} />
              )}
              <span className={`font-display font-bold text-lg ${riskColor}`}>
                {riskLevel === 'safe'
                  ? '安全'
                  : riskLevel === 'warning'
                  ? '警告'
                  : '危险'}
              </span>
            </div>

            <div className="text-sm text-slate-400 font-body leading-relaxed">
              {riskLevel === 'safe' && (
                <>
                  桥梁结构在当前
                  <span className="text-cyan-400">{conditionLabel}</span>
                  工况下响应正常，共振风险低，结构安全。风致振动位移在容许范围内，应力水平满足规范要求。
                </>
              )}
              {riskLevel === 'warning' && (
                <>
                  桥梁结构在当前
                  <span className="text-yellow-400">{conditionLabel}</span>
                  工况下存在一定共振风险，建议加强监测。风致振动位移接近容许限值，应力水平需进一步校核。
                </>
              )}
              {riskLevel === 'danger' && (
                <>
                  桥梁结构在当前
                  <span className="text-red-400">{conditionLabel}</span>
                  工况下共振风险较高，建议采取减振措施或调整结构参数。风致振动响应超出安全阈值。
                </>
              )}
            </div>
          </div>
        </div>

        <div className="border-t border-navy-700 pt-4">
          <h4 className="text-xs text-slate-400 font-medium uppercase tracking-wider mb-3 flex items-center gap-2">
            <Activity className="w-3.5 h-3.5" />
            共振高危区间识别
          </h4>
          <div className="space-y-2">
            {results.resonanceZones.map((z, i) => (
              <ResonanceZoneBar key={i} zone={z} />
            ))}
          </div>
          <div className="flex justify-between text-[10px] text-slate-600 mt-1 px-16">
            <span>0</span>
            <span>25</span>
            <span>50</span>
            <span>75</span>
            <span>100 m/s</span>
          </div>
        </div>

        <div className="border-t border-navy-700 pt-4">
          <h4 className="text-xs text-slate-400 font-medium uppercase tracking-wider mb-3">
            工程优化建议
          </h4>
          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            {results.riskAdvices.length > 0 ? (
              results.riskAdvices.map((a, i) => (
                <AdviceCard key={i} advice={a} />
              ))
            ) : (
              <div className="text-sm text-slate-500 font-body text-center py-4">
                当前参数下无特殊风险建议
              </div>
            )}
          </div>
        </div>

        <div className="border-t border-navy-700 pt-4">
          <h4 className="text-xs text-slate-400 font-medium uppercase tracking-wider mb-2">
            仿真参数摘要
          </h4>
          <div className="grid grid-cols-4 gap-2 text-xs font-body">
            <div className="bg-navy-900 rounded-md p-2">
              <span className="text-slate-500">桥型</span>
              <div className="text-slate-200 font-medium">{bridgeLabel}</div>
            </div>
            <div className="bg-navy-900 rounded-md p-2">
              <span className="text-slate-500">主跨</span>
              <div className="text-slate-200 font-medium">
                {task.bridgeParams.mainSpan} m
              </div>
            </div>
            <div className="bg-navy-900 rounded-md p-2">
              <span className="text-slate-500">风速</span>
              <div className="text-slate-200 font-medium">
                {task.windParams.windSpeed} m/s
              </div>
            </div>
            <div className="bg-navy-900 rounded-md p-2">
              <span className="text-slate-500">风谱</span>
              <div className="text-slate-200 font-medium">
                {task.windParams.spectrumType}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
