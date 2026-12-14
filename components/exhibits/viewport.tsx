'use client';

import dynamic from 'next/dynamic';
import { useRef } from 'react';
import type { Exhibition } from '../../graphics/exhibitions';
import type { MuseumScene } from '../../graphics/museum';
import { useQuality, useTheme } from '../navigation';
import { SceneBoundary, SceneFallback, useScene } from '../scene-state';

const Canvas=dynamic(()=>import('../../graphics/exhibitions'),{ssr:false});
const MuseumCanvas=dynamic(()=>import('../../graphics/museum'),{ssr:false});

export function ExhibitViewport({exhibition,caption}:{exhibition:Exhibition|MuseumScene;caption:string}){
 const host=useRef<HTMLDivElement>(null);
 const scene=useScene(host);
 const quality=useQuality();
 const theme=useTheme();
 const graphics={quality,theme,active:scene.active,reduced:scene.reduced,onReady:scene.ready,onLost:scene.lost};
 return <figure className={'exhibit-view view-'+exhibition.type}>
  <div ref={host} className="exhibit-stage" {...scene.attributes} aria-hidden="true">
   {scene.mounted&&<SceneBoundary key={scene.attempt} onFailure={scene.lost}>{exhibition.type==='museum'?<MuseumCanvas exhibition={exhibition} {...graphics}/>:<Canvas exhibition={exhibition} {...graphics}/>}</SceneBoundary>}
  </div>
  {scene.failed&&<SceneFallback retry={scene.retry}>{exhibition.type==='museum'?'Use the exhibit controls and project directory.':'The demonstration and its controls are available below.'}</SceneFallback>}
  <figcaption>{caption}</figcaption>
 </figure>;
}
