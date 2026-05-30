export interface BridgeParams {
  bridgeType: 'suspension' | 'cable-stayed' | 'beam'
  mainSpan: number
  bridgeWidth: number
  towerHeight: number
  beamHeight: number
  elasticModulus: number
  density: number
  dampingRatio: number
}

export type SpectrumType = 'davenport' | 'kaimal' | 'simiu' | 'vonkarman'

export interface WindParams {
  windSpeed: number
  windDirection: number
  spectrumType: SpectrumType
  roughnessLength: number
  referenceHeight: number
  turbulenceIntensity?: number
}

export interface VehicleLoad {
  id: string
  vehicleType: string
  axleWeights: number[]
  vehicleSpeed: number
  vehicleSpacing: number
  lanePosition: number
}

export type WorkConditionType = 'normal' | 'strong' | 'gust' | 'typhoon' | 'storm'

export interface WorkCondition {
  id: string
  name: string
  type: WorkConditionType
  windParams: WindParams
  vehicleLoads: VehicleLoad[]
}

export type TaskStatus = 'pending' | 'running' | 'completed' | 'failed'

export interface SimulationTask {
  id: string
  name: string
  bridgeParams: BridgeParams
  windParams: WindParams
  vehicleLoads: VehicleLoad[]
  conditionType: WorkConditionType
  status: TaskStatus
  progress: number
  createdAt: string
  logs: string[]
  results?: SimulationResults
}

export interface ResonanceZone {
  windSpeedStart: number
  windSpeedEnd: number
  freqStart: number
  freqEnd: number
  mode: number
  severity: 'high' | 'medium' | 'low'
}

export interface RiskAdvice {
  category: 'aerodynamic' | 'structural' | 'monitoring' | 'mitigation'
  title: string
  description: string
  priority: 'high' | 'medium' | 'low'
}

export interface SimulationResults {
  displacements: number[][]
  accelerations: number[][]
  stresses: number[][]
  timeSteps: number[]
  nodeCount: number
  maxDisplacement: number
  maxAcceleration: number
  maxStress: number
  resonanceRisk: number
  riskLevel: 'safe' | 'warning' | 'danger'
  naturalFrequencies: number[]
  windTimeHistory: number[]
  resonanceZones: ResonanceZone[]
  riskAdvices: RiskAdvice[]
}

export interface BridgeTemplate {
  id: string
  name: string
  description: string
  bridgeParams: BridgeParams
  windParams: WindParams
  vehicleLoads: VehicleLoad[]
  createdAt: string
}

export const DEFAULT_BRIDGE_PARAMS: BridgeParams = {
  bridgeType: 'suspension',
  mainSpan: 1200,
  bridgeWidth: 30,
  towerHeight: 200,
  beamHeight: 4,
  elasticModulus: 210e9,
  density: 7850,
  dampingRatio: 0.01,
}

export const DEFAULT_WIND_PARAMS: WindParams = {
  windSpeed: 30,
  windDirection: 90,
  spectrumType: 'davenport',
  roughnessLength: 0.03,
  referenceHeight: 10,
  turbulenceIntensity: 0.1,
}

export const DEFAULT_VEHICLE_LOAD: VehicleLoad = {
  id: '1',
  vehicleType: '重卡',
  axleWeights: [70, 130, 130],
  vehicleSpeed: 80,
  vehicleSpacing: 20,
  lanePosition: 1,
}

export const PRESET_TEMPLATES: Omit<BridgeTemplate, 'id' | 'createdAt'>[] = [
  {
    name: '大跨度悬索桥-沿海台风区',
    description: '主跨1200m悬索桥，von Karman台风谱，高湍流度',
    bridgeParams: {
      bridgeType: 'suspension',
      mainSpan: 1200,
      bridgeWidth: 35,
      towerHeight: 240,
      beamHeight: 5,
      elasticModulus: 210e9,
      density: 7850,
      dampingRatio: 0.008,
    },
    windParams: {
      windSpeed: 45,
      windDirection: 90,
      spectrumType: 'vonkarman',
      roughnessLength: 0.01,
      referenceHeight: 10,
      turbulenceIntensity: 0.15,
    },
    vehicleLoads: [],
  },
  {
    name: '斜拉桥-内陆强风区',
    description: '主跨600m斜拉桥，Davenport谱，常规车辆荷载',
    bridgeParams: {
      bridgeType: 'cable-stayed',
      mainSpan: 600,
      bridgeWidth: 32,
      towerHeight: 150,
      beamHeight: 3.5,
      elasticModulus: 210e9,
      density: 7850,
      dampingRatio: 0.012,
    },
    windParams: {
      windSpeed: 35,
      windDirection: 90,
      spectrumType: 'davenport',
      roughnessLength: 0.05,
      referenceHeight: 10,
      turbulenceIntensity: 0.1,
    },
    vehicleLoads: [
      {
        id: '1',
        vehicleType: '重卡',
        axleWeights: [70, 130, 130],
        vehicleSpeed: 80,
        vehicleSpacing: 20,
        lanePosition: 1,
      },
    ],
  },
  {
    name: '钢箱梁桥-城市高架',
    description: '主跨100m梁桥，Kaimal谱，密集车辆流',
    bridgeParams: {
      bridgeType: 'beam',
      mainSpan: 100,
      bridgeWidth: 25,
      towerHeight: 0,
      beamHeight: 2.5,
      elasticModulus: 210e9,
      density: 7850,
      dampingRatio: 0.015,
    },
    windParams: {
      windSpeed: 25,
      windDirection: 90,
      spectrumType: 'kaimal',
      roughnessLength: 0.3,
      referenceHeight: 10,
      turbulenceIntensity: 0.12,
    },
    vehicleLoads: [
      {
        id: '1',
        vehicleType: '轿车',
        axleWeights: [10, 10],
        vehicleSpeed: 100,
        vehicleSpacing: 10,
        lanePosition: 1,
      },
      {
        id: '2',
        vehicleType: '重卡',
        axleWeights: [70, 130, 130],
        vehicleSpeed: 70,
        vehicleSpacing: 20,
        lanePosition: 2,
      },
    ],
  },
]
