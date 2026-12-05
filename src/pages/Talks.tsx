import React from 'react';
import articles from '../data/ArticlesData.json';
import {researchWeekTalk as talk} from '../data/talks';
import {ExternalLink, PageHeader, RecordRow} from '../ui/shared';

export default function Talks() {
  return <div className="compact-page">
    <PageHeader title="Talks"/>
    <ol className="record-list">
      <RecordRow title={talk.title} subtitle={talk.day}>
        <p>{talk.event}</p>
        <p>{talk.time} · {talk.venue}<br/>{talk.room}</p>
        <ExternalLink className="index-action" href={talk.href}>Event details</ExternalLink>
      </RecordRow>
      {articles.filter(article => 'presentation' in article && article.presentation).map(article => <RecordRow key={article.id} title={article.title} subtitle={article.date}>
        <p>{article.presentation}</p>
        <p>{article.readTime}</p>
        {article.venueUrl && <ExternalLink className="index-action" href={article.venueUrl}>Conference</ExternalLink>}
      </RecordRow>)}
      <RecordRow title="AI in Intelligent Detection of Financial Crimes" subtitle="2026">
        <p>Idea Show, 57th Edition</p>
        <p>Project presentation · 2nd place</p>
      </RecordRow>
    </ol>
  </div>;
}
