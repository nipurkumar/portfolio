export function contactDraft(recipient:string,name:string,replyTo:string,message:string){
 const sender=name.trim().replace(/[\r\n]+/g,' ');
 const subject=encodeURIComponent('Portfolio inquiry from '+sender);
 const body=encodeURIComponent(`${message.trim()}\n\n${sender} · ${replyTo.trim()}`);
 return `mailto:${recipient}?subject=${subject}&body=${body}`;
}
