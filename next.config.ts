import type { NextConfig } from 'next';

const dev = process.env.NODE_ENV === 'development';
const policy = [
 "default-src 'self'",
 `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ''}`,
 "script-src-attr 'none'",
 "style-src 'self' 'unsafe-inline'",
 "img-src 'self' data: blob:",
 "font-src 'self'",
 "connect-src 'self'",
 "frame-src 'self'",
 "object-src 'none'",
 "base-uri 'none'",
 "form-action 'self' mailto:",
].join('; ');

const config:NextConfig = {
 poweredByHeader:false,
 async headers(){
  return [
   {source:'/:path*',headers:[
    {key:'Referrer-Policy',value:'strict-origin-when-cross-origin'},
    {key:'X-Content-Type-Options',value:'nosniff'},
    {key:'X-Frame-Options',value:'DENY'},
    {key:'Permissions-Policy',value:'camera=(), microphone=(), geolocation=()'},
    {key:'Content-Security-Policy',value:policy+"; frame-ancestors 'none'"},
   ]},
   {source:'/assets/Nipur_Kumar_Resume.pdf',headers:[
    {key:'X-Frame-Options',value:'SAMEORIGIN'},
    {key:'Content-Security-Policy',value:policy+"; frame-ancestors 'self'"},
   ]},
  ];
 },
};
export default config;
