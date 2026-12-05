import React from 'react';
import profile from '../data/profile.json';
import expertise from '../data/expertiseData.json';
import Mascot from '../ui/Mascot';
import HomeChapterRail from '../ui/HomeChapterRail';
import Icon from '../ui/Icon';
import {Link} from '../ui/router';
import {ExternalLink} from '../ui/shared';

const expertiseDetails = [
  {icon:'data', summary:'Data pipelines and model evaluation'},
  {icon:'brain', summary:'Retrieval and multi-agent workflows'},
  {icon:'layers', summary:'APIs and real-time data platforms'},
  {icon:'research', summary:'Applied research and teaching'}
];

function TypedName({text,start=0}:{text:string;start?:number}) {
  return <>{Array.from(text,(letter,index)=><span className="folio-letter" key={index}
    style={{'--letter-index':start+index} as React.CSSProperties}>{letter}</span>)}</>;
}

export default function Home({intro}:{intro:boolean}) {
  const [first, ...last] = profile.name.split(' ');
  const surname = last.join(' ');
  return <div className="portfolio-stack">
    <section className="folio-hero" aria-labelledby="hero-title"
      style={{'--intro-name-count':profile.name.length} as React.CSSProperties}>
      <div className="folio-hero-copy">
        <h1 id="hero-title" aria-label={profile.name}>
          {intro?<TypedName text={first}/>:first}<br/>
          {intro?<TypedName text={surname} start={first.length}/>:surname}
          <span className="folio-name-dot folio-letter" style={{'--letter-index':profile.name.length - 1} as React.CSSProperties} aria-hidden="true">.</span>
        </h1>
        <p className="folio-role"><strong>{profile.role}</strong><br/><span>{profile.study}</span></p>
        <p className="folio-hero-subtitle">{profile.intro}</p>
      </div>
      <div className="folio-figure"><Mascot intro={intro}/></div>
      <a className="folio-scroll" href="#about-ali" aria-label="Scroll to About"><span aria-hidden="true">↓</span></a>
    </section>
    <section className="folio-about" id="about-ali" aria-labelledby="about-ali-title">
      <div>
        <p className="eyebrow">About</p>
        <h2 id="about-ali-title">{profile.headline}</h2>
      </div>
      <div>
        <dl className="folio-expertise">
          {expertise.map(({title},index)=><div key={title}>
            <dt><span className="folio-expertise-mark"><Icon name={expertiseDetails[index].icon}/></span>{title}</dt>
            <dd>{expertiseDetails[index].summary}</dd>
          </div>)}
        </dl>
        {profile.opening.active && <Link className="folio-availability" to={profile.opening.href}>
          <span className="eyebrow"><i aria-hidden="true"/> Available now · {profile.opening.label}</span>
          <strong>{profile.opening.title} <Icon name="diagonal"/></strong>
          <span>{profile.opening.description}</span>
        </Link>}
        <aside className="folio-announcement" aria-labelledby="jev-talk-title">
          <span className="folio-announcement-icon" aria-hidden="true"><Icon name="megaphone"/></span>
          <div>
            <span className="folio-announcement-label">Research Week</span>
            <h3 id="jev-talk-title">
              <ExternalLink href="https://alimoeinian.github.io/jev-research-week-2026/">A talk on the JEV model</ExternalLink>
            </h3>
            <div className="folio-announcement-meta">
              <time dateTime="2026-12-14">Monday, December 14, 2026</time> · <span>10:00–11:00 a.m.</span>
            </div>
            <div className="folio-announcement-meta">
              University of Isfahan · Department of Computer Software Engineering<br/>
              Third floor, Dr. Baraani Hall
            </div>
          </div>
        </aside>
      </div>
    </section>
    <section id="chapters" className="folio-chapters" aria-labelledby="explore-title">
      <p className="eyebrow">Choose your next chapter</p>
      <h2 id="explore-title">A few ways to get to know me.</h2>
      <p className="folio-chapters-aside">Different paths. One curious mind.</p>
      <HomeChapterRail/>
    </section>
  </div>;
}
