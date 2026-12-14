import type { Metadata } from 'next';
import { projects } from './content';

export const professionalPages = {
 about: ['About', 'About me, my M.Tech in Cyber Forensics and my interests in security operations and digital evidence.'],
 education: ['Education', 'Academic background in cyber forensics and computer science, from Kanpur to NIELIT Srinagar.'],
 experience: ['Experience', 'Internship experience in IT operations at JS Exports International and Web3 development at SubLabs.'],
 skills: ['Skills', 'Explore practical skills in security operations, digital forensics, software engineering, cloud and blockchain.'],
 certifications: ['Certifications', 'Course completions and practical training in AWS, Ethereum and cybersecurity.'],
 achievements: ['Achievements', 'GATE 2026 qualification and technical problem-solving milestones.'],
 resume: ['Résumé', 'Read or download my résumé, including education, internships, projects and skills.'],
 contact: ['Contact', 'Get in touch with me about cybersecurity, digital forensics and software engineering opportunities.'],
} as const;

export const routePaths = [
 '/', ...Object.keys(professionalPages).map(section => '/'+section),
 '/projects', ...projects.map(project => '/projects/'+project.slug),
];

const configuredOrigin = process.env.PORTFOLIO_URL?.trim();
export const siteOrigin = configuredOrigin ? new URL(configuredOrigin) : undefined;
if(siteOrigin && (siteOrigin.protocol!=='https:' || siteOrigin.pathname!=='/' || siteOrigin.search || siteOrigin.hash || siteOrigin.username || siteOrigin.password)){
 throw new Error('PORTFOLIO_URL must be the HTTPS origin, without credentials, path, query or fragment.');
}

export const homeTitle = 'Nipur Kumar — Cybersecurity & Digital Forensics';
export const homeDescription = 'I’m pursuing an M.Tech in Cyber Forensics at NIELIT Srinagar. Explore my software projects, forensic research and internship experience.';
const sharingImage = {url:'/assets/social.jpg',width:1200,height:630,alt:'Nipur Kumar · Cybersecurity and Digital Forensics'};

export function pageMetadata(path:string,title:string,description:string):Metadata {
 const url = siteOrigin && new URL(path,siteOrigin);
 return {
  title: path==='/' ? {absolute:title} : title,
  description,
  alternates: url ? {canonical:url} : undefined,
  openGraph:{type:'website',title,description,url,siteName:'Nipur Kumar',images:url?[sharingImage]:undefined},
  twitter:{card:'summary_large_image',title,description,images:url?[sharingImage]:undefined},
 };
}
