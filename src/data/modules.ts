import type { LucideIcon } from 'lucide-react'
import { Clock3, Fingerprint, MapPinned, Network, BookOpenText, ChartNoAxesCombined, ScrollText } from 'lucide-react'

export type ModuleInfo = { title: string; path: string; index: string; description: string; icon: LucideIcon; accent: string }
export const modules: ModuleInfo[] = [
  { title: 'Character Network', path: '/characters', index: '01', description: 'Trace alliances, conflicts, and the connections that reshape the cast.', icon: Network, accent: 'acid' },
  { title: 'Timeline', path: '/timeline', index: '02', description: 'Move through the events that connect two stories and one world.', icon: Clock3, accent: 'sand' },
  { title: 'Identity Lab', path: '/identity', index: '03', description: 'Study aliases, transformations, and the selves characters perform.', icon: Fingerprint, accent: 'acid' },
  { title: 'Geographic Map', path: '/map', index: '04', description: 'Locate the streets, deserts, and rooms of the Albuquerque story.', icon: MapPinned, accent: 'sand' },
  { title: 'Text Explorer', path: '/texts', index: '05', description: 'Search the language, motifs, and recurring phrases of the series.', icon: BookOpenText, accent: 'acid' },
  { title: 'Research Insights', path: '/insights', index: '06', description: 'Explore patterns across characters, episodes, and narrative arcs.', icon: ChartNoAxesCombined, accent: 'sand' },
  { title: 'Methodology', path: '/methodology', index: '07', description: 'Read how the archive is assembled, annotated, and interpreted.', icon: ScrollText, accent: 'acid' },
]
