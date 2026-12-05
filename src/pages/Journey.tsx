import React, {useState} from 'react';
import experience from '../data/experienceData.json';
import schools from '../data/educationData.json';
import Icon from '../ui/Icon';
import {ExternalLink, PageHeader, RecordRow, asset} from '../ui/shared';

const months = ['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];

function startDate(date: string) {
  const year = Number(date.match(/\b20\d{2}\b/)?.[0] || 0);
  return year * 12 + Math.max(0, months.indexOf(date.slice(0,3).toLowerCase()));
}

const orderedExperience = experience.map(item => ({
  ...item,
  year: item.date.match(/\b20\d{2}\b/)?.[0] || 'Earlier',
  ongoing: /present/i.test(item.date),
  teaching: /^Teaching Assistant\b/.test(item.title),
})).sort((a,b) => Number(b.ongoing) - Number(a.ongoing) || startDate(b.date) - startDate(a.date));

export default function Journey({page}:{page:string}){
  const [year,setYear] = useState('All years');
  const teaching = page === '/teaching';
  if (page === '/education') return <div className="compact-page">
    <PageHeader title="Education"/>
    <ol className="record-list">
      {schools.map(school => <RecordRow key={school.institution} title={school.institution}
        subtitle={school.degree} period={school.period}
        mark={school.logo ? <img src={asset(school.logo,true)} width="32" height="32" alt=""/> : <Icon name="education"/>}>
        <ul>{school.details.map(detail => <li key={detail}>{detail}</li>)}</ul>
      </RecordRow>)}
    </ol>
  </div>;

  const roles = orderedExperience.filter(item => item.teaching === teaching);
  const startingYears = Array.from(new Set(roles.map(item => item.year)))
    .sort((a,b) => (Number(b) || 0) - (Number(a) || 0));
  const years = ['All years', ...startingYears];
  const entries = year === 'All years' ? roles : roles.filter(item => item.year === year);

  return <div className="compact-page">
    <PageHeader title={teaching ? 'Teaching Assistant' : 'Career Journey'}/>
    {!teaching && <div className="filter-chips year-filters" aria-label="Filter by starting year">
      {years.map(item => <button type="button" key={item} aria-pressed={item === year} onClick={() => setYear(item)}>{item}</button>)}
    </div>}
    {!teaching && <p className="sr-only" role="status">{entries.length} experiences</p>}
    <ol className="record-list">
      {entries.map(item => {
        const title = teaching
          ? item.title.replace(/^Teaching Assistant – /,'').replace(/^Teaching Assistant \(Lead TA\) – /,'Lead TA · ')
          : item.title;
        return <RecordRow key={`${item.title}-${item.subtitle}-${item.date}`} title={title}
          subtitle={item.subtitle} period={item.date} supervisor={item.supervisor}>
          <p>{item.description}</p>
          <p>{item.fullDescription}</p>
          {item.location && <p className="record-location">{item.location}</p>}
          {teaching && item.githubUrl && <ExternalLink href={item.githubUrl} className="index-action">
            View on GitHub
          </ExternalLink>}
        </RecordRow>;
      })}
    </ol>
  </div>;
}
