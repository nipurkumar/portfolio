import type { MetadataRoute } from 'next';
import { routePaths, siteOrigin } from '../src/site';

export default function sitemap():MetadataRoute.Sitemap {
 return siteOrigin ? routePaths.map(path=>({url:new URL(path,siteOrigin).href})) : [];
}
