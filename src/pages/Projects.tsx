import React, {useEffect} from 'react';
import projects from '../data/ProjectsData.json';
import Icon from '../ui/Icon';
import {PageHeader, RecordRow, Tags, ExternalLink} from '../ui/shared';
import {useRoute} from '../ui/router';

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

export default function Projects() {
  const {path} = useRoute();
  const linkedSlug = path.split('/')[2];

  useEffect(() => {
    if (linkedSlug) document.getElementById(`project-${linkedSlug}`)?.scrollIntoView({block:'nearest', behavior:'instant' as ScrollBehavior});
  },[linkedSlug]);

  return <>
    <PageHeader title="Selected Projects"/>
    <ol className="record-list">
      {projects.map(project => <RecordRow key={project.slug} id={`project-${project.slug}`}
        title={project.title} badge={<ProjectStatus status={project.status}/>}
        initiallyOpen={project.slug === linkedSlug}>
        <p className="record-meta">{project.category} · {project.level}</p>
        <p>{project.oneLiner}</p>
        <p>{project.description}</p>
        <Tags items={project.tags}/>
        {project.href && <ExternalLink href={project.href} className="index-action">Visit project</ExternalLink>}
      </RecordRow>)}
    </ol>
  </>;
}
