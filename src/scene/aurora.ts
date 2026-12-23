// The sky: gradient, stars, Milky Way haze, aurora curtains and moon in one fragment shader.
const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FS = `precision highp float;uniform vec2 R;uniform float T,PAN,A,WARM,MOONR;uniform vec2 M;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=p*2.03+17.;a*=.5;}return s;}
float star(vec2 p,float k,float d){vec2 g=floor(p*k),f=fract(p*k)-.5;float r=h(g);if(r<d)return 0.;vec2 o=(vec2(h(g+3.1),h(g+7.7))-.5)*.7;float l=length(f-o);float b=(r-d)/(1.-d);float tw=.72+.28*sin(T*(1.+3.*h(g+1.))+r*60.);return b*tw*(smoothstep(.09,.0,l)+.25*smoothstep(.32,0.,l)*b);}
void main(){vec2 uv=gl_FragCoord.xy/R;float asp=R.x/R.y;vec2 p=vec2(uv.x*asp,uv.y);vec2 q=p+vec2(PAN,0.);
vec3 top=vec3(.012,.024,.075),mid=vec3(.035,.085,.215),low=vec3(.12,.2,.39);
vec3 c=mix(low,mid,smoothstep(.0,.42,uv.y));c=mix(c,top,smoothstep(.35,1.,uv.y));
c=mix(c,c+vec3(.17,.075,.05)*smoothstep(.45,.0,uv.y),WARM);
float mw=fbm(vec2(q.x*1.4+q.y*1.9,q.y*2.6-q.x*1.1));float band=exp(-pow((q.y-.62-.22*sin(q.x*.9+.7))*3.1,2.));c+=vec3(.10,.12,.21)*band*mw*mw*1.3;
float s=star(q,26.,.86)*1.15+star(q+9.,52.,.86)*.75+star(q+4.,96.,.8)*.42*(1.+band);c+=s*mix(vec3(.75,.86,1.),vec3(1.,.9,.76),h(floor(q*26.)))*smoothstep(.12,.5,uv.y);
vec3 au=vec3(0.);for(int k=0;k<3;k++){float fk=float(k);float x=q.x*(.85+.22*fk)+fk*2.7;float w=.20*sin(x*1.25+T*.045+fk)+.11*sin(x*2.7-T*.07+fk*2.)+.05*n(vec2(x*5.,T*.12));float b=.56+.09*fk+w*.55;float d=uv.y-b;
float ray=.45+.55*n(vec2(x*17.+w*9.,T*.25+fk*5.));ray*=.55+.45*n(vec2(x*52.,T*.5));float v=smoothstep(-.028,.012,d)*exp(-max(d,0.)*(4.6-fk*.7));float m=smoothstep(.28,.72,n(vec2(x*.8+T*.02,fk*3.+T*.015)));
vec3 col=mix(vec3(.16,.95,.58),vec3(.20,.55,.95),smoothstep(0.,.24,d));col=mix(col,vec3(.55,.24,.86),smoothstep(.16,.46,d));au+=col*v*ray*m*(.62-.12*fk);}
c+=au*A;
if(MOONR>0.){vec2 m=vec2(M.x*asp,M.y);float l=length(p-m);float r=MOONR;c+=vec3(.62,.74,1.)*(.34*exp(-l/r*.62)+.10*exp(-l/r*.16));
if(l<r*1.02){vec2 u=(p-m)/r;float z=sqrt(max(0.,1.-dot(u,u)));vec2 su=u*(1.25-.25*z);float cr=fbm(su*2.3+3.7);float cr2=fbm(su*6.+9.);float mare=smoothstep(.42,.68,cr);vec3 mc=mix(vec3(1.,.985,.94),vec3(.70,.745,.83),mare*.75);mc*=.86+.24*cr2;mc*=.72+.28*smoothstep(0.,.55,z);c=mix(c,mc,smoothstep(r*1.01,r*.985,l));}}
c+=(h(gl_FragCoord.xy+fract(T))-.5)/200.;gl_FragColor=vec4(c,1.);}`;
export interface SkyView { pan: number; aurora: number; warm: number; moon: { x: number; y: number; r: number } | null }
export class Sky {
  private gl: WebGLRenderingContext | null; private u: Record<string, WebGLUniformLocation | null> = {}; scale = 0.75; ok = false;
  constructor(private c: HTMLCanvasElement) {
    this.gl = c.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power', preserveDrawingBuffer: false }); this.init();
    c.addEventListener('webglcontextlost', e => { e.preventDefault(); this.ok = false; }); c.addEventListener('webglcontextrestored', () => this.init());
  }
  private init() {
    const gl = this.gl; if (!gl) return;
    const mk = (t: number, s: string) => { const x = gl.createShader(t)!; gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.warn(gl.getShaderInfoLog(x)); return x; };
    const p = gl.createProgram()!; gl.attachShader(p, mk(gl.VERTEX_SHADER, VS)); gl.attachShader(p, mk(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return;
    gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(p, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(p, 'p'), 2, gl.FLOAT, false, 0, 0);
    for (const k of ['R', 'T', 'PAN', 'A', 'WARM', 'M', 'MOONR']) this.u[k] = gl.getUniformLocation(p, k); this.ok = true;
  }
  resize(w: number, h: number) { const s = this.scale; this.c.width = Math.max(2, Math.round(w * s)); this.c.height = Math.max(2, Math.round(h * s)); }
  draw(t: number, v: SkyView) {
    const gl = this.gl; if (!gl || !this.ok) return; const { width: w, height: h } = this.c, u = this.u;
    gl.viewport(0, 0, w, h); gl.uniform2f(u.R, w, h); gl.uniform1f(u.T, t % 5000); gl.uniform1f(u.PAN, v.pan); gl.uniform1f(u.A, v.aurora); gl.uniform1f(u.WARM, v.warm);
    gl.uniform2f(u.M, v.moon?.x ?? 0, v.moon?.y ?? 0); gl.uniform1f(u.MOONR, v.moon?.r ?? 0); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
