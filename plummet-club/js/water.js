import * as THREE from '../vendor/three.module.min.js';
// Shared sky colour, so reflections always match the dome above.
export const SKY_GLSL = `
uniform vec3 uTop,uMid,uLow,uSun,uSunDir; uniform float uNight,uTime;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s;}
vec3 skyBase(vec3 d){float y=clamp(d.y,0.,1.);vec3 c=mix(uLow,uMid,smoothstep(0.,.24,y));c=mix(c,uTop,smoothstep(.16,.8,y));
 float s=max(dot(d,uSunDir),0.);c+=uSun*(pow(s,6.)*.16+pow(s,48.)*.3);return c;}`;

export class Water {
  constructor(T, quality) {
    this.amp = T.wave; this.t = 0; this.next = 0;
    this.u = {
      uTop: { value: new THREE.Color(T.top) }, uMid: { value: new THREE.Color(T.mid) }, uLow: { value: new THREE.Color(T.low) }, uSun: { value: new THREE.Color(T.sun) },
      uSunDir: { value: new THREE.Vector3(...T.sunDir).normalize() }, uNight: { value: T.night || 0 }, uTime: { value: 0 }, uAmp: { value: T.wave },
      uDeep: { value: new THREE.Color(T.deep) }, uShal: { value: new THREE.Color(T.shallow) }, uTile: { value: T.tile || 0 }, uShore: { value: T.shore ?? -2.4 }, uCurl: { value: T.curl ?? 0.16 }, uFogC: { value: new THREE.Color(T.low) }, uFog: { value: T.fog },
      uGlow: { value: new THREE.Color(T.glow || 0) }, uRip: { value: Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, -99, 0)) }, uFoam: { value: new THREE.Color('#ffffff') },
    };
    const g = new THREE.PlaneGeometry(1, 1, quality ? 150 : 80, quality ? 110 : 60); g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position; // concentrate detail where the diver lands
    const f = v => Math.sign(v) * (Math.pow(Math.abs(v) * 2, 2.6) * 380 + Math.abs(v) * 40);
    for (let i = 0; i < pos.count; i++) pos.setXYZ(i, f(pos.getX(i)) + 6, 0, f(pos.getZ(i)));
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({
      uniforms: this.u, transparent: true, side: THREE.DoubleSide,
      vertexShader: `uniform float uTime,uAmp;varying vec3 vP;varying float vD;uniform vec4 uRip[6];
      void main(){vec3 p=position;float a=uAmp*exp(-length(p.xz)*.004);
       p.y=a*(sin(p.x*.42+uTime*.95)+.7*sin(p.z*.55-p.x*.23+uTime*1.25)+.4*sin(p.x*.9+p.z*.8+uTime*1.9));
       for(int i=0;i<6;i++){float t=uTime-uRip[i].z;if(t>0.&&t<7.){float r=length(p.xz-uRip[i].xy);float w=r-t*2.6;p.y+=uRip[i].w*.22*exp(-w*w*.8)*cos(w*3.)*exp(-t*.55);}}
       vP=p;vec4 mv=modelViewMatrix*vec4(p,1.);vD=-mv.z;gl_Position=projectionMatrix*mv;}`,
      fragmentShader: `precision highp float;varying vec3 vP;varying float vD;${SKY_GLSL}
      uniform vec3 uDeep,uShal,uFogC,uGlow,uFoam;uniform float uAmp,uTile,uShore,uFog,uCurl;uniform vec4 uRip[6];
      float wav(vec2 p){float t=uTime;return vn(p*.9+vec2(t*.35,t*.2))*.55+vn(p*2.1-vec2(t*.5,-t*.3))*.28+vn(p*4.7+vec2(-t*.6,t*.7))*.12;}
      float caus(vec2 p){float t=uTime*.7;float a=vn(p*1.6+t*.6),b=vn(p*1.6-t*.5+9.);return pow(1.-abs(a-b),14.);}
      void main(){vec3 V=normalize(cameraPosition-vP);bool under=V.y<0.;float fade=exp(-vD*.018);vec2 p=vP.xz;float e=.07;
       float k=(.35+uAmp*4.)*fade;float w0=wav(p);vec3 N=normalize(vec3((w0-wav(p+vec2(e,0)))/e*k*.5,1.,(w0-wav(p+vec2(0,e)))/e*k*.5));
       float ring=0.;for(int i=0;i<6;i++){float t=uTime-uRip[i].z;if(t>0.&&t<8.){vec2 d=p-uRip[i].xy;float r=length(d)+.001;float w=r-t*2.6;float a=uRip[i].w*exp(-w*w*1.1)*exp(-t*.45);N.xz+=d/r*a*.5*sin(w*5.);
         ring+=a*.6*smoothstep(.2,.9,vn(p*5.+t))*step(r,t*2.6+1.);float cr=1.1*uRip[i].w*(1.-exp(-t*2.5));ring+=smoothstep(cr+.5,cr*.3,r)*exp(-t*.75)*smoothstep(.25,.7,vn(p*4.-t*.6)+.25*exp(-t))*1.2;}}
       N=normalize(N);if(under)N=-N;
       float fr=.03+.97*pow(1.-max(dot(N,V),0.),5.);vec3 R=reflect(-V,N);R.y=abs(R.y);
       float shore=smoothstep(26.,-1.,p.x-uShore+(vn(p*.12)-.5)*16.+max(0.,-p.y-12.)*.35);
       vec3 body=mix(uDeep,uShal,shore*.85);body+=uShal*.18*(w0-.4)*fade;
       if(uTile>.5){vec3 rd=refract(-V,N,.75);vec2 q=p+rd.xz/max(.2,-rd.y)*3.2;vec2 g=abs(fract(q*vec2(1.,1.))-.5);float ln=smoothstep(.5,.455,max(g.x,g.y));float lane=smoothstep(.22,.18,abs(mod(q.y+2.5,5.)-2.5));
         vec3 tile=mix(uShal*.72,uShal*1.12,ln);tile=mix(tile,vec3(.06,.16,.36),lane*.8);body=mix(tile+caus(q)*.28,body,.38+.3*(1.-fade));}
       else body+=uShal*caus(p*.7+N.xz)*.16*shore*fade;
       vec3 sky=skyBase(R);vec3 c=mix(body,sky,clamp(fr*(uTile>.5?.75:1.),0.,1.));
       float sp=pow(max(dot(R,uSunDir),0.),220.);c+=uSun*sp*2.4;c+=uSun*pow(max(dot(R,uSunDir),0.),24.)*.12;
       c+=uGlow*(.25+.75*vn(p*.25+uTime*.1))*smoothstep(-10.,-90.,p.y)*.6;
       float d=p.x-uShore-(p.y<-6.?pow(-p.y-6.,1.4)*uCurl:0.);float line=smoothstep(1.5+.5*sin(uTime*.8+p.y*.5),0.,abs(d-.6))*smoothstep(.42,.66,vn(p*2.2+vec2(uTime*.25,0.)))*step(uTile,.5)*step(0.,uCurl);
       float cap=smoothstep(.72,.86,w0+uAmp*.35)*smoothstep(.08,.3,uAmp);
       float foam=clamp(ring+line*.8+cap*.6,0.,1.);c=mix(c,uFoam*(.55+.45*uSun),foam*.88);
       c=mix(c,uFogC,1.-exp(-vD*vD*uFog*uFog));float al=under?.5:mix(mix(.74,.9,1.-shore),1.,clamp(fr+foam+smoothstep(20.,80.,vD),0.,1.));
       gl_FragColor=vec4(c,al);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
      }`,
    }));
    this.mesh.renderOrder = 2; this.mesh.frustumCulled = false;
  }
  height(x, z) { const t = this.t, a = this.amp; return a * (Math.sin(x * .42 + t * .95) + .7 * Math.sin(z * .55 - x * .23 + t * 1.25) + .4 * Math.sin(x * .9 + z * .8 + t * 1.9)); }
  ripple(x, z, k) { this.u.uRip.value[this.next].set(x, z, this.t, k); this.next = (this.next + 1) % 6; }
  update(dt) { this.t += dt; this.u.uTime.value = this.t; }
}

export function makeSky(T, water) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(900, 40, 24), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, uniforms: { ...water.u, uCloud: { value: T.clouds ?? 0.5 }, uCC: { value: new THREE.Color(T.cloud || '#ffffff') }, uAur: { value: T.aurora || 0 } },
    vertexShader: 'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `precision highp float;varying vec3 vD;${SKY_GLSL}uniform float uCloud,uAur;uniform vec3 uCC;
    void main(){vec3 d=normalize(vD);vec3 c=skyBase(d);float s=max(dot(d,uSunDir),0.);
     if(uNight>0.){vec2 g=vec2(atan(d.z,d.x)*60.,d.y*70.);vec2 i=floor(g);float h=h21(i);vec2 o=fract(g)-.5-(vec2(h21(i+3.),h21(i+7.))-.5)*.6;c+=uNight*smoothstep(.13,0.,length(o))*step(.86,h)*(.5+.5*sin(uTime*2.+h*60.))*smoothstep(0.,.2,d.y);}
     if(uAur>0.){float a=0.;for(int i=0;i<3;i++){float f=float(i);float x=d.x*3.+f*1.7+fbm(vec2(d.x*2.+f,uTime*.05))*2.;float y=.22+.1*f+.08*sin(x+uTime*.15);a+=smoothstep(y-.015,y+.02,d.y)*exp(-(d.y-y)*7.)*(.55+.45*vn(vec2(d.x*40.+f*9.,uTime*.4)));}c+=uAur*a*mix(vec3(.15,1.,.6),vec3(.65,.25,1.),smoothstep(.3,.75,d.y))*.5*step(d.z,.4);}
     if(uCloud>0.&&d.y>.015){vec2 q=d.xz/(d.y+.16)*1.15+uTime*.006;float n=fbm(q+fbm(q*1.7)*.4);float k=smoothstep(1.-uCloud,1.25-uCloud*.7,n+.18)*smoothstep(.015,.16,d.y);float lit=fbm(q+uSunDir.xz*.18);c=mix(c,mix(uCC*.72+uMid*.12,uCC+uSun*.18,smoothstep(.25,.75,n-lit+.55)),k*.88);}
     c+=uSun*(smoothstep(.99935,.9997,s)*3.*(1.-uNight*.5));gl_FragColor=vec4(c,1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
    }` }));
  m.renderOrder = -1; m.frustumCulled = false; return m;
}
