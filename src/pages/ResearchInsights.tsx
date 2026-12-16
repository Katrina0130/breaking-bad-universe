import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, Network, Clock3, MapPin, BookOpenText, Fingerprint } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Cell, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import network from '../data/character-network.json'
import events from '../data/timeline-events.json'
import locations from '../data/locations.json'
import quotes from '../data/quotes.json'
import identities from '../data/identity-stages.json'
// import { countWords } from '../data/text-analysis'

const palette = {
  bb: '#b7473d',
  bcs: '#d5a84b',
  muted: '#8d8a7d'
}
const themes = ['Power', 'Family', 'Justice', 'Identity', 'Loyalty', 'Morality', 'Money', 'Crime']
const names = new Map(network.characters.map(c => [c.id, c.name]))
const tooltip = {
  background: '#191b16',
  border: '1px solid #ffffff30',
  color: '#e8e2d1',
  fontSize: 10,
  fontFamily: 'monospace'
}

function centrality() {
  const ids = network.characters.map(c => c.id);
  const adj = new Map(ids.map(id => [id, new Set<string>()]));
  network.relationships.forEach(e => {
    adj.get(e.source)?.add(e.target);
    adj.get(e.target)?.add(e.source);
  });

  const degree = ids.map(id => ({
    id,
    value: (adj.get(id)?.size ?? 0) / (Math.max(1, ids.length - 1))
  }));

  const between = new Map(ids.map(id => [id, 0]));

  for (const source of ids) {
    const stack: string[] = [];
    const pred = new Map(ids.map(id => [id, [] as string[]]));
    const sigma = new Map(ids.map(id => [id, 0]));
    const dist = new Map(ids.map(id => [id, -1]));
    const delta = new Map(ids.map(id => [id, 0]));
    sigma.set(source, 1);
    dist.set(source, 0);
    const queue = [source];

    while (queue.length) {
      const v = queue.shift()!;
      stack.push(v);
      for (const w of adj.get(v) ?? []) {
        if (dist.get(w) === -1) {
          queue.push(w);
          dist.set(w, dist.get(v)! + 1);
        }
        if (dist.get(w) === dist.get(v)! + 1) {
          sigma.set(w, sigma.get(w)! + sigma.get(v)!);
          pred.get(w)!.push(v);
        }
      }
    }
    while (stack.length) {
      const w = stack.pop()!;
      for (const v of pred.get(w)!) {
        delta.set(v, delta.get(v)! + (sigma.get(v)! / sigma.get(w)!) * (1 + delta.get(w)!));
      }
      if (w !== source) {
        between.set(w, between.get(w)! + delta.get(w)!);
      }
    }
  }
  const denom = Math.max(1, (ids.length - 1) * (ids.length - 2) / 2);
  return {
    degree: degree.map(x => ({ ...x, value: x.value })).sort((a, b) => b.value - a.value).slice(0, 5),
    between: ids.map(id => ({ id, value: (between.get(id) ?? 0) / denom })).sort((a, b) => b.value - a.value).slice(0, 5),
    adj
  }
}

const central = centrality()

export default function ResearchInsights() {
  const [series, setSeries] = useState('all');
  const [activeTheme, setActiveTheme] = useState('all');

  const relevantEvents = events.filter(e => series === 'all' || e.series === series);
  const relevantQuotes = quotes.filter(q => (series === 'all' || q.series === series) && (activeTheme === 'all' || q.theme.includes(activeTheme)));
  const relations = network.relationships;
  const topNames = central.degree.map(x => names.get(x.id)).filter(Boolean);

  const countFor = (s: string) => events.filter(e => e.series === s).length;

  const quoteThemeData = themes.map(theme => ({
    theme,
    bb: quotes.filter(q => q.series === 'breaking-bad' && q.theme.includes(theme)).length,
    bcs: quotes.filter(q => q.series === 'better-call-saul' && q.theme.includes(theme)).length
  }));

  const relationTypes = [...new Set(relations.map(r => r.type))].map(type => ({
    type,
    count: relations.filter(r => r.type === type).length
  }));

  const eventDistribution = useMemo(() => {
    const buckets = new Map<string, { period: string; bb: number; bcs: number }>();
    relevantEvents.forEach(e => {
      const year = e.date.slice(0, 4);
      const row = buckets.get(year) ?? { period: year, bb: 0, bcs: 0 };
      row[e.series === 'breaking-bad' ? 'bb' : 'bcs']++;
      buckets.set(year, row);
    });
    return [...buckets.values()].sort((a, b) => a.period.localeCompare(b.period))
  }, [relevantEvents]);

  const locationCats = [...new Set(locations.map(l => l.category))].map(category => ({
    category,
    count: locations.filter(l => l.category === category).length
  }));

  const charActivity = network.characters.map(c => ({
    name: c.name,
    bb: locations.filter(l => l.series.includes('breaking-bad') && l.characters.includes(c.id)).length,
    bcs: locations.filter(l => l.series.includes('better-call-saul') && l.characters.includes(c.id)).length
  })).sort((a, b) => (b.bb + b.bcs) - (a.bb + a.bcs)).slice(0, 6);

  return (
    <main className="insights-page">
      <header className="insights-hero">
        <p className="eyebrow"><span className="eyebrow-line"/> STUDY 06 · SYNTHESIS</p>
        <div className="insights-kicker">THE BREAKING BAD UNIVERSE / RESEARCH DOSSIER</div>
        <h1>RESEARCH<br/><span>INSIGHTS</span><i>.</i></h1>
        <p className="insights-subtitle">Beyond the Data: Exploring Characters, Narratives and Themes Across the Breaking Bad Universe.</p>
        <p className="insights-description">This section brings together multiple forms of digital evidence to explore how characters, relationships, identities and narratives are constructed across the Breaking Bad universe.</p>
      </header>

      <section className="overview-strip">
        <div className="overview-label">RESEARCH OVERVIEW <small>LIVE COUNTS FROM PROJECT DATA</small></div>
        {[
          { label: 'TOTAL CHARACTERS', value: network.characters.length },
          { label: 'CHARACTER RELATIONSHIPS', value: relations.length },
          { label: 'MAJOR EVENTS', value: events.length },
          { label: 'LOCATIONS', value: locations.length },
          { label: 'SAMPLE QUOTES', value: quotes.length }
        ].map(x => (
          <div className="overview-stat" key={x.label}>
            <b>{x.value}</b>
            <span>{x.label}</span>
          </div>
        ))}
      </section>

      <div className="insights-filter">
        <span>COMPARE DATA</span>
        {[
          ['all', 'ALL SERIES'],
          ['breaking-bad', 'BREAKING BAD'],
          ['better-call-saul', 'BETTER CALL SAUL']
        ].map(([value, label]) => (
          <button
            key={value}
            className={series === value ? 'active' : ''}
            onClick={() => setSeries(value)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="insight-card-grid">
        <article className="insight-card">
          <header><Network/><span>01 / CHARACTER NETWORK</span></header>
          <h2>How are social relationships structured across the two series?</h2>
          <div className="insight-viz">
            <div className="insight-chart-title">RELATIONSHIP TYPES · SHARED CHARACTER GRAPH</div>
            <ResponsiveContainer width="100%" height={190}>
              <BarChart data={relationTypes} layout="vertical" margin={{ left: 0, right: 10, top: 5, bottom: 0 }}>
                <CartesianGrid stroke="#ffffff12" horizontal={false}/>
                <XAxis type="number" allowDecimals={false} tick={{ fill: palette.muted, fontSize: 8 }} axisLine={false} tickLine={false}/>
                <YAxis type="category" dataKey="type" width={95} tick={{ fill: '#c3bfb2', fontSize: 8 }} axisLine={false}/>
                <Tooltip contentStyle={tooltip}/>
                <Bar dataKey="count" name="Relations" fill={palette.bb} radius={[0,2,2,0]}/>
              </BarChart>
            </ResponsiveContainer>
            <div className="centrality-columns">
              <div>
                <b>DEGREE CENTRALITY · TOP 5</b>
                {central.degree.map(x => (
                  <span key={x.id}>
                    <Link to={`/characters?focus=${x.id}`}>{names.get(x.id)}</Link>
                    <small>{(x.value*100).toFixed(0)}%</small>
                  </span>
                ))}
              </div>
              <div>
                <b>BETWEENNESS · TOP 5</b>
                {central.between.map(x => (
                  <span key={x.id}>
                    <Link to={`/characters?focus=${x.id}`}>{names.get(x.id)}</Link>
                    <small>{x.value.toFixed(3)}</small>
                  </span>
                ))}
              </div>
            </div>
          </div>
          <div className="finding">
            <b>KEY FINDING</b>
            <p>The supplied graph contains {network.characters.length} nodes and {relations.length} edges. <strong>{topNames.slice(0,3).join(', ')}</strong> have the highest degree in this combined graph.</p>
          </div>
          <p className="interpretation">Centrality describes structural position in this encoded network. It does not measure moral worth or narrative importance. Edges lack a series field, so series-specific network counts cannot be separated reliably.</p>
          <footer>
            <span>DATA · CHARACTER-NETWORK.JSON</span>
            <Link to="/characters">OPEN NETWORK <ArrowUpRight size={12}/></Link>
          </footer>
        </article>

        <article className="insight-card">
          <header><Clock3/><span>02 / NARRATIVE & TEMPORAL</span></header>
          <h2>How do the two series organize their narratives across time?</h2>
          <div className="insight-viz">
            <div className="insight-chart-title">EVENTS BY IN-STORY YEAR · NOT AIR DATE</div>
            <ResponsiveContainer width="100%" height={190}>
              <BarChart data={eventDistribution} margin={{ left: -20, right: 5, top: 6, bottom: 0 }}>
                <CartesianGrid stroke="#ffffff12" vertical={false}/>
                <XAxis dataKey="period" tick={{ fill: palette.muted, fontSize: 8 }} axisLine={false} tickLine={false}/>
                <YAxis allowDecimals={false} tick={{ fill: palette.muted, fontSize: 8 }} axisLine={false} tickLine={false}/>
                <Tooltip contentStyle={tooltip}/>
                <Legend wrapperStyle={{ fontSize:8 }}/>
                <Bar dataKey="bcs" name="Better Call Saul" fill={palette.bcs}/>
                <Bar dataKey="bb" name="Breaking Bad" fill={palette.bb}/>
              </BarChart>
            </ResponsiveContainer>
            <div className="narrative-stats">
              <span><b>{countFor('better-call-saul')}</b> BCS EVENTS</span>
              <span><b>{countFor('breaking-bad')}</b> BB EVENTS</span>
              <span><b>{events.filter(e => e.tag?.includes('GENE')).length}</b> GENE TAGGED</span>
            </div>
          </div>
          <div className="finding">
            <b>KEY FINDING</b>
            <p>The event file records Better Call Saul’s 2002–2005 prequel period, Breaking Bad’s 2008–2010 arc, and Gene events after the Breaking Bad finale.</p>
          </div>
          <p className="interpretation">The timeline groups supplied events by story date. Release order is different; the 18-event file is a selected chronology, not an episode census.</p>
          <footer>
            <span>DATA · TIMELINE-EVENTS.JSON</span>
            <Link to="/timeline">OPEN TIMELINE <ArrowUpRight size={12}/></Link>
          </footer>
        </article>

        <article className="insight-card">
          <header><MapPin/><span>03 / SPATIAL INSIGHTS</span></header>
          <h2>How does geographical space contribute to the narrative?</h2>
          <div className="insight-viz">
            <div className="insight-chart-title">LOCATION RECORDS BY CATEGORY</div>
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={locationCats} margin={{ left: -20, right: 5, top: 4, bottom: 0 }}>
                <CartesianGrid stroke="#ffffff12" vertical={false}/>
                <XAxis dataKey="category" tick={{ fill: palette.muted, fontSize: 7 }} axisLine={false} tickLine={false}/>
                <YAxis allowDecimals={false} tick={{ fill: palette.muted, fontSize: 8 }} axisLine={false} tickLine={false}/>
                <Tooltip contentStyle={tooltip}/>
                <Bar dataKey="count" name="Locations" fill={palette.bcs}>
                  {locationCats.map((_,i) => <Cell key={i} fill={i%2 ? palette.bb : palette.bcs}/>)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            <div className="spatial-mini">
              {charActivity.slice(0,4).map(c => (
                <div key={c.name}>
                  <span>{c.name}</span>
                  <b>BB {c.bb} · BCS {c.bcs}</b>
                </div>
              ))}
            </div>
          </div>
          <div className="finding">
            <b>KEY FINDING</b>
            <p>There are {locations.length} location records, including {locations.filter(l => l.verified).length} marked verified. The current sample links business, legal, residential, criminal and other settings to recurring characters.</p>
          </div>
          <p className="interpretation">These are counts of curated location records, not exhaustive activity footprints. Series overlap and unverified coordinates limit geographic comparison.</p>
          <footer>
            <span>DATA · LOCATIONS.JSON</span>
            <Link to="/map">OPEN MAP <ArrowUpRight size={12}/></Link>
          </footer>
        </article>

        <article className="insight-card">
          <header><BookOpenText/><span>04 / TEXT & THEMATIC</span></header>
          <h2>How do recurring themes appear in the text sample?</h2>
          <div className="insight-viz">
            <div className="insight-chart-title">SUMMARY RECORDS WITH THEME TAG · CLICK TO FILTER</div>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={quoteThemeData} margin={{ left: -22, right: 5, top: 5, bottom: 0 }} onClick={(state) => {
                const t = state?.activeLabel;
                if (t) setActiveTheme(String(t));
              }}>
                <CartesianGrid stroke="#ffffff12" vertical={false}/>
                <XAxis dataKey="theme" tick={{ fill: palette.muted, fontSize: 7 }} axisLine={false} tickLine={false}/>
                <YAxis allowDecimals={false} tick={{ fill: palette.muted, fontSize: 8 }} axisLine={false} tickLine={false}/>
                <Tooltip contentStyle={tooltip}/>
                <Legend wrapperStyle={{ fontSize:8 }}/>
                <Bar dataKey="bb" name="Breaking Bad" fill={palette.bb} cursor="pointer"/>
                <Bar dataKey="bcs" name="Better Call Saul" fill={palette.bcs} cursor="pointer"/>
              </BarChart>
            </ResponsiveContainer>
            <div className="theme-drill">
              THEME FILTER
              <select value={activeTheme} onChange={e => setActiveTheme(e.target.value)}>
                <option value="all">All themes</option>
                {themes.map(t => <option key={t}>{t}</option>)}
              </select>
              <span>{relevantQuotes.length} records</span>
            </div>
          </div>
          <div className="finding">
            <b>KEY FINDING</b>
            <p>The chart counts researcher tags in {quotes.length} Sample Quote Corpus summaries. {activeTheme === 'all' ? 'Tags overlap; one record can contribute to several themes.' : `${relevantQuotes.length} records match ${activeTheme} under the current series filter.`}</p>
          </div>
          <p className="interpretation">Records are plot summaries, not verbatim dialogue. These counts describe editorial tagging in this sample and cannot establish series-wide theme prevalence or character psychology.</p>
          <footer>
            <span>DATA · QUOTES.JSON</span>
            <Link to={`/texts${activeTheme === 'all' ? '' : `?theme=${activeTheme}`}`}>OPEN TEXT EXPLORER <ArrowUpRight size={12}/></Link>
          </footer>
        </article>

        <article className="insight-card">
          <header><Fingerprint/><span>05 / IDENTITY & DEVELOPMENT</span></header>
          <h2>How do characters negotiate identity across the narrative?</h2>
          <div className="identity-insight-list">
            {identities.characters.map(c => (
              <div key={c.id}>
                <b>{names.get(c.id)}</b>
                <span>{c.stages.map(s => s.label).join(' → ')}</span>
                <Link to={`/identity?character=${c.id}`}>VIEW STAGES <ArrowRight size={11}/></Link>
              </div>
            ))}
          </div>
          <div className="finding">
            <b>KEY FINDING</b>
            <p>Identity Lab encodes {identities.characters.reduce((n,c) => n + c.stages.length, 0)} stages across {identities.characters.length} subjects. Walter's stage notes connect partnership, coercion and estrangement; Saul/Jimmy's include a post-Breaking Bad Gene period.</p>
          </div>
          <p className="interpretation">Stage boundaries and scores are researcher interpretations based on narrative summaries. Treat them as an analytic framework, not objective measurement.</p>
          <footer>
            <span>DATA · IDENTITY-STAGES.JSON</span>
            <Link to="/identity">OPEN IDENTITY LAB <ArrowUpRight size={12}/></Link>
          </footer>
        </article>
      </div>

      <section className="cross-dimensions">
        <div className="cross-title">
          <span>06 / CROSS-DIMENSIONAL INQUIRIES</span>
          <h2>Connections to investigate</h2>
          <p>These are research questions grounded in shared IDs across current files, not causal claims.</p>
        </div>
        <div className="cross-grid">
          <article>
            <b>A / RELATIONSHIPS & IDENTITY</b>
            <h3>How do relationships accompany identity shifts?</h3>
            <p>Walter's identity stages repeatedly reference Jesse. The network file also records partnership and later conflict. The records support a temporal comparison; they do not establish that one caused the other.</p>
            <div className="cross-links">
              <Link to="/characters?focus=walter">Walter in network ↗</Link>
              <Link to="/identity?character=walter">Walter's stages ↗</Link>
            </div>
          </article>
          <article>
            <b>B / SPACE & POWER</b>
            <h3>Where do social and economic ties meet?</h3>
            <p>Twisters / Los Pollos Hermanos is shared by both series and links Gus, Mike, Saul, Nacho, Walter and Jesse in the location metadata. This makes it a useful case for studying business space as a narrative bridge.</p>
            <div className="cross-links">
              <Link to="/map?location=los-pollos">View location ↗</Link>
              <Link to="/characters?focus=gus">Gus's network ↗</Link>
            </div>
          </article>
          <article>
            <b>C / LANGUAGE & MORAL CHANGE</b>
            <h3>Do summary themes shift across character stages?</h3>
            <p>Compare Identity Lab's interpreted stages with character-associated summaries in Text Explorer. Current labels and sample size invite close reading; they cannot demonstrate language change across full dialogue transcripts.</p>
            <div className="cross-links">
              <Link to="/texts">Explore summary corpus ↗</Link>
              <Link to="/identity">Compare identity stages ↗</Link>
            </div>
          </article>
        </div>
      </section>

      <section className="research-findings">
        <span>07 / RESEARCH FINDINGS</span>
        <h2>Evidence before conclusion.</h2>
        <div className="finding-row">
          <b>01</b>
          <div>
            <h3>The shared graph has identifiable bridges.</h3>
            <p><strong>Evidence:</strong> Top degree and betweenness are computed from the 10-node, 16-edge graph. <strong>Interpretation:</strong> centrality names structural positions in this dataset only.</p>
          </div>
          <Link to="/characters">NETWORK ↗</Link>
        </div>
        <div className="finding-row">
          <b>02</b>
          <div>
            <h3>Story chronology spans prequel, main narrative, and aftermath.</h3>
            <p><strong>Evidence:</strong> 18 dated event records include BCS prequel years, Breaking Bad years, and Gene-tagged post-finale entries. <strong>Interpretation:</strong> the series timeline is non-linear in release order.</p>
          </div>
          <Link to="/timeline">TIMELINE ↗</Link>
        </div>
        <div className="finding-row">
          <b>03</b>
          <div>
            <h3>Text evidence remains a curated summary sample.</h3>
            <p><strong>Evidence:</strong> {quotes.length} records are explicitly marked researcher-written summaries. <strong>Interpretation:</strong> theme counts prompt comparison; they do not represent dialogue frequency.</p>
          </div>
          <Link to="/texts">TEXT CORPUS ↗</Link>
        </div>
      </section>

      <section className="insights-sources">
        <span>REFERENCE / NARRATIVE CONTEXT</span>
        <a href="https://breakingbad.fandom.com/wiki/Timeline" target="_blank" rel="noreferrer">Breaking Bad Wiki · Timeline <ArrowUpRight size={11}/></a>
        <a href="https://breakingbad.fandom.com/wiki/Better_Call_Saul_Timeline" target="_blank" rel="noreferrer">Breaking Bad Wiki · Better Call Saul Timeline <ArrowUpRight size={11}/></a>
        <a href="https://breakingbad.fandom.com/wiki/Better_Call_Saul_(TV_series)" target="_blank" rel="noreferrer">Breaking Bad Wiki · Better Call Saul <ArrowUpRight size={11}/></a>
        <a href="https://breakingbad.fandom.com/wiki/Los_Pollos_Hermanos" target="_blank" rel="noreferrer">Breaking Bad Wiki · Los Pollos Hermanos <ArrowUpRight size={11}/></a>
        <small>Wiki used for narrative reference. Quantitative displays on this page are computed from project JSON and curated sample files.</small>
      </section>
    </main>
  )
}
