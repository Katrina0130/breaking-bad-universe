import { useMemo, useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

import network from '../data/character-network.json';
import locationsRaw from '../data/locations.json';
import quotes from '../data/quotes.json';

type SourceItem = {
  label?: string;
  url?: string;
};
type Location = {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  category: string;
  series: string[];
  characters?: string[];
  address?: string;
  description?: string;
  source?: SourceItem[];
};

// 过滤：只保留经纬度是数字、不为null的地点
const locations: Location[] = (locationsRaw as any[]).filter(
  (item) => item.latitude != null && item.longitude != null
);

// 简单度中心性计算
function calcCentrality(graph: any) {
  if (!graph || !graph.nodes || !graph.links) return [];
  const degreeMap: Record<string, number> = {};
  graph.nodes.forEach((n: any) => {
    degreeMap[n.id] = 0;
  });
  graph.links.forEach((link: any) => {
    degreeMap[link.source] = (degreeMap[link.source] ?? 0) + 1;
    degreeMap[link.target] = (degreeMap[link.target] ?? 0) + 1;
  });
  return Object.entries(degreeMap).map(([id, degree]) => ({ id, degree }));
}

export default function ResearchInsights() {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  useEffect(() => {
    console.log("network raw:", network);
    console.log("locations after filter:", locations);
    console.log("quotes raw:", quotes);
  }, []);

  const centralityData = useMemo(() => {
    return calcCentrality(network) || [];
  }, [network]);

  const locationCategoryStats = useMemo(() => {
    const cnt: Record<string, number> = {};
    locations.forEach(l => {
      cnt[l.category] = (cnt[l.category] ?? 0) + 1;
    });
    return Object.entries(cnt).map(([name, value]) => ({ name, value }));
  }, [locations]);

  const seriesStats = useMemo(() => {
    const cnt: Record<string, number> = {};
    locations.forEach(l => {
      l.series?.forEach(s => {
        cnt[s] = (cnt[s] ?? 0) + 1;
      });
    });
    return Object.entries(cnt).map(([name, value]) => ({ name, value }));
  }, [locations]);

  const filteredLocations = useMemo(() => {
    if (!selectedCategory) return locations;
    return locations.filter(item => item.category === selectedCategory);
  }, [locations, selectedCategory]);

  return (
    <div className="insights-page">
      <section className="hero-section">
        <div className="hero-icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
            <path d="M3 17h2v5h-2v-5zm4-4h2v9h-2v-9zm4-4h2v13h-2v-13zm4-4h2v17h-2v-17zm4 2h2v15h-2v-15z" fill="#c7d83b"/>
          </svg>
        </div>
        <p className="subtitle">FIELD STUDY · THE BREAKING BAD UNIVERSE</p>
        <h1>RESEARCH INSIGHTS.</h1>
        <p className="desc">Explore patterns across characters, episodes, and narrative arcs.</p>
      </section>

      <div className="grid-container">
        <div className="insight-card">
          <h2>Location Category Distribution</h2>
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={locationCategoryStats}>
                <XAxis dataKey="name" stroke="#aaa" />
                <YAxis stroke="#aaa" />
                <Tooltip
                  contentStyle={{backgroundColor:"#111310",borderColor:"#333"}}
                  labelStyle={{color:"#eee"}}
                />
                <Bar dataKey="value" fill="#c7d83b" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="insight-card">
          <h2>Locations by Series</h2>
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={seriesStats}>
                <XAxis dataKey="name" stroke="#aaa" />
                <YAxis stroke="#aaa" />
                <Tooltip
                  contentStyle={{backgroundColor:"#111310",borderColor:"#333"}}
                  labelStyle={{color:"#eee"}}
                />
                <Bar dataKey="value" fill="#4a7c59" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="insight-card">
          <h2>Character Degree Centrality</h2>
          <div className="chart-wrap">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={centralityData.slice(0,15)}>
                <XAxis dataKey="id" stroke="#aaa" />
                <YAxis stroke="#aaa" />
                <Tooltip
                  contentStyle={{backgroundColor:"#111310",borderColor:"#333"}}
                  labelStyle={{color:"#eee"}}
                />
                <Bar dataKey="degree" fill="#d4a048" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="insight-card">
          <h2>Filter Locations by Category</h2>
          <div className="filter-buttons">
            <button onClick={() => setSelectedCategory(null)} className={!selectedCategory ? "active" : ""}>All</button>
            {locationCategoryStats.map(item => (
              <button
                key={item.name}
                onClick={() => setSelectedCategory(item.name)}
                className={selectedCategory === item.name ? "active" : ""}
              >
                {item.name}
              </button>
            ))}
          </div>
          <p className="result-text">Matched: {filteredLocations.length}</p>
        </div>
      </div>

      <section className="cross-section">
        <h2>Cross‑Module Spatial Insights</h2>
        <ul>
          <li>Locations are clustered around Albuquerque, NM, the core setting of the universe.</li>
          <li>High‑centrality characters are the narrative anchors connecting most plot locations.</li>
          <li>Better Call Saul expands the geographic scope beyond Breaking Bad’s core zones.</li>
        </ul>
      </section>

      <section className="findings-section">
        <h2>Research Findings</h2>
        <ul>
          <li>Place is a narrative device: locations mirror character arcs and moral transitions.</li>
          <li>Shared locations create narrative bridges between Breaking Bad and Better Call Saul.</li>
          <li>Unverified coordinates are excluded from spatial statistics to preserve data quality.</li>
        </ul>
      </section>

      <section className="reference-section">
        <h2>Sources & References</h2>
        <ul className="ref-list">
          <li>OpenStreetMap for geographic base map</li>
          <li>Breaking Bad / Better Call Saul wiki for location and character metadata</li>
        </ul>
      </section>
    </div>
  );
}
