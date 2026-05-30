import type {
  BridgeParams,
  WindParams,
  VehicleLoad,
  WorkConditionType,
  SimulationResults,
  ResonanceZone,
  RiskAdvice,
} from '@/types'

function davenportSpectrum(f: number, U10: number, kappa: number): number {
  if (f <= 0 || U10 <= 0) return 0
  const x = (1200 * f) / U10
  return (4 * kappa * U10 * U10 * f) / Math.pow(1 + x * x, 4 / 3)
}

function kaimalSpectrum(f: number, z: number, Uz: number, kappa: number): number {
  if (f <= 0 || Uz <= 0 || z <= 0) return 0
  const n = (f * z) / Uz
  const lnZz0 = Math.log(Math.max(z / 0.03, 1.001))
  const uStar = kappa * Uz / lnZz0
  return (200 * uStar * uStar * n) / (f * Math.pow(1 + 50 * n, 5 / 3))
}

function simiuSpectrum(f: number, z: number, Uz: number, kappa: number): number {
  if (f <= 0 || Uz <= 0 || z <= 0) return 0
  const n = (f * z) / Uz
  const lnZz0 = Math.log(Math.max(z / 0.03, 1.001))
  const uStar = kappa * Uz / lnZz0
  return (200 * uStar * uStar * z * n) / (Uz * f * Math.pow(1 + 50 * n, 5 / 3))
}

function vonKarmanSpectrum(f: number, z: number, Uz: number, turbulenceIntensity: number): number {
  if (f <= 0 || Uz <= 0 || z <= 0) return 0
  const n = (f * z) / Uz
  const sigmaU = Uz * turbulenceIntensity
  return (4 * sigmaU * sigmaU * n) / (f * Math.pow(1 + 70.8 * n * n, 5 / 6))
}

function generateWindSpectrum(
  spectrumType: WindParams['spectrumType'],
  frequencies: number[],
  windParams: WindParams
): number[] {
  const kappa = 0.4
  const U10 = windParams.windSpeed
  const z = Math.max(windParams.referenceHeight, 1)
  const z0 = Math.max(windParams.roughnessLength, 0.001)
  const Uz = U10 * Math.log(z / z0) / Math.log(Math.max(10 / z0, 1.001))
  const turbIntensity = windParams.turbulenceIntensity ?? 0.1

  return frequencies.map((f) => {
    switch (spectrumType) {
      case 'davenport':
        return davenportSpectrum(f, U10, kappa)
      case 'kaimal':
        return kaimalSpectrum(f, z, Uz, kappa)
      case 'simiu':
        return simiuSpectrum(f, z, Uz, kappa)
      case 'vonkarman':
        return vonKarmanSpectrum(f, z, Uz, turbIntensity)
      default:
        return davenportSpectrum(f, U10, kappa)
    }
  })
}

function generateWindTimeHistory(
  windParams: WindParams,
  duration: number,
  dt: number,
  nodeCount: number,
  conditionType: WorkConditionType
): number[][] {
  const steps = Math.floor(duration / dt)
  const N = 256
  const df = 1 / (N * dt)
  const frequencies: number[] = []
  for (let i = 1; i <= N / 2; i++) {
    frequencies.push(i * df)
  }

  const spectrum = generateWindSpectrum(
    windParams.spectrumType,
    frequencies,
    windParams
  )

  const windDirFactor = Math.cos((windParams.windDirection * Math.PI) / 180)
  const baseSpeed = windParams.windSpeed

  const nodeHistories: number[][] = []
  for (let node = 0; node < nodeCount; node++) {
    const nodeRatio = node / (nodeCount - 1)

    const amplitudes = spectrum.map((S, k) => {
      const coherence = Math.exp(-0.5 * Math.abs(nodeRatio - 0.5) * 2)
      return Math.sqrt(2 * S * df) * coherence
    })
    const phases = frequencies.map((_, k) => {
      const basePhase = Math.random() * 2 * Math.PI
      return basePhase + nodeRatio * k * 0.05
    })

    const result: number[] = []
    for (let t = 0; t < steps; t++) {
      const timeSec = t * dt

      let gustFactor = 1.0
      if (conditionType === 'gust') {
        const gustPeriod = 10
        const gustDuration = 2
        const gustPhase = timeSec % gustPeriod
        if (gustPhase < gustDuration) {
          gustFactor = 1.0 + 2.5 * Math.sin(Math.PI * gustPhase / gustDuration)
        }
      } else if (conditionType === 'typhoon') {
        const typhoonGust = 1.3 + 0.5 * Math.sin(0.2 * Math.PI * timeSec) + 0.2 * Math.sin(0.7 * Math.PI * timeSec)
        gustFactor = typhoonGust
      } else if (conditionType === 'storm') {
        const baseStorm = 1.2
        const squallBurst = timeSec > 15 && timeSec < 25 ? 2.0 : 1.0
        const rotation = 1.0 + 0.3 * Math.sin(0.1 * Math.PI * timeSec + nodeRatio * Math.PI)
        gustFactor = baseStorm * squallBurst * rotation
      }

      let windVal = 0
      for (let k = 0; k < frequencies.length; k++) {
        windVal +=
          amplitudes[k] *
          Math.cos(2 * Math.PI * frequencies[k] * timeSec + phases[k])
      }

      const turbulentWind = baseSpeed + windVal
      result.push(turbulentWind * windDirFactor * gustFactor)
    }
    nodeHistories.push(result)
  }

  return nodeHistories
}

function computeNaturalFrequencies(bridge: BridgeParams): number[] {
  const L = bridge.mainSpan
  const EI = bridge.elasticModulus * Math.pow(bridge.beamHeight, 3) * bridge.bridgeWidth / 12
  const m = bridge.density * bridge.beamHeight * bridge.bridgeWidth

  if (L <= 0 || EI <= 0 || m <= 0) return [0.5, 2.0, 4.5, 8.0, 12.5]

  const piL = Math.PI / L
  const sqrtEIm = Math.sqrt(EI / m)

  let factor = 1.0
  switch (bridge.bridgeType) {
    case 'suspension':
      factor = 0.65
      break
    case 'cable-stayed':
      factor = 0.80
      break
    case 'beam':
      factor = 1.0
      break
  }

  const freqs: number[] = []
  for (let n = 1; n <= 5; n++) {
    const omega = (n * n * piL * piL) * sqrtEIm * factor
    freqs.push(omega / (2 * Math.PI))
  }

  return freqs
}

function computeModeShape(modeNum: number, nodeCount: number): number[] {
  const shape: number[] = []
  for (let i = 0; i < nodeCount; i++) {
    const x = i / (nodeCount - 1)
    shape.push(Math.sin(modeNum * Math.PI * x))
  }
  return shape
}

function computeVehicleLoadForce(
  loads: VehicleLoad[],
  bridge: BridgeParams,
  t: number,
  nodeCount: number
): number[] {
  const forces = new Array(nodeCount).fill(0)
  const L = bridge.mainSpan
  const dx = L / (nodeCount - 1)

  for (const vehicle of loads) {
    const position = (vehicle.vehicleSpeed / 3.6) * t
    const axlePositions = vehicle.axleWeights.map((_, i) => position - i * 5)

    for (let a = 0; a < axlePositions.length; a++) {
      const axPos = axlePositions[a]
      if (axPos >= 0 && axPos <= L) {
        const idx = axPos / dx
        const lo = Math.floor(idx)
        const hi = Math.ceil(idx)
        const frac = idx - lo

        const force = vehicle.axleWeights[a] * 1000 * 9.81

        if (lo >= 0 && lo < nodeCount) {
          forces[lo] += force * (1 - frac)
        }
        if (hi >= 0 && hi < nodeCount && hi !== lo) {
          forces[hi] += force * frac
        }
      }
    }
  }

  return forces
}

function identifyResonanceZones(
  naturalFrequencies: number[],
  bridge: BridgeParams
): ResonanceZone[] {
  const zones: ResonanceZone[] = []
  const L = bridge.mainSpan

  for (let mode = 0; mode < naturalFrequencies.length; mode++) {
    const fn = naturalFrequencies[mode]
    if (fn <= 0) continue

    const strouhal = 0.2
    const criticalSpeed = fn * bridge.bridgeWidth / strouhal

    const windToFreq = (speed: number) => strouhal * speed / bridge.bridgeWidth

    const lowSpeed = criticalSpeed * 0.7
    const highSpeed = criticalSpeed * 1.3

    let severity: 'high' | 'medium' | 'low' = 'low'
    const ratio = L / bridge.beamHeight

    if (mode === 0) {
      if (ratio > 250 && criticalSpeed < 60) {
        severity = 'high'
      } else if (criticalSpeed < 80) {
        severity = 'medium'
      }
    } else if (mode === 1 || mode === 2) {
      if (criticalSpeed < 50) severity = 'medium'
    }

    zones.push({
      windSpeedStart: lowSpeed,
      windSpeedEnd: highSpeed,
      freqStart: windToFreq(lowSpeed),
      freqEnd: windToFreq(highSpeed),
      mode: mode + 1,
      severity,
    })
  }

  return zones
}

function generateRiskAdvices(
  resonanceRisk: number,
  resonanceZones: ResonanceZone[],
  bridge: BridgeParams,
  windParams: WindParams
): RiskAdvice[] {
  const advices: RiskAdvice[] = []
  const highSevereZones = resonanceZones.filter((z) => z.severity === 'high')
  const hasHighRisk = resonanceRisk > 0.6 || highSevereZones.length > 0

  if (hasHighRisk || resonanceRisk > 0.4) {
    const critZone = resonanceZones.find((z) => z.severity === 'high')
    if (critZone) {
      advices.push({
        category: 'monitoring',
        title: '风速区间管控',
        description: `当前桥型在 ${critZone.windSpeedStart.toFixed(0)}-${critZone.windSpeedEnd.toFixed(0)} m/s 风速区间存在第 ${critZone.mode} 阶共振高危风险，建议设置交通管制阈值。`,
        priority: 'high',
      })
    }

    advices.push({
      category: 'structural',
      title: 'TMD 减振装置建议',
      description: `大跨度桥梁第1阶频率 ${(resonanceZones[0]?.freqEnd ?? 0).toFixed(3)}Hz 易与风荷载耦合，建议安装调谐质量阻尼器（TMD），质量比推荐 0.5%-1%。`,
      priority: resonanceRisk > 0.7 ? 'high' : 'medium',
    })
  }

  if (windParams.spectrumType === 'vonkarman' || windParams.windSpeed > 40) {
    advices.push({
      category: 'aerodynamic',
      title: '气动外形优化',
      description: '台风/强风工况下建议优化主梁断面：增设导流板、风嘴、中央稳定板，可降低颤振导数 15%-30%。',
      priority: windParams.windSpeed > 50 ? 'high' : 'medium',
    })
  }

  if (bridge.dampingRatio < 0.01) {
    advices.push({
      category: 'mitigation',
      title: '结构阻尼提升',
      description: `当前阻尼比 ${(bridge.dampingRatio * 100).toFixed(2)}% 偏低，建议采用高阻尼橡胶支座或安装粘滞阻尼器，目标阻尼比 1.5%-2%。`,
      priority: 'medium',
    })
  }

  if (bridge.bridgeType === 'suspension' && bridge.mainSpan > 1000) {
    advices.push({
      category: 'monitoring',
      title: '健康监测系统',
      description: '千米级悬索桥建议部署结构健康监测系统（SHM）：加速度传感器（主梁8-12个测点）、风速风向仪（塔/梁）、GPS位移监测。',
      priority: 'low',
    })
  }

  if (windParams.roughnessLength < 0.02) {
    advices.push({
      category: 'aerodynamic',
      title: '沿海风环境注意',
      description: '低粗糙度（海面/开阔地）场景下湍流积分尺度大，建议按规范进行颤振导数风洞试验验证。',
      priority: 'low',
    })
  }

  advices.sort((a, b) => {
    const pOrder = { high: 0, medium: 1, low: 2 }
    return pOrder[a.priority] - pOrder[b.priority]
  })

  return advices
}

const CANCELLED = Symbol('CANCELLED')

export function runSimulation(
  bridge: BridgeParams,
  windParams: WindParams,
  vehicleLoads: VehicleLoad[],
  conditionType: WorkConditionType,
  onProgress: (progress: number, log: string) => void,
  checkCancelled?: () => boolean
): SimulationResults {
  const duration = 60
  const dt = 0.005
  const steps = Math.floor(duration / dt)
  const nodeCount = 50
  const L = bridge.mainSpan
  const dx = L / (nodeCount - 1)
  const beta = 0.25
  const gamma = 0.5

  onProgress(2, '初始化结构参数...')

  const naturalFreqs = computeNaturalFrequencies(bridge)
  const EI = bridge.elasticModulus * Math.pow(bridge.beamHeight, 3) * bridge.bridgeWidth / 12
  const m = bridge.density * bridge.beamHeight * bridge.bridgeWidth

  const modeCount = 5
  const modeShapes: number[][] = []
  const modeOmegas: number[] = []
  const generalizedMasses: number[] = []
  const generalizedStiffnesses: number[] = []

  for (let n = 1; n <= modeCount; n++) {
    const shape = computeModeShape(n, nodeCount)
    modeShapes.push(shape)

    const freqIdx = n - 1
    const omega = 2 * Math.PI * (naturalFreqs[freqIdx] ?? naturalFreqs[0] * n * n)
    modeOmegas.push(omega)

    let genMass = 0
    for (let i = 0; i < nodeCount; i++) {
      genMass += m * shape[i] * shape[i] * dx
    }
    generalizedMasses.push(genMass)
    generalizedStiffnesses.push(genMass * omega * omega)
  }

  const zeta = bridge.dampingRatio
  const rayleighAlpha = 2 * zeta * modeOmegas[0] * modeOmegas[1] / (modeOmegas[0] + modeOmegas[1])
  const rayleighBeta = 2 * zeta / (modeOmegas[0] + modeOmegas[1])

  const modeDampings = modeOmegas.map((w) => {
    return 0.5 * (rayleighAlpha / w + rayleighBeta * w)
  })

  if (checkCancelled?.()) throw CANCELLED

  onProgress(8, `生成${conditionType === 'typhoon' ? '台风' : conditionType === 'storm' ? '强对流' : ''}风场时程...`)

  let windMultiplier = 1.0
  switch (conditionType) {
    case 'normal':
      windMultiplier = 1.0
      break
    case 'strong':
      windMultiplier = 2.0
      break
    case 'gust':
      windMultiplier = 1.5
      break
    case 'typhoon':
      windMultiplier = 1.8
      break
    case 'storm':
      windMultiplier = 2.2
      break
  }

  const adjustedWind = { ...windParams, windSpeed: windParams.windSpeed * windMultiplier }
  const windNodeHistories = generateWindTimeHistory(adjustedWind, duration, dt, nodeCount, conditionType)
  const windHistory = windNodeHistories[Math.floor(nodeCount / 2)]

  if (checkCancelled?.()) throw CANCELLED

  onProgress(15, 'Newmark-β 隐式积分求解动力响应...')

  const modeQ = new Float64Array(modeCount)
  const modeQd = new Float64Array(modeCount)
  const modeQdd = new Float64Array(modeCount)

  for (let n = 0; n < modeCount; n++) {
    modeQdd[n] = 0
  }

  const a0 = 1 / (beta * dt * dt)
  const a1 = gamma / (beta * dt)
  const a2 = 1 / (beta * dt)
  const a3 = 1 / (2 * beta) - 1
  const a4 = gamma / beta - 1
  const a5 = dt / 2 * (gamma / beta - 2)

  const displacements: number[][] = []
  const accelerations: number[][] = []
  const sampleInterval = Math.floor(0.1 / dt)

  const cD = 1.2
  const rho = 1.225
  const bridgeDepth = bridge.beamHeight * 2.5

  for (let step = 0; step < steps; step++) {
    const t = step * dt

    if (step % Math.floor(steps / 20) === 0) {
      const progressPct = 15 + Math.floor((step / steps) * 70)
      onProgress(progressPct, `Newmark-β 时步 ${step}/${steps}, t=${t.toFixed(2)}s`)
    }

    if (checkCancelled?.()) throw CANCELLED

    const nodeForces = new Float64Array(nodeCount)

    for (let i = 1; i < nodeCount - 1; i++) {
      const windSpeed_i = windNodeHistories[i]?.[step] ?? windHistory[step] ?? 0
      const windPressurePerLength = 0.5 * rho * windSpeed_i * Math.abs(windSpeed_i) * cD * bridgeDepth
      nodeForces[i] = windPressurePerLength * dx
    }

    const vehicleForce = computeVehicleLoadForce(vehicleLoads, bridge, t, nodeCount)
    for (let i = 0; i < nodeCount; i++) {
      nodeForces[i] += vehicleForce[i]
    }

    for (let n = 0; n < modeCount; n++) {
      let genForce = 0
      for (let i = 0; i < nodeCount; i++) {
        genForce += nodeForces[i] * modeShapes[n][i]
      }

      const wn = modeOmegas[n]
      const cn = 2 * modeDampings[n] * wn
      const kn = generalizedStiffnesses[n]
      const mn = generalizedMasses[n]

      const qPred = modeQ[n] + dt * modeQd[n] + a5 * modeQdd[n]
      const qdPred = modeQd[n] + dt * (1 - gamma) * modeQdd[n]

      const kEff = kn + a1 * cn + a0 * mn
      const fEff = genForce + mn * (a0 * qPred + a2 * modeQd[n] + a3 * modeQdd[n])
                 + cn * (a1 * qPred + a4 * modeQd[n] + a5 * modeQdd[n])

      const qNew = fEff / kEff
      const qddNew = a0 * (qNew - qPred) - a2 * modeQd[n] - a3 * modeQdd[n]
      const qdNew = qdPred + gamma * dt * qddNew

      modeQ[n] = qNew
      modeQd[n] = qdNew
      modeQdd[n] = qddNew
    }

    if (step % sampleInterval === 0) {
      const nodeDisp = new Float64Array(nodeCount)
      const nodeAcc = new Float64Array(nodeCount)
      for (let i = 0; i < nodeCount; i++) {
        for (let n = 0; n < modeCount; n++) {
          nodeDisp[i] += modeShapes[n][i] * modeQ[n]
          nodeAcc[i] += modeShapes[n][i] * modeQdd[n]
        }
      }
      displacements.push(Array.from(nodeDisp))
      accelerations.push(Array.from(nodeAcc))
    }
  }

  onProgress(88, '计算应力分布...')
  const stresses: number[][] = []
  for (const disp of displacements) {
    const stressRow: number[] = []
    for (let i = 0; i < nodeCount; i++) {
      let d2y = 0
      if (i > 0 && i < nodeCount - 1) {
        d2y = (disp[i - 1] - 2 * disp[i] + disp[i + 1]) / (dx * dx)
      } else if (i === 0) {
        d2y = (2 * disp[0] - 5 * disp[1] + 4 * disp[2] - disp[3]) / (dx * dx)
      } else {
        d2y = (2 * disp[nodeCount - 1] - 5 * disp[nodeCount - 2] + 4 * disp[nodeCount - 3] - disp[nodeCount - 4]) / (dx * dx)
      }
      const stress = bridge.elasticModulus * d2y * bridge.beamHeight / 2
      stressRow.push(stress)
    }
    stresses.push(stressRow)
  }

  onProgress(93, '共振风险分析...')
  let maxDisp = 0
  let maxAcc = 0
  let maxStress = 0
  for (const d of displacements) {
    for (const v of d) {
      const av = Math.abs(v)
      if (av > maxDisp) maxDisp = av
    }
  }
  for (const a of accelerations) {
    for (const v of a) {
      const av = Math.abs(v)
      if (av > maxAcc) maxAcc = av
    }
  }
  for (const s of stresses) {
    for (const v of s) {
      const av = Math.abs(v)
      if (av > maxStress) maxStress = av
    }
  }

  let resonanceRisk = 0
  const f1 = naturalFreqs[0]
  if (f1 > 0) {
    for (let n = 0; n < modeCount; n++) {
      const fn = naturalFreqs[n] || (n + 1) * (n + 1) * f1
      const windPeakFreq = 0.1 * adjustedWind.windSpeed / Math.max(windParams.referenceHeight, 1)
      const freqRatio = windPeakFreq / fn

      if (freqRatio > 0.8 && freqRatio < 1.2) {
        resonanceRisk = Math.max(resonanceRisk, 1.0 - Math.abs(1.0 - freqRatio) / 0.2)
      } else if (freqRatio >= 0.6 && freqRatio <= 1.4) {
        resonanceRisk = Math.max(resonanceRisk, 0.5 * (1.0 - Math.abs(1.0 - freqRatio) / 0.4))
      }
    }
  }

  const fAllowableDisp = L / 400
  const dispRatio = fAllowableDisp > 0 ? maxDisp / fAllowableDisp : 0
  resonanceRisk = Math.min(1.0, Math.max(resonanceRisk, dispRatio * 0.3))

  if (conditionType === 'strong') resonanceRisk = Math.min(1.0, resonanceRisk * 1.3)
  if (conditionType === 'gust') resonanceRisk = Math.min(1.0, resonanceRisk * 1.15)
  if (conditionType === 'typhoon') resonanceRisk = Math.min(1.0, resonanceRisk * 1.4)
  if (conditionType === 'storm') resonanceRisk = Math.min(1.0, resonanceRisk * 1.25)

  let riskLevel: 'safe' | 'warning' | 'danger' = 'safe'
  if (resonanceRisk > 0.7) riskLevel = 'danger'
  else if (resonanceRisk > 0.3) riskLevel = 'warning'

  const timeSteps: number[] = []
  for (let i = 0; i < displacements.length; i++) {
    timeSteps.push(i * sampleInterval * dt)
  }

  onProgress(96, '识别共振高危区间...')
  const resonanceZones = identifyResonanceZones(naturalFreqs, bridge)

  onProgress(98, '生成风险建议...')
  const riskAdvices = generateRiskAdvices(resonanceRisk, resonanceZones, bridge, windParams)

  onProgress(100, '仿真计算完成')

  const sampledWindHistory = windHistory.filter((_, i) => i % sampleInterval === 0)

  return {
    displacements,
    accelerations,
    stresses,
    timeSteps,
    nodeCount,
    maxDisplacement: maxDisp,
    maxAcceleration: maxAcc,
    maxStress,
    resonanceRisk,
    riskLevel,
    naturalFrequencies: naturalFreqs,
    windTimeHistory: sampledWindHistory,
    resonanceZones,
    riskAdvices,
  }
}

export function isCancelled(e: unknown): boolean {
  return e === CANCELLED
}
