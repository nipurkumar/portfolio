'use client';
import { useState,type ReactNode } from 'react';

export function ResumeViewer({pdf,children}:{pdf:string;children:ReactNode}) {
 const [native,setNative]=useState(false);
 return <figure className="resume-sheet">
  <div className="resume-switch no-print">
   <button type="button" aria-pressed={!native} onClick={()=>setNative(false)}>Page preview</button>
   <button type="button" aria-pressed={native} onClick={()=>setNative(true)}>PDF viewer</button>
  </div>
  {native&&<div className="resume-native no-print"><iframe title="Nipur Kumar résumé PDF" src={pdf}/><a href={pdf}>Open PDF in a separate page</a></div>}
  <div className={native?'resume-image print-only':'resume-image'}>{children}</div>
  <figcaption className="no-print">{native?'PDF viewer availability depends on your browser.':'Page 1 · Rendered from the public PDF'}</figcaption>
 </figure>;
}
