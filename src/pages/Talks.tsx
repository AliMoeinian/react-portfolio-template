import React from 'react';
import articles from '../data/ArticlesData.json';
import {researchWeekTalk as talk} from '../data/talks';
import {ExternalLink, PageHeader} from '../ui/shared';

export default function Talks() {
  return <div className="compact-page">
    <PageHeader title="Talks" description="Research presentations and speaking engagements."/>
    <div className="folio-index talk-list">
      <article className="index-entry">
        <div>
          <p className="index-meta">{talk.event}<time dateTime={talk.date}>{talk.day}</time></p>
          <h2>{talk.title}</h2>
          <p>{talk.time} · {talk.venue}<br/>{talk.room}</p>
        </div>
        <ExternalLink className="index-action" href={talk.href}>Event details</ExternalLink>
      </article>
      {articles.filter(article => 'presentation' in article && article.presentation).map(article => <article className="index-entry" key={article.id}>
        <div>
          <p className="index-meta">{article.presentation}<time dateTime={article.date}>{article.date}</time></p>
          <h2>{article.title}</h2>
          <p>{article.readTime}</p>
        </div>
        {article.venueUrl && <ExternalLink className="index-action" href={article.venueUrl}>Conference</ExternalLink>}
      </article>)}
      <article className="index-entry">
        <div>
          <p className="index-meta">Idea Show, 57th Edition<time dateTime="2026">2026</time></p>
          <h2>AI in Intelligent Detection of Financial Crimes</h2>
          <p>Project presentation · 2nd place</p>
        </div>
      </article>
    </div>
  </div>;
}
