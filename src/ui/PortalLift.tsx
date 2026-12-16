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
  const swing = useRef<HTMLDivElement>(null);
  const figure = useRef<HTMLDivElement>(null);
  const rope = useRef<HTMLSpanElement>(null);
  const hook = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    if (!scene.current || !passage.current || !swing.current || !figure.current || !rope.current || !hook.current) return;
    const {width, height} = scene.current.getBoundingClientRect();
    const figureWidth = Math.min(origin.width, height * .5, width * .52);
    const figureHeight = figureWidth * 1352 / 1163;
    const startingScale = origin.width / figureWidth;
    const startX = origin.left + origin.width * gripX;
    const startY = origin.top + origin.height * gripY;
    const portalWidth = Math.min(width * .86, Math.max(figureWidth * 1.16, clamp(width * .32, 155, 310)));
    const sideInset = Math.max(width * .38, portalWidth / 2 + 12);
    const x = clamp(startX, sideInset, width - sideInset);
    const openingY = clamp(height * .16, 58, 128);
    const grabY = clamp(startY, openingY + figureHeight * .58, height - figureHeight * .79);
    const drop = grabY - openingY;

    scene.current.style.setProperty('--portal-x', `${x}px`);
    scene.current.style.setProperty('--portal-y', `${openingY}px`);
    scene.current.style.setProperty('--portal-width', `${portalWidth}px`);
    scene.current.style.setProperty('--portal-figure-width', `${figureWidth}px`);
    scene.current.style.setProperty('--portal-rope-length', `${drop}px`);

    // Take up the slack, then let the feet trail the wrist as the winch accelerates.
    const exitY = openingY - figureHeight * .62;
    const pull = [
      {offset:.39, y:grabY, angle:0, scale:1, easing:'ease-out'},
      {offset:.45, y:grabY - drop * .075, angle:6, scale:1, easing:'ease-in-out'},
      {offset:.5, y:grabY - drop * .04, angle:9, scale:1, easing:'ease-in'},
      {offset:.64, y:grabY - drop * .34, angle:30, scale:1, easing:'linear'},
      {offset:.79, y:openingY, angle:16, scale:.86, easing:'ease-in'},
      {offset:.91, y:exitY, angle:23, scale:.68},
      {offset:1, y:exitY, angle:23, scale:.68},
    ];

    const pose = (left:number, top:number, angle:number, scale:number) =>
      `translate3d(${left - figureWidth * gripX}px,${top - figureHeight * gripY}px,0) rotate(${angle}deg) scale(${scale})`;
    const cable = [
      {offset:0, y:openingY, easing:'linear'},
      {offset:.2, y:openingY, easing:'cubic-bezier(.42,0,.8,.75)'},
      ...pull,
    ];
    const timing: KeyframeAnimationOptions = {duration:portalDuration, fill:'both'};
    const clip = (y:number) => `inset(${y}px 0 0)`;
    const animations = [
      // Rotate the entire rig about the mouth of the portal to keep the grip locked.
      swing.current.animate([
        {offset:0, transform:'rotate(0deg)'},
        {offset:.45, transform:'rotate(0deg)', easing:'ease-in-out'},
        {offset:.59, transform:'rotate(-5deg)', easing:'ease-in-out'},
        {offset:.73, transform:'rotate(4deg)', easing:'ease-in-out'},
        {offset:.86, transform:'rotate(0deg)'},
        {offset:1, transform:'rotate(0deg)'},
      ],timing),
      figure.current.animate([
        {offset:0, transform:pose(startX,startY,0,startingScale), easing:'ease-out'},
        {offset:.26, transform:pose(x,grabY,0,1)},
        ...pull.map(({offset,y,angle,scale,easing}) => ({offset, transform:pose(x,y,angle,scale), easing})),
      ],timing),
      passage.current.animate([
        {offset:0, clipPath:clip(0), easing:'step-end'},
        {offset:.5, clipPath:clip(openingY)},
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
      <div className="portal-swing" ref={swing}>
        <div className="portal-captured-figure" ref={figure}>
          <img src={mascot} alt=""/>
          <img className="portal-surprised" src={surprised} alt=""/>
        </div>
        <span className="portal-rope" ref={rope}/>
        <span className="portal-hook" ref={hook}/>
      </div>
    </div>
  </div>, document.body);
}
