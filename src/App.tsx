import { useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { Activity, BarChart3, CalendarDays, Check, ChevronRight, CircleUserRound, Clock3, Dumbbell, Flame, Home, Languages, Pause, Play, RotateCcw, Timer, X } from 'lucide-react'

type Tab = 'home' | 'exercises' | 'train' | 'progress' | 'profile'
type Exercise = { id: string; name: string; group: string; duration: number; level: string; description: string }
type Session = { id: string; date: string; seconds: number; exercise: string }
const exercises: Exercise[] = [
  { id:'wall-sit', name:'Wall Sit', group:'Piernas', duration:30, level:'Principiante', description:'Mantén la espalda apoyada en la pared y las rodillas en una posición cómoda.' },
  { id:'plank', name:'Plank', group:'Core', duration:20, level:'Intermedio', description:'Mantén el tronco alineado y respira de forma continua.' },
  { id:'glute-bridge', name:'Glute Bridge Hold', group:'Glúteos', duration:25, level:'Principiante', description:'Eleva la pelvis sin arquear excesivamente la zona lumbar.' },
  { id:'chest-press', name:'Isometric Chest Press', group:'Pecho', duration:15, level:'Principiante', description:'Presiona las palmas entre sí con intensidad controlada.' },
  { id:'biceps-hold', name:'Biceps Hold', group:'Brazos', duration:20, level:'Principiante', description:'Mantén una flexión cómoda del codo sin contener la respiración.' },
  { id:'bird-dog', name:'Bird Dog Hold', group:'Core / Espalda', duration:15, level:'Principiante', description:'Extiende brazo y pierna contrarios manteniendo estable el tronco.' },
]
const nav: { id: Tab; label: string; en: string }[] = [
  { id:'home',label:'Inicio',en:'Home' },{ id:'exercises',label:'Ejercicios',en:'Exercises' },
  { id:'train',label:'Entrenar',en:'Train' },{ id:'progress',label:'Progreso',en:'Progress' },
  { id:'profile',label:'Perfil',en:'Profile' },
]
function readSessions(): Session[] { try { return JSON.parse(localStorage.getItem('iso-train:sessions') || '[]') as Session[] } catch { return [] } }

export default function App() {
  const [tab,setTab] = useState<Tab>('home')
  const [lang,setLang] = useState<'es'|'en'>(() => localStorage.getItem('iso-train:lang') === 'en' ? 'en' : 'es')
  const [query,setQuery] = useState('')
  const [selected,setSelected] = useState<Exercise>(exercises[0])
  const [seconds,setSeconds] = useState(exercises[0].duration)
  const [running,setRunning] = useState(false)
  const [finished,setFinished] = useState(false)
  const [sessions,setSessions] = useState<Session[]>(readSessions)
  const t = (es:string,en:string) => lang === 'es' ? es : en
  const filtered = useMemo(() => exercises.filter(x => (x.name+' '+x.group).toLowerCase().includes(query.toLowerCase())),[query])

  useEffect(() => { localStorage.setItem('iso-train:lang',lang) },[lang])
  useEffect(() => {
    if (!running) return
    const timer = window.setInterval(() => setSeconds(current => {
      if (current <= 1) { setRunning(false); setFinished(true); return 0 }
      return current - 1
    }),1000)
    return () => window.clearInterval(timer)
  },[running])

  const begin = (exercise: Exercise) => { setSelected(exercise);setSeconds(exercise.duration);setFinished(false);setRunning(false);setTab('train') }
  const saveSession = () => {
    const next = [{id:crypto.randomUUID(),date:new Date().toISOString(),seconds:selected.duration,exercise:selected.name},...sessions]
    setSessions(next);localStorage.setItem('iso-train:sessions',JSON.stringify(next));setFinished(false);setRunning(false);setTab('progress')
  }
  const totalMinutes = Math.round(sessions.reduce((sum,s)=>sum+s.seconds,0)/60)
  const weekStart = new Date()
  weekStart.setHours(0,0,0,0)
  weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7))
  const weeklySessions = sessions.filter(session => new Date(session.date) >= weekStart)

  return <div className="app-shell">
    <header className="topbar"><div className="brand-mark"><span className="brand-symbol">I</span><span>ISO <b>TRAIN</b></span></div><span className="connection"><i/> {t('MODO LOCAL','LOCAL MODE')}</span></header>
    <main>
      {tab==='home' && <div className="page">
        <div className="welcome"><div><p className="eyebrow">ISO TRAIN · {t('TU ACTIVIDAD','YOUR ACTIVITY')}</p><h1>{t('Hola, atleta','Hello, athlete')}</h1><p className="muted">{t('Tu progreso comienza con una sesión.','Your progress starts with one session.')}</p></div><div className="avatar"><CircleUserRound/></div></div>
        <section className="hero-card"><div className="card-top"><span>{t('OBJETIVO SEMANAL','WEEKLY GOAL')}</span><span className="pill">{weeklySessions.length} / 4</span></div><div className="big-number">{weeklySessions.length}<span> / 4</span></div><div className="progress"><i style={{width:Math.min(100,weeklySessions.length/4*100)+'%'}}/></div><p className="subtle">{t('Sesiones completadas esta semana.','Sessions completed this week.')}</p></section>
        <div className="stats"><Stat icon={<Clock3/>} value={totalMinutes+' min'} label={t('Tiempo entrenado','Training time')}/><Stat icon={<Flame/>} value={String(sessions.length)} label={t('Sesiones','Sessions')}/></div>
        <section className="section"><div className="section-heading"><h2>{t('Entrenamiento sugerido','Suggested workout')}</h2><span className="tag">6 MOVES</span></div><div className="routine-card"><div className="routine-art"><Activity size={34}/></div><div className="routine-info"><h3>Full Body Isometric</h3><p>{t('6 ejercicios · sesión inicial','6 exercises · starter session')}</p><button className="primary small" onClick={()=>begin(exercises[0])}><Play size={15} fill="currentColor"/>{t('Iniciar','Start')}</button></div></div></section>
        <section className="section"><div className="section-heading"><h2>{t('Explora ejercicios','Explore exercises')}</h2><button className="text-button" onClick={()=>setTab('exercises')}>{t('Ver todos','See all')} <ChevronRight size={15}/></button></div><p className="muted">{t('Consulta el catálogo y elige un ejercicio para practicar.','Browse the library and choose an exercise to practice.')}</p></section>
      </div>}
      {tab==='exercises' && <div className="page"><p className="eyebrow">LIBRARY</p><h1>{t('Ejercicios','Exercises')}</h1><input className="search" placeholder={t('Buscar ejercicio…','Search exercises…')} value={query} onChange={e=>setQuery(e.target.value)}/><div className="exercise-list">{filtered.map(x=><button className="exercise-item" key={x.id} onClick={()=>setSelected(x)}><span className="exercise-icon"><Dumbbell/></span><span className="exercise-copy"><b>{x.name}</b><small>{x.group} · {x.duration}s · {x.level}</small></span><ChevronRight/></button>)}</div><div className="detail-panel"><button className="close" onClick={()=>setSelected(exercises[0])}><X/></button><h2>{selected.name}</h2><p>{selected.description}</p><ExerciseGuide exercise={selected}/><p className="muted">{t('Duración sugerida','Suggested duration')}: {selected.duration}s</p><button className="primary" onClick={()=>begin(selected)}>{t('Practicar ejercicio','Practice exercise')}</button></div></div>}
      {tab==='train' && <div className="page workout-page"><p className="eyebrow">{t('ENTRENAMIENTO','WORKOUT')}</p><h1>{selected.name}</h1><p className="muted">{selected.description}</p><ExerciseGuide exercise={selected} compact/><div className={'timer-ring '+(finished?'done':'')}><div><strong>{String(Math.floor(seconds/60)).padStart(2,'0')}:{String(seconds%60).padStart(2,'0')}</strong><span>{finished?t('TIEMPO COMPLETADO','TIME COMPLETE'):running?t('MANTENER','HOLD'):t('LISTO','READY')}</span></div></div><div className="timer-actions"><button className="primary" onClick={()=>finished?saveSession():setRunning(!running)}>{finished?<Check size={16}/>:running?<Pause size={16}/>:<Play size={16}/>} {finished?t('Guardar sesión','Save session'):running?t('Pausar','Pause'):t('Iniciar','Start')}</button><button className="secondary" onClick={()=>{setRunning(false);setFinished(false);setSeconds(selected.duration)}}><RotateCcw size={16}/>{t('Reiniciar','Reset')}</button></div><p className="subtle center">{t('Respira continuamente. Detente si sientes dolor, mareo o malestar.','Keep breathing. Stop if you feel pain, dizziness or discomfort.')}</p></div>}
      {tab==='progress' && <div className="page"><p className="eyebrow">YOUR JOURNEY</p><h1>{t('Tu progreso','Your progress')}</h1><div className="stats"><Stat icon={<CalendarDays/>} value={String(sessions.length)} label={t('Sesiones guardadas','Saved sessions')}/><Stat icon={<Timer/>} value={totalMinutes+' min'} label={t('Tiempo total','Total time')}/></div>{sessions.length===0?<section className="hero-card"><h3>{t('Aún no hay actividad','No activity yet')}</h3><p className="subtle">{t('Completa y guarda tu primera sesión para verla aquí.','Complete and save your first session to see it here.')}</p></section>:<section className="section"><h2>{t('Historial','History')}</h2>{sessions.map(s=><div className="history-row" key={s.id}><span className="exercise-icon"><Check/></span><div><b>{s.exercise}</b><small>{new Date(s.date).toLocaleString(lang==='es'?'es-MX':'en-US')} · {s.seconds}s</small></div></div>)}</section>}</div>}
      {tab==='profile' && <div className="page"><p className="eyebrow">SETTINGS</p><h1>{t('Perfil','Profile')}</h1><section className="hero-card"><div className="profile-row"><div className="avatar large"><CircleUserRound/></div><div><h2>{t('Usuario local','Local user')}</h2><p className="subtle">{t('Los datos permanecen en este navegador.','Data stays in this browser.')}</p></div></div></section><section className="section"><h2>{t('Preferencias','Preferences')}</h2><div className="setting-row"><span><Languages/>{t('Idioma','Language')}</span><select value={lang} onChange={e=>setLang(e.target.value as 'es'|'en')}><option value="es">Español</option><option value="en">English</option></select></div><div className="setting-row"><span><Activity/>{t('Almacenamiento','Storage')}</span><b>Google Sheets · {t('pendiente','pending')}</b></div></section></div>}
    </main>
    <nav className="bottom-nav">{nav.map(item=><button key={item.id} className={tab===item.id?'active':''} onClick={()=>setTab(item.id)}><NavIcon tab={item.id}/><span>{t(item.label,item.en)}</span></button>)}</nav>
  </div>
}

function ExerciseGuide({ exercise, compact = false }: { exercise: Exercise; compact?: boolean }) {
  const pose = exercise.id
  return <div className={`exercise-guide guide-${pose} ${compact ? 'compact' : ''}`} role="img" aria-label={`Ilustración animada de cómo realizar ${exercise.name}`}>
    <div className="guide-label"><span>GUÍA DE MOVIMIENTO</span><i>ANIMACIÓN</i></div>
    <svg viewBox="0 0 320 176" aria-hidden="true">
      <defs><linearGradient id="guideGlow" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#9aa5ff"/><stop offset="1" stopColor="#5363db"/></linearGradient></defs>
      <path className="guide-floor" d="M20 148H300"/>
      {pose === 'wall-sit' && <>
        <path className="guide-wall" d="M72 20V148"/>
        <circle className="guide-head" cx="120" cy="40" r="12"/>
        <path className="guide-body" d="M119 54L119 92L151 108L151 137"/>
        <path className="guide-limb" d="M119 64L91 83L91 105M119 92L151 108L183 108L183 137"/>
        <path className="guide-limb" d="M151 137H137M183 137H198"/>
      </>}
      {pose === 'plank' && <>
        <circle className="guide-head" cx="265" cy="83" r="11"/>
        <path className="guide-body" d="M252 88L105 103"/>
        <path className="guide-limb" d="M224 91L212 137M190 95L180 137M105 103L75 137M91 104L61 137"/>
        <path className="guide-limb" d="M212 137H225M180 137H193M75 137H87M61 137H73"/>
      </>}
      {pose === 'glute-bridge' && <>
        <circle className="guide-head" cx="55" cy="116" r="11"/>
        <path className="guide-body" d="M68 117L123 115L177 77L230 111"/>
        <path className="guide-limb" d="M230 111L247 137L265 137M177 77L193 112L193 137"/>
        <path className="guide-limb" d="M247 137H262M193 137H208"/>
      </>}
      {pose === 'chest-press' && <>
        <circle className="guide-head" cx="160" cy="35" r="12"/>
        <path className="guide-body" d="M160 49V111"/>
        <path className="guide-limb" d="M160 65L128 81L160 91L192 81L160 65"/>
        <path className="guide-limb" d="M160 111L140 145M160 111L180 145"/>
        <path className="guide-accent" d="M145 81L160 91L175 81"/>
      </>}
      {pose === 'biceps-hold' && <>
        <circle className="guide-head" cx="160" cy="35" r="12"/>
        <path className="guide-body" d="M160 49V112"/>
        <path className="guide-limb" d="M160 65L124 82L124 59L140 49M160 65L196 82L196 59L180 49"/>
        <path className="guide-limb" d="M160 112L140 145M160 112L180 145"/>
        <path className="guide-accent" d="M124 59Q132 43 140 49M196 59Q188 43 180 49"/>
      </>}
      {pose === 'bird-dog' && <>
        <circle className="guide-head" cx="88" cy="75" r="10"/>
        <path className="guide-body" d="M100 82L205 82"/>
        <path className="guide-limb" d="M122 82L108 128L83 128M188 82L202 128L226 128"/>
        <path className="guide-limb guide-moving-arm" d="M112 84L66 55L35 55"/>
        <path className="guide-limb guide-moving-leg" d="M205 82L252 54L287 54"/>
      </>}
    </svg>
    <p>{pose === 'wall-sit' ? 'Apoya la espalda y flexiona las rodillas.' : pose === 'plank' ? 'Alinea hombros, cadera y tobillos.' : pose === 'glute-bridge' ? 'Eleva la cadera y contrae glúteos.' : pose === 'chest-press' ? 'Junta las palmas y presiona.' : pose === 'biceps-hold' ? 'Flexiona los codos y mantén la tensión.' : 'Extiende brazo y pierna contrarios.'}</p>
  </div>
}

function Stat({icon,value,label}:{icon:ReactNode,value:string,label:string}) { return <div className="stat-card"><span className="stat-icon">{icon}</span><strong>{value}</strong><small>{label}</small></div> }
function NavIcon({tab}:{tab:Tab}) { const props={size:19,strokeWidth:2}; return tab==='home'?<Home {...props}/>:tab==='exercises'?<Dumbbell {...props}/>:tab==='train'?<Timer {...props}/>:tab==='progress'?<BarChart3 {...props}/>:<CircleUserRound {...props}/> }
