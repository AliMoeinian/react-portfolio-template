import React, {useId} from 'react';
import {
  siApachekafka, siApachespark, siCplusplus, siCrewai, siDocker, siFastapi, siFlask,
  siGit, siGithub, siHuggingface, siLangchain, siLanggraph, siLinux, siMongodb,
  siMysql, siNeo4j, siNumpy, siPandas, siPostgresql, siPython, siPytorch, siScikitlearn, siSqlite
} from 'simple-icons';
import Icon from './Icon';
import {asset} from './shared';
import matplotlib from '../assets/logos/skill-matplotlib.svg';
import seaborn from '../assets/logos/skill-seaborn.svg';

const marks = new Map<string,{path:string;hex:string}>([
  ['kafka',siApachekafka],['spark',siApachespark],['cpp',siCplusplus],
  ['docker',siDocker],['fastapi',siFastapi],['flask',siFlask],['git',siGit],['github',siGithub],
  ['hugging face transformers',siHuggingface],['langchain',siLangchain],
  ['langgraph',siLanggraph],['linux',siLinux],['mongodb',siMongodb],['mysql',siMysql],['neo4j',siNeo4j],
  ['numpy',siNumpy],['pandas',siPandas],['postgres',siPostgresql],['python',siPython],['pytorch',siPytorch],
  ['scikit-learn',siScikitlearn],['sqlite',siSqlite],['crewai',siCrewai],
  // Power BI from Simple Icons 11.15.0.
  ['power bi',{path:'M10 12a1 1 0 0 1 1 1v11H4a1 1 0 0 1-1-1V13a1 1 0 0 1 1-1h6Zm-2-.5V7a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v17h-4.5V13a1.5 1.5 0 0 0-1.5-1.5H8Zm5-6V1a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v22a1 1 0 0 1-1 1h-3.5V7A1.5 1.5 0 0 0 15 5.5h-2Z',hex:'F2C811'}]
]);

const brandAssets: Record<string,string> = {Matplotlib:matplotlib,Seaborn:seaborn};

const illustrations: Record<string,string> = {
  'Large Language Models (LLMs)':'llm',
  'Prompt Engineering':'prompt',
  'Retrieval-Augmented Generation (RAG)':'rag',
  'Agent Development & Tool Use':'agent',
  'Knowledge Graphs':'graph',
  'Context Engineering':'context',
  'LLM Evaluation & Benchmarking':'evaluation',
  'Data Visualization':'data-visualization',
  'Delta Lake':'delta-lake',
  'Apache Iceberg':'iceberg',
  HDFS:'hdfs',
  ChromaDB:'chroma-db',
  'Object Storage (MinIO/S3)':'object-storage',
  'System Design':'system-design',
  'Clean Code':'clean-code',
  SQL:'sql',
  'Scientific Research':'research',
  Mentorship:'mentorship',
  'Technical Writing & Documentation':'writing',
  'Public Speaking':'speaking'
};

function RaisedMark({path,hex}:{path:string;hex:string}) {
  const id=useId();
  const pythonSplit=path===siPython.path ? path.indexOf('m9.656 4.364') : -1;
  const pieces=pythonSplit>0
    ? [{path:path.slice(0,pythonSplit),color:'#3776ab'},{path:'M18.418 6.119'+path.slice(pythonSplit+'m9.656 4.364'.length),color:'#ffdb49'}]
    : [{path,color:`#${hex}`}];

  return <svg className="skill-raised-mark" viewBox="-2 -2 30 30" aria-hidden="true">
    <defs>{pieces.map(({color},index)=><linearGradient key={index} id={`${id}-${index}`} x2=".27" y2="1">
      <stop stopColor={`color-mix(in srgb,${color},white 54%)`}/>
      <stop offset=".45" stopColor={`color-mix(in srgb,${color},white 24%)`}/>
      <stop offset="1" stopColor={`color-mix(in srgb,${color},#8296b2 20%)`}/>
    </linearGradient>)}</defs>
    {pieces.map((piece,index)=><g key={index}>
      <path d={piece.path} transform="translate(1.1 2.3)" fill={`color-mix(in srgb,${piece.color},#0d1d28 62%)`}/>
      <path d={piece.path} fill={`url(#${id}-${index})`} stroke="#faf7eb" strokeOpacity=".22" strokeWidth=".28"/>
    </g>)}
  </svg>;
}

export default function SkillMark({name, icon, fallback}:{name:string;icon:string;fallback:string}) {
  const illustration = illustrations[name];
  if (illustration) return <img className="skill-illustration" src={asset(`skill-${illustration}`)} width="112" height="112" alt=""/>;
  if (brandAssets[name]) return <img className="skill-raised-mark skill-logo-image" src={brandAssets[name]} width="112" height="112" alt=""/>;
  const mark = marks.get(name.toLowerCase()) ?? marks.get(icon);
  return mark ? <RaisedMark path={mark.path} hex={mark.hex}/> : <Icon name={fallback}/>;
}
