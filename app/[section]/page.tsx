import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowDownToLine, ArrowUpRight, FileText, Mail, Phone } from 'lucide-react';
import { notFound } from 'next/navigation';
import { Contact, PrintButton } from '../../components/interactions';
import { CredentialGallery, EducationJourney, ExperienceChambers, SkillExplorer } from '../../components/professional-interactives';
import { ProfessionalScene } from '../../components/professional-scene';
import { ResumeViewer } from '../../components/resume-viewer';
import { bio, email, location, phone, profiles, roles } from '../../src/content';
import './professional.css';

import { pageMetadata, professionalPages } from '../../src/site';

type Section=keyof typeof professionalPages;
const resume='/assets/Nipur_Kumar_Resume.pdf';
type Params={params:Promise<{section:string}>};
export const dynamicParams=false;
export function generateStaticParams(){return Object.keys(professionalPages).map(section=>({section}));}
export async function generateMetadata({params}:Params):Promise<Metadata>{const {section}=await params;const entry=professionalPages[section as Section];return entry?pageMetadata('/'+section,entry[0],entry[1]):{};}

function About(){
 return <section className="pro pro-about">
  <div className="about-spread">
   <div className="about-copy"><p className="eyebrow">About</p><h1>Nipur<br/> Kumar</h1><p className="pro-lede">{bio}</p><p className="motto">Hustle till death.</p></div>
   <figure className="about-portrait"><ProfessionalScene kind="about"/><figcaption>Nipur Kumar portrait</figcaption></figure>
  </div>
  <section className="about-notes"><h2>What interests me</h2><div><p>I want to work in security operations or digital forensics. I’m particularly interested in investigating incidents, checking evidence integrity and building tools that make those tasks easier.</p><p>Outside technology, I follow cricket and geopolitics.</p><Link className="pill" href="/contact">Career opportunities <ArrowUpRight size={16}/></Link></div></section>
 </section>;
}
function Education(){
 return <section className="pro pro-education"><header className="pro-heading"><p className="eyebrow">Academic background</p><h1>Education</h1><p className="pro-lede">I completed my B.Tech in Kanpur and am now pursuing my M.Tech at NIELIT Srinagar.</p></header><EducationJourney/></section>;
}
function Experience(){
 return <section className="pro pro-experience"><header className="pro-heading"><div><p className="eyebrow">Professional experience</p><h1>Experience</h1></div><p className="pro-lede">My internship experience in IT operations and Web3 development.</p></header><ExperienceChambers/></section>;
}
function Skills(){
 return <section className="pro pro-skills"><header className="pro-heading"><p className="eyebrow">Technical skills</p><h1>Skills</h1></header><SkillExplorer/></section>;
}
function Certifications(){
 return <section className="pro pro-certifications"><header className="pro-heading"><p className="eyebrow">Courses and training</p><h1>Certifications</h1><p className="pro-lede">Courses I have completed in cloud computing, cybersecurity and blockchain.</p></header><CredentialGallery/></section>;
}
function Achievements(){
 return <section className="pro pro-achievements">
  <div className="achievement-spread"><div><p className="eyebrow">GATE 2026 · Qualified</p><h1>Achievements</h1><p className="achievement-score">326<span>GATE score</span></p><p className="pro-lede">Computer Science and Information Technology</p></div><ProfessionalScene kind="achievements"/></div>
  <dl className="achievement-metrics"><div><dt>Marks</dt><dd>27.98 <small>/ 100</small></dd></div><div><dt>All India Rank</dt><dd>36,035</dd></div><div><dt>Total candidates</dt><dd>211,020</dd></div></dl>
  <p className="achievement-validity">8 February 2026 · IIT Guwahati · Scorecard valid through 31 March 2029</p>
  <section className="coding-results"><h2>Problem solving</h2><a href={profiles.HackerRank}>5-star Problem Solving on HackerRank <ArrowUpRight size={19}/></a><a href={profiles.LeetCode}>300+ DSA problems solved across LeetCode and HackerRank <ArrowUpRight size={19}/></a></section>
 </section>;
}
function Resume(){
 return <section className="pro pro-resume">
  <div className="resume-controls"><p className="eyebrow">Download or read online</p><h1>Résumé</h1><p className="pro-lede">My résumé covers my education, internships, technical skills and projects.</p>
   <div className="pro-actions no-print"><a href={resume} download className="pill solid">Download PDF <ArrowDownToLine size={17}/></a><a href={resume} className="pill">Open PDF <FileText size={17}/></a><PrintButton/></div>
   <div className="resume-ambient no-print"><ProfessionalScene kind="resume"/></div>
  </div>
  <ResumeViewer pdf={resume}>
   <Image src="/assets/resume-preview.webp" alt="Preview of Nipur Kumar’s public résumé. Use Open PDF for the accessible text version." width={1091} height={1544} unoptimized priority/>
  </ResumeViewer>
 </section>;
}
function ContactPage(){
 return <section className="pro pro-contact">
  <div className="contact-spread"><div><p className="eyebrow">Contact</p><h1>Contact me</h1><p className="pro-lede">I’m open to internships, full-time roles and remote work. I’m currently based in Srinagar and am not planning to relocate.</p><div className="contact-direct"><a href={'mailto:'+email}><Mail size={19}/>{email}</a><a href={'tel:'+phone.replaceAll(' ','')}><Phone size={19}/>{phone}</a></div><p>{location}</p></div><ProfessionalScene kind="contact"/></div>
  <div className="contact-grid"><section><h2>Professional links</h2><div className="contact-links">{Object.entries(profiles).map(([label,url])=><a key={label} href={url}><ArrowUpRight size={19}/> {label}</a>)}<a href={resume} download><ArrowDownToLine size={19}/> Download résumé</a></div><h3>Roles of interest</h3><ul className="role-list">{roles.map(role=><li key={role}>{role}</li>)}</ul><p>Native Hindi and professional English.</p></section><section className="contact-composer"><Contact/></section></div>
 </section>;
}
const pages:Record<Section,()=>React.ReactNode>={about:About,education:Education,experience:Experience,skills:Skills,certifications:Certifications,achievements:Achievements,resume:Resume,contact:ContactPage};
export default async function SectionPage({params}:Params){
 const {section}=await params;
 if(!Object.hasOwn(pages,section))notFound();
 const Page=pages[section as Section];
 return <Page/>;
}
