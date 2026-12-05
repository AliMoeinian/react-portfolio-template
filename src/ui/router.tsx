import React, { createContext, startTransition, useContext, useEffect, useState } from 'react';
type Navigate = (path:string, options?:{replace?:boolean}) => void;
const RouteContext = createContext<{path:string; navigate:Navigate}>({path:'/', navigate:()=>{}});
const pathNow = () => window.location.pathname.replace(/\/+$/, '') || '/';
export function Router({children}: {children: React.ReactNode}) {
  const [path, setPath] = useState(pathNow);
  useEffect(() => {
    const back = () => {
      const next = pathNow();
      startTransition(() => setPath(next));
    };
    window.addEventListener('popstate', back);
    return () => window.removeEventListener('popstate', back);
  }, []);
  const navigate:Navigate = (next, {replace = false} = {}) => {
    if (next !== window.location.pathname) {
      if (replace) window.history.replaceState({}, '', next);
      else window.history.pushState({}, '', next);
    }
    const current = pathNow();
    startTransition(() => setPath(current));
  };
  return <RouteContext.Provider value={{path, navigate}}>{children}</RouteContext.Provider>;
}
export const useRoute = () => useContext(RouteContext);
export function Link({to, children, onClick, ...props}: Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & {to: string}) {
  const {navigate} = useRoute();
  return <a {...props} href={to} onClick={e => {
    onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || props.target === '_blank') return;
    if (!to.startsWith('/') || to.startsWith('//')) return;
    e.preventDefault(); navigate(to);
  }}>{children}</a>;
}
