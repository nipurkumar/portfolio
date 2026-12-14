import { Museum } from '../../components/exhibits/museum';
import './exhibits.css';
import { ProjectCatalog } from '../../components/exhibits/project-summary';
import { pageMetadata } from '../../src/site';

export const metadata=pageMetadata('/projects','Project museum','My software projects and forensic research, with interactive demos and technical details.');
export default function Projects(){
 return <div className="container museum" aria-labelledby="museum-title">
  <header className="museum-intro"><div><p className="eyebrow">Nipur Kumar · Portfolio</p><h1 id="museum-title">Project museum</h1></div><div><p>Explore my software projects and research. Choose a project to see how it works.</p><a className="pill" href="#project-directory">Browse all projects</a></div></header>
  <Museum/>
  <section className="museum-directory" id="project-directory" tabIndex={-1}><h2>All projects</h2><ProjectCatalog/></section>
 </div>;
}
