// The press: turns painted plates into living engravings, and one room into a detail of the next.
const VS = `#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0,1);}`;
const FS = `#version 300 es
precision highp float;out vec4 O;
uniform vec2 uRes;uniform vec3 uCam;uniform float uRot,uWarp,uSlip,uOpen,uPitch,uInk;uniform int uN;
uniform vec3 uE[4];
uniform sampler2D c0,c1,c2,c3,l0,l1,l2,l3;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
// one engraved line family whose density doubles smoothly as the picture grows
float hatch(vec2 uv,vec2 n,float th,float s,float w){
  float L=log2(1./(s*uPitch)),k=floor(L),fr=L-k,F=exp2(k);
  float ph=dot(uv,vec2(cos(th),sin(th)))*F+dot(n,vec2(.8,-.6))*.026*F;
  float v=abs(fract(ph+.5)-.5)*2.,dv=2.4*F*s;
  float a=1.-smoothstep(w*mix(1.,.5,fr)-dv,w*mix(1.,.5,fr)+dv,v);
  float b=1.-smoothstep(w*.5*fr-dv,w*.5*fr+dv,1.-v);
  return max(a*step(.02,w),b*step(.02,w*fr));}
vec3 press(sampler2D C,sampler2D A,vec2 uv,float s,vec2 slip){float lc=max(0.,log2(s*float(textureSize(C,0).x))-.5),la=max(0.,log2(s*float(textureSize(A,0).x)));
  vec3 c=textureLod(C,uv+slip*s,lc).rgb;
  // form is read soft and direction in whole steps, or the plate's compression shakes the lines
  vec2 n=textureLod(A,uv,la+2.5).rg*2.-1.;float th=.45+floor(textureLod(A,uv,la).b*16.+.5)*.2625;
  float lum=dot(c,vec3(.3,.56,.14)),d=clamp(.9-pow(lum,.8)*1.12,0.,.6);
  float ln=hatch(uv,n,th,s,d);
  return mix(pow(c,vec3(.86))*1.03,mix(c*.3,vec3(.07,.035,.11),.35),ln*uInk);}
vec3 shade(int i,vec2 uv,float s,vec2 sl){return i==0?press(c0,l0,uv,s,sl):i==1?press(c1,l1,uv,s,sl):i==2?press(c2,l2,uv,s,sl):press(c3,l3,uv,s,sl);}
float hole(int i,vec2 uv){float b=i==0?textureLod(l0,uv,0.).b:i==1?textureLod(l1,uv,0.).b:textureLod(l2,uv,0.).b;return smoothstep(.72,.86,b);}
void main(){
  vec2 f=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)-uRes*.5;float r2=dot(f,f)/dot(uRes,uRes);
  f*=1.+uWarp*(r2-.12);float cs=cos(uRot),sn=sin(uRot);f=mat2(cs,-sn,sn,cs)*f;
  vec2 uv=uCam.xy+f*uCam.z;float s=uCam.z;vec2 sl=normalize(f+.001)*uSlip;
  int L=0;float edge=0.;vec2 uvo=uv;float so=s;
  // choose the deepest room under this pixel
  for(int i=0;i<uN-1;i++){
    float m=hole(i,uv);vec2 q=(uv-uE[i].xy)/uE[i].z;
    if(i==0){ // the opening widens from a circle to the exact shape of the picture, never past its edge
      vec2 z=abs(q-.5)*2.;float k=mix(2.,14.,uOpen*uOpen),R=1.04*uOpen,far=max(z.x,z.y);
      m=max(m,1.-smoothstep(R-.02,R+.001,far*pow(pow(z.x/far,k)+pow(z.y/far,k),1./k)));}
    if(m>.12&&m<.88){edge=m;uvo=uv;so=s;if(m<.5){L=i;break;}}
    if(m<.5||q.x<-.6||q.y<-.6||q.x>1.6||q.y>1.6)break;uv=q;s/=uE[i].z;L=i+1;}
  vec3 c=shade(L,uv,s,sl);if(edge>.5&&L>0)c=mix(shade(L-1,uvo,so,sl),c,clamp((edge-.5)/.38,0.,1.));
  if(L==uN-1&&hole(min(L,2),uv)>.5&&L<3)c=vec3(.93,.74,.45);
  c*=1.-.14*smoothstep(.14,.36,r2);O=vec4(c,1);}`;

export function makePress(canvas) {
  const g = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!g) return null;
  const sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(o)); return o; };
  const build = fs => { const p = g.createProgram(); g.attachShader(p, sh(g.VERTEX_SHADER, VS)); g.attachShader(p, sh(g.FRAGMENT_SHADER, fs)); g.bindAttribLocation(p, 0, 'a'); g.linkProgram(p);
    if (!g.getProgramParameter(p, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(p)); return p; };
  const p = build(FS);
  g.useProgram(p);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
  g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
  g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
  const u = {}; const U = n => (u[n] ??= g.getUniformLocation(p, n));
  for (let i = 0; i < 4; i++) { g.uniform1i(U('c' + i), i); g.uniform1i(U('l' + i), i + 4); }
  const aniso = g.getExtension('EXT_texture_filter_anisotropic');
  const small = Math.min(screen.width, screen.height) < 600;
  const plates = {};
  const plate = async (src, size) => {
    const img = new Image(); img.src = src; await img.decode();
    const bmp = small && size ? await createImageBitmap(img, { resizeWidth: size, resizeHeight: size, resizeQuality: 'high' }) : img;
    const t = g.createTexture(); g.activeTexture(g.TEXTURE8); g.bindTexture(g.TEXTURE_2D, t);
    g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, bmp); g.generateMipmap(g.TEXTURE_2D);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
    if (aniso) g.texParameterf(g.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    return t;
  };
  return {
    load: id => (plates[id] ??= Promise.all([plate(`art/${id}.webp`, 1600), plate(`art/${id}-l.webp`)]).then(t => (plates[id].t = t))),
    ready: id => !!plates[id]?.t,
    // chain: rooms from outermost to innermost. cam: centre x, y and width, in the outermost room.
    draw({ chain, holes, cam, rot = 0, warp = 0, slip = 0, open = 0, ink = .5 }) {
      let n = 0; while (n < Math.min(4, chain.length) && plates[chain[n]]?.t) n++;
      if (!n) return;
      const w = canvas.width, h = canvas.height, dpr = w / canvas.clientWidth;
      g.viewport(0, 0, w, h); g.uniform2f(U('uRes'), w, h);
      for (let i = 0; i < 4; i++) {
        const t = plates[chain[Math.min(i, n - 1)]].t;
        g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t[0]);
        g.activeTexture(g.TEXTURE4 + i); g.bindTexture(g.TEXTURE_2D, t[1]);
        const e = holes[chain[Math.min(i, n - 1)]] || [0, 0, 1]; g.uniform3f(U(`uE[${i}]`), ...e);
      }
      g.uniform1i(U('uN'), n); g.uniform3f(U('uCam'), cam[0], cam[1], cam[2] / w);
      g.uniform1f(U('uRot'), rot); g.uniform1f(U('uWarp'), warp); g.uniform1f(U('uSlip'), slip * dpr);
      g.uniform1f(U('uOpen'), open); g.uniform1f(U('uPitch'), 3.4 * dpr); g.uniform1f(U('uInk'), ink);
      g.drawArrays(g.TRIANGLES, 0, 3);
    },
  };
}
