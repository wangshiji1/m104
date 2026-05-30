## 1. 架构设计

```mermaid
flowchart TB
    subgraph Frontend["前端层"]
        UI["React UI 组件"]
        Viz["Canvas 可视化引擎"]
        Calc["仿真计算引擎"]
        Store["Zustand 状态管理"]
    end

    subgraph DataLayer["数据层"]
        ProjStore["项目数据存储"]
        ResultStore["仿真结果存储"]
    end

    UI --> Store
    Viz --> Store
    Calc --> Store
    Store --> ProjStore
    Store --> ResultStore
    Calc --> Viz
```

## 2. 技术说明

- **前端框架**：React@18 + TypeScript + Vite
- **样式方案**：Tailwind CSS@3
- **状态管理**：Zustand
- **图表库**：Chart.js（时程曲线、应力图表）
- **可视化**：Canvas 2D API（振动云图渲染）
- **路由**：react-router-dom@6
- **后端**：无（纯前端应用，计算在浏览器端完成）
- **数据持久化**：localStorage + IndexedDB

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| / | 首页/仪表盘，展示项目概览和快速入口 |
| /params | 参数配置页，桥梁结构/风场/荷载/工况参数输入 |
| /simulation | 仿真中心页，任务管理和批量运行 |
| /results/:taskId | 结果分析页，振动云图/应力数据/报告 |

## 4. API定义

本项目为纯前端应用，不涉及后端API。所有仿真计算在浏览器端通过 TypeScript 计算引擎完成。

### 4.1 核心计算接口

```typescript
interface BridgeParams {
  bridgeType: 'suspension' | 'cable-stayed' | 'beam'
  mainSpan: number
  bridgeWidth: number
  towerHeight: number
  beamHeight: number
  elasticModulus: number
  density: number
  dampingRatio: number
}

interface WindParams {
  windSpeed: number
  windDirection: number
  spectrumType: 'davenport' | 'kaimal' | 'simiu'
  roughnessLength: number
  referenceHeight: number
}

interface VehicleLoad {
  vehicleType: string
  axleWeights: number[]
  vehicleSpeed: number
  vehicleSpacing: number
  lanePosition: number
}

type WorkConditionType = 'normal' | 'strong' | 'gust'

interface SimulationTask {
  id: string
  name: string
  bridgeParams: BridgeParams
  windParams: WindParams
  vehicleLoads: VehicleLoad[]
  conditionType: WorkConditionType
  status: 'pending' | 'running' | 'completed' | 'failed'
  progress: number
  createdAt: string
  results?: SimulationResults
}

interface SimulationResults {
  displacements: number[][]
  accelerations: number[][]
  stresses: number[][]
  timeSteps: number[]
  maxDisplacement: number
  maxAcceleration: number
  maxStress: number
  resonanceRisk: number
  riskLevel: 'safe' | 'warning' | 'danger'
}
```

## 5. 仿真计算引擎设计

### 5.1 风致振动计算

采用频域分析方法：
1. 根据风谱类型生成脉动风速时程
2. 计算风荷载空间相关性
3. 模态叠加法求解结构动力响应
4. 输出各节点位移和加速度时程

### 5.2 应力形变计算

1. 根据位移场计算应变
2. 由材料本构关系计算应力
3. 统计最大/最小/均方根应力
4. 判断是否超出容许应力

### 5.3 共振风险计算

1. 提取结构固有频率
2. 分析风谱能量分布
3. 计算频率比和共振裕度
4. 评估共振风险等级

### 5.4 风谱模型

- **Davenport谱**：S(f) = 4κU₁₀²/f(1+X²)⁴/³, X = 1200f/U₁₀
- **Kaimal谱**：S(f) = 200κU*²/n(1+50n)⁵/³, n = fz/U(z)
- **Simiu谱**：S(z,f) = 200κU*²z/U(z) · n/(1+50n)⁵/³

## 6. 数据模型

### 6.1 数据存储结构

```mermaid
erDiagram
    Project ||--o{ SimulationTask : contains
    Project {
        string id PK
        string name
        BridgeParams bridgeParams
        string createdAt
    }
    SimulationTask ||--o| SimulationResults : produces
    SimulationTask {
        string id PK
        string projectId FK
        string name
        WindParams windParams
        VehicleLoad vehicleLoads
        string conditionType
        string status
        number progress
    }
    SimulationResults {
        string taskId PK
        number maxDisplacement
        number maxAcceleration
        number maxStress
        number resonanceRisk
        string riskLevel
    }
```

### 6.2 本地存储策略

- 项目和任务元数据存储在 localStorage
- 仿真结果时程数据存储在 IndexedDB（数据量大）
- 导出的 PDF 报告使用浏览器下载
