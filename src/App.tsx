import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Layout from '@/components/Layout'
import Home from '@/pages/Home'
import Params from '@/pages/Params'
import Simulation from '@/pages/Simulation'
import Results from '@/pages/Results'

export default function App() {
  return (
    <Router>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/params" element={<Params />} />
          <Route path="/simulation" element={<Simulation />} />
          <Route path="/results" element={<Results />} />
        </Route>
      </Routes>
    </Router>
  )
}
