import {useCallback, useRef, useState} from 'react';

export function useChapterRail(length:number, initialIndex = 0) {
  const track = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState(initialIndex);

  const select = useCallback((index:number, behavior:ScrollBehavior = 'auto')=>{
    const rail = track.current;
    const item = rail?.children[index] as HTMLElement | undefined;
    if (!rail || !item) return;
    if (behavior === 'auto') setSelected(index);
    rail.scrollTo({left:item.offsetLeft + (item.offsetWidth - rail.clientWidth)/2, behavior});
  },[]);

  function step(delta:number) {
    const next = Math.min(length-1, Math.max(0, selected+delta));
    select(next, matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');
  }

  function sync() {
    const rail = track.current;
    if (!rail) return;
    const center = rail.scrollLeft + rail.clientWidth/2;
    const distances = Array.from(rail.children, node=>{
      const item = node as HTMLElement;
      return Math.abs(item.offsetLeft + item.offsetWidth/2 - center);
    });
    setSelected(distances.indexOf(Math.min(...distances)));
  }

  return {track, selected, select, step, sync};
}
