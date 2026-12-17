import { NavLink, Outlet } from 'react-router-dom'
import { Atom, ArrowUpRight, Music2, X } from 'lucide-react'
import { useState, useRef } from 'react'
import { modules } from '../data/modules'

export default function SiteLayout() {
  const [musicOpen, setMusicOpen] = useState(false)
  const audioRef = useRef<HTMLAudioElement>(null)
  const toggleMusic = () => {
    const nextState = !musicOpen
    setMusicOpen(nextState)
    if (nextState && audioRef.current) audioRef.current.play()
    else if (audioRef.current) { audioRef.current.pause(); audioRef.current.currentTime = 0 }
  }

  return <div className="min-h-screen bg-archive text-paper">
    <header className="site-header">
      <NavLink to="/" className="brand"><span className="brand-mark"><Atom size={19}/></span><span>BBU<span className="brand-period">.</span></span></NavLink>
      <nav className="main-nav" aria-label="Main navigation"><NavLink to="/" end className={({isActive}) => `nav-link ${isActive ? 'active' : ''}`}>Archive</NavLink>{modules.map(item=><NavLink key={item.path} to={item.path} className={({isActive}) => `nav-link ${isActive ? 'active' : ''}`}>{item.title}</NavLink>)}</nav>
      <a className="header-note" href="#about">A DIGITAL HUMANITIES PROJECT <ArrowUpRight size={13}/></a>
    </header>
    <main><Outlet/></main>
    <footer className="site-footer"><span>THE BREAKING BAD UNIVERSE</span><span>AN INTERACTIVE DIGITAL ARCHIVE <i>·</i> 2026</span></footer>
    <aside className="music-dock" aria-label="Background music player">
      {musicOpen&&<div className="music-panel"><div className="music-panel-head"><span><Music2 size={14}/> ARCHIVE SOUNDTRACK</span><button onClick={()=>{setMusicOpen(false);audioRef.current?.pause();if(audioRef.current)audioRef.current.currentTime=0}} aria-label="Stop music and close player"><X size={14}/></button></div><audio ref={audioRef} src="/baby-blue.mp3" controls/><a href="https://www.youtube.com/watch?v=33oAuvbRg-c" target="_blank" rel="noreferrer">Badfinger · Baby Blue (Remastered 2010) ↗</a></div>}
      <button className={`music-toggle ${musicOpen?'playing':''}`} onClick={toggleMusic} aria-pressed={musicOpen}><Music2 size={15}/><span>{musicOpen?'MUSIC ON':'MUSIC OFF'}</span><i/></button>
    </aside>
  </div>
}
