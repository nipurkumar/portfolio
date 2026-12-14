import { MeshPhysicalMaterial, MeshStandardMaterial, type MeshStandardMaterialParameters, type ShaderMaterialParameters, Color } from 'three';

export function chromeMaterial(params:MeshStandardMaterialParameters={},physical=false) {
  const surface={color:'#b0b8c0',metalness:1,roughness:.24,envMapIntensity:1.8,...params};
  return physical?new MeshPhysicalMaterial({...surface,clearcoat:.45}):new MeshStandardMaterial(surface);
}

export function animatedChrome(clock:{value:number}, params:MeshStandardMaterialParameters={},physical=false) {
  const material=chromeMaterial(params,physical);
  material.onBeforeCompile=shader=>{
    shader.uniforms.vaneTime=clock;
    shader.vertexShader='uniform float vaneTime;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
      float wave=sin(position.y*2.4+vaneTime*.88+position.z*1.75);
      float crossWave=cos(position.x*2.2-position.y*1.38+vaneTime*.52);
      transformed.xz*=1.0+.049*wave*crossWave;`
    );
  };
  return material;
}

export function atmosphere():ShaderMaterialParameters {
  return {
    uniforms:{t:{value:0},tint:{value:new Color('#aebfd0')}},
    vertexShader:`varying vec2 vUv;
      void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
    fragmentShader:`uniform vec3 tint;uniform float t;varying vec2 vUv;
      void main(){vec2 p=vUv-.5;float haze=exp(-length(p*vec2(1.7,3.5))*6.5);
      float band=pow(max(0.,1.-abs(p.y+.14*sin(p.x*5.+t*.26))),10.0);
      gl_FragColor=vec4(tint,haze*.30+band*haze*.40);}`,
    transparent:true,depthWrite:false
  };
}
