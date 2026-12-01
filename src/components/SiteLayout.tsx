import { NavLink, Outlet } from 'react-router-dom'
import { Atom, ArrowUpRight } from 'lucide-react'
import { modules } from '../data/modules'

export default function SiteLayout() {
  return <div className="min-h-screen bg-archive text-paper"><header className="site-header"><NavLink to="/" className="brand"><span className="brand-mark"><Atom size={19}/></span><span>BBU<span className="brand-period">.</span></span></NavLink><nav className="main-nav" aria-label="Main navigation"><NavLink to="/" end className={({isActive}) => `nav-link ${isActive ? 'active' : ''}`}>Archive</NavLink>{modules.map(item=><NavLink key={item.path} to={item.path} className={({isActive}) => `nav-link ${isActive ? 'active' : ''}`}>{item.title}</NavLink>)}</nav><a className="header-note" href="#about">A DIGITAL HUMANITIES PROJECT <ArrowUpRight size={13}/></a></header><main><Outlet/></main><footer className="site-footer"><span>THE BREAKING BAD UNIVERSE</span><span>AN INTERACTIVE DIGITAL ARCHIVE <i>·</i> 2026</span></footer></div>
}
