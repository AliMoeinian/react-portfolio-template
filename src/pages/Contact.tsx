import React,{useEffect,useLayoutEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import profile from '../data/profile.json';
import Icon,{GlassIcon} from '../ui/Icon';
import {PageHeader,ExternalLink,asset} from '../ui/shared';

const stones=[
  {x:5,y:58,turn:-18,size:76}, {x:13,y:23,turn:9,size:62},
  {x:16,y:76,turn:22,size:61}, {x:25,y:44,turn:-27,size:47},
  {x:74,y:72,turn:28,size:57}, {x:83,y:26,turn:-13,size:67},
  {x:90,y:73,turn:15,size:70}, {x:96,y:48,turn:-21,size:79}
];
type Fall = {ground:HTMLElement; beginnings:DOMRect[]};

function EmailStone({index}:{index:number}){
  const {x,y,turn,size}=stones[index];
  return <span className="email-stone" style={{
    '--stone-x':`${x}%`,'--stone-y':`${y}%`,'--stone-turn':`${turn}deg`,
    '--stone-size':`${size}px`,'--stone-index':index
  } as React.CSSProperties}><img src={asset(`stone-${index+1}`)} alt=""/></span>;
}

function FallenStones({fall}:{fall:Fall}) {
  const pile=useRef<HTMLDivElement>(null);
  useLayoutEffect(()=>{
    if(matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const landed=pile.current?.querySelectorAll('.email-stone');
    if(!landed) return;
    const animations=Array.from(landed,(child,index)=>{
      const start=fall.beginnings[index];
      const end=child.getBoundingClientRect();
      const size=start.width/end.width;
      const x=start.x+start.width/2-end.x-end.width/2;
      const y=start.y+start.height/2-end.y-end.height/2;
      const turn=index%2===0?1:-1;
      const outward=index<stones.length/2?-1:1;
      const kick=outward*(12+(index%3)*6);
      const hop=9+(index%4)*4;
      return child.animate(
        [{transform:`translate3d(${x}px,${y}px,0) scale(${size})`,easing:'ease-out'},
         {transform:`translate3d(${x+kick}px,${y-hop}px,0) rotate(${turn*25}deg) scale(${size})`,offset:.2,easing:'cubic-bezier(.48,.08,.80,.52)'},
         {transform:`translate3d(${kick*.25}px,0,0) rotate(${turn*146}deg) scale(1.1,.86)`,offset:.73,easing:'ease-out'},
         {transform:`translate3d(${kick*.08}px,-${hop*.54}px,0) rotate(${turn*170}deg)`,offset:.84,easing:'ease-in'},
         {transform:`translate3d(0,0,0) rotate(${turn*181}deg) scale(1.04,.94)`,offset:.94},
         {transform:`rotate(${turn*180}deg)`}],
        {duration:1030+(index%4)*70,delay:Math.floor(Math.abs(3.5-index)*28),fill:'backwards'}
      );
    });
    return ()=>animations.forEach(animation=>animation.cancel());
  },[fall]);

  return createPortal(<div className="fallen-stones" ref={pile} aria-hidden="true">
    <span className="stone-dust"/>
    {stones.map((_,index)=><EmailStone key={index} index={index}/>)}
  </div>,fall.ground);
}

export default function Contact(){
  const [message,setMessage]=useState('');
  const [revealed,setRevealed]=useState(false);
  const [fall,setFall]=useState<Fall|null>(null);
  const seal=useRef<HTMLButtonElement>(null);
  const copyButton=useRef<HTMLButtonElement>(null);
  const timer=useRef<ReturnType<typeof setTimeout>>();
  const email=()=>atob('YWxpbW9laW5pYW4uZGV2QGdtYWlsLmNvbQ==');
  useEffect(()=>()=>{if(timer.current)clearTimeout(timer.current);},[]);
  useEffect(()=>{if(revealed) copyButton.current?.focus({preventScroll:true});},[revealed]);

  function reveal(){
    const ground=document.querySelector<HTMLElement>('.site-footer');
    const beginnings=Array.from(seal.current?.querySelectorAll('.email-stone')||[],stone=>stone.getBoundingClientRect());
    if(ground&&beginnings.length===stones.length) setFall({ground,beginnings});
    setRevealed(true);
  }

  async function copy(){
    try{await navigator.clipboard.writeText(email());setMessage('Email copied. Let’s start a conversation.');}
    catch{setMessage('Copy is unavailable. You can select the email address above.');}
    if(timer.current)clearTimeout(timer.current);
    timer.current=setTimeout(()=>setMessage(''),4000);
  }

  return <>
    <PageHeader eyebrow="09 / GOOD THINGS START HERE" title="Let’s make something meaningful." description="A research question, a project idea, or a shared curiosity. I’d be happy to hear from you."/>
    <div className="contact-layout">
      <section className="glass contact-card">
        <GlassIcon name="mail"/><h2>A conversation away.</h2><p>{profile.opening.description}</p>
        <div className="email-reveal-stage">
        {revealed?<div className="email-row email-visible"><a href={`mailto:${email()}`}>{email()}</a><button ref={copyButton} className="icon-button" onClick={copy} aria-label="Copy email address"><Icon name={message.startsWith('Email copied')?'check':'copy'}/></button></div>:
          <button ref={seal} className="stone-seal" type="button" onClick={reveal}>
            <span className="stone-seal-bed" aria-hidden="true">{stones.map((_,index)=><EmailStone key={index} index={index}/>)}</span>
            <span className="stone-seal-label"><Icon name="mail"/> Tap to reveal email <span aria-hidden="true">↓</span></span>
          </button>}
        </div>
        <p className="copy-status" role="status">{message}</p>
        {revealed&&<a className="button primary" href={`mailto:${email()}?subject=Collaboration%20inquiry`}>Say hello <Icon name="arrow"/></a>}
      </section>
      <aside className="contact-links"><section className="glass"><p className="eyebrow">ELSEWHERE ON THE INTERNET</p>{profile.socials.map(s=><ExternalLink href={s.href} className="social-row" key={s.name}><Icon name={s.icon}/><span>{s.name}</span></ExternalLink>)}</section><ExternalLink href={profile.cv} className="glass cv-card"><Icon name="file"/><span>Prefer the full picture?<strong>View my CV</strong></span></ExternalLink></aside>
    </div>
    {fall&&<FallenStones fall={fall}/>}
  </>;
}
