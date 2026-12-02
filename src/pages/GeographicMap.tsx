import { useMemo, useState, useCallback } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';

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

type Character = {
  id: string;
  name: string;
  alias: string;
  type: string;
  series: string;
  status: string;
  firstAppearance: string;
  description: string;
};

type PeopleData = {
  characters: Character[];
  relationships: any[];
};

interface Props {
  locations: Location[];
  peopleData: PeopleData;
}

// 归一化：转小写、去掉空格和下划线，用于宽松匹配
const normalize = (s: string) =>
  s.toLowerCase().replace(/[\s_-]+/g, '');

const defaultIcon = L.icon({
  iconUrl: '/leaflet/marker-icon.png',
  iconRetinaUrl: '/leaflet/marker-icon-2x.png',
  shadowUrl: '/leaflet/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const GeographicMap = ({ locations, peopleData }: Props) => {
  const [selected, setSelected] = useState<Location | null>(null);
  const [seriesFilter, setSeriesFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [characterFilter, setCharacterFilter] = useState('all');
  const [searchText, setSearchText] = useState('');

  const handleSelect = useCallback((loc: Location) => {
    setSelected(loc);
  }, []);

  // 判断某地点是否属于某剧集（宽松匹配）
  const matchSeries = (loc: Location, target: string) => {
    const t = normalize(target);
    return loc.series.some((s) => normalize(s) === t);
  };

  const filteredLocations = useMemo(() => {
    return locations.filter((loc) => {
      if (seriesFilter !== 'all' && !matchSeries(loc, seriesFilter)) return false;
      if (categoryFilter !== 'all' && loc.category !== categoryFilter) return false;
      if (characterFilter !== 'all' && !loc.characters?.includes(characterFilter)) return false;

      const kw = searchText.toLowerCase();
      if (kw) {
        const haystack = `${loc.name} ${loc.address ?? ''} ${loc.description ?? ''}`.toLowerCase();
        return haystack.includes(kw);
      }
      return true;
    });
  }, [seriesFilter, categoryFilter, characterFilter, searchText]);

  const stats = useMemo(() => {
    let bbCount = 0;
    let bcsCount = 0;
    filteredLocations.forEach((loc) => {
      if (matchSeries(loc, 'Breaking Bad')) bbCount++;
      if (matchSeries(loc, 'Better Call Saul')) bcsCount++;
    });
    return { bbCount, bcsCount, total: filteredLocations.length };
  }, [filteredLocations]);

  const characterList = useMemo(() => {
    return peopleData.characters;
  }, [peopleData]);

  return (
    <div className="geo-page">
      <div className="geo-filter-panel">
        <input
          type="text"
          placeholder="搜索地点..."
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
        />
        <select value={seriesFilter} onChange={(e) => setSeriesFilter(e.target.value)}>
          <option value="all">全部剧集</option>
          <option value="Breaking Bad">绝命毒师</option>
          <option value="Better Call Saul">风骚律师</option>
        </select>
        <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
          <option value="all">全部分类</option>
          <option value="residence">住宅</option>
          <option value="business">商铺/据点</option>
          <option value="public">公共地点</option>
        </select>
        <select value={characterFilter} onChange={(e) => setCharacterFilter(e.target.value)}>
          <option value="all">全部角色</option>
          {characterList.map((p) => (
            <option key={p.id} value={p.id}>{p.name}</option>
          ))}
        </select>
      </div>

      <div className="geo-map-wrap">
        <MapContainer
          center={[35.1107, -106.6465]}
          zoom={12}
          className="dark-map-container"
          style={{ width: "100%", height: "70vh" }}
        >
          <TileLayer
            attribution='&copy; OpenStreetMap contributors'
            url="https://tile.openstreetmap.de/{z}/{x}/{y}.png"
          />
          {filteredLocations.map((loc) => (
            <Marker
              key={loc.id}
              position={[loc.lat, loc.lng]}
              icon={defaultIcon}
              eventHandlers={{ click: () => handleSelect(loc) }}
            >
              <Popup className="dark-popup">
                <h4>{loc.name}</h4>
                {loc.address && <p>{loc.address}</p>}
                {loc.description && <p>{loc.description}</p>}
                <div><b>Status:</b> {loc.source?.label?.includes('filming') ? 'Real filming location' : 'Fictional in-universe location'}</div>
                <div>剧集：{loc.series.join(' / ')}</div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      <div className="geo-info-panel">
        <h3>统计</h3>
        <p>总数：{stats.total}</p>
        <p>Breaking Bad：{stats.bbCount}</p>
        <p>Better Call Saul：{stats.bcsCount}</p>
        {selected && (
          <div className="selected-card">
            <h4>{selected.name}</h4>
            <p>{selected.description}</p>
            <button onClick={() => setSelected(null)}>关闭</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default GeographicMap;
