import React, {useCallback, useEffect, useLayoutEffect, useRef, useState} from 'react';
import {animate} from 'motion/mini';
import {siGithub, siGooglescholar, siOrcid} from 'simple-icons';
import mascot from '../assets/images/ali-voxel-mascot.png';
import PortalLift, {portalDuration, preloadPortal} from './PortalLift';
import Icon from './Icon';
import profile from '../data/profile.json';
import {useRoute} from './router';
import {startArchiveRound} from './archiveAccess';

const greetings = ['Hi! 👋', 'Nice to meet you.', 'Let’s build something!'];
const socials = [...profile.socials, {name:'CV', href:profile.cv, icon:'file'}];
const brandPaths: Record<string,string> = {
  GitHub:siGithub.path,
  // LinkedIn from Simple Icons 13.21.0, before its removal from the package.
  LinkedIn:'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z',
  'Google Scholar':siGooglescholar.path,
  ORCID:siOrcid.path
};

export default function Mascot({intro}:{intro:boolean}) {
  const {navigate} = useRoute();
  const count = useRef(0);
  const [clicks, setClicks] = useState(0);
  const [greeting, setGreeting] = useState(0);
  const [reduced, setReduced] = useState(false);
  const [visible, setVisible] = useState(true);
  const [portalOrigin, setPortalOrigin] = useState<DOMRect>();
  const stage = useRef<HTMLDivElement>(null);
  const avatar = useRef<HTMLDivElement>(null);
  const character = useRef<HTMLButtonElement>(null);
  const head = useRef<HTMLImageElement>(null);
  const wrist = useRef<HTMLImageElement>(null);
  const wave = useRef<ReturnType<typeof animate>>();
  const nod = useRef<ReturnType<typeof animate>>();
  const timer = useRef<number>();
  const entering = clicks === 10;
  const resting = intro || reduced || !visible || entering;

  const playWave = useCallback(()=>{
    const hand = wrist.current;
    const face = head.current;
    if (!hand || !face) return;
    wave.current?.stop();
    nod.current?.stop();
    nod.current = animate(face,{
      transform:[getComputedStyle(face).transform,'rotate(3deg) translateY(0.5%)','rotate(-2deg)','rotate(0deg)']
    },{duration:1.12,times:[0,.28,.62,1],ease:'easeInOut'});
    wave.current = animate(hand,{
      transform:[getComputedStyle(hand).transform,'rotate(-13deg)','rotate(9deg)','rotate(-8deg)','rotate(3deg)','rotate(0deg)']
    },{duration:.87,times:[0,.19,.39,.58,.78,1],ease:'easeInOut'});
  },[]);

  function greet() {
    if (intro || count.current >= 10) return;
    count.current += 1;
    setClicks(count.current);
    setGreeting(index=>(index+1)%greetings.length);
    if (count.current === 7) preloadPortal();
    if (count.current !== 10) {
      if (!resting) playWave();
      return;
    }
    setPortalOrigin(character.current?.getBoundingClientRect());
    timer.current = window.setTimeout(()=>{
      startArchiveRound();
      navigate('/unlisted/gate');
    }, reduced ? 180 : portalDuration);
  }

  useEffect(()=>()=>{
    window.clearTimeout(timer.current);
    wave.current?.stop();
    nod.current?.stop();
  },[]);
  useLayoutEffect(()=>{
    if (!intro || !avatar.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const drop = animate(avatar.current,{
      transform:[
        'translate3d(-16px,-100svh,0) rotate(-12deg)',
        'translate3d(0,0,0) scale(1.07,.94)',
        'translate3d(0,-19px,0) rotate(2deg) scale(.99,1.02)',
        'translate3d(0,0,0) scale(1.025,.975)',
        'translate3d(0,-4px,0) scale(1)',
        'none'
      ],
      opacity:[0,1,1,1,1,1]
    },{
      delay:1.95,duration:1.04,times:[0,.49,.68,.85,.93,1],
      ease:[[.55,.05,.86,.48],'easeOut','easeIn','easeOut','easeIn']
    });
    return ()=>drop.cancel();
  },[intro]);
  useLayoutEffect(()=>{
    if (!resting) return;
    wave.current?.stop();
    nod.current?.stop();
    wrist.current?.style.removeProperty('transform');
    head.current?.style.removeProperty('transform');
  },[resting]);
  useLayoutEffect(()=>{
    if (!entering) return;
    const shell = stage.current?.closest('.editorial-shell');
    shell?.setAttribute('inert','');
    return ()=>shell?.removeAttribute('inert');
  },[entering]);
  useEffect(()=>{
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = ()=>setReduced(media.matches);
    update();
    media.addEventListener('change',update);
    const observer = 'IntersectionObserver' in window
      ? new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting), {threshold:0.1})
      : undefined;
    if (stage.current) observer?.observe(stage.current);
    return ()=>{media.removeEventListener('change',update); observer?.disconnect();};
  },[]);
  useEffect(()=>{
    if (resting) return;
    const interval = window.setInterval(()=>{
      setGreeting(index=>(index+1)%greetings.length);
      playWave();
    },6500);
    return ()=>window.clearInterval(interval);
  },[resting,playWave]);

  return <div className={`folio-mascot ${resting?'folio-mascot-still':''} ${entering?'folio-mascot-entering':''}`} ref={stage}>
    <nav className="folio-socials" aria-label="Find Ali online" aria-hidden={entering || undefined}>
      {socials.map((social,index)=><a key={social.name} className="orbit-tile" href={social.href}
        style={{'--social-index':index} as React.CSSProperties}
        target="_blank" rel="noopener noreferrer" aria-label={social.name} tabIndex={entering?-1:undefined}>
        {brandPaths[social.name]
          ? <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d={brandPaths[social.name]}/></svg>
          : <Icon name={social.icon}/>}
        <span className="orbit-tooltip" aria-hidden="true">{social.name}</span>
      </a>)}
    </nav>
    <div className="folio-avatar" ref={avatar}>
      <span className="folio-greeting" aria-hidden="true">{clicks>=7?'You’re unusually curious…':greetings[greeting]}</span>
      <button ref={character} className="folio-character" aria-label="Say hi to Ali’s character" onClick={greet} disabled={entering}
        onPointerEnter={event=>{if (!resting && event.pointerType==='mouse') playWave();}}>
        <span className="folio-figure-art">
          <img className="folio-figure-body" src={mascot} alt="Ali’s waving voxel character" width="1163" height="1352" draggable={false}/>
          <img className="folio-figure-head" ref={head} src={mascot} alt="" width="1163" height="1352" draggable={false}/>
          <img className="folio-figure-hand" ref={wrist} src={mascot} alt="" width="1163" height="1352" draggable={false}/>
        </span>
      </button>
    </div>
    {entering && !reduced && portalOrigin && <PortalLift origin={portalOrigin}/>}
  </div>;
}
