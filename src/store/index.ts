import { create } from 'zustand'
import type {
  BridgeParams,
  WindParams,
  VehicleLoad,
  WorkCondition,
  SimulationTask,
  TaskStatus,
  BridgeTemplate,
} from '@/types'
import { DEFAULT_BRIDGE_PARAMS, DEFAULT_WIND_PARAMS, PRESET_TEMPLATES } from '@/types'

interface AppState {
  bridgeParams: BridgeParams
  windParams: WindParams
  vehicleLoads: VehicleLoad[]
  workConditions: WorkCondition[]
  tasks: SimulationTask[]
  templates: BridgeTemplate[]
  activeTaskId: string | null

  setBridgeParams: (params: Partial<BridgeParams>) => void
  setWindParams: (params: Partial<WindParams>) => void
  addVehicleLoad: (load: VehicleLoad) => void
  updateVehicleLoad: (id: string, load: Partial<VehicleLoad>) => void
  removeVehicleLoad: (id: string) => void

  addWorkCondition: (condition: WorkCondition) => void
  removeWorkCondition: (id: string) => void
  updateWorkCondition: (id: string, condition: Partial<WorkCondition>) => void

  addTask: (task: SimulationTask) => void
  updateTask: (id: string, updates: Partial<SimulationTask>) => void
  removeTask: (id: string) => void
  removeTasks: (ids: string[]) => void
  updateTaskStatus: (id: string, status: TaskStatus, progress?: number) => void
  addTaskLog: (id: string, log: string) => void
  setActiveTaskId: (id: string | null) => void

  createTasksFromConditions: () => void

  saveTemplate: (name: string, description: string) => void
  loadTemplate: (templateId: string) => void
  deleteTemplate: (templateId: string) => void
  importPresetTemplates: () => void
}

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 8)
}

const STORAGE_KEY_TEMPLATES = 'bridge_wind_templates'

function loadTemplatesFromStorage(): BridgeTemplate[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY_TEMPLATES)
    return stored ? JSON.parse(stored) : []
  } catch {
    return []
  }
}

function saveTemplatesToStorage(templates: BridgeTemplate[]) {
  try {
    localStorage.setItem(STORAGE_KEY_TEMPLATES, JSON.stringify(templates))
  } catch {}
}

export const useStore = create<AppState>((set, get) => ({
  bridgeParams: { ...DEFAULT_BRIDGE_PARAMS },
  windParams: { ...DEFAULT_WIND_PARAMS },
  vehicleLoads: [],
  workConditions: [],
  tasks: [],
  templates: loadTemplatesFromStorage(),
  activeTaskId: null,

  setBridgeParams: (params) =>
    set((state) => ({ bridgeParams: { ...state.bridgeParams, ...params } })),

  setWindParams: (params) =>
    set((state) => ({ windParams: { ...state.windParams, ...params } })),

  addVehicleLoad: (load) =>
    set((state) => ({ vehicleLoads: [...state.vehicleLoads, load] })),

  updateVehicleLoad: (id, load) =>
    set((state) => ({
      vehicleLoads: state.vehicleLoads.map((v) =>
        v.id === id ? { ...v, ...load } : v
      ),
    })),

  removeVehicleLoad: (id) =>
    set((state) => ({
      vehicleLoads: state.vehicleLoads.filter((v) => v.id !== id),
    })),

  addWorkCondition: (condition) =>
    set((state) => ({
      workConditions: [...state.workConditions, condition],
    })),

  removeWorkCondition: (id) =>
    set((state) => ({
      workConditions: state.workConditions.filter((c) => c.id !== id),
    })),

  updateWorkCondition: (id, condition) =>
    set((state) => ({
      workConditions: state.workConditions.map((c) =>
        c.id === id ? { ...c, ...condition } : c
      ),
    })),

  addTask: (task) =>
    set((state) => ({ tasks: [...state.tasks, task] })),

  updateTask: (id, updates) =>
    set((state) => ({
      tasks: state.tasks.map((t) => (t.id === id ? { ...t, ...updates } : t)),
    })),

  removeTask: (id) =>
    set((state) => ({
      tasks: state.tasks.filter((t) => t.id !== id),
      activeTaskId: state.activeTaskId === id ? null : state.activeTaskId,
    })),

  removeTasks: (ids) =>
    set((state) => ({
      tasks: state.tasks.filter((t) => !ids.includes(t.id)),
      activeTaskId:
        state.activeTaskId && ids.includes(state.activeTaskId)
          ? null
          : state.activeTaskId,
    })),

  updateTaskStatus: (id, status, progress) =>
    set((state) => ({
      tasks: state.tasks.map((t) =>
        t.id === id ? { ...t, status, progress: progress ?? t.progress } : t
      ),
    })),

  addTaskLog: (id, log) =>
    set((state) => ({
      tasks: state.tasks.map((t) =>
        t.id === id ? { ...t, logs: [...t.logs, log] } : t
      ),
    })),

  setActiveTaskId: (id) => set({ activeTaskId: id }),

  createTasksFromConditions: () => {
    const { bridgeParams, workConditions, tasks } = get()
    const newTasks: SimulationTask[] = workConditions.map((condition) => ({
      id: generateId(),
      name: condition.name,
      bridgeParams: { ...bridgeParams },
      windParams: { ...condition.windParams },
      vehicleLoads: condition.vehicleLoads.map((v) => ({ ...v })),
      conditionType: condition.type,
      status: 'pending' as TaskStatus,
      progress: 0,
      createdAt: new Date().toISOString(),
      logs: [],
    }))
    set({ tasks: [...tasks, ...newTasks] })
  },

  saveTemplate: (name, description) => {
    const { bridgeParams, windParams, vehicleLoads, templates } = get()
    const newTemplate: BridgeTemplate = {
      id: generateId(),
      name,
      description,
      bridgeParams: { ...bridgeParams },
      windParams: { ...windParams },
      vehicleLoads: vehicleLoads.map((v) => ({ ...v })),
      createdAt: new Date().toISOString(),
    }
    const newTemplates = [...templates, newTemplate]
    set({ templates: newTemplates })
    saveTemplatesToStorage(newTemplates)
  },

  loadTemplate: (templateId) => {
    const template = get().templates.find((t) => t.id === templateId)
    if (!template) return

    set({
      bridgeParams: { ...template.bridgeParams },
      windParams: { ...template.windParams },
      vehicleLoads: template.vehicleLoads.map((v, i) => ({
        ...v,
        id: v.id || generateId() + i,
      })),
    })
  },

  deleteTemplate: (templateId) => {
    const newTemplates = get().templates.filter((t) => t.id !== templateId)
    set({ templates: newTemplates })
    saveTemplatesToStorage(newTemplates)
  },

  importPresetTemplates: () => {
    const { templates } = get()
    const newTemplates = PRESET_TEMPLATES.map((t) => ({
      ...t,
      id: generateId(),
      createdAt: new Date().toISOString(),
      vehicleLoads: t.vehicleLoads.map((v, i) => ({
        ...v,
        id: v.id || generateId() + i,
      })),
    }))
    const merged = [...templates, ...newTemplates]
    set({ templates: merged })
    saveTemplatesToStorage(merged)
  },
}))
