import { notFound } from 'next/navigation';
import { CaseStudy, isExhibit } from '../../../components/exhibits/case-study';
import { FieldExhibitionPage, isFieldExhibit } from '../../../components/exhibits/field-exhibits';
import '../exhibits.css';
import '../field-exhibits.css';
import { name, projects } from '../../../src/content';
import { pageMetadata, siteOrigin } from '../../../src/site';
import { StructuredData } from '../../../components/structured-data';

type Params={params:Promise<{slug:string}>};
export const dynamicParams=false;

export function generateStaticParams(){return projects.map(({slug})=>({slug}));}
export async function generateMetadata({params}:Params){
 const {slug}=await params;
 const project=projects.find(item=>item.slug===slug);
 return project?pageMetadata('/projects/'+slug,project.name,project.overview):{};
}
export default async function ProjectPage({params}:Params){
 const {slug}=await params;
 const index=projects.findIndex(project=>project.slug===slug);
 if(index<0)notFound();
 const project=projects[index];
 const exhibition=isExhibit(slug)
  ? <CaseStudy kind={slug} project={project} index={index}/>
  : isFieldExhibit(slug) ? <FieldExhibitionPage kind={slug} project={project} index={index}/> : notFound();
 return <>
  <StructuredData data={{
   '@context':'https://schema.org','@type':'CreativeWork',
   name:project.name,description:project.overview,about:project.field,
   url:siteOrigin?new URL('/projects/'+slug,siteOrigin).href:undefined,
   author:{'@type':'Person',name},keywords:project.stack,
  }}/>
  {exhibition}
 </>;
}
