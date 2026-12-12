import React, {useEffect, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {modes,words,exercises,type Mode,type Exercise} from './content';
import {addDays,dateKey,loadProgress,saveProgress,streak,type Progress} from './progress';
import './styles.css';

type View = 'home'|'collection'|Mode;
type Session = {mode:Mode; items:Exercise[]; index:number; completed:number};
const dailyGoal=5;
const shuffle=<T,>(items:T[])=>{const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const wordExercise=(w:typeof words[number]):Exercise=>({id:w.id,prompt:w.term,answer:w.definition,note:`Everyday equivalent: ${w.plain}. Example: ${w.example}`,word:w.id});
function App(){
 const [progress,setProgress]=useState<Progress>(loadProgress);
 const [view,setView]=useState<View>('home');
 const [session,setSession]=useState<Session|null>(null);
 const [answer,setAnswer]=useState('');const [revealed,setRevealed]=useState(false);
 const [done,setDone]=useState(false);const [search,setSearch]=useState('');
 const [dark,setDark]=useState(()=>{try{return localStorage.getItem('lexify-theme')==='dark';}catch{return false;}});
 useEffect(()=>saveProgress(progress),[progress]);
 useEffect(()=>{document.documentElement.dataset.theme=dark?'dark':'light';try{localStorage.setItem('lexify-theme',dark?'dark':'light');}catch{}},[dark]);
 const due=words.filter(w=>progress.saved[w.id]&&progress.saved[w.id].due<=dateKey());
 const saved=words.filter(w=>progress.saved[w.id]);
 const todayCount=progress.byMode['day:'+dateKey()]||0;
 function resetAnswer(){setAnswer('');setRevealed(false);}
 function start(mode:Mode){let items:Exercise[];
  if(mode==='vocabulary')items=shuffle(words).slice(0,5).map(wordExercise);
  else if(mode==='recall')items=shuffle(due).slice(0,10).map(wordExercise);
  else items=shuffle(exercises[mode]).slice(0,5);
  setSession({mode,items,index:0,completed:0});setDone(false);resetAnswer();setView(mode);
 }
 function navigate(v:View){if(v==='home'||v==='collection'){setView(v);setSession(null);setDone(false);}else start(v);}
 function toggleWord(id:string){setProgress(p=>{const saved={...p.saved};if(saved[id])delete saved[id];else saved[id]={due:dateKey(),interval:0};return {...p,saved};});}
 function advance(known:boolean){if(!session||!revealed||done)return;const item=session.items[session.index];const mode=session.mode;
  setProgress(p=>{const saved={...p.saved};if(mode==='recall'&&item.word&&saved[item.word]){const old=saved[item.word].interval;const interval=known?Math.min(60,Math.max(1,old*2)):0;saved[item.word]={interval,due:addDays(interval)};}
   return {...p,completed:p.completed+1,days:[...new Set([...p.days,dateKey()])],saved,byMode:{...p.byMode,[mode]:(p.byMode[mode]||0)+1,['day:'+dateKey()]:(p.byMode['day:'+dateKey()]||0)+1}};
  });
  if(session.index+1>=session.items.length){setSession({...session,completed:session.completed+1});setDone(true);}else{setSession({...session,index:session.index+1,completed:session.completed+1});resetAnswer();}
 }
 const item=session?.items[session.index];const activeMode=modes.find(m=>m.id===view);
 const pageTitle=view==='home'?'Overview':view==='collection'?'My vocabulary':activeMode?.name;
 return <div className="app-shell">
  <aside className="sidebar"><button className="brand" onClick={()=>navigate('home')}><span className="brand-mark">L<span>.</span></span><span>Lexify<small>Elevate your vocabulary.</small></span></button>
   <nav aria-label="Main navigation"><div className="nav-caption">WORKSPACE</div><button className={view==='home'?'nav active':'nav'} onClick={()=>navigate('home')}><span>⌂</span> Overview</button><button className={view==='collection'?'nav active':'nav'} onClick={()=>navigate('collection')}><span>▤</span> My vocabulary <small>{saved.length}</small></button>
    <div className="nav-caption training-caption">TRAINING</div>{modes.map(m=><button key={m.id} className={view===m.id?'nav active':'nav'} onClick={()=>navigate(m.id)}><span>{m.icon}</span>{m.name}{m.id==='recall'&&due.length>0&&<small>{due.length}</small>}</button>)}
   </nav><div className="sidebar-bottom"><button className="theme-toggle" onClick={()=>setDark(!dark)}>{dark?'☀ Light mode':'☾ Dark mode'}</button><div className="guest"><span className="avatar">G</span><div><b>Guest workspace</b><small>Progress saved on this device</small></div></div></div>
  </aside>
  <main><header className="topbar"><div><span className="crumb">Lexify / </span>{pageTitle}</div><span className="streak">{streak(progress.days)} day streak <span>✦</span></span></header>
  <div className="content">
   {view==='home'&&<><section className="hero"><div className="eyebrow">YOUR LANGUAGE, ELEVATED</div><h1>Find the right words.</h1><p>Build a more articulate, precise and confident command of English — one expression at a time.</p><button className="primary hero-button" onClick={()=>start('elevate')}>Start practicing <span>→</span></button><div className="hero-art" aria-hidden="true">Aa<span>↗</span></div></section>
    <section className="stats" aria-label="Progress"><div className="stat"><div>Exercises completed</div><strong>{progress.completed}</strong><small>Across all training modes</small></div><div className="stat"><div>Words collected</div><strong>{saved.length}</strong><small>Your personal vocabulary</small></div><div className="stat"><div>Ready to review</div><strong>{due.length}</strong><small>Saved words due today</small></div><div className="stat"><div>Daily goal</div><strong>{todayCount}<em> / {dailyGoal}</em></strong><div className="meter"><div style={{width:`${Math.min(100,todayCount/dailyGoal*100)}%`}}/></div></div></section>
    <div className="section-heading"><div><h2>Training modes</h2><p>Choose the skill you want to improve.</p></div><span>05 MODES</span></div><div className="mode-grid">{modes.map(m=><button className="mode-card" key={m.id} onClick={()=>start(m.id)}><div className="mode-top"><span className={'mode-icon '+m.id}>{m.icon}</span><span className="mode-arrow">↗</span></div><h3>{m.name}</h3><p>{m.description}</p><small>{m.id==='recall'?`${due.length} words due`:m.tag}</small></button>)}</div></>}
   {view==='collection'&&<><div className="page-heading"><div className="eyebrow">YOUR COLLECTION</div><h1>My vocabulary</h1><p>Save useful words as you practice and revisit them with Recall.</p></div><input className="search" aria-label="Search saved words" placeholder="Search your vocabulary…" value={search} onChange={e=>setSearch(e.target.value)}/><div className="word-grid">{saved.filter(w=>(w.term+' '+w.definition).toLowerCase().includes(search.toLowerCase())).map(w=><article className="word-card" key={w.id}><div className="word-heading"><h3>{w.term}</h3><button className="text-button" onClick={()=>toggleWord(w.id)}>Remove</button></div><small>{w.kind} · {progress.saved[w.id].due<=dateKey()?'Due now':`Review ${progress.saved[w.id].due}`}</small><p>{w.definition}</p><blockquote>{w.example}</blockquote></article>)}</div>{saved.length===0?<div className="empty"><h2>No words saved yet</h2><p>Discover new vocabulary and save the expressions you want to remember.</p><button className="primary" onClick={()=>start('vocabulary')}>Explore vocabulary →</button></div>:saved.filter(w=>(w.term+' '+w.definition).toLowerCase().includes(search.toLowerCase())).length===0?<p className="muted">No matching words.</p>:null}</>}
   {session&&activeMode&&<><div className="page-heading"><div className="eyebrow">{activeMode.tag.toUpperCase()}</div><h1>{activeMode.name}</h1><p>{activeMode.description}</p></div>
    {done?<div className="exercise-card complete"><span className="mode-icon elevate">✓</span><h2>Session complete.</h2><p>You practiced {session.completed} {session.mode==='recall'?'words':'exercises'}. Keep showing up, one expression at a time.</p><button className="primary" onClick={()=>start(session.mode)}>Practice again</button><button className="secondary" onClick={()=>navigate('home')}>Back to overview</button></div>:!item?<div className="empty"><h2>You're all caught up.</h2><p>Save new words during practice, or return when your next reviews are due.</p><button className="primary" onClick={()=>start('vocabulary')}>Explore vocabulary →</button></div>:<div className="exercise-card"><div className="exercise-meta"><span>EXERCISE {session.index+1} OF {session.items.length}</span><span>Self-guided practice</span></div><div className="meter exercise-meter"><div style={{width:`${session.index/session.items.length*100}%`}}/></div><p className="instruction">{activeMode.instruction}</p><h2 className="prompt">{item.prompt}</h2><label htmlFor="response">Your answer <small>(optional for self-review)</small></label><textarea id="response" placeholder="Write your answer here…" rows={4} value={answer} onChange={e=>setAnswer(e.target.value)} readOnly={revealed}/>
      {!revealed?<div className="exercise-actions"><button className="primary" onClick={()=>setRevealed(true)}>Reveal example →</button><button className="text-button" onClick={()=>navigate('home')}>End session</button></div>:<><div className="example"><div className="eyebrow">{session.mode==='vocabulary'||session.mode==='recall'?'MEANING':'EXAMPLE ANSWER'}</div><h3>{item.answer}</h3><p>{item.note}</p>{item.word&&session.mode!=='recall'&&<button className="secondary small" onClick={()=>toggleWord(item.word!)}>{progress.saved[item.word]?'✓ Saved — remove':'+ Save word'}</button>}</div><p className="muted">{session.mode==='recall'?'How well did you remember the meaning?':'Compare your response with the example. There may be other valid answers; this version does not automatically grade them.'}</p><div className="exercise-actions"><button className="secondary" onClick={()=>advance(false)}>{session.mode==='recall'?'Review again':'Needs practice'}</button><button className="primary" onClick={()=>advance(true)}>{session.mode==='recall'?'Remembered':'Understood'} →</button></div></>}
     </div>}
   </>}
   <footer>Lexify <span>·</span> Elevate your vocabulary. <span>·</span> Version 0.1</footer>
  </div></main>
 </div>;
}
createRoot(document.getElementById('root')!).render(<React.StrictMode><App/></React.StrictMode>);
