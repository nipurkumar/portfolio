'use client';

import Link from 'next/link';

export default function PageError({reset}:{reset:()=>void}){
 return <section className="container content recovery">
  <h1>This page couldn’t finish loading</h1>
  <p>Retry the current page, or continue from the portfolio home.</p>
  <div className="link-list">
   <button type="button" onClick={reset}>Try again</button>
   <Link className="pill" href="/">Portfolio home</Link>
  </div>
 </section>;
}
