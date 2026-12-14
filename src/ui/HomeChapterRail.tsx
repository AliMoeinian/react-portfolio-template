import React, {useLayoutEffect, useState} from 'react';
import {AnimatePresence, motion, useReducedMotion} from 'motion/react';
import projects from '../data/ProjectsData.json';
import Icon from './Icon';
import {Link} from './router';
import {asset, destinations} from './shared';
import {useChapterRail} from './useChapterRail';

const initialChapter = 2;
const covers:Record<string,string> = {
  '/skills':'chapter-skills', '/projects':'chapter-projects',
  '/journey':'chapter-career', '/education':'chapter-education',
  '/teaching':'chapter-teaching', '/talks':'chapter-talks', '/articles':'chapter-articles',
  '/publications':'chapter-books', '/achievements':'chapter-achievements',
  '/contact':'chapter-contact'
};

function positionCards(rail: HTMLDivElement) {
  const items = Array.from(rail.children) as HTMLElement[];
  if (items.length < 2) return;
  const spacing = items[1].offsetLeft - items[0].offsetLeft;
  if (!spacing) return;
  const center = rail.scrollLeft + rail.clientWidth / 2;
  const positions = items.map(item => (item.offsetLeft + item.offsetWidth / 2 - center) / spacing);
  items.forEach((item, index) => {
    const offset = Math.min(3, Math.max(-3, positions[index]));
    item.style.setProperty('--arc-rise', String(offset ** 2));
    item.style.setProperty('--arc-turn', String(offset));
  });
}

export default function HomeChapterRail() {
  const [open,setOpen]=useState(false);
  const reducedMotion=useReducedMotion();
  return <div className="chapter-disclosure">
    <button className="chapter-launch" type="button" onClick={()=>setOpen(current=>!current)} aria-expanded={open} aria-controls="home-chapter-wheel">
      <Icon name={open?'close':'layers'}/><span>{open?'Close chapters':'Explore chapters'}</span>
    </button>
    <div id="home-chapter-wheel" aria-hidden={!open}>
      <AnimatePresence>
        {open && <motion.div key="chapters" initial={false} animate={{height:'auto', opacity:1, y:0}}
          exit={{height:0, opacity:0, y:reducedMotion?0:12}}
          transition={{duration:reducedMotion?0:.28, ease:'easeInOut'}} style={{overflow:'clip'}}>
          <ChapterWheel/>
        </motion.div>}
      </AnimatePresence>
    </div>
  </div>;
}

function ChapterWheel() {
  const {track,selected,select,step,sync} = useChapterRail(destinations.length,initialChapter);
  useLayoutEffect(()=>{
    select(initialChapter);
    const rail = track.current;
    if (!rail) return;
    positionCards(rail);
    const resize = new ResizeObserver(() => positionCards(rail));
    resize.observe(rail);
    track.current?.parentElement?.scrollIntoView({
      block:'nearest',
      behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'
    });
    return () => resize.disconnect();
  },[select,track]);

  return <nav className="home-chapter-rail" aria-label="Explore portfolio chapters">
    <div className="home-chapter-track" ref={track} onScroll={event=>{positionCards(event.currentTarget);sync();}}>
      {destinations.map((entry,index)=><div key={entry.path} className="home-chapter-slot"><Link to={entry.path}
        className={`home-chapter-card cover-tile ${index===selected?'home-chapter-current':''}`}
        onFocus={event=>{if (event.currentTarget.matches(':focus-visible')) select(index);}} onKeyDown={event=>{
          if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
          event.preventDefault();
          const next = event.key==='ArrowRight' ? index+1 : index-1;
          const link = track.current?.children[next]?.querySelector('a');
          if (link) {select(next);link.focus({preventScroll:true});}
        }}>
        {covers[entry.path]
          ? <img className="cover-tile-art" alt="" src={asset(covers[entry.path])} loading="lazy"/>
          : <span className={`home-chapter-symbol home-chapter-symbol--${entry.tone}`} aria-hidden="true"><Icon name={entry.icon}/></span>}
        <div className="home-chapter-card-copy cover-tile-copy">
          <h3>{entry.title} <Icon name="diagonal"/></h3><p>{entry.text}</p>
          {entry.path==='/projects'&&<small>{projects.length} projects to explore</small>}
        </div>
      </Link></div>)}
    </div>
    <div className="dial-controls home-chapter-controls">
      <button onClick={()=>step(-1)} disabled={selected===0} aria-label="Previous chapter">←</button>
      <span aria-live="polite">{selected+1} / {destinations.length}</span>
      <button onClick={()=>step(1)} disabled={selected===destinations.length-1} aria-label="Next chapter">→</button>
    </div>
  </nav>;
}
