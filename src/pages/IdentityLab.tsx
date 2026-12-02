import { useMemo, useState } from 'react'
import { ArrowLeft, GitCompareArrows, Info, UserRound } from 'lucide-react'
import { Link } from 'react-router-dom'
import charactersData from '../data/character-network.json'
import identityData from '../data/identity-stages.json'

type Stage = typeof identityData.characters[number]['stages'][number]
const palette = ['#c7d83b', '#d5a84b']

function Radar({ stages }: { stages: Stage[] }) {
  const labels = identityData.dimensions;
  // ✅ 删掉了无用的 size 变量
  const center = 150, radius = 103;
  const pt = (i: number, v: number) => {
    const a = -Math.PI / 2 + i * 2 * Math.PI / labels.length;
    return [center + Math.cos(a) * radius * v / 5, center + Math.sin(a) * radius * v / 5]
  };
  return (
    <svg viewBox="0 0 300 300" className="identity-radar" role="img" aria-label="Researcher-coded identity dimension radar chart">
      <g>
        {[1, 2, 3, 4, 5].map(level =>
          <polygon key={level} points={labels.map((_, i) => pt(i, level).join(',')).join(' ')} fill="none" stroke="#ffffff" strokeOpacity={level === 5 ? .2 : .09} />
        )}
        {labels.map((label, i) => {
          const [x, y] = pt(i, 5);
          return (
            <g key={label.id}>
              <line x1={center} y1={center} x2={x} y2={y} stroke="#ffffff" strokeOpacity=".1"/>
              <text x={center + Math.cos(-Math.PI / 2 + i * 2 * Math.PI / labels.length) * 130} y={center + Math.sin(-Math.PI / 2 + i * 2 * Math.PI / labels.length) * 130} textAnchor="middle" dominantBaseline="middle" fill="#aaa99f" fontSize="8" fontFamily="monospace">{label.label}</text>
            </g>
          )
        })}
        {stages.map((stage, si) => {
          const points = labels.map((d, i) => pt(i, stage.scores[d.id as keyof typeof stage.scores]).join(',')).join(' ');
          return (
            <g key={stage.id}>
              <polygon points={points} fill={palette[si]} fillOpacity={si === 0 ? .08 : .06} stroke={palette[si]} strokeWidth="2" strokeOpacity=".9"/>
              {labels.map((d, i) => {
                const [x, y] = pt(i, stage.scores[d.id as keyof typeof stage.scores]);
                return <circle key={d.id} cx={x} cy={y} r="3" fill={palette[si]}/>
              })}
            </g>
          )
        })}
      </g>
    </svg>
  )
}

export default function IdentityLab() {
  const [primary, setPrimary] = useState('walter');
  const [compare, setCompare] = useState('saul');
  const [stageId, setStageId] = useState('');
  const allCharacters = identityData.characters;
  const selected = allCharacters.find(c => c.id === primary)!;
  const compareCharacter = allCharacters.find(c => c.id === compare)!;
  const stage = selected.stages.find(s => s.id === stageId) ?? selected.stages[0];
  // ✅ 兜底，防止 undefined
  const actor = (id: string) => charactersData.characters.find(c => c.id === id) ?? { name: id };
  const activeRadar = useMemo(() => [
    { ...stage, display: `${actor(primary).name} · ${stage.label}` },
    ...(compareCharacter?.stages.length ? [{
      ...compareCharacter.stages[compareCharacter.stages.length - 1],
      display: `${actor(compare).name} · ${compareCharacter.stages[compareCharacter.stages.length - 1].label}`
    }] : [])
  ], [stage, compareCharacter, primary, compare]);

  return (
    <section className="identity-page">
      <div className="identity-header">
        <div>
          <Link to="/" className="back-link"><ArrowLeft size={14}/> ARCHIVE INDEX</Link>
          <p className="eyebrow"><span className="eyebrow-line"/> STUDY 03 · IDENTITY & PERFORMANCE</p>
          <h1>IDENTITY<br/>IN FLUX<span className="hero-period">.</span></h1>
          <p className="identity-intro">Trace the roles characters inhabit, perform, and leave behind.</p>
        </div>
        <div className="identity-count">
          <UserRound size={17}/>
          <span>ARCHIVED SUBJECTS</span>
          <b>03</b>
        </div>
      </div>
      <div className="identity-controls">
        <label>PRIMARY SUBJECT
          <select value={primary} onChange={e=>{setPrimary(e.target.value);setStageId('')}}>
            {allCharacters.map(c=><option key={c.id} value={c.id}>{actor(c.id).name}</option>)}
          </select>
        </label>
        <div className="identity-compare-icon"><GitCompareArrows size={17}/></div>
        <label>COMPARE WITH
          <select value={compare} onChange={e=>setCompare(e.target.value)}>
            {allCharacters.filter(c=>c.id!==primary).map(c=><option key={c.id} value={c.id}>{actor(c.id).name}</option>)}
          </select>
        </label>
        <span>STAGE DATA · RESEARCHER CODED</span>
      </div>
      <div className="identity-columns">
        <div className="identity-left">
          <div className="identity-panel-title">
            <span>IDENTITY STAGES</span>
            <small>{actor(primary).name} / STORY CHRONOLOGY</small>
          </div>
          <div className="identity-timeline">
            {selected.stages.map((s,i)=><button key={s.id} className={`identity-stage ${stage.id===s.id?'active':''}`} onClick={()=>setStageId(s.id)}>
              <span className="identity-stage-marker">{String(i+1).padStart(2,'0')}</span>
              <span className="identity-stage-copy"><b>{s.label}</b><small>{s.period}</small></span>
              <span className="stage-arrow">↗</span>
            </button>)}
          </div>
          <article className="identity-event">
            <p className="eyebrow">STAGE FILE · {stage.season}</p>
            <h2>{stage.label}</h2>
            <p>{stage.event}</p>
            <div className="identity-relations-title">RELATIONSHIPS IN THIS STAGE</div>
            <div className="identity-relations">
              {stage.relations.map((r,i)=><span key={i}><b>{actor(r.person).name??r.person}</b><small>{r.kind}</small></span>)}
            </div>
          </article>
        </div>
        <div className="identity-right">
          <div className="identity-panel-title">
            <span>INTERPRETIVE PROFILE</span>
            <small>FIVE RESEARCHER-CODED DIMENSIONS</small>
          </div>
          <div className="identity-chart-wrap">
            <Radar stages={activeRadar}/>
          </div>
          <div className="radar-legend">
            {activeRadar.map((s,i)=><span key={s.id}><i style={{background:palette[i]}}/>{s.display}</span>)}
          </div>
          <div className="dimension-key">
            {identityData.dimensions.map(d=><span key={d.id}>{d.label}</span>)}
          </div>
          <div className="coding-notice">
            <Info size={15}/>
            <p><b>INTERPRETIVE CODING</b>Scores represent qualitative researcher interpretation of narrative evidence. They are not objective psychological measurements, clinical assessments, or claims about real people.</p>
          </div>
        </div>
      </div>
      <div className="identity-footer">
        <span>DATA SOURCE · IDENTITY-STAGES.JSON</span>
        <span>SELECT A STAGE TO INSPECT ITS NARRATIVE CONTEXT</span>
      </div>
    </section>
  )
}
