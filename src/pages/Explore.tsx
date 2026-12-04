import React, {useState} from 'react';
import skills from '../data/skillsData.json';
import Icon from '../ui/Icon';
import {PageHeader} from '../ui/shared';
import SkillMark from '../ui/SkillMark';

const categoryIcons = ['robot','data','layers','code','data','layers','journey','research'];

export default function Explore() {
  const [active,setActive]=useState<number|null>(0);
  return <>
    <PageHeader eyebrow="02 / THE TOOLKIT" title="Skills that connect the dots." description="From language models to data platforms, a toolkit built through research, teaching and hands-on projects."/>
    <div className="skill-dice-list">
      {skills.map((group,index)=>{
        const open=active===index;
        const icon=categoryIcons[index%categoryIcons.length];
        return <section className={`skill-dice-row ${open?'skill-dice-open':''}`} key={group.category}>
          <h2><button type="button" id={`toolkit-toggle-${index}`} aria-expanded={open}
            aria-controls={`toolkit-dice-${index}`} onClick={()=>setActive(open?null:index)}>
            <Icon name={icon}/><span>{group.category}</span><span className="skill-toggle-sign" aria-hidden="true">{open?'−':'+'}</span>
          </button></h2>
          <ul id={`toolkit-dice-${index}`} className="skill-dice" aria-labelledby={`toolkit-toggle-${index}`} hidden={!open}>
            {open&&group.items.map((item,i)=><li key={item.name} style={{'--die-delay':`${Math.min(i,7)*24}ms`} as React.CSSProperties}>
              <span className="skill-die"><SkillMark name={item.name} icon={item.icon} fallback={icon}/></span>
              <span>{item.name}</span>
            </li>)}
          </ul>
        </section>;
      })}
    </div>
  </>;
}
