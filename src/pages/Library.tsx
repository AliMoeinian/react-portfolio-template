import React from 'react';
import publications from '../data/publicationsData.json';
import achievements from '../data/achievementsData.json';
import articles from '../data/ArticlesData.json';
import {PageHeader, ExternalLink, RecordRow} from '../ui/shared';

function PaperRow({article}:{article:(typeof articles)[number]}) {
  const journalLink = 'journalLink' in article ? article.journalLink : undefined;
  const status = <span className="publication-status" data-status={article.status}>{article.status}</span>;

  return <RecordRow title={article.title} badge={status}>
    <div className="publication-links">
      {article.link && <ExternalLink href={article.link} className="index-action">Read paper</ExternalLink>}
      {journalLink && <ExternalLink href={journalLink} className="index-action">Journal article</ExternalLink>}
      {article.venueUrl && <ExternalLink href={article.venueUrl} className="index-action">{article.readTime}</ExternalLink>}
      {!article.link && !journalLink && <span>Paper link not available yet</span>}
    </div>
  </RecordRow>;
}

export default function Library({page}:{page:string}){
  if (page==='/achievements') return <>
    <PageHeader title="Achievements"/>
    <ol className="achievement-ledger">
      {achievements.map((award,index)=><li key={award.title+'-'+index}>
        <span className="achievement-date" data-dated={Boolean(award.year)}>{award.year ? <time dateTime={award.year}>{award.year}</time> : 'Community'}</span>
        <div><h2>{award.title}</h2><p>{award.description}</p></div>
      </li>)}
    </ol>
  </>;

  if (page==='/articles') return <>
    <PageHeader title="Articles & Research"/>
    <ol className="record-list">
      {articles.map(article => <PaperRow key={article.id} article={article}/>)}
    </ol>
  </>;

  return <>
    <PageHeader title="Books & Tutorials"/>
    <ol className="record-list">
      {publications.map(book => <RecordRow key={book.title} title={book.title}>
        <p className="record-meta">{book.category} · <time dateTime={book.year}>{book.year}</time></p>
        <p>{book.description}</p>
        {book.downloadable && book.downloadUrl &&
          <ExternalLink href={book.downloadUrl} className="index-action">View resource</ExternalLink>}
      </RecordRow>)}
    </ol>
  </>;
}
