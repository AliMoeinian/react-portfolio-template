import React, {useEffect, useLayoutEffect, useRef, useState} from 'react';
import birdPerched from '../assets/images/contact-bird-perched.webp';
import birdFlight from '../assets/images/contact-bird-flight.webp';
import profile from '../data/profile.json';
import Icon from '../ui/Icon';
import {PageHeader, ExternalLink} from '../ui/shared';

const flock = [
  {email:8, wire:26, size:36, facing:1},
  {email:18, wire:39, size:33, facing:1},
  {email:82, wire:57, size:37, facing:-1},
  {email:92, wire:70, size:33, facing:-1},
];

type BirdPosition = 'email' | 'wire';
type BirdMove = {origin:DOMRect; delay:number; focus?:boolean};
type BirdStop = {position:BirdPosition; move?:BirdMove};
type MoveBird = (index:number, origin:DOMRect, focus:boolean) => void;

function EmailBird({index, stop, onMove}:{index:number; stop:BirdStop; onMove?:MoveBird}) {
  const birdRef = useRef<HTMLSpanElement>(null);
  const target = useRef<HTMLButtonElement>(null);
  const bird = flock[index];
  const {position, move} = stop;

  useLayoutEffect(() => {
    if (!move || !birdRef.current) return;
    if (move.focus) target.current?.focus({preventScroll:true});
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const element = birdRef.current;
    const landing = element.getBoundingClientRect();
    const {origin:start} = move;
    const x = start.left + (start.width - landing.width) / 2 - landing.left;
    const y = start.top + (start.height - landing.height) / 2 - landing.top;
    const direction = x > 0 ? -1 : 1;
    const timing: KeyframeAnimationOptions = {
      duration:1000 + index * 65, delay:move.delay, fill:'backwards',
    };
    const at = (left:number, top:number, angle = 0) =>
      `translate3d(${left}px,${top}px,0) rotate(${angle}deg)`;

    element.style.setProperty('--flight-facing',String(direction));
    const flights = [element.animate([
      {transform:at(x,y), easing:'ease-out'},
      {transform:at(x,y+2), offset:.12, easing:'cubic-bezier(.18,.65,.32,1)'},
      {transform:at(x*.62,Math.min(y,0)-26-index*4,-12*direction), offset:.39, easing:'ease-in-out'},
      {transform:at(x*.12,-14,6*direction), offset:.81, easing:'ease-out'},
      {transform:at(0,0)},
    ],timing)];

    const wings = element.querySelector('.email-bird-flight');
    const rest = element.querySelector('.email-bird-perched');
    if (wings && rest) {
      flights.push(
        wings.animate([
          {opacity:0}, {opacity:0,offset:.12},
          {opacity:1,transform:'scaleY(.76)',offset:.17},
          {transform:'scaleY(1)',offset:.27},
          {transform:'scaleY(.72)',offset:.39},
          {transform:'scaleY(1)',offset:.52},
          {transform:'scaleY(.75)',offset:.65},
          {opacity:1,transform:'scaleY(1)',offset:.8},
          {opacity:0,offset:.91}, {opacity:0},
        ],timing),
        rest.animate([
          {opacity:1}, {opacity:1,offset:.12}, {opacity:0,offset:.17},
          {opacity:0,offset:.8}, {opacity:1,offset:.91}, {opacity:1},
        ],timing),
      );
    }
    return () => flights.forEach(flight => flight.cancel());
  },[index,move]);

  const destination = position === 'wire' ? 'the email' : 'the wire';
  return <span className="email-bird" data-bird-index={index} ref={birdRef} style={{
    '--bird-x':`${bird[position]}%`, '--bird-size':`${bird.size}px`, '--bird-facing':bird.facing,
  } as React.CSSProperties}>
    <img className="email-bird-perched" src={birdPerched} alt="" width="160" height="128"/>
    <img className="email-bird-flight" src={birdFlight} alt="" width="160" height="128"/>
    {onMove && <button ref={target} type="button" className="email-bird-target"
      aria-label={`Fly bird ${index+1} to ${destination}`} title={`Fly to ${destination}`}
      onClick={event => {
        if (birdRef.current) onMove(index,birdRef.current.getBoundingClientRect(),event.detail === 0);
      }}/>}
  </span>;
}

function EmailBirds({position, stops, onMove}:{
  position:BirdPosition; stops:BirdStop[]; onMove?:MoveBird;
}) {
  return <div className={`email-birds email-birds--${position}`} data-interactive={Boolean(onMove)} aria-hidden={!onMove || undefined}>
    {stops.map((stop,index) => stop.position === position && <EmailBird key={index} index={index} stop={stop} onMove={onMove}/>)}
  </div>;
}

function PowerLines({stops,onMove}:{stops:BirdStop[]; onMove:MoveBird}) {
  const perch = useRef<HTMLDivElement>(null);
  const hasBirds = stops.some(stop => stop.position === 'wire');

  function returnNearest(event:React.MouseEvent<HTMLButtonElement>) {
    const birds = Array.from(perch.current?.querySelectorAll<HTMLElement>('.email-bird') ?? []);
    const keyboard = event.detail === 0;
    const distance = (bird:HTMLElement) => {
      const bounds = bird.getBoundingClientRect();
      return Math.abs(bounds.left + bounds.width / 2 - event.clientX);
    };
    if (!keyboard) birds.sort((a,b) => distance(a) - distance(b));
    const nearest = birds[0];
    if (nearest) onMove(Number(nearest.dataset.birdIndex),nearest.getBoundingClientRect(),keyboard);
  }

  return <div className="contact-power-lines" ref={perch}>
    <span className="contact-pole contact-pole--left" aria-hidden="true"/>
    <span className="contact-pole contact-pole--right" aria-hidden="true"/>
    <span className="contact-wire contact-wire--perch" aria-hidden="true"/>
    <span className="contact-wire contact-wire--lower" aria-hidden="true"/>
    {hasBirds && <button className="contact-wire-target" type="button"
      aria-label="Fly the nearest bird back to the email" title="Fly a bird back to the email" onClick={returnNearest}/>}
    <EmailBirds position="wire" stops={stops} onMove={onMove}/>
  </div>;
}

export default function Contact(){
  const [message,setMessage]=useState('');
  const [revealed,setRevealed]=useState(false);
  const [stops,setStops]=useState<BirdStop[]>(() => flock.map(() => ({position:'email'})));
  const emailStage=useRef<HTMLDivElement>(null);
  const copyButton=useRef<HTMLButtonElement>(null);
  const timer=useRef<ReturnType<typeof setTimeout>>();
  const email=()=>atob('YWxpbW9laW5pYW4uZGV2QGdtYWlsLmNvbQ==');
  useEffect(()=>()=>{if(timer.current)clearTimeout(timer.current);},[]);
  useEffect(()=>{if(revealed) copyButton.current?.focus({preventScroll:true});},[revealed]);

  function reveal() {
    const birds = emailStage.current?.querySelectorAll('.email-bird');
    const origins = Array.from(birds ?? [], bird => bird.getBoundingClientRect());
    setStops(flock.map<BirdStop>((_,index) => ({
      position:'wire',
      move:origins[index] && {origin:origins[index], delay:index * 95},
    })));
    setRevealed(true);
  }

  function moveBird(index:number, origin:DOMRect, focus:boolean) {
    setStops(current => current.map((stop,birdIndex) => birdIndex === index
      ? {position:stop.position === 'wire' ? 'email' : 'wire', move:{origin, delay:0, focus}}
      : stop));
  }

  async function copy(){
    try{await navigator.clipboard.writeText(email());setMessage('Email copied.');}
    catch{setMessage('Copy is unavailable. You can select the email address above.');}
    if(timer.current)clearTimeout(timer.current);
    timer.current=setTimeout(()=>setMessage(''),4000);
  }

  const shortcuts = [...profile.socials, {name:'CV', href:profile.cv, icon:'file'}];

  return <div className="compact-page contact-content">
    <div className="contact-email">
      <PageHeader eyebrow="Let’s connect" title="A conversation away." description={profile.opening.description}/>
      <div className="email-reveal-stage" ref={emailStage}>
        {revealed ? <div className="email-row email-visible">
          <span>{email()}</span>
          <button ref={copyButton} className="icon-button" onClick={copy} aria-label="Copy email address">
            <Icon name={message.startsWith('Email copied')?'check':'copy'}/>
          </button>
        </div> : <button className="email-reveal-button" type="button" onClick={reveal}>Tap to reveal email</button>}
        <EmailBirds position="email" stops={stops} onMove={revealed ? moveBird : undefined}/>
      </div>
      <p className="copy-status" role="status">{message}</p>
    </div>
    <nav className="contact-profiles" aria-labelledby="contact-profile-title">
      <h2 id="contact-profile-title">Profiles</h2>
      <div className="contact-shortcuts">
        {shortcuts.map(({name, href, icon}) => <ExternalLink className="contact-shortcut" href={href} key={name}>
          <span className="contact-shortcut-icon"><Icon name={name === 'GitHub' ? 'github' : icon}/></span>
          <span>{name}</span>
        </ExternalLink>)}
      </div>
    </nav>
    <PowerLines stops={stops} onMove={moveBird}/>
  </div>;
}
