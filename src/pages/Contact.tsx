import React,{useEffect,useRef,useState} from 'react';
import birdPerched from '../assets/images/contact-bird-perched.webp';
import birdFlight from '../assets/images/contact-bird-flight.webp';
import profile from '../data/profile.json';
import Icon,{GlassIcon} from '../ui/Icon';
import {PageHeader,ExternalLink} from '../ui/shared';

function EmailBirds(){
  return <div className="email-birds" aria-hidden="true">
    {['left','right'].map(side=><span className={`email-bird email-bird--${side}`} key={side}>
      <span className="email-bird-sprite">
        <img className="email-bird-perched" src={birdPerched} alt="" width="160" height="128"/>
        <img className="email-bird-flight" src={birdFlight} alt="" width="160" height="128"/>
      </span>
    </span>)}
  </div>;
}

export default function Contact(){
  const [message,setMessage]=useState('');
  const [revealed,setRevealed]=useState(false);
  const copyButton=useRef<HTMLButtonElement>(null);
  const timer=useRef<ReturnType<typeof setTimeout>>();
  const email=()=>atob('YWxpbW9laW5pYW4uZGV2QGdtYWlsLmNvbQ==');
  useEffect(()=>()=>{if(timer.current)clearTimeout(timer.current);},[]);
  useEffect(()=>{if(revealed) copyButton.current?.focus({preventScroll:true});},[revealed]);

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
        <div className="email-reveal-stage" data-revealed={revealed}>
          {revealed?<div className="email-row email-visible"><a href={`mailto:${email()}`}>{email()}</a><button ref={copyButton} className="icon-button" onClick={copy} aria-label="Copy email address"><Icon name={message.startsWith('Email copied')?'check':'copy'}/></button></div>:
            <button className="email-reveal-button" type="button" onClick={()=>setRevealed(true)}>
              <Icon name="mail"/> Tap to reveal email
            </button>}
          <EmailBirds/>
        </div>
        <p className="copy-status" role="status">{message}</p>
        {revealed&&<a className="button primary" href={`mailto:${email()}?subject=Collaboration%20inquiry`}>Say hello <Icon name="arrow"/></a>}
      </section>
      <aside className="contact-links"><section className="glass"><p className="eyebrow">ELSEWHERE ON THE INTERNET</p>{profile.socials.map(s=><ExternalLink href={s.href} className="social-row" key={s.name}><Icon name={s.icon}/><span>{s.name}</span></ExternalLink>)}</section><ExternalLink href={profile.cv} className="glass cv-card"><Icon name="file"/><span>Prefer the full picture?<strong>View my CV</strong></span></ExternalLink></aside>
    </div>
  </>;
}
