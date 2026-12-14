import type { MetadataRoute } from 'next';
import { siteOrigin } from '../src/site';

export default function robots():MetadataRoute.Robots {
 return {
  rules:siteOrigin ? {userAgent:'*',allow:'/'} : {userAgent:'*',disallow:'/'},
  sitemap:siteOrigin ? new URL('/sitemap.xml',siteOrigin).href : undefined,
 };
}
