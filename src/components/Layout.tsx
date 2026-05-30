import { NavLink, Outlet } from 'react-router-dom'
import {
  LayoutDashboard,
  Settings2,
  PlayCircle,
  FileBarChart2,
  LandPlot,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'
import { useState } from 'react'

const navItems = [
  { to: '/', icon: LayoutDashboard, label: '仪表盘' },
  { to: '/params', icon: Settings2, label: '参数配置' },
  { to: '/simulation', icon: PlayCircle, label: '仿真中心' },
  { to: '/results', icon: FileBarChart2, label: '结果分析' },
]

export default function Layout() {
  const [collapsed, setCollapsed] = useState(false)

  return (
    <div className="flex h-screen overflow-hidden bg-navy-900">
      <aside
        className={`flex flex-col border-r border-navy-700 bg-navy-800 transition-all duration-300 ${
          collapsed ? 'w-16' : 'w-56'
        }`}
      >
        <div className="flex items-center gap-2 px-4 py-4 border-b border-navy-700">
          <LandPlot className="w-7 h-7 text-cyan-400 shrink-0" />
          {!collapsed && (
            <div className="overflow-hidden">
              <h1 className="font-display font-bold text-lg text-cyan-400 leading-tight tracking-wide">
                BridgeWind
              </h1>
              <p className="text-[10px] text-slate-500 font-body leading-tight">
                风致振动仿真系统
              </p>
            </div>
          )}
        </div>

        <nav className="flex-1 py-2 space-y-1 px-2">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-body transition-all duration-200 ${
                  isActive
                    ? 'bg-cyan-500/10 text-cyan-400 glow-border'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-navy-700'
                } ${collapsed ? 'justify-center' : ''}`
              }
            >
              <item.icon className="w-5 h-5 shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        <button
          onClick={() => setCollapsed(!collapsed)}
          className="flex items-center justify-center py-3 border-t border-navy-700 text-slate-500 hover:text-slate-300 transition-colors"
        >
          {collapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <ChevronLeft className="w-4 h-4" />
          )}
        </button>
      </aside>

      <main className="flex-1 overflow-auto">
        <Outlet />
      </main>
    </div>
  )
}
