import { useEffect, useMemo, useRef, useState } from 'react'
import { DataSet } from 'vis-data/peer'
import { Timeline as VisTimeline } from 'vis-timeline/peer'
import type { TimelineOptions, TimelineItem } from 'vis-timeline'
import { AlertTriangle, ArrowLeft, CalendarDays, Maximize2, Search, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import charactersData from '../data/character-network.json'
import eventData from '../data/timeline-events.json'
import 'vis-timeline/styles/vis-timeline-graph2d.min.css'

type EventRecord = typeof eventData[number]
const people = charactersData.characters
const characterName = (id:string) => people.find(person=>person.id===id)?.name ?? id
const seriesName = (series:string) => series==='breaking-bad'?'Breaking Bad':'Better Call Saul'

export default function TimelinePage(){
  const containerRef=useRef<HTMLDivElement>(null)
  const timelineRef=useRef<VisTimeline|null>(null)
  const [selected,setSelected]=useState<EventRecord|null>(null)
  const [series,setSeries]=useState('all')
  const [person,setPerson]=useState('all')
  const [spoilers,setSpoilers]=useState(false)
  const [query,setQuery]=useState('')
  const visible=useMemo(()=>eventData.filter(event=>(spoilers||!event.spoiler)&&(series==='all'||event.series===series)&&(person==='all'||event.characters.includes(person))&&(!query||`${event.title} ${event.summary} ${event.tag??''}`.toLowerCase().includes(query.toLowerCase()))),[spoilers,series,person,query])
  useEffect(()=>{
    if(!containerRef.current)return
    const items=new DataSet<TimelineItem>(visible.map(event=>({id:event.id,group:event.series,start:new Date(`${event.date}T12:00:00`),content:`<span class="timeline-item-title">${event.title}</span>${event.tag?`<span class="timeline-event-tag">${event.tag}</span>`:''}`,className:`${event.series} ${event.spoiler?'spoiler-event':''}`})))
    const groups=new DataSet([{id:'better-call-saul',content:'BETTER CALL SAUL',className:'bcs-group'},{id:'breaking-bad',content:'BREAKING BAD',className:'bb-group'}])
    const options:TimelineOptions={groupOrder:(a,b)=>String(a.id).localeCompare(String(b.id)),orientation:{axis:'top',item:'top'},stack:true,zoomMin:1000*60*60*24*150,zoomMax:1000*60*60*24*365*15,moveable:true,zoomable:true,selectable:true,showCurrentTime:false,margin:{item:{horizontal:8,vertical:10},axis:8},height:'100%',start:new Date('2002-01-01'),end:new Date('2012-01-01'),min:new Date('2001-01-01'),max:new Date('2013-01-01')}
    const timeline=new VisTimeline(containerRef.current,items,groups,options)
    timelineRef.current=timeline
    timeline.on('select',({items:selectedIds})=>{const found=eventData.find(event=>event.id===String(selectedIds[0]));setSelected(found??null)})
    timeline.on('click',({what})=>{if(what==='background')setSelected(null)})
    return()=>{timeline.destroy();timelineRef.current=null}
  },[visible])
  const fitAll=()=>timelineRef.current?.fit({animation:{duration:350,easingFunction:'easeInOutQuad'}})
  return <section className="timeline-page"><div className="timeline-heading"><div><Link to="/" className="back-link"><ArrowLeft size={14}/> ARCHIVE INDEX</Link><p className="eyebrow"><span className="eyebrow-line"/> STUDY 02 · CHRONOLOGY</p><h1>THE STORY<br/>IN TIME<span className="hero-period">.</span></h1><p className="timeline-intro">Two series. One interwoven chronology. Events are arranged by when they happen in the story.</p></div><div className="timeline-range"><CalendarDays size={18}/><span>STORY YEARS</span><b>2002 <i/> 2011</b></div></div>
    <div className="spoiler-warning"><AlertTriangle size={17}/><div><strong>SPOILER WARNING</strong><p>Major plot events are hidden. Turn on full timeline to reveal the complete story, including the Gene years after Breaking Bad.</p></div><label className="spoiler-toggle"><input type="checkbox" checked={spoilers} onChange={e=>{setSpoilers(e.target.checked);setSelected(null)}}/><span/><b>{spoilers?'FULL STORY ON':'HIDE SPOILERS'}</b></label></div>
    <div className="timeline-controls"><label className="timeline-search"><Search size={14}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="SEARCH EVENT"/><button onClick={()=>setQuery('')} aria-label="Clear search"><X size={13}/></button></label><label className="timeline-filter">SERIES<select value={series} onChange={e=>{setSeries(e.target.value);setSelected(null)}}><option value="all">Both series</option><option value="breaking-bad">Breaking Bad</option><option value="better-call-saul">Better Call Saul</option></select></label><label className="timeline-filter">CHARACTER<select value={person} onChange={e=>{setPerson(e.target.value);setSelected(null)}}><option value="all">All characters</option>{people.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label><span className="timeline-result-count">{visible.length} EVENTS</span><button className="icon-button" onClick={fitAll} aria-label="Fit all events"><Maximize2 size={14}/></button></div>
    <div className="timeline-shell"><div ref={containerRef} className="vis-timeline-container"/><div className="timeline-lane-legend"><span><i className="lane-swatch bcs-swatch"/> BETTER CALL SAUL</span><span><i className="lane-swatch bb-swatch"/> BREAKING BAD</span><span className="drag-hint">DRAG TO MOVE · SCROLL TO ZOOM</span></div></div>
    <div className="timeline-footnote"><span>EVENTS ARE APPROXIMATED TO STORY YEARS WHERE AN EXACT DATE IS NOT ESTABLISHED.</span><span>GENE TIMELINE FOLLOWS THE BREAKING BAD FINALE.</span></div>
    {selected&&<div className="event-detail-backdrop" onClick={()=>setSelected(null)}><aside className="event-detail" onClick={e=>e.stopPropagation()}><div className="event-detail-top"><span>CHRONOLOGY FILE / {selected.series==='breaking-bad'?'BB':'BCS'} S{String(selected.season).padStart(2,'0')}E{String(selected.episode).padStart(2,'0')}</span><button onClick={()=>setSelected(null)} aria-label="Close event details"><X size={16}/></button></div><p className={`event-series-label ${selected.series}`}>{seriesName(selected.series)} {selected.tag&&<i>· {selected.tag}</i>}</p><h2>{selected.title}</h2><div className="event-date">{new Date(`${selected.date}T12:00:00`).getFullYear()} <span>·</span> SEASON {selected.season} <span>·</span> EPISODE {selected.episode}</div><div className="person-rule"/><p className="event-summary">{selected.summary}</p><div className="event-people-label">INVOLVED CHARACTERS</div><div className="event-people">{selected.characters.map(id=><span key={id}>{characterName(id)}</span>)}</div><div className="event-detail-note">DATES REPRESENT IN-STORY CHRONOLOGY. SOME PLACEMENTS ARE APPROXIMATE.</div></aside></div>}
  </section>
}
