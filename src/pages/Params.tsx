import { useState } from 'react'
import { useStore } from '@/store'
import type { VehicleLoad, WorkCondition, WorkConditionType, BridgeParams as BP, WindParams as WP } from '@/types'
import { DEFAULT_WIND_PARAMS, DEFAULT_VEHICLE_LOAD } from '@/types'
import {
  Construction,
  Wind,
  Truck,
  Layers,
  Plus,
  Trash2,
  Compass,
  Save,
  FolderOpen,
  Download,
  Upload,
  AlertTriangle,
} from 'lucide-react'

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 8)
}

function BridgeParamsPanel() {
  const { bridgeParams, setBridgeParams } = useStore()

  return (
    <div className="panel">
      <div className="panel-header flex items-center gap-2">
        <Construction className="w-4 h-4" />
        桥梁结构参数
      </div>
      <div className="p-4 space-y-4">
        <div className="flex justify-center mb-4">
          <svg width="280" height="100" viewBox="0 0 280 100">
            <rect x="10" y="60" width="260" height="4" fill="#06B6D4" rx="2" />
            {bridgeParams.bridgeType !== 'beam' && (
              <>
                <rect x="30" y="15" width="4" height="45" fill="#475569" />
                <rect x="246" y="15" width="4" height="45" fill="#475569" />
                {bridgeParams.bridgeType === 'suspension' && (
                  <path
                    d="M32 15 Q140 35 248 15"
                    stroke="#94A3B8"
                    strokeWidth="2"
                    fill="none"
                  />
                )}
                {bridgeParams.bridgeType === 'cable-stayed' && (
                  <>
                    <line x1="32" y1="25" x2="90" y2="62" stroke="#94A3B8" strokeWidth="1.5" />
                    <line x1="32" y1="25" x2="140" y2="62" stroke="#94A3B8" strokeWidth="1.5" />
                    <line x1="32" y1="25" x2="190" y2="62" stroke="#94A3B8" strokeWidth="1.5" />
                    <line x1="248" y1="25" x2="190" y2="62" stroke="#94A3B8" strokeWidth="1.5" />
                    <line x1="248" y1="25" x2="140" y2="62" stroke="#94A3B8" strokeWidth="1.5" />
                    <line x1="248" y1="25" x2="90" y2="62" stroke="#94A3B8" strokeWidth="1.5" />
                  </>
                )}
              </>
            )}
          </svg>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label-text">桥型</label>
            <select
              className="select-field"
              value={bridgeParams.bridgeType}
              onChange={(e) =>
                setBridgeParams({
                  bridgeType: e.target.value as BP['bridgeType'],
                })
              }
            >
              <option value="suspension">悬索桥</option>
              <option value="cable-stayed">斜拉桥</option>
              <option value="beam">梁桥</option>
            </select>
          </div>
          <div>
            <label className="label-text">主跨长度 (m)</label>
            <input
              type="number"
              className="input-field"
              value={bridgeParams.mainSpan}
              onChange={(e) =>
                setBridgeParams({ mainSpan: Number(e.target.value) })
              }
            />
          </div>
          <div>
            <label className="label-text">桥宽 (m)</label>
            <input
              type="number"
              className="input-field"
              value={bridgeParams.bridgeWidth}
              onChange={(e) =>
                setBridgeParams({ bridgeWidth: Number(e.target.value) })
              }
            />
          </div>
          <div>
            <label className="label-text">塔高 (m)</label>
            <input
              type="number"
              className="input-field"
              value={bridgeParams.towerHeight}
              onChange={(e) =>
                setBridgeParams({ towerHeight: Number(e.target.value) })
              }
            />
          </div>
          <div>
            <label className="label-text">梁高 (m)</label>
            <input
              type="number"
              className="input-field"
              value={bridgeParams.beamHeight}
              onChange={(e) =>
                setBridgeParams({ beamHeight: Number(e.target.value) })
              }
            />
          </div>
        </div>

        <div className="border-t border-navy-700 pt-4">
          <h4 className="text-xs text-slate-400 font-medium uppercase tracking-wider mb-3">
            材料属性
          </h4>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="label-text">弹性模量 (Pa)</label>
              <input
                type="number"
                className="input-field"
                value={bridgeParams.elasticModulus}
                onChange={(e) =>
                  setBridgeParams({ elasticModulus: Number(e.target.value) })
                }
              />
            </div>
            <div>
              <label className="label-text">密度 (kg/m³)</label>
              <input
                type="number"
                className="input-field"
                value={bridgeParams.density}
                onChange={(e) =>
                  setBridgeParams({ density: Number(e.target.value) })
                }
              />
            </div>
            <div>
              <label className="label-text">阻尼比</label>
              <input
                type="number"
                className="input-field"
                step="0.001"
                value={bridgeParams.dampingRatio}
                onChange={(e) =>
                  setBridgeParams({ dampingRatio: Number(e.target.value) })
                }
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function WindParamsPanel() {
  const { windParams, setWindParams } = useStore()
  const compassAngle = windParams.windDirection

  return (
    <div className="panel">
      <div className="panel-header flex items-center gap-2">
        <Wind className="w-4 h-4" />
        风场参数
      </div>
      <div className="p-4 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex-1 mr-4">
            <label className="label-text">风速 (m/s)</label>
            <input
              type="range"
              min="5"
              max="100"
              value={windParams.windSpeed}
              onChange={(e) =>
                setWindParams({ windSpeed: Number(e.target.value) })
              }
              className="w-full h-2 bg-navy-900 rounded-lg appearance-none cursor-pointer accent-cyan-500"
            />
            <div className="flex justify-between text-xs text-slate-500 mt-1">
              <span>5</span>
              <span className="font-display font-bold text-cyan-400 text-sm">
                {windParams.windSpeed} m/s
              </span>
              <span>100</span>
            </div>
          </div>
          <div className="text-center">
            <div
              className={`px-3 py-1.5 rounded text-xs font-bold ${
                windParams.windSpeed < 15
                  ? 'bg-emerald-500/20 text-emerald-400'
                  : windParams.windSpeed < 35
                  ? 'bg-cyan-500/20 text-cyan-400'
                  : windParams.windSpeed < 60
                  ? 'bg-yellow-500/20 text-yellow-400'
                  : 'bg-red-500/20 text-red-400'
              }`}
            >
              {windParams.windSpeed < 15
                ? '微风'
                : windParams.windSpeed < 35
                ? '强风'
                : windParams.windSpeed < 60
                ? '暴风'
                : '台风'}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label-text flex items-center gap-1">
              <Compass className="w-3 h-3" />
              风向角 (°)
            </label>
            <input
              type="number"
              className="input-field"
              value={windParams.windDirection}
              onChange={(e) =>
                setWindParams({ windDirection: Number(e.target.value) })
              }
            />
          </div>
          <div className="flex items-center justify-center">
            <svg width="60" height="60" viewBox="0 0 60 60">
              <circle cx="30" cy="30" r="25" fill="none" stroke="#334155" strokeWidth="1" />
              <line x1="30" y1="5" x2="30" y2="10" stroke="#475569" />
              <text x="30" y="8" textAnchor="middle" fill="#64748B" fontSize="8" fontFamily="Rajdhani">N</text>
              <line
                x1="30"
                y1="30"
                x2={30 + 18 * Math.sin((compassAngle * Math.PI) / 180)}
                y2={30 - 18 * Math.cos((compassAngle * Math.PI) / 180)}
                stroke="#06B6D4"
                strokeWidth="2"
                markerEnd="url(#arrowhead)"
              />
              <defs>
                <marker id="arrowhead" markerWidth="4" markerHeight="3" refX="4" refY="1.5">
                  <polygon points="0 0, 4 1.5, 0 3" fill="#06B6D4" />
                </marker>
              </defs>
            </svg>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label-text">风谱类型</label>
            <select
              className="select-field"
              value={windParams.spectrumType}
              onChange={(e) =>
                setWindParams({
                  spectrumType: e.target.value as WP['spectrumType'],
                })
              }
            >
              <option value="davenport">Davenport</option>
              <option value="kaimal">Kaimal</option>
              <option value="simiu">Simiu</option>
              <option value="vonkarman">von Karman (台风)</option>
            </select>
          </div>
          <div>
            <label className="label-text">湍流强度</label>
            <input
              type="number"
              className="input-field"
              step="0.01"
              value={windParams.turbulenceIntensity ?? 0.1}
              onChange={(e) =>
                setWindParams({ turbulenceIntensity: Number(e.target.value) })
              }
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label-text">粗糙度长度 (m)</label>
            <input
              type="number"
              className="input-field"
              step="0.001"
              value={windParams.roughnessLength}
              onChange={(e) =>
                setWindParams({ roughnessLength: Number(e.target.value) })
              }
            />
          </div>
          <div>
            <label className="label-text">参考高度 (m)</label>
            <input
              type="number"
              className="input-field"
              value={windParams.referenceHeight}
              onChange={(e) =>
                setWindParams({ referenceHeight: Number(e.target.value) })
              }
            />
          </div>
        </div>
      </div>
    </div>
  )
}

function VehicleLoadPanel() {
  const { vehicleLoads, addVehicleLoad, updateVehicleLoad, removeVehicleLoad } =
    useStore()

  const handleAdd = () => {
    addVehicleLoad({
      ...DEFAULT_VEHICLE_LOAD,
      id: generateId(),
    })
  }

  return (
    <div className="panel">
      <div className="panel-header flex items-center justify-between">
        <span className="flex items-center gap-2">
          <Truck className="w-4 h-4" />
          车辆荷载
        </span>
        <button onClick={handleAdd} className="btn-secondary text-xs py-1">
          <Plus className="w-3 h-3 inline mr-1" />
          添加车辆
        </button>
      </div>
      <div className="p-4 space-y-3">
        {vehicleLoads.length === 0 ? (
          <p className="text-sm text-slate-500 font-body text-center py-4">
            暂无车辆荷载
          </p>
        ) : (
          vehicleLoads.map((load, idx) => (
            <div
              key={load.id}
              className="bg-navy-900 rounded-lg p-3 border border-navy-700"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-white font-display">
                  车辆 #{idx + 1} - {load.vehicleType}
                </span>
                <button
                  onClick={() => removeVehicleLoad(load.id)}
                  className="text-red-400 hover:text-red-300 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-4 gap-2">
                <div>
                  <input
                    type="text"
                    className="input-field py-1.5 text-xs"
                    value={load.vehicleType}
                    onChange={(e) =>
                      updateVehicleLoad(load.id, { vehicleType: e.target.value })
                    }
                    placeholder="车型"
                  />
                </div>
                <div>
                  <input
                    type="number"
                    className="input-field py-1.5 text-xs"
                    value={load.vehicleSpeed}
                    onChange={(e) =>
                      updateVehicleLoad(load.id, {
                        vehicleSpeed: Number(e.target.value),
                      })
                    }
                    placeholder="车速(km/h)"
                  />
                </div>
                <div>
                  <input
                    type="number"
                    className="input-field py-1.5 text-xs"
                    value={load.vehicleSpacing}
                    onChange={(e) =>
                      updateVehicleLoad(load.id, {
                        vehicleSpacing: Number(e.target.value),
                      })
                    }
                    placeholder="间距(m)"
                  />
                </div>
                <div>
                  <input
                    type="number"
                    className="input-field py-1.5 text-xs"
                    value={load.lanePosition}
                    onChange={(e) =>
                      updateVehicleLoad(load.id, {
                        lanePosition: Number(e.target.value),
                      })
                    }
                    placeholder="车道"
                  />
                </div>
              </div>
              <div className="mt-2">
                <label className="text-xs text-slate-400 font-body block mb-1">
                  轴重 (kN)
                </label>
                <div className="flex gap-1">
                  {load.axleWeights.map((aw, i) => (
                    <input
                      key={i}
                      type="number"
                      className="input-field py-1.5 text-xs flex-1"
                      value={aw}
                      onChange={(e) => {
                        const newAxles = [...load.axleWeights]
                        newAxles[i] = Number(e.target.value)
                        updateVehicleLoad(load.id, { axleWeights: newAxles })
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

function TemplatePanel() {
  const {
    templates,
    saveTemplate,
    loadTemplate,
    deleteTemplate,
    importPresetTemplates,
  } = useStore()
  const [showSaveModal, setShowSaveModal] = useState(false)
  const [templateName, setTemplateName] = useState('')
  const [templateDesc, setTemplateDesc] = useState('')

  const handleSave = () => {
    if (templateName.trim()) {
      saveTemplate(templateName.trim(), templateDesc.trim())
      setTemplateName('')
      setTemplateDesc('')
      setShowSaveModal(false)
    }
  }

  return (
    <div className="panel">
      <div className="panel-header flex items-center justify-between">
        <span className="flex items-center gap-2">
          <FolderOpen className="w-4 h-4" />
          工况模板
        </span>
        <div className="flex gap-2">
          {templates.length === 0 && (
            <button
              onClick={importPresetTemplates}
              className="btn-secondary text-xs py-1"
            >
              <Download className="w-3 h-3 inline mr-1" />
              导入预设
            </button>
          )}
          <button
            onClick={() => setShowSaveModal(true)}
            className="btn-secondary text-xs py-1"
          >
            <Save className="w-3 h-3 inline mr-1" />
            保存当前
          </button>
        </div>
      </div>
      <div className="p-4 space-y-2">
        {templates.length === 0 ? (
          <p className="text-sm text-slate-500 font-body text-center py-4">
            暂无模板，可导入预设或保存当前参数
          </p>
        ) : (
          templates.map((t) => (
            <div
              key={t.id}
              className="flex items-center gap-3 p-3 bg-navy-900 rounded-lg border border-navy-700 hover:border-cyan-500/30 transition-colors group"
            >
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-white font-display truncate">
                  {t.name}
                </div>
                <div className="text-xs text-slate-500 font-body truncate">
                  {t.description || '无描述'}
                </div>
              </div>
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => loadTemplate(t.id)}
                  className="p-1.5 text-cyan-400 hover:bg-cyan-500/10 rounded transition-colors"
                  title="加载"
                >
                  <Upload className="w-4 h-4" />
                </button>
                <button
                  onClick={() => deleteTemplate(t.id)}
                  className="p-1.5 text-red-400 hover:bg-red-500/10 rounded transition-colors"
                  title="删除"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {showSaveModal && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">
          <div className="panel w-96">
            <div className="panel-header">保存为模板</div>
            <div className="p-4 space-y-3">
              <div>
                <label className="label-text">模板名称</label>
                <input
                  type="text"
                  className="input-field"
                  value={templateName}
                  onChange={(e) => setTemplateName(e.target.value)}
                  placeholder="例如：沿海悬索桥-台风工况"
                  autoFocus
                />
              </div>
              <div>
                <label className="label-text">描述</label>
                <input
                  type="text"
                  className="input-field"
                  value={templateDesc}
                  onChange={(e) => setTemplateDesc(e.target.value)}
                  placeholder="可选"
                />
              </div>
              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => setShowSaveModal(false)}
                  className="btn-secondary flex-1"
                >
                  取消
                </button>
                <button
                  onClick={handleSave}
                  className="btn-primary flex-1"
                  disabled={!templateName.trim()}
                >
                  保存
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function WorkConditionPanel() {
  const {
    windParams,
    vehicleLoads,
    workConditions,
    addWorkCondition,
    removeWorkCondition,
  } = useStore()
  const [selectedType, setSelectedType] =
    useState<WorkConditionType>('normal')

  const conditionTypes: { value: WorkConditionType; label: string; desc: string }[] = [
    { value: 'normal', label: '常态风', desc: '稳定风场，1倍风速系数' },
    { value: 'strong', label: '强风', desc: '大风天气，2倍风速系数' },
    { value: 'gust', label: '阵风', desc: '周期性突风，1.5倍系数' },
    { value: 'typhoon', label: '台风', desc: 'von Karman谱，1.8倍系数' },
    { value: 'storm', label: '强对流', desc: '飑线风暴，2.2倍系数' },
  ]

  const handleAdd = () => {
    const condName = conditionTypes.find((c) => c.value === selectedType)?.label || ''
    const condition: WorkCondition = {
      id: generateId(),
      name: `${condName}-${windParams.windSpeed}m/s`,
      type: selectedType,
      windParams: { ...windParams },
      vehicleLoads: vehicleLoads.map((v) => ({ ...v })),
    }
    addWorkCondition(condition)
  }

  return (
    <div className="panel">
      <div className="panel-header flex items-center gap-2">
        <Layers className="w-4 h-4" />
        工况组合
      </div>
      <div className="p-4 space-y-4">
        <div className="grid grid-cols-5 gap-2">
          {conditionTypes.map((c) => (
            <button
              key={c.value}
              onClick={() => setSelectedType(c.value)}
              className={`p-3 rounded-lg border text-left transition-colors text-xs ${
                selectedType === c.value
                  ? 'border-cyan-500 bg-cyan-500/10 text-cyan-400'
                  : 'border-navy-700 bg-navy-900 text-slate-400 hover:border-navy-600'
              }`}
            >
              <div className="font-display font-semibold mb-0.5">{c.label}</div>
              <div className="text-[10px] opacity-70">{c.desc}</div>
            </button>
          ))}
        </div>

        {selectedType === 'typhoon' && (
          <div className="flex items-start gap-2 p-2 bg-yellow-500/10 border border-yellow-500/20 rounded text-xs">
            <AlertTriangle className="w-4 h-4 text-yellow-400 shrink-0 mt-0.5" />
            <span className="text-yellow-300 font-body">
              台风工况自动采用 von Karman 风谱，建议湍流强度设为 0.15-0.20
            </span>
          </div>
        )}

        {selectedType === 'storm' && (
          <div className="flex items-start gap-2 p-2 bg-red-500/10 border border-red-500/20 rounded text-xs">
            <AlertTriangle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <span className="text-red-300 font-body">
              强对流工况包含飑线突风段（15s-25s风速倍增），计算耗时增加约 20%
            </span>
          </div>
        )}

        <button onClick={handleAdd} className="btn-primary w-full">
          <Plus className="w-4 h-4 inline mr-2" />
          添加当前工况到列表
        </button>

        {workConditions.length > 0 && (
          <div className="border-t border-navy-700 pt-4">
            <h4 className="text-xs text-slate-400 font-medium uppercase tracking-wider mb-2">
              已添加工况 ({workConditions.length})
            </h4>
            <div className="space-y-2">
              {workConditions.map((cond) => (
                <div
                  key={cond.id}
                  className="flex items-center justify-between p-2 bg-navy-900 rounded text-sm"
                >
                  <span className="text-slate-300 font-body">{cond.name}</span>
                  <button
                    onClick={() => removeWorkCondition(cond.id)}
                    className="text-slate-500 hover:text-red-400 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default function ParamsPage() {
  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center gap-3">
        <Construction className="w-6 h-6 text-cyan-400" />
        <h1 className="font-display text-2xl font-bold text-white tracking-wide">
          参数配置
        </h1>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-4">
          <BridgeParamsPanel />
          <VehicleLoadPanel />
        </div>
        <div className="space-y-4">
          <WindParamsPanel />
          <TemplatePanel />
          <WorkConditionPanel />
        </div>
      </div>
    </div>
  )
}
