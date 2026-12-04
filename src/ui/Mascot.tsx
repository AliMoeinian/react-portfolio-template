import React, {useCallback, useEffect, useLayoutEffect, useRef, useState} from 'react';
import {animate} from 'motion/mini';
import {siGithub, siGooglescholar, siOrcid} from 'simple-icons';
import mascot from '../assets/images/ali-voxel-mascot.png';
import scientist from '../assets/images/portal-scientist.webp';
import vortex from '../assets/images/portal-vortex.webp';
import Icon from './Icon';
import profile from '../data/profile.json';
import {useRoute} from './router';
import {saveArchiveProgress} from './archiveAccess';

const greetings = ['Hi! 👋', 'Nice to meet you.', 'Let’s build something!'];
const socials = [...profile.socials, {name:'CV', href:profile.cv, icon:'file'}];
const portalDuration = 4580;
const portalSparks = [0, 1, 2, 3, 4, 5, 6];
const brandPaths: Record<string,string> = {
  GitHub:siGithub.path,
  // LinkedIn from Simple Icons 13.21.0, before its removal from the package.
  LinkedIn:'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z',
  'Google Scholar':siGooglescholar.path,
  ORCID:siOrcid.path
};

function portalEntryFrames(figure: HTMLButtonElement, opening: DOMRect): Keyframe[] {
  const avatar = figure.parentElement!.getBoundingClientRect();
  const x = opening.left + opening.width / 2 - avatar.left - figure.offsetLeft - figure.offsetWidth / 2;
  const y = opening.top + opening.height / 2 - avatar.top - figure.offsetTop - figure.offsetHeight / 2;
  const fullFigure = 'inset(0 0% 0 0)';
  const pose = (left: number, top: number, angle: number, scaleX = 1, scaleY = scaleX) =>
    `translate3d(${left}px, ${top}px, 0) rotate(${angle}deg) scale(${scaleX}, ${scaleY})`;

  return [
    {offset:0, transform:pose(0,0,0), clipPath:fullFigure, opacity:1},
    {offset:.40, transform:pose(0,0,0), clipPath:fullFigure, opacity:1, easing:'ease-out'},
    {offset:.47, transform:pose(5,-3,4), clipPath:fullFigure, opacity:1, easing:'ease-in'},
    {offset:.54, transform:pose(-7,9,-5,1.018,.948), clipPath:fullFigure, opacity:1, easing:'cubic-bezier(.2,.65,.35,1)'},
    {offset:.64, transform:pose(x*.43,-19,9,.99,1.017), clipPath:fullFigure, opacity:1},
    {offset:.76, transform:pose(x-opening.width*.15,y,10), clipPath:fullFigure, opacity:1, easing:'ease-in-out'},
    {offset:.83, transform:pose(x,y,13,.94), clipPath:'inset(0 14% 0 0)', opacity:1, easing:'ease-in'},
    {offset:.91, transform:pose(x+opening.width*.12,y,22,.68), clipPath:'inset(0 72% 0 0)', opacity:1},
    {offset:.95, transform:pose(x+opening.width*.18,y,26,.46), clipPath:'inset(0 100% 0 0)', opacity:0},
    {offset:1, transform:pose(x+opening.width*.18,y,26,.46), clipPath:'inset(0 100% 0 0)', opacity:0}
  ];
}

function animatePortalGuide(figure:HTMLImageElement) {
  const x='var(--portal-guide-x,0px)';
  const y='var(--portal-guide-y,0px)';
  const uncovered='inset(0 0% 0 0)';
  const hidden='inset(0 100% 0 0)';
  return animate(figure,{
    transform:[
      'translate(69%,-8%) rotate(11deg) scale(.84)',
      'translate(69%,-8%) rotate(11deg) scale(.84)',
      'translate(24%,-20%) rotate(-6deg) scale(.99,1.02)',
      'translate(3%,4%) rotate(-8deg) scale(1.06,.92)',
      'translate(-3%,-1%) rotate(3deg) scale(.98,1.02)',
      'translate(0,0) rotate(-4deg)',
      'translate(-3%,2%) rotate(3deg)',
      'translate(-6%,5%) rotate(-5deg) scale(1.035,.945)',
      `translate(calc(${x} * .43),-13%) rotate(10deg)`,
      `translate(calc(${x} * .83),calc(${y} * .82 - 6px)) rotate(15deg) scale(.92)`,
      `translate(${x},${y}) rotate(20deg) scale(.72)`,
      `translate(calc(${x} + 14px),${y}) rotate(30deg) scale(.42)`,
      `translate(calc(${x} + 14px),${y}) rotate(30deg) scale(.42)`
    ],
    opacity:[0,0,1,1,1,1,1,1,1,1,1,0,0],
    clipPath:[uncovered,uncovered,uncovered,uncovered,uncovered,uncovered,uncovered,uncovered,uncovered,uncovered,'inset(0 42% 0 0)',hidden,hidden]
  },{
    duration:portalDuration/1000,
    times:[0,.06,.18,.25,.31,.37,.46,.54,.63,.70,.76,.84,1],
    ease:['linear','easeOut','easeIn','easeOut','easeInOut','easeInOut','easeIn','easeOut','easeInOut','easeIn','easeIn','linear']
  });
}

export default function Mascot({intro}:{intro:boolean}) {
  const {navigate} = useRoute();
  const count = useRef(0);
  const [clicks, setClicks] = useState(0);
  const [greeting, setGreeting] = useState(0);
  const [reduced, setReduced] = useState(false);
  const [visible, setVisible] = useState(true);
  const stage = useRef<HTMLDivElement>(null);
  const avatar = useRef<HTMLDivElement>(null);
  const character = useRef<HTMLButtonElement>(null);
  const wrist = useRef<HTMLImageElement>(null);
  const wave = useRef<ReturnType<typeof animate>>();
  const portal = useRef<HTMLDivElement>(null);
  const guide = useRef<HTMLDivElement>(null);
  const timer = useRef<number>();
  const entering = clicks === 10;
  const resting = intro || reduced || !visible || entering;

  const playWave = useCallback(()=>{
    const hand = wrist.current;
    if (!hand) return;
    wave.current?.stop();
    wave.current = animate(hand,{
      transform:[getComputedStyle(hand).transform,'rotate(-13deg)','rotate(9deg)','rotate(-8deg)','rotate(3deg)','rotate(0deg)']
    },{duration:.87,times:[0,.19,.39,.58,.78,1],ease:'easeInOut'});
  },[]);

  function greet() {
    if (intro || count.current >= 10) return;
    count.current += 1;
    setClicks(count.current);
    setGreeting(index=>(index+1)%greetings.length);
    if (count.current === 7) {
      new Image().src = scientist;
      new Image().src = vortex;
    }
    if (count.current !== 10) {
      if (!resting) playWave();
      return;
    }
    timer.current = window.setTimeout(()=>{
      saveArchiveProgress({discovered:true, sequence:0, unlocked:false});
      navigate('/unlisted/gate');
    }, reduced ? 180 : portalDuration);
  }

  useEffect(()=>()=>{
    window.clearTimeout(timer.current);
    wave.current?.stop();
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
    wrist.current?.style.removeProperty('transform');
  },[resting]);
  useLayoutEffect(()=>{
    const scene = stage.current;
    const figure = character.current;
    const target = portal.current;
    const guideAnchor = guide.current;
    const guideImage = guideAnchor?.querySelector('img');
    if (!scene || !figure || !target || !guideAnchor || !guideImage) return;
    let entry: Animation | undefined;
    const align = ()=>{
      const stageBounds = scene.getBoundingClientRect();
      const opening = target.getBoundingClientRect();
      const figureBottom = figure.parentElement!.getBoundingClientRect().top + figure.offsetTop + figure.offsetHeight;
      scene.style.setProperty('--portal-floor', `${stageBounds.bottom - figureBottom}px`);
      const guideBounds = guideAnchor.getBoundingClientRect();
      scene.style.setProperty('--portal-guide-x', `${opening.left + (opening.width - guideBounds.width) / 2 - guideBounds.left}px`);
      scene.style.setProperty('--portal-guide-y', `${opening.top + (opening.height + guideBounds.height) / 2 - figureBottom}px`);
      if (reduced) return;

      const frames = portalEntryFrames(figure,opening);
      if (entry?.effect instanceof KeyframeEffect) entry.effect.setKeyframes(frames);
      else entry = figure.animate(frames,{duration:portalDuration,fill:'both'});
    };
    align();
    const guideEntry = reduced ? undefined : animatePortalGuide(guideImage);
    window.addEventListener('resize',align);
    return ()=>{
      entry?.cancel();
      guideEntry?.cancel();
      window.removeEventListener('resize',align);
    };
  },[entering,reduced]);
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

  return <div className={`folio-mascot ${resting?'folio-mascot-still':''} ${entering?'folio-mascot-entering':''}`} ref={stage}
    style={{'--portal-duration':`${portalDuration}ms`} as React.CSSProperties}>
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
          <img className="folio-figure-hand" ref={wrist} src={mascot} alt="" width="1163" height="1352" draggable={false}/>
        </span>
      </button>
    </div>
    {entering&&<div className="portal-scene" role="status" aria-label="Opening the hidden portal">
      <div className="portal-target" ref={portal} aria-hidden="true">
        <div className="portal-vortex"><i/><img src={vortex} alt=""/></div>
        <div className="portal-front"><img src={vortex} alt=""/></div>
        <div className="portal-sparks">
          {portalSparks.map(spark=><i key={spark}/>)}
        </div>
      </div>
      <div className="portal-guide" ref={guide} aria-hidden="true"><img className="portal-scientist" src={scientist} width="654" height="680" alt=""/></div>
    </div>}
  </div>;
}
