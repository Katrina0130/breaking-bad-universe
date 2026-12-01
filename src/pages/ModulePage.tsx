import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { modules } from '../data/modules'

export default function ModulePage() {
  const { slug = '' } = useParams()
  const current = modules.find(item => item.path.slice(1) === slug)
  if (!current) return <section className="module-page"><p className="eyebrow">404 / OUTSIDE THE ARCHIVE</p><h1>FILE NOT FOUND<span className="hero-period">.</span></h1><Link className="text-link" to="/">RETURN TO ARCHIVE <ArrowRight size={14}/></Link></section>
  const Icon = current.icon
  return <section className="module-page"><Link to="/" className="back-link"><ArrowLeft size={14}/> ARCHIVE INDEX</Link><div className="module-page-index">STUDY {current.index} / 07</div><div className="module-page-title"><Icon size={28} strokeWidth={1.3}/><p className="eyebrow">FIELD STUDY · THE BREAKING BAD UNIVERSE</p><h1>{current.title}<span className="hero-period">.</span></h1><p>{current.description}</p></div><div className="viz-placeholder"><span>DATA VISUALIZATION / {current.title.toUpperCase()}</span><div className="viz-crosshair">+</div><small>COLLECTION DATA AND INTERACTIVE STUDY TO FOLLOW</small></div><Link to={modules[(modules.indexOf(current)+1)%modules.length].path} className="next-study">NEXT STUDY <ArrowRight size={14}/></Link></section>
}
