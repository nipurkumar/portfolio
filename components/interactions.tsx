'use client';
import { useState,type FormEvent } from 'react';
import { email } from '../src/content';
import { contactDraft } from '../src/contact-draft';

export function Contact(){
  const [status,setStatus]=useState('');
  function compose(event:FormEvent<HTMLFormElement>){
    event.preventDefault();
    const data=new FormData(event.currentTarget);
    location.href=contactDraft(email,String(data.get('name')),String(data.get('email')),String(data.get('message')));
  }
  return <><button onClick={async()=>{try{await navigator.clipboard.writeText(email);setStatus('Email copied.');}catch{setStatus(email);}}}>Copy email</button><p role="status">{status}</p><h2>Compose an email</h2><form onSubmit={compose}><label>Your name<input required name="name" autoComplete="name" maxLength={80}/></label><label>Your email<input required type="email" name="email" autoComplete="email" maxLength={160}/></label><label>Message<textarea required name="message" rows={5} maxLength={1000}/></label><button type="submit">Open email draft</button></form></>;
}
export function PrintButton(){return <button className="no-print" onClick={()=>window.print()}>Print résumé</button>;}
