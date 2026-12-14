const encoder=new TextEncoder();
const hex=(bytes:Uint8Array)=>Array.from(bytes,byte=>byte.toString(16).padStart(2,'0')).join('');
export async function sha256(text:string){
 return hex(new Uint8Array(await crypto.subtle.digest('SHA-256',encoder.encode(text))));
}
export async function encryptRoundTrip(text:string){
 const key=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']);
 const iv=crypto.getRandomValues(new Uint8Array(12));
 const sealed=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,encoder.encode(text));
 const opened=await crypto.subtle.decrypt({name:'AES-GCM',iv},key,sealed);
 return {ciphertext:hex(new Uint8Array(sealed)),iv:hex(iv),plaintext:new TextDecoder().decode(opened)};
}
