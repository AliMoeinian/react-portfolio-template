import React, {useId} from 'react';

export default function RetroFolder() {
  const gradient=useId();
  return <svg className="retro-folder" viewBox="0 0 180 145" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id={gradient} x2="0" y2="1">
        <stop className="folder-face-light"/>
        <stop className="folder-face-shade" offset="1"/>
      </linearGradient>
    </defs>
    <path className="folder-back" d="M16 38V26a9 9 0 0 1 9-9h39l17 17h74a9 9 0 0 1 9 9v78a9 9 0 0 1-9 9H25a9 9 0 0 1-9-9Z"/>
    <path className="folder-sheet" d="M44 43h96a4 4 0 0 1 4 4v60H40V47a4 4 0 0 1 4-4Z"/>
    <path className="folder-front" d="M15 63a7 7 0 0 1 7-8h57l11-7h67a7 7 0 0 1 7 8l-8 67a8 8 0 0 1-8 7H32a8 8 0 0 1-8-7Z"
      fill={`url(#${gradient})`}/>
    <path className="folder-highlight" d="M25 61h55l11-7h63"/>
  </svg>;
}
