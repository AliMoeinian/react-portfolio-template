import React, {lazy, Suspense, useEffect, useLayoutEffect, useRef, useState} from 'react';
import {Router, Link, useRoute} from './ui/router';
import Icon from './ui/Icon';
import {destinations} from './ui/shared';
import profile from './data/profile.json';
import Home from './pages/Home';
import ChapterDial from './ui/ChapterDial';
import {saveArchiveProgress} from './ui/archiveAccess';
const Explore = lazy(()=>import('./pages/Explore'));
const Projects = lazy(()=>import('./pages/Projects'));
const Journey = lazy(()=>import('./pages/Journey'));
const Talks = lazy(()=>import('./pages/Talks'));
const Library = lazy(()=>import('./pages/Library'));
const Contact = lazy(()=>import('./pages/Contact'));
const Archive = lazy(()=>import('./archive/Archive'));
let homeIntroPlayed = false;

function Shell() {
  const {path} = useRoute();
  const [homePhase,setHomePhase] = useState<'intro'|'reveal'|'ready'>(()=>
    path==='/' && !window.location.hash && !homeIntroPlayed &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'intro' : 'ready');
  const intro = homePhase==='intro';
  const main = useRef<HTMLElement>(null);
  const previousPath = useRef(path);
  const destination = destinations.find(d => path === d.path || path.startsWith(d.path+'/'));
  useEffect(()=>{
    if(homePhase==='ready') return;
    homeIntroPlayed = true;
    if(path!=='/') {
      setHomePhase('ready');
      return;
    }
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const finish = ()=>setHomePhase('ready');
    const key = (event: KeyboardEvent)=>{if(event.key==='Tab' || event.key==='Escape') finish();};
    const timer = window.setTimeout(()=>setHomePhase(intro?'reveal':'ready'),intro?3940:1720);
    window.addEventListener('keydown',key);
    window.addEventListener('hashchange',finish);
    preference.addEventListener('change',finish);
    return ()=>{
      window.clearTimeout(timer);
      window.removeEventListener('keydown',key);
      window.removeEventListener('hashchange',finish);
      preference.removeEventListener('change',finish);
    };
  },[homePhase,intro,path]);
  useLayoutEffect(()=>{
    if (previousPath.current === path) return;
    previousPath.current = path;
    window.scrollTo({top:0, behavior:'instant' as ScrollBehavior});
    main.current?.focus({preventScroll:true});
  },[path]);
  useEffect(()=> {
    document.title = path === '/' ? `${profile.name} — AI & Applied Intelligence` : `${destination?.title || 'Page not found'} — ${profile.name}`;
    const description = destination ? `${destination.title} — ${destination.text}. ${profile.name}, ${profile.role}.` : `${profile.name}. ${profile.role}. ${profile.opening.description}`;
    document.querySelector('meta[name="description"]')?.setAttribute('content', description);
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', document.title);
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', description);
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', `https://alimoeinian.top${path === '/' ? '/' : path}`);
    document.querySelector('meta[property="og:url"]')?.setAttribute('content', `https://alimoeinian.top${path}`);
  },[path,destination]);
  let page: React.ReactNode;
  if(path==='/') page=<Home intro={intro}/>;
  else if(path==='/skills') page=<Explore/>;
  else if(path==='/projects' || path.startsWith('/projects/')) page=<Projects key={path}/>;
  else if(path==='/journey' || path==='/education' || path==='/teaching') page=<Journey key={path} page={path}/>;
  else if(path==='/talks') page=<Talks/>;
  else if(['/articles','/publications','/achievements'].includes(path)) page=<Library key={path} page={path}/>;
  else if(path==='/contact') page=<Contact/>;
  else page=<section className="empty-state glass"><span className="eyebrow">404 / A SMALL DETOUR</span><h1>This path is still unexplored.</h1><Link to="/" className="button primary">Back to home <Icon name="arrow"/></Link></section>;
  return <div className={`site-shell editorial-shell ${path==='/'?'editorial-home':''}`}
    data-home-intro={path==='/' && intro ? true : undefined}
    data-home-reveal={path==='/' && homePhase==='reveal' ? true : undefined}>
    <a className="skip-link" href="#main-content">Skip to content</a>
    <header className="site-header">
      <div className="header-actions"><ChapterDial path={path}/></div>
    </header>
    <main ref={main} id="main-content" tabIndex={-1} className={path==='/'?'home-main':'page-main'}><Suspense fallback={<div className="loading-state" role="status">Opening this chapter…</div>}>{page}</Suspense></main>
    <footer className="site-footer">
      <Link to="/" className="footer-name"><strong className="footer-signature">{profile.name}</strong><span>Curiosity, made tangible.</span></Link>
      <p>© {new Date().getFullYear()} · Built with care & ChatGPT.<br/>Cover art with ChatGPT.</p>
    </footer>
  </div>;
}
function SiteRoutes(){
  const {path}=useRoute();
  const previousPath=useRef(path);
  useEffect(()=>{
    if(previousPath.current.startsWith('/unlisted')&&!path.startsWith('/unlisted')) saveArchiveProgress({discovered:false,sequence:0,unlocked:false});
    previousPath.current=path;
  },[path]);
  return path==='/unlisted'||path.startsWith('/unlisted/')
    ? <Suspense fallback={<div style={{minHeight:'100vh',background:'#101614',color:'#c2d9ca',display:'grid',placeItems:'center'}} role="status">Following the signal…</div>}><Archive/></Suspense>
    : <Shell/>;
}
export default function App(){return <Router><SiteRoutes/></Router>;}
