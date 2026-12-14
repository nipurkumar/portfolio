import type { ProjectSlug } from '../../src/project-navigation';

// Static, decorative technical drawings. They are not screenshots, metrics,
// biometric data or evidence; no canvas, assets or animation are required.
export function ProjectIllustration({slug}:{slug:ProjectSlug}){
 const drawing=(()=>{
  switch(slug){
   case 'noctyrax':return <><path d="M26 26h188v106H26z M26 49h188 M150 49v83"/><path d="M38 91h22l10-19 13 37 15-27h15l12-16 15 25" strokeWidth="2.2"/><path d="M162 65h39m-39 14h28m-28 14h33m-33 14h20" opacity=".65"/><circle cx="38" cy="37" r="2.5" fill="currentColor"/><circle cx="47" cy="37" r="2.5"/><circle cx="56" cy="37" r="2.5"/></>;
   case 'evinexus':return <><path d="M44 45l59-22 64 22-59 24z M44 45v25l64 24 59-25V45 M44 70v25l64 24 59-25V69 M44 95v22l64 24 59-24V94"/><path d="M108 69v72 M53 83l43 16 M53 108l43 16" opacity=".65"/><circle cx="177" cy="104" r="26" fill="var(--diagram-surface)" strokeWidth="2"/><path d="m165 104 8 8 16-18" strokeWidth="2.5"/></>;
   case 'scanchain':return <><path d="M28 40h65v38H51L38 90V78H28z M147 82h65v38h-11v12l-13-12h-41z"/><path d="M93 59h27v23m27 19h-27V82" strokeDasharray="4 5"/><path d="M108 71h24v29h-24z M113 71v-6a7 7 0 0 1 14 0v6" strokeWidth="2"/><path d="M39 53h41m-41 12h25m94 29h41m-41 12h25" opacity=".75"/></>;
   case 'worksync':return <><path d="M25 59h44v43H25z M171 59h44v43h-44z M93 46h54v66H93z M103 59h34v40h-34z"/><path d="M69 80h24m54 0h24 M85 73l8 7-8 7 M163 73l8 7-8 7" strokeWidth="2"/><circle cx="120" cy="79" r="9"/><path d="M120 70v18m-9-9h18 M47 102v20h146v-20" strokeDasharray="4 5"/><path d="M36 71h22m-22 11h17m123-11h22m-22 11h17" opacity=".7"/></>;
   case 'fras':return <><path d="M65 48V25h23m64 0h23v23m0 64v23h-23m-64 0H65v-23" strokeWidth="2"/><path d="M120 30c-28 0-42 23-40 48l6 25 16 21 18 7 18-7 16-21 6-25c2-25-12-48-40-48z M80 78l21-19 19 8 19-8 21 19 M86 103l18-12 16 13 16-13 18 12 M101 59l19-29 19 29 M120 67v37 M104 91l-3-32m35 32 3-32 M104 91l-2 33m34-33 2 33"/><path d="M95 77l12 2m26 0 12-2 M110 114h20" strokeWidth="2"/><path d="M54 89h132" strokeDasharray="3 5" opacity=".55"/></>;
   case 'aws-investigation':return <><path d="M25 25h190v108H25z M43 44v69h153 M43 61h153M43 87h153" opacity=".55"/><path d="M43 96l22-17 22 9 22-32 22 17 22-24 21 39 22-12" strokeWidth="2"/><path d="M43 70h153" strokeDasharray="6 4"/><path d="M65 115v8m44-8v8m44-8v8m43-8v8"/></>;
   case 'insider-threat':return <><path d="M33 57h46v64H33z M43 57V36h26v21 M50 43h4m7 0h4 M46 92h20"/><path d="M79 89h36m-7-7 7 7-7 7" strokeWidth="2"/><path d="M120 41h76l14 14v72h-90z M196 41v15h14 M132 67h64 M132 78h52 M132 89h64 M132 100h45"/><path d="m183 113 6 6 12-14" strokeWidth="2.5"/></>;
  }
 })();
 return <div className="catalog-visual" aria-hidden="true"><svg viewBox="0 0 240 160" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" focusable="false"><path d="M10 22V10h12m196 0h12v12m0 116v12h-12M22 150H10v-12" opacity=".36"/>{drawing}</svg></div>;
}
