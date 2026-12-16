import { Navigate, Route, Routes } from 'react-router-dom'
import SiteLayout from './components/SiteLayout'
import Home from './pages/Home'
import ModulePage from './pages/ModulePage'
import CharacterNetwork from './pages/CharacterNetwork'
import TimelinePage from './pages/TimelinePage'
import IdentityLab from './pages/IdentityLab'
import { lazy, Suspense } from 'react';

import locationsData from './data/locations.json'
import peopleData from './data/character-network.json'
const TextExplorer = lazy(() => import('./pages/TextExplorer'));
const ResearchInsights = lazy(() => import('./pages/ResearchInsights'));

type SourceItem = {
  label?: string;
  url?: string;
};
type Location = {
  id: string;
  name: string;
  lat: number;
  lng: number;
  category: string;
  series: string[];
  characters?: string[];
  address?: string;
  description?: string;
  source?: SourceItem;
};

const GeographicMap = lazy(() => import('./pages/GeographicMap'));
const MapLoading = () => <div className="loading-screen">Loading Geographic Map...</div>

const mappedLocations = (
  locationsData
    .map(loc => ({
      ...loc,
      lat: loc.latitude,
      lng: loc.longitude,
      source: loc.source?.[0]
    }))
    .filter(loc => typeof loc.lat === 'number' && typeof loc.lng === 'number')
) as Location[];

export default function App() {
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route index element={<Home />} />
        <Route path="characters" element={<CharacterNetwork />} />
        <Route path="timeline" element={<TimelinePage />} />
        <Route path="identity" element={<IdentityLab />} />
        <Route path="texts" element={<Suspense fallback={<div className="loading-screen">Loading Text Explorer...</div>}><TextExplorer /></Suspense>} />
        <Route path="insights" element={<Suspense fallback={<div className="loading-screen">Loading Research Insights...</div>}><ResearchInsights /></Suspense>} />
        <Route path="map" element={
          <Suspense fallback={<MapLoading />}>
            <GeographicMap locations={mappedLocations} peopleData={peopleData} />
          </Suspense>
        } />
        <Route path=":slug" element={<ModulePage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
