'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowDownToLine, ArrowUpRight, Menu, X } from 'lucide-react';
import { createContext, startTransition, useContext, useEffect, useRef, useState } from 'react';
import { RouteMotion } from './route-motion';
import type { ReactNode } from 'react';

export const routes = [
  ['About','/about'], ['Education','/education'], ['Experience','/experience'],
  ['Skills','/skills'], ['Projects','/projects'], ['Certifications','/certifications'],
  ['Achievements','/achievements'], ['Résumé','/resume'], ['Contact','/contact']
] as const;
const presets = ['Auto','Low','Medium','High','Ultra'] as const;
export type Quality = typeof presets[number];
export type Theme='dark'|'light';
const Appearance=createContext<Theme>('dark');
export const useTheme=()=>useContext(Appearance);
const Graphics = createContext<Quality>('Auto');
export const useQuality = () => useContext(Graphics);
export const resumeUrl = '/assets/Nipur_Kumar_Resume.pdf';

export function Mark() {
  return <svg aria-hidden="true" viewBox="0 0 44 24" width="44" height="24"><path fill="currentColor" d="M1 23V1h4l12 16V1h4v22h-4L5 7v16zm24 0V1h4v9L38 1h6L34 12l10 11h-6l-9-10v10z"/></svg>;
}

export function Shell({children}:{children:ReactNode}) {
  const path=usePathname();
  const dialog=useRef<HTMLDialogElement>(null);
  const [quality,setQuality]=useState<Quality>('Auto');
  const [theme,setTheme]=useState<Theme>('dark');
  useEffect(()=>{
    try{
      const saved=localStorage.getItem('nk-quality') as Quality;
      if(presets.includes(saved))startTransition(()=>setQuality(saved));
      if(localStorage.getItem('nk-theme')==='light'){
        document.documentElement.dataset.theme='light';
        startTransition(()=>setTheme('light'));
      }
    }catch{}
  },[]);
  function saveTheme(){
    const value=theme==='dark'?'light':'dark';
    document.documentElement.dataset.theme=value;
    setTheme(value);
    try{localStorage.setItem('nk-theme',value);}catch{}
  }
  function saveQuality(value:Quality){
    setQuality(value);
    try{localStorage.setItem('nk-quality',value);}catch{}
  }
  useEffect(()=>{dialog.current?.close();},[path]);
  const active=(href:string)=>path===href || (href==='/projects' && path.startsWith('/projects/'));
  return <Appearance.Provider value={theme}><Graphics.Provider value={quality}>
    <a className="skip" href="#main">Skip to content</a>
    <header className="topbar">
      <Link href="/" aria-label="Nipur Kumar home" className="brand"><Mark/><span>Nipur Kumar</span></Link>
      <nav aria-label="Primary">
        {routes.filter(([,href])=>['/about','/projects','/contact'].includes(href)).map(([label,href])=><Link key={href} href={href} aria-current={active(href)?'page':undefined}>{label}</Link>)}
      </nav>
      <div className="top-actions"><Link href="/resume" className="resume-nav"><ArrowDownToLine size={15}/> <span>Résumé</span></Link><button onClick={()=>dialog.current?.showModal()} aria-haspopup="dialog"><Menu size={18}/> Menu</button></div>
    </header>
    <dialog ref={dialog} className="menu" aria-label="Portfolio menu" onClick={(event)=>{if(event.target===event.currentTarget)dialog.current?.close();}}>
      <div className="menu-head"><Link href="/" aria-label="Home" onClick={()=>dialog.current?.close()}><Mark/></Link><button onClick={()=>dialog.current?.close()}><X size={20}/> Close</button></div>
      <nav aria-label="All pages">{routes.map(([label,href])=><Link key={href} href={href} prefetch={false} onClick={()=>dialog.current?.close()} aria-current={active(href)?'page':undefined}>{label}<ArrowUpRight size={25}/></Link>)}</nav>
      <div className="menu-settings">
        <button onClick={saveTheme}>{theme==='dark'?'Light theme':'Dark theme'}</button>
        <label>Graphics quality <select value={quality} onChange={event=>saveQuality(event.target.value as Quality)}>{presets.map(value=><option key={value}>{value}</option>)}</select></label>
      </div>
    </dialog>
    <RouteMotion/>
    <main id="main" tabIndex={-1}>{children}</main>
    <footer className="foot"><Link href="/" className="brand" aria-label="Nipur Kumar home"><Mark/><span>Nipur Kumar</span></Link><Link href="/contact">Contact <ArrowUpRight size={15}/></Link></footer>
  </Graphics.Provider></Appearance.Provider>;
}
