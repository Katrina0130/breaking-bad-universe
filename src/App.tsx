import { Navigate, Route, Routes } from 'react-router-dom'
import SiteLayout from './components/SiteLayout'
import Home from './pages/Home'
import ModulePage from './pages/ModulePage'
import CharacterNetwork from './pages/CharacterNetwork'
import TimelinePage from './pages/TimelinePage'
import IdentityLab from './pages/IdentityLab'

export default function App() {
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route index element={<Home />} />
        <Route path="characters" element={<CharacterNetwork />} />
        <Route path="timeline" element={<TimelinePage />} />
        <Route path="identity" element={<IdentityLab />} />
        <Route path=":slug" element={<ModulePage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
