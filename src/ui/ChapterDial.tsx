import React, {useEffect, useRef, useState} from 'react';
import Icon from './Icon';
import {Link} from './router';
import {destinations} from './shared';
import {useChapterRail} from './useChapterRail';

const chapters = [{path:'/', title:'Home', icon:'spark', text:'Ali Moeinian'}, ...destinations];
const desktopQuery = '(min-width: 1024px)';
const compactTitles: Record<string,string> = {
  '/skills':'Skills',
  '/projects':'Projects',
  '/journey':'Career',
  '/teaching':'TA',
  '/articles':'Articles',
  '/publications':'Books',
  '/contact':'Contact',
};

export default function ChapterDial({path}:{path:string}) {
  const [desktop, setDesktop] = useState(() => window.matchMedia(desktopQuery).matches);
  useEffect(() => {
    const viewport = window.matchMedia(desktopQuery);
    const update = () => setDesktop(viewport.matches);
    update();
    viewport.addEventListener('change', update);
    return () => viewport.removeEventListener('change', update);
  }, []);
  return desktop ? <DesktopExplore path={path}/> : <MobileChapterDial key={path} path={path}/>;
}

function DesktopExplore({path}:{path:string}) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);

  return <div className="header-explore" data-open={open} onKeyDown={event => {
    if (!open || event.key !== 'Escape') return;
    event.preventDefault();
    setOpen(false);
    trigger.current?.focus();
  }}>
    <button type="button" className="dial-trigger header-explore-trigger" ref={trigger}
      aria-expanded={open} aria-controls="header-explore-nav" onClick={() => setOpen(value => !value)}>
      <Icon name={open ? 'close' : 'menu'}/><span>Explore</span>
    </button>
    <nav id="header-explore-nav" className="header-explore-nav" aria-label="Portfolio chapters" aria-hidden={!open}>
      <div className="header-explore-links">
        {chapters.map((entry,index) => {
          const active = entry.path === path || (entry.path !== '/' && path.startsWith(entry.path + '/'));
          const compact = compactTitles[entry.path];
          return <Link key={entry.path} to={entry.path} className="header-explore-link"
            style={{'--explore-order':chapters.length - 1 - index} as React.CSSProperties}
            tabIndex={open ? undefined : -1} aria-current={active ? 'page' : undefined}>
            <Icon name={entry.icon}/>
            {compact ? <><span className="header-explore-compact">{compact}</span><span className="header-explore-full">{entry.title}</span></> : entry.title}
          </Link>;
        })}
      </div>
    </nav>
  </div>;
}

function MobileChapterDial({path}:{path:string}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const wheelTime = useRef(0);
  const {track, selected, select, step, sync} = useChapterRail(chapters.length);

  function show() {
    const index = Math.max(0, chapters.findIndex(entry => entry.path === path || (entry.path !== '/' && path.startsWith(entry.path + '/'))));
    dialog.current?.showModal();
    setOpen(true);
    select(index);
  }

  return <>
    <button ref={trigger} className="dial-trigger" onClick={show} aria-haspopup="dialog" aria-controls="chapter-dial" aria-expanded={open}>
      <Icon name="menu"/><span>Explore</span>
    </button>
    <dialog id="chapter-dial" className="chapter-dial" ref={dialog} aria-labelledby="dial-title"
      onClose={()=>{setOpen(false); trigger.current?.focus();}}
      onClick={event=>{if (event.target === event.currentTarget) dialog.current?.close();}}>
      <div className="dial-sheet">
        <button className="dial-close" onClick={()=>dialog.current?.close()} aria-label="Close navigation"><Icon name="close"/></button>
        <h2 id="dial-title">Explore the portfolio.</h2>
        <nav aria-label="Portfolio chapters">
          <div className="dial-track" ref={track} onScroll={sync}
            onWheel={event=>{
              if (Math.abs(event.deltaY) <= Math.abs(event.deltaX) || Math.abs(event.deltaY) < 10) return;
              const now = Date.now();
              if (now - wheelTime.current > 280) {wheelTime.current = now; step(Math.sign(event.deltaY));}
            }}>
            {chapters.map((entry,index)=><Link key={entry.path} to={entry.path}
              className={index===selected?'dial-link dial-link-current':'dial-link'}
              aria-current={entry.path===path?'page':undefined} onClick={()=>{dialog.current?.close();}}
              onFocus={event=>{if (event.currentTarget.matches(':focus-visible')) select(index);}}>
              <Icon name={entry.icon}/><strong>{entry.title}</strong><Icon name="diagonal"/>
            </Link>)}
          </div>
          <div className="dial-controls">
            <button onClick={()=>step(-1)} disabled={selected===0} aria-label="Previous chapter">←</button>
            <span aria-live="polite">{selected+1} / {chapters.length}</span>
            <button onClick={()=>step(1)} disabled={selected===chapters.length-1} aria-label="Next chapter">→</button>
          </div>
        </nav>
      </div>
    </dialog>
  </>;
}
