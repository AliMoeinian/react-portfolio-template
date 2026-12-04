import React, {useLayoutEffect,useRef,useState} from 'react';
import publications from '../data/publicationsData.json';
import achievements from '../data/achievementsData.json';
import articles from '../data/ArticlesData.json';
import Icon from '../ui/Icon';
import {PageHeader,asset,ExternalLink} from '../ui/shared';
const articleCovers:Record<string,string> = {
  prompt:'0% 0%', detax:'50% 0%', ministral:'100% 0%',
  'finfre-reranking':'0% 50%', debugbench:'50% 50%', tram:'100% 50%', 'medication-use':'0% 100%'
};
const bookCovers:Record<string,string> = {
  'EMMET Plugin':'book-emmet', '21 Days with Python':'book-python', 'Git & GitHub':'book-git',
  'Cyrus the Great':'book-cyrus', 'PyScript Tutorial':'book-pyscript',
  'Open Source Licenses':'book-licenses', 'Numeronyms in Software':'book-numeronyms'
};
function displayDate(date:string){return /^\d{4}$/.test(date)?date:new Date(`${date}T00:00:00`).toLocaleDateString('en-US',{year:'numeric',month:'short',day:'numeric'});}

function ResearchCard({article:a}:{article:(typeof articles)[number]}) {
  const [open,setOpen]=useState(false);
  const face=useRef<HTMLDivElement>(null);
  const reveal=useRef<HTMLButtonElement>(null);
  const close=useRef<HTMLButtonElement>(null);
  const panel=useRef<HTMLElement>(null);
  const abstractText=useRef<HTMLDivElement>(null);
  const restoreFocus=useRef(false);
  const panelId=`paper-abstract-${a.id}`;

  useLayoutEffect(()=>{
    face.current?.toggleAttribute('inert',open);
    panel.current?.toggleAttribute('inert',!open);
    if(!open) {
      if(restoreFocus.current) reveal.current?.focus();
      restoreFocus.current=false;
      return;
    }
    if(abstractText.current) abstractText.current.scrollTop=0;
    close.current?.focus({preventScroll:true});
    const top=panel.current?.getBoundingClientRect().top;
    if(top!==undefined && (top<12 || top>window.innerHeight-160)) {
      window.scrollBy({top:top-12,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
    }
  },[open]);

  function dismiss(){
    restoreFocus.current=true;
    setOpen(false);
  }

  return <article className="glass research-card" data-abstract-open={open}>
    <div className="research-face" ref={face} aria-hidden={open || undefined}>
      <div className="research-art">
        <div className="research-cover-art" style={{backgroundPosition:articleCovers[a.id] || '50% 100%'}} aria-hidden="true"/>
        <span className={`paper-status paper-status-${a.status.toLowerCase().replace(/ /g,'-')}`}>{a.status}</span>
      </div>
      <div className="research-copy">
        {a.category&&<div className="research-meta"><span className="pill">{a.category}</span></div>}
        {a.venueUrl?<ExternalLink href={a.venueUrl} className="paper-venue">{a.readTime}</ExternalLink>:<span className="paper-venue">{a.readTime}</span>}
        {'presentation' in a&&a.presentation&&<span className="pill">{a.presentation}</span>}
        <h2>{a.title}</h2><p>{a.description}</p>
        {a.abstract&&<button type="button" className="research-abstract-toggle" ref={reveal} aria-expanded={open}
          aria-controls={panelId} onClick={()=>setOpen(true)}>More details · Abstract <Icon name="arrow"/></button>}
        <div className="research-bottom"><time dateTime={a.date}>{displayDate(a.date)}</time>{'journalLink' in a&&a.journalLink&&<ExternalLink href={a.journalLink} className="text-link">Journal article</ExternalLink>}{a.link?<ExternalLink href={a.link} className="button primary">Read paper</ExternalLink>:<div className="paper-unavailable"><button className="button" disabled>Read paper</button><span>Link not available yet</span></div>}</div>
      </div>
    </div>
    {a.abstract&&<section id={panelId} className="research-abstract-panel" ref={panel} aria-labelledby={`${panelId}-title`}
      onKeyDown={event=>{if(event.key==='Escape') dismiss();}}>
      <div className="research-abstract-bar"><h3 id={`${panelId}-title`}>Abstract</h3>
        <button type="button" ref={close} tabIndex={open?0:-1} onClick={dismiss} aria-label="Close abstract"><Icon name="close"/></button>
      </div>
      <div className="research-abstract-text" ref={abstractText} tabIndex={open?0:-1} role="region" aria-label="Abstract text"><p>{a.abstract}</p></div>
    </section>}
  </article>;
}

export default function Library({page}:{page:string}){
  if(page==='/achievements')return <>
    <PageHeader eyebrow="08 / MILESTONES" title="Moments that make it worthwhile." description="Recognition along the way — for learning, sharing knowledge and making a difference."/>
    <ol className="achievement-ledger">
      {achievements.map((award,index)=><li key={`${award.title}-${index}`}>
        <span className="achievement-date">{award.year?<time dateTime={award.year}>{award.year}</time>:'Community'}</span>
        <div><h2>{award.title}</h2><p>{award.description}</p></div>
      </li>)}
    </ol>
  </>;
  if(page==='/articles')return <>
    <PageHeader eyebrow="06 / ARTICLES & RESEARCH" title="Good research starts with a better question." description="Exploring language models, retrieval and reasoning. Research, ideas and findings from the work."/>
    <div className="article-list">{articles.map(article=><ResearchCard key={article.id} article={article}/>)}</div>
  </>;
  return <>
    <PageHeader eyebrow="07 / THE OPEN BOOKSHELF" title="Learn something. Pass it on." description="Persian books and tutorials, written to make technology more approachable. Most are freely available."/>
    <div className="books-grid">{publications.map(book=><article className="cover-tile book-cover" key={book.title}>
      <img className="cover-tile-art" src={asset(bookCovers[book.title])||asset(book.img)} alt="" loading="lazy"/>
      <span className="cover-label">{book.year}</span>
      <div className="cover-tile-copy">
        <p className="eyebrow">{book.category}</p><h2>{book.title}</h2><p>{book.description}</p>
        {book.downloadable&&book.downloadUrl
          ? <ExternalLink href={book.downloadUrl} className="cover-tile-action">Explore free resource</ExternalLink>
          : <span className="publication-note"><Icon name="book"/> Officially published · Print edition</span>}
      </div>
    </article>)}</div>
  </>;
}
