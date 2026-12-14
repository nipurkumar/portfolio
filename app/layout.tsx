import type { Metadata } from 'next';
import { Shell } from '../components/navigation';
import { siteOrigin } from '../src/site';
import './site.css';
import './project-editorial.css';
import './visual-refinement.css';

export const metadata:Metadata = {
 title:{default:'Nipur Kumar',template:'%s | Nipur Kumar'},
 metadataBase:siteOrigin,
};
export default function RootLayout({children}:{children:React.ReactNode}){
 return <html lang="en" suppressHydrationWarning>
  <head>{/* Read the saved theme before the first paint. */}
   {/* eslint-disable-next-line @next/next/no-sync-scripts */}
   <script src="/appearance.js"/>
  </head>
  <body><Shell>{children}</Shell></body>
 </html>;
}
