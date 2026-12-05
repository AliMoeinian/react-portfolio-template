import React, {useEffect, useRef, useState} from 'react';
import {Link,useRoute} from '../ui/router';
import {readArchiveProgress} from '../ui/archiveAccess';
import Icon from '../ui/Icon';
import Gate from './Gate';
import RetroFolder from './RetroFolder';
import {categories,posts,Post,safeHref} from './content';
import './archive.scss';

const scrollPositions = new Map<string,number>();
const welcomeDuration = 3600;

export default function Archive(){
  const {path}=useRoute();
  const main=useRef<HTMLElement>(null);
  const welcomeSeen=useRef(false);
  const [showWelcome,setShowWelcome]=useState(false);
  const progress=readArchiveProgress();
  const parts=path.split('/').filter(Boolean);
  const category=categories.find(c=>c.id===parts[1]);
  const post=posts.find(p=>p.category===category?.id&&p.id===parts[2]);
  const gate=parts[1]==='gate'||!progress.unlocked;
  const showGate=progress.discovered && gate;
  const showLibrary=progress.discovered && !gate;
  const showIndex=showLibrary && path==='/unlisted';

  useEffect(()=>{
    const oldTitle=document.title;
    const metaNames=['description','robots'];
    const oldMeta=metaNames.map(name=>{
      const existing=document.querySelector<HTMLMetaElement>(`meta[name="${name}"]`);
      const element=existing||document.createElement('meta');
      const value=element.getAttribute('content');
      if(!existing){element.name=name;document.head.appendChild(element);}
      element.content=name==='robots'?'noindex, nofollow':'The Unlisted Archive. Notes from the other side of Ali.';
      return {element,value,created:!existing};
    });
    return ()=>{document.title=oldTitle;oldMeta.forEach(({element,value,created})=>{if(created)element.remove();else if(value!==null)element.setAttribute('content',value);else element.removeAttribute('content');});};
  },[]);
  useEffect(()=>{
    const style=document.documentElement.style;
    const previous=style.colorScheme;
    style.colorScheme=showLibrary?'light':'dark';
    return ()=>{style.colorScheme=previous;};
  },[showLibrary]);
  useEffect(()=>{
    if (!showIndex) setShowWelcome(false);
    else if (!welcomeSeen.current) {
      welcomeSeen.current=true;
      setShowWelcome(true);
    }
  },[showIndex]);
  useEffect(()=>{
    if (!showWelcome) return;
    const timer=window.setTimeout(()=>setShowWelcome(false),welcomeDuration);
    return ()=>window.clearTimeout(timer);
  },[showWelcome]);
  useEffect(()=>{
    document.title=`${post?.title||category?.title||'The Unlisted Archive'} — Ali Moeinian`;
    main.current?.focus({preventScroll:true});
    const frame=requestAnimationFrame(()=>window.scrollTo({top:scrollPositions.get(path)||0,behavior:'instant' as ScrollBehavior}));
    const remember=()=>scrollPositions.set(path,window.scrollY);
    window.addEventListener('scroll',remember,{passive:true});
    return ()=>{cancelAnimationFrame(frame);window.removeEventListener('scroll',remember);};
  },[path,post,category]);

  let content:React.ReactNode;
  if(!progress.discovered) content=<section className="archive-lost"><p className="archive-kicker">SIGNAL NOT FOUND</p><h1>Every secret<br/>has a <em>beginning.</em></h1><p>Find the curious little figure on the other side.<br/>Some conversations are worth repeating.</p><Link to="/">Back to Ali’s world ↗</Link></section>;
  else if(gate) content=<Gate/>;
  else if(showIndex) content=<ArchiveIndex/>;
  else if(category&&parts.length===2) content=<Folder category={category}/>;
  else if(post&&parts.length===3) content=<Reader post={post} category={category!}/>;
  else content=<section className="archive-content-width archive-lost"><h1>Note not found</h1><BackLink to="/unlisted">Back to archive</BackLink></section>;

  return <div className={`archive-world${showGate?' archive-gate-world':''}${showLibrary?' archive-library-world':''}`}>
    {!showLibrary && <div className="archive-ambient" aria-hidden="true"><i/><i/><i/></div>}
    <a className="archive-skip" href="#archive-content">Skip to content</a>
    {!showLibrary && <div className="archive-utility">
      <Link to="/" className={showGate?'archive-gate-exit':'archive-exit'} aria-label={showGate?'Back to the surface':undefined}>
        {showGate ? <Icon name="arrow"/> : '↖ BACK TO THE SURFACE'}
      </Link>
    </div>}
    <main id="archive-content" tabIndex={-1} ref={main}>{content}</main>
    {showIndex && showWelcome && <div className="archive-welcome" role="status"
      style={{'--welcome-duration':`${welcomeDuration}ms`} as React.CSSProperties}>
      <span className="archive-welcome-mark"><Icon name="spark"/></span>
      <div><strong>You’ve made it.</strong><p>Welcome to the other side.</p></div>
    </div>}
  </div>;
}

type Category=typeof categories[number];

function ArchiveIndex(){
  return <section aria-labelledby="archive-title">
    <header className="archive-cover">
      <div className="archive-content-width archive-cover-heading">
        <h1 id="archive-title">The Unlisted Archive</h1>
        <Link to="/" className="archive-cover-exit" aria-label="Back to the surface" title="Back to the surface"><Icon name="arrow"/></Link>
      </div>
      <div className="archive-disclaimer">
        <div className="archive-content-width archive-disclaimer-track" tabIndex={0}>
          <p>Everything in this archive reflects my personal experience and opinions.</p>
        </div>
      </div>
    </header>
    <ul className="archive-content-width folder-grid">
      {categories.map(category => <li key={category.id}>
        <Link to={`/unlisted/${category.id}`} className="folder-tile"
          style={{'--folder-accent':category.color} as React.CSSProperties}>
          <RetroFolder/>
          <span>{category.title}</span>
        </Link>
      </li>)}
    </ul>
  </section>;
}

function BackLink({to,children}:{to:string;children:React.ReactNode}) {
  return <Link to={to} className="archive-back"><Icon name="arrow"/>{children}</Link>;
}

function Folder({category}:{category:Category}){
  const entries=posts.filter(post=>post.category===category.id);
  return <section className="archive-content-width archive-folder-view" aria-labelledby="folder-title">
    <BackLink to="/unlisted">Back to archive</BackLink>
    <h1 id="folder-title">{category.title}</h1>
    {entries.length > 0 ? <ul className="notes-grid">
      {entries.map(post => <li key={post.id}>
        <Link to={`/unlisted/${category.id}/${post.id}`} className="note-card">
          <div>
            <time dateTime={post.date}>{post.date}</time>
            <h2>{post.title}</h2>
            <p>{post.excerpt}</p>
          </div>
          <Icon name="arrow"/>
        </Link>
      </li>)}
    </ul> : <p>No notes yet.</p>}
  </section>;
}

function Reader({post,category}:{post:Post;category:Category}){
  return <section className="archive-content-width archive-reader">
    <BackLink to={`/unlisted/${category.id}`}>Back to folder</BackLink>
    <article lang="en">
      <header>
        <time dateTime={post.date}>{post.date}</time>
        <h1>{post.title}</h1>
        <p className="archive-excerpt">{post.excerpt}</p>
      </header>
      <div className="archive-note-body">{post.blocks.map((block,index)=>{
        switch (block.type) {
          case 'heading': return <h2 key={index}>{block.text}</h2>;
          case 'quote': return <blockquote key={index}>{block.text}</blockquote>;
          case 'callout': return <aside key={index}>{block.text}</aside>;
          case 'list': return <ul key={index}>{block.items?.map((item,itemIndex)=><li key={itemIndex}>{item}</li>)}</ul>;
          case 'link': {
            const href=safeHref(block.href);
            return <p key={index}>{href?<a href={href} target="_blank" rel="noopener noreferrer">{block.text} ↗</a>:block.text}</p>;
          }
          default: return <p key={index}>{block.text}</p>;
        }
      })}</div>
    </article>
  </section>;
}
