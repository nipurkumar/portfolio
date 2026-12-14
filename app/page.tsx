import Link from 'next/link';
import { ArrowDown, ArrowDownToLine, ArrowUpRight } from 'lucide-react';
import GatewayView from '../components/gateway-view';
import { name, profiles } from '../src/content';
import { homeDescription, homeTitle, pageMetadata, siteOrigin } from '../src/site';
import { StructuredData } from '../components/structured-data';
import { ProjectCatalog } from '../components/exhibits/project-summary';
import './landing-editorial.css';

export const metadata=pageMetadata('/',homeTitle,homeDescription);

const projectLinks=[
  ['Education','M.Tech Cyber Forensics at NIELIT Srinagar.','/education'],
  ['Experience','IT operations in Kanpur and Web3 development at SubLabs.','/experience'],
  ['Skills','Security, digital forensics and software development.','/skills'],
  ['Certifications','Cloud, blockchain and security training.','/certifications'],
  ['Achievements','GATE 2026 and coding achievements.','/achievements']
];
export default function Home(){
  return <>
    <StructuredData data={{
      '@context':'https://schema.org','@type':'Person',name,description:homeDescription,
      url:siteOrigin?.href,image:siteOrigin?new URL('/assets/portrait.webp',siteOrigin).href:undefined,
      sameAs:Object.values(profiles),
    }}/>
    <section className="gateway" id="gateway">
      <GatewayView/>
      <div className="hero-content">
        <p className="eyebrow">Cybersecurity / Digital Forensics / Software Engineering</p>
        <h1 aria-label="NIPUR KUMAR"><span data-reveal>NIPUR</span><span data-reveal>KUMAR</span></h1>
        <p className="hero-intro">I am pursuing an M.Tech in Cyber Forensics at NIELIT Srinagar. I build security tools and study digital investigations.</p>
        <div className="hero-actions">
          <a href="#portfolio" className="pill solid">Explore portfolio <ArrowDown size={16}/></a>
          <a href="/assets/Nipur_Kumar_Resume.pdf" download className="pill">Download résumé <ArrowDownToLine size={16}/></a>
        </div>
      </div>
      <div className="hero-bottom"><p><span className="availability"/>Open to internships, full-time roles and remote work</p><Link href="/contact">Contact me <ArrowUpRight size={16}/></Link></div>
    </section>
    <section id="portfolio" className="work-index container">
      <div className="section-lead"><div><p className="eyebrow">Portfolio</p><h2>Selected work</h2></div><Link href="/projects" className="pill">View projects <ArrowUpRight size={16}/></Link></div>
      <ProjectCatalog/>
    </section>
    <section className="profile-band" aria-labelledby="profile-title">
      <div className="portrait" role="img" aria-label="Nipur Kumar in profile"/>
      <div className="profile-copy">
        <p className="eyebrow">About</p><h2 id="profile-title">A little about me</h2>
        <p>My interests are SOC operations, incident response and digital evidence. I also enjoy building software and putting what I learn into practice.</p>
        <div className="profile-actions"><Link href="/about" className="pill">About me <ArrowUpRight size={16}/></Link><Link href="/resume" className="pill">View résumé <ArrowUpRight size={16}/></Link></div>
      </div>
    </section>
    <section className="container index-section"><h2>Background</h2><div className="index-grid">{projectLinks.map(([label,note,href])=><Link key={href} href={href}><h3>{label}</h3><p>{note}</p><ArrowUpRight size={20}/></Link>)}</div></section>
    <section className="contact-band container"><h2>Get in touch</h2><Link href="/contact" className="pill solid">Contact me <ArrowUpRight size={16}/></Link></section>
  </>;
}
