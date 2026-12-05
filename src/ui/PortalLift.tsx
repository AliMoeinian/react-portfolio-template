import React, {useLayoutEffect, useRef} from 'react';
import {createPortal} from 'react-dom';
import mascot from '../assets/images/ali-voxel-mascot.png';
import surprised from '../assets/images/ali-voxel-surprised.webp';
import vortex from '../assets/images/portal-vortex.webp';

export const portalDuration = 3650;

export function preloadPortal() {
  new Image().src = surprised;
  new Image().src = vortex;
}

const gripX = .22;
const gripY = .29;
const clamp = (value:number, min:number, max:number) => Math.max(min, Math.min(value, max));

export default function PortalLift({origin}:{origin:DOMRect}) {
  const scene = useRef<HTMLDivElement>(null);
  const passage = useRef<HTMLDivElement>(null);
  const figure = useRef<HTMLDivElement>(null);
  const rope = useRef<HTMLSpanElement>(null);
  const hook = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    if (!scene.current || !passage.current || !figure.current || !rope.current || !hook.current) return;
    const {width, height} = scene.current.getBoundingClientRect();
    const figureWidth = Math.min(origin.width, height * .52);
    const figureHeight = figureWidth * 1352 / 1163;
    const startingScale = origin.width / figureWidth;
    const startX = origin.left + origin.width * gripX;
    const startY = origin.top + origin.height * gripY;
    const portalWidth = clamp(width * .32, 155, 310);
    const sideInset = Math.max(width * .38, portalWidth / 2 + 12);
    const x = clamp(startX, sideInset, width - sideInset);
    const openingY = clamp(height * .16, 58, 128);
    const grabY = clamp(startY, openingY + figureHeight * .51, height - figureHeight * .73);
    const drop = grabY - openingY;

    scene.current.style.setProperty('--portal-x', `${x}px`);
    scene.current.style.setProperty('--portal-y', `${openingY}px`);
    scene.current.style.setProperty('--portal-width', `${portalWidth}px`);
    scene.current.style.setProperty('--portal-figure-width', `${figureWidth}px`);
    scene.current.style.setProperty('--portal-rope-length', `${drop}px`);

    // The hook and the mascot share their keyframes from the moment the rope catches the hand.
    const pull = [
      {offset:.44, y:grabY, angle:0, scale:1, easing:'ease-in'},
      {offset:.52, y:grabY - drop * .10, angle:9, scale:1, easing:'ease-in-out'},
      {offset:.62, y:grabY - drop * .35, angle:-8, scale:1, easing:'ease-in-out'},
      {offset:.74, y:grabY - drop * .76, angle:6, scale:.94, easing:'ease-in'},
      {offset:.84, y:openingY, angle:-10, scale:.78, easing:'ease-in'},
      {offset:.94, y:openingY - figureHeight * .43, angle:-17, scale:.56},
      {offset:1, y:openingY - figureHeight * .43, angle:-17, scale:.56},
    ];

    const pose = (left:number, top:number, angle:number, scale:number) =>
      `translate3d(${left - figureWidth * gripX}px,${top - figureHeight * gripY}px,0) rotate(${angle}deg) scale(${scale})`;
    const cable = [
      {offset:0, y:openingY, easing:'linear'},
      {offset:.23, y:openingY, easing:'cubic-bezier(.3,.1,.62,1.12)'},
      ...pull,
    ];
    const timing: KeyframeAnimationOptions = {duration:portalDuration, fill:'both'};
    const clip = (y:number) => `inset(${y}px 0 0)`;
    const animations = [
      figure.current.animate([
        {offset:0, transform:pose(startX,startY,0,startingScale), easing:'ease-out'},
        {offset:.27, transform:pose(x,grabY,0,1)},
        ...pull.map(({offset,y,angle,scale,easing}) => ({offset, transform:pose(x,y,angle,scale), easing})),
      ],timing),
      passage.current.animate([
        {offset:0, clipPath:clip(0), easing:'step-end'},
        {offset:.64, clipPath:clip(openingY)},
        {offset:1, clipPath:clip(openingY)},
      ],timing),
      rope.current.animate(cable.map(({offset,y,easing}) => ({
        offset, transform:`scaleY(${Math.max(0, (y - openingY) / drop)})`, easing,
      })),timing),
      hook.current.animate(cable.map(({offset,y,easing}) => ({
        offset, transform:`translateY(${Math.max(0, y - openingY)}px)`, easing,
      })),timing),
    ];
    return () => animations.forEach(animation => animation.cancel());
  },[origin]);

  return createPortal(<div className="portal-scene" ref={scene} role="status" aria-label="Opening the hidden portal"
    style={{'--portal-duration':`${portalDuration}ms`} as React.CSSProperties}>
    <div className="portal-target" aria-hidden="true">
      <div className="portal-vortex">
        <img src={vortex} alt=""/>
        <span className="portal-current"><i/></span>
      </div>
      <div className="portal-front"><img src={vortex} alt=""/></div>
      <div className="portal-sparks">
        {Array.from({length:7},(_,index) => <i key={index}/>)}
      </div>
    </div>
    <div className="portal-passage" ref={passage} aria-hidden="true">
      <div className="portal-captured-figure" ref={figure}>
        <img src={mascot} alt=""/>
        <img className="portal-surprised" src={surprised} alt=""/>
      </div>
    </div>
    <span className="portal-rope" ref={rope} aria-hidden="true"/>
    <span className="portal-hook" ref={hook} aria-hidden="true"/>
  </div>, document.body);
}
