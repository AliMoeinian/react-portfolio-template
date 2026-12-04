import React from 'react';
import profile from '../data/profile.json';
import expertise from '../data/expertiseData.json';
import Mascot from '../ui/Mascot';
import HomeChapterRail from '../ui/HomeChapterRail';
import Icon from '../ui/Icon';
import {Link} from '../ui/router';

const expertiseDetails = [
  {icon:'data', summary:'Data pipelines and model evaluation'},
  {icon:'brain', summary:'Retrieval and multi-agent workflows'},
  {icon:'layers', summary:'APIs and real-time data platforms'},
  {icon:'research', summary:'Applied research and teaching'}
];

export default function Home() {
  const [first, ...last] = profile.name.split(' ');
  return <div className="portfolio-stack">
    <section className="folio-hero" aria-labelledby="hero-title">
      <div className="folio-hero-copy">
        <h1 id="hero-title">{first}<br/>{last.join(' ')}<span>.</span></h1>
        <p className="folio-role">{profile.role}<br/><span>{profile.study}</span></p>
        <p className="folio-hero-subtitle">{profile.intro}</p>
      </div>
      <div className="folio-figure"><Mascot/></div>
      <a className="folio-scroll" href="#about-ali" aria-label="Scroll to About"><span aria-hidden="true">↓</span></a>
    </section>
    <section className="folio-about" id="about-ali" aria-labelledby="about-ali-title">
      <div><p className="eyebrow">About</p><h2 id="about-ali-title">{profile.headline}</h2></div>
      <div><dl className="folio-expertise">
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
