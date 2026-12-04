import React, {useEffect,useState} from 'react';
import projects from '../data/ProjectsData.json';
import Icon from '../ui/Icon';
import {PageHeader, Tags, ExternalLink} from '../ui/shared';
import {Link,useRoute} from '../ui/router';

const projectStatuses: Record<string,{label:string;icon:string;variant:string}> = {
  Released:{label:'Released',icon:'check',variant:'released'},
  WIP:{label:'In development',icon:'code',variant:'development'},
  Concept:{label:'Concept',icon:'spark',variant:'concept'}
};

function ProjectStatus({status}:{status:string}) {
  const badge = projectStatuses[status];
  if (!badge) return <span className="project-status">{status}</span>;
  return <span className={`project-status project-status--${badge.variant}`}>
    <Icon name={badge.icon}/>{badge.label}
  </span>;
}

export default function Projects(){
  const {path}=useRoute();
  const [category,setCategory]=useState('All projects');
  const [query,setQuery]=useState('');
  const slug=path.split('/')[2];
  const project=projects.find(p=>p.slug===slug);
  useEffect(()=>{if(project)document.title=`${project.title} — Ali Moeinian`;},[project]);
  if(slug){
    if(!project) return <><PageHeader eyebrow="PROJECT NOT FOUND" title="An unexplored idea." description="This project link does not exist. Discover the rest of the collection."/><Link to="/projects" className="button primary">All projects <Icon name="arrow"/></Link></>;
    return <div className="folio-project-detail">
      <Link to="/projects" className="back-link index-action"><Icon name="arrow"/>All projects</Link>
      <p className="eyebrow">{project.category}</p><h1>{project.title}</h1><p className="lead">{project.oneLiner}</p>
      <div className="detail-badges"><ProjectStatus status={project.status}/><span className="pill">{project.level}</span></div>
      <section><h2>Project overview</h2><p>{project.description}</p>
        <h3>Tools & topics</h3><Tags items={project.tags}/>
        {project.href&&<ExternalLink href={project.href} className="index-action">Visit project</ExternalLink>}
      </section>
      <aside><Link to="/contact" className="index-action">Start a conversation <Icon name="arrow"/></Link></aside>
    </div>;
  }
  const categories=['All projects',...Array.from(new Set(projects.map(p=>p.category)))];
  const filtered=projects.filter(p=>(category==='All projects'||p.category===category)&&`${p.title} ${p.description} ${p.tags.join(' ')}`.toLowerCase().includes(query.toLowerCase()));
  return <>
    <PageHeader eyebrow="03 / SELECTED WORK" title="Ideas are only the beginning." description="A collection of experiments, research and systems. From the first question to something that works."/>
    <div className="project-toolbar">
      <div className="filter-chips" aria-label="Project categories">{categories.map(c=><button key={c} aria-pressed={c===category} onClick={()=>setCategory(c)}>{c}</button>)}</div>
      <label className="search-box glass"><Icon name="search"/><span className="sr-only">Search projects in selected category</span><input type="search" placeholder="Search projects…" value={query} onChange={e=>setQuery(e.target.value)}/></label>
    </div>
    <p className="results-count" role="status">{filtered.length} of {projects.length} projects <span> / {category}</span></p>
    <div className="folio-index">{filtered.map(item=><article className="index-entry" key={item.slug}>
      <div>
        <p className="index-meta project-meta"><ProjectStatus status={item.status}/>{item.category}</p>
        <h2>{item.title}</h2><p>{item.oneLiner}</p>
      </div>
      <Link to={`/projects/${item.slug}`} className="index-action" aria-label={`View ${item.title}`}>View <Icon name="arrow"/></Link>
    </article>)}</div>
    {filtered.length===0&&<div className="empty-state glass"><Icon name="search"/><h2>No matching projects.</h2><p>Try a different keyword or explore the whole collection.</p><button className="button primary" onClick={()=>{setQuery('');setCategory('All projects');}}>Reset filters</button></div>}
  </>;
}
