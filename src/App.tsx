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
  return <div className={\`exercise-guide guide-\${pose} \${compact ? 'compact' : ''}\`} role="img" aria-label={\`Ilustración animada de cómo realizar \${exercise.name}\`}>
    <div className="guide-label"><span>GUÍA DE MOVIMIENTO</span><i><span className="guide-live-dot"/> MOVIMIENTO</i></div>
    <svg viewBox="0 0 340 190" aria-hidden="true">
      <defs>
        <linearGradient id="personFill" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#c4caff"/><stop offset="1" stopColor="#7785f5"/></linearGradient>
        <linearGradient id="skinFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffd9c2"/><stop offset="1" stopColor="#dba88f"/></linearGradient>
        <radialGradient id="sceneGlow"><stop stopColor="#6677ff" stopOpacity=".22"/><stop offset="1" stopColor="#6677ff" stopOpacity="0"/></radialGradient>
      </defs>
      <ellipse cx="170" cy="155" rx="132" ry="20" fill="url(#sceneGlow)"/>
      <path className="guide-floor" d="M24 158H316"/>
      {pose === 'wall-sit' && <>
        <path className="guide-wall" d="M83 24V158"/>
        <path className="guide-body" d="M126 62 Q119 80 123 103 L163 115"/>
        <path className="guide-limb" d="M123 101L174 105L220 105L220 150"/>
        <path className="guide-limb" d="M220 150L204 150M220 150L236 150"/>
        <path className="guide-limb" d="M130 73L106 94L108 115"/>
        <circle className="guide-joint" cx="123" cy="102" r="6"/><circle className="guide-joint" cx="174" cy="105" r="6"/>
        <circle className="guide-head" cx="130" cy="45" r="13"/>
        <path className="guide-hair" d="M118 43Q119 27 134 31Q145 34 143 45" />
        <path className="guide-limb" d="M108 115L102 119"/>
        <path className="guide-foot" d="M207 150H237"/>
      </>}
      {pose === 'plank' && <>
        <path className="guide-body" d="M85 91Q112 82 143 86L218 94"/>
        <circle className="guide-head" cx="70" cy="87" r="12"/>
        <path className="guide-hair" d="M59 82Q64 69 78 75"/>
        <path className="guide-limb" d="M111 89L91 128L80 151M128 88L110 128L101 151"/>
        <path className="guide-limb" d="M214 94L246 125L274 151M226 95L258 126L289 151"/>
        <circle className="guide-joint" cx="91" cy="128" r="5"/><circle className="guide-joint" cx="246" cy="125" r="5"/>
        <path className="guide-foot" d="M72 151H91M272 151H295"/>
        <path className="guide-accent" d="M99 68H222"/>
      </>}
      {pose === 'glute-bridge' && <>
        <circle className="guide-head" cx="57" cy="130" r="12"/>
        <path className="guide-hair" d="M47 124Q49 112 62 117"/>
        <path className="guide-body" d="M70 132L119 130Q143 128 165 103Q182 88 205 103L244 130"/>
        <path className="guide-limb" d="M244 130L259 153L285 153M204 104L218 133L216 153"/>
        <path className="guide-foot" d="M257 153H288M207 153H226"/>
        <circle className="guide-joint" cx="165" cy="103" r="6"/>
        <path className="guide-accent" d="M151 88Q169 69 188 83"/>
      </>}
      {pose === 'chest-press' && <>
        <circle className="guide-head" cx="170" cy="34" r="13"/>
        <path className="guide-hair" d="M158 31Q161 17 174 21Q183 23 183 34"/>
        <path className="guide-body" d="M170 49L170 111"/>
        <path className="guide-limb" d="M170 64L139 76L160 88L170 81L180 88L201 76L170 64"/>
        <path className="guide-limb" d="M170 111L150 151M170 111L190 151"/>
        <circle className="guide-joint" cx="139" cy="76" r="5"/><circle className="guide-joint" cx="201" cy="76" r="5"/>
        <path className="guide-accent" d="M157 88L170 94L183 88"/>
        <path className="guide-foot" d="M138 153H157M183 153H202"/>
      </>}
      {pose === 'biceps-hold' && <>
        <circle className="guide-head" cx="170" cy="34" r="13"/>
        <path className="guide-hair" d="M158 31Q161 17 174 21Q183 23 183 34"/>
        <path className="guide-body" d="M170 49L170 112"/>
        <path className="guide-limb" d="M170 64L139 79L139 49L153 43M170 64L201 79L201 49L187 43"/>
        <circle className="guide-joint" cx="139" cy="79" r="6"/><circle className="guide-joint" cx="201" cy="79" r="6"/>
        <path className="guide-limb" d="M139 49L145 40M201 49L195 40"/>
        <path className="guide-limb" d="M170 112L150 151M170 112L190 151"/>
        <path className="guide-accent" d="M119 45Q128 32 143 35M221 45Q212 32 197 35"/>
        <path className="guide-foot" d="M138 153H157M183 153H202"/>
      </>}
      {pose === 'bird-dog' && <>
        <circle className="guide-head" cx="86" cy="76" r="11"/>
        <path className="guide-hair" d="M77 70Q83 59 94 67"/>
        <path className="guide-body" d="M99 83Q150 77 205 84"/>
        <path className="guide-limb" d="M123 82L109 126L87 151M191 84L205 126L225 151"/>
        <path className="guide-limb guide-moving-arm" d="M113 82L72 53L37 53"/>
        <path className="guide-limb guide-moving-leg" d="M205 84L250 55L293 55"/>
        <circle className="guide-joint" cx="109" cy="126" r="5"/><circle className="guide-joint" cx="205" cy="126" r="5"/>
        <path className="guide-foot" d="M76 151H96M216 151H236"/>
        <path className="guide-accent" d="M35 40H70M270 42H300"/>
      </>}
    </svg>
    <p>{pose === 'wall-sit' ? 'Espalda apoyada, muslos casi paralelos al suelo.' : pose === 'plank' ? 'Mantén cabeza, espalda y cadera alineadas.' : pose === 'glute-bridge' ? 'Eleva la pelvis formando una línea entre hombros y rodillas.' : pose === 'chest-press' ? 'Presiona las palmas frente al pecho sin elevar hombros.' : pose === 'biceps-hold' ? 'Mantén los codos flexionados y pegados al cuerpo.' : 'Extiende brazo y pierna opuestos sin girar la cadera.'}</p>
  </div>
}
function Stat({icon,value,label}:{icon:ReactNode,value:string,label:string}) { return <div className="stat-card"><span className="stat-icon">{icon}</span><strong>{value}</strong><small>{label}</small></div> }
function NavIcon({tab}:{tab:Tab}) { const props={size:19,strokeWidth:2}; return tab==='home'?<Home {...props}/>:tab==='exercises'?<Dumbbell {...props}/>:tab==='train'?<Timer {...props}/>:tab==='progress'?<BarChart3 {...props}/>:<CircleUserRound {...props}/> }
