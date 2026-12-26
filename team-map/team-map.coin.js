// Team Map — thẻ huy hiệu hologram 3D (WebGL2 + CSS 3D, không cần Three.js). Dùng chung cho game (màn mở huy hiệu, trình xem), CMS (xem trước)
// và Flashcard ở trang chủ (tuỳ chọn quiz: mặt trước là mô tả, mặt sau là tên thuật ngữ, khoá lật tới khi trả lời).
// Theo quy tắc Hologram3DItem trong design system TELOS Academy Landing: foil chỉ nằm trong mực, có ba độ sâu
//   lớp nền chìm = cung logo TELOS (mảng phẳng) < lớp nét giữa = vòng xoắn (nét mảnh) < lớp nổi = viền dập quanh hình + tên huy hiệu.
// Hình admin upload giữ màu gốc; chữ là chữ thật trong DOM, riêng tên huy hiệu để trong suốt vì mực foil vẽ đúng vị trí bên dưới.
(function(){
  // ---------- token (holo-* trong design system) ----------
  const HOLO = { tiltX:17, tiltY:22, springX:[90, 13], springY:[70, 11], drag:.55, depthBase:.042, depthLine:.012, baseMin:.04, baseMax:.17, lineMin:.10, lineMax:.90 };
  const IDLE = { x:[5, .55], y:[12, .41], wait:900 }, KEY = 6, CARRY = .22;
  const SHOT = { x:4, y:-14 };                       // góc cố định của "Lưu ảnh" (độ): dải sáng đi qua tên huy hiệu
  const W = 300, H = 420, S = 3;                     // khổ thẻ (đơn vị thẻ) và độ phân giải bản khắc
  const CX = 150, CY = 160, R_IMG = 83;              // tâm và bán kính hình huy hiệu
  const NAME_Y = 320, NAME_W = 256, CODE_Y = 388;                  // tâm khối tên, bề rộng tối đa
  const QUIZ = { medalY:98, medalR:36, textY:148, textH:220, nameY:246, hintY:338, idle:.4 };   // flashcard; idle = đung đưa nhẹ hơn để dễ đọc
  const FONT = '"Be Vietnam Pro", system-ui, sans-serif';
  const LOGO = ['M9.34 12.3C9.34 13.92 10.67 15.25 12.29 15.25C13.91 15.25 15.24 13.92 15.24 12.3C15.24 10.68 13.91 9.35 12.29 9.35C10.67 9.35 9.34 10.68 9.34 12.3Z',
    'M2.74 6.8C5.4 2.21 10.96 0.17 15.89 1.89L15.53 2.88C13.7 2.26 11.69 2.15 9.71 2.68C4.98 3.95 1.91 8.39 2.38 13.24L3.65 13.11C3.24 8.88 5.92 5.02 10.05 3.9C14.17 2.81 18.42 4.81 20.2 8.67L21.34 8.15C20.35 6.01 18.68 4.34 16.7 3.38L17.54 1.19L16.96 0.93C11.3 -1.42 4.7 0.82 1.64 6.14C-1.43 11.47 -0.08 18.3 4.78 22.03L5.56 21.01C1.2 17.67 0 11.54 2.74 6.8Z',
    'M20.48 4.94C23.67 8.49 24.21 13.66 21.81 17.8C19.07 22.58 13.18 24.59 8.09 22.47L7.59 23.65C9.11 24.27 10.7 24.59 12.26 24.59C16.54 24.59 20.69 22.34 22.94 18.46C25.6 13.84 25 8.07 21.45 4.11L20.48 4.94Z',
    'M3.24 16.42C4.88 20.05 8.45 22.27 12.26 22.27C13.13 22.27 13.99 22.16 14.87 21.93C19.57 20.65 22.65 16.21 22.18 11.36L20.9 11.49C21.32 15.72 18.63 19.6 14.51 20.7C10.62 21.74 6.58 20 4.65 16.5L5.61 16.08C6.26 17.23 7.23 18.22 8.43 18.9C9.63 19.6 10.96 19.94 12.26 19.94C14.33 19.94 16.36 19.11 17.85 17.49L18.29 17L16.49 15.46C16.8 15.04 17.07 14.54 17.25 14.02C17.98 11.91 17.3 9.54 15.53 8.15L14.74 9.14C16.07 10.21 16.6 11.99 16.05 13.6C15.5 15.22 13.96 16.29 12.26 16.32V17.6C13.52 17.6 14.69 17.15 15.6 16.37L16.41 17.07C14.38 18.87 11.43 19.19 9.05 17.8C8.98 17.75 8.87 17.7 8.79 17.65L10.23 15.85L9.73 15.46C8.4 14.39 7.88 12.61 8.43 11C8.98 9.38 10.52 8.31 12.21 8.28V7.01C10.96 7.01 9.76 7.47 8.85 8.23L8.09 7.53C10.12 5.73 13.07 5.41 15.47 6.8C18.06 8.28 19.26 11.34 18.37 14.18L19.6 14.54C20.67 11.13 19.23 7.47 16.13 5.67C13.02 3.88 9.13 4.48 6.68 7.11L6.24 7.58L8.01 9.14C7.7 9.56 7.44 10.03 7.28 10.55C6.63 12.46 7.12 14.57 8.53 16L7.85 16.84C6.16 15.2 5.48 12.74 6.21 10.4L4.98 10.03C4.46 11.67 4.54 13.4 5.09 14.91L2.92 15.82L3.24 16.42Z'].map(p => new Path2D(p));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const newCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const node = (tag, cls, attrs) => { const n = document.createElement(tag); if (cls) n.className = cls; for (const k in attrs || {}) n.setAttribute(k, attrs[k]); return n; };
  function logoAt(g, cx, cy, size){ const k = size / 24.6; g.save(); g.translate(cx, cy); g.scale(k, k); g.translate(-12.3, -12.3); LOGO.forEach(p => g.fill(p)); g.restore(); }

  // mặt mặc định khi chưa có hình: nền màu viền + logo (lưới huy hiệu và thẻ)
  function logoFace(rim, size = 512, drawLogo){
    const c = newCanvas(size, size), g = c.getContext('2d');
    g.fillStyle = rim; g.fillRect(0, 0, size, size); g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.arc(size/2, size/2, size*.42, 0, 7); g.fill();
    if (drawLogo) drawLogo(g, size*.24, size*.24, size*.52, '#1C1033');
    else { g.fillStyle = '#1C1033'; logoAt(g, size/2, size/2, size*.52); }
    return c;
  }

  // ---------- tên huy hiệu: tìm cỡ chữ lớn nhất nằm gọn trong 2 dòng ----------
  const ruler = newCanvas(1, 1).getContext('2d'), nameFont = s => `800 ${s}px ${FONT}`;
  function fitName(text){
    const words = String(text || '').trim().split(/\s+/).filter(Boolean); let lines = [], size = 34;
    for (; size >= 16; size--){
      ruler.font = nameFont(size); lines = []; let line = '';
      for (const w of words){ const t = line ? line + ' ' + w : w; if (line && ruler.measureText(t).width > NAME_W){ lines.push(line); line = w; } else line = t; }
      if (line) lines.push(line);
      if (lines.length <= 2 && lines.every(l => ruler.measureText(l).width <= NAME_W)) break;
    }
    size = Math.max(size, 16); return { size, lines:lines.slice(0, 4), lh:size * 1.22 };
  }

  // ---------- bản khắc mực: mỗi kênh màu là một lớp (R = nét, G = mảng nền, B = nổi) ----------
  let ground = null;
  function drawGround(g, line, base){
    g.fillStyle = base; logoAt(g, CX, CY + 30, 520);
    g.strokeStyle = line; g.lineWidth = .5;
    for (let i = 0; i < 72; i++){ const a = i / 72 * Math.PI * 2; g.beginPath(); g.arc(CX + Math.cos(a) * 92, CY + Math.sin(a) * 92, 150, 0, 7); g.stroke(); }
  }
  // vùng lặng mép mềm dưới đoạn mô tả của flashcard (vẽ bằng bóng đổ vì Safari chưa có ctx.filter)
  function drawQuiet(g, op){ g.save(); g.globalCompositeOperation = op; g.fillStyle = '#000'; g.shadowColor = 'rgba(0,0,0,.88)'; g.shadowBlur = 26 * S; g.shadowOffsetX = 1000 * S; g.fillRect(26 - 1000, QUIZ.textY + 4, W - 52, QUIZ.textH - 8); g.restore(); }
  function drawLines(g, name, y){ g.font = nameFont(name.size); g.textAlign = 'center'; g.textBaseline = 'middle'; name.lines.forEach((l, i) => g.fillText(l, CX, y + (i - (name.lines.length - 1) / 2) * name.lh)); }
  function drawTop(g, back, name, quiz){             // fillStyle / strokeStyle đã đặt sẵn
    if (quiz && back){ logoAt(g, CX, 124, 104); drawLines(g, name, QUIZ.nameY); return; }
    if (quiz){
      g.lineWidth = 2.4; g.beginPath(); g.arc(CX, QUIZ.medalY, QUIZ.medalR, 0, 7); g.stroke();
      g.font = nameFont(46); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?', CX, QUIZ.medalY + 2); return; }
    if (back){ logoAt(g, CX, 118, 124); return; }
    g.lineWidth = 3; g.beginPath(); g.arc(CX, CY, 87.5, 0, 7); g.stroke();
    g.lineWidth = 1.6; g.beginPath(); g.arc(CX, CY, 99, 0, 7); g.stroke();
    for (let i = 0; i < 90; i++){ const a = i / 90 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a); g.beginPath(); g.moveTo(CX + c * 91.5, CY + s * 91.5); g.lineTo(CX + c * 96, CY + s * 96); g.stroke(); }
    drawLines(g, name, NAME_Y);
  }
  function plate(back, name, quiz){
    if (!ground){ ground = newCanvas(W * S, H * S); const g = ground.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, W * S, H * S); g.scale(S, S); g.globalCompositeOperation = 'lighter'; drawGround(g, '#f00', '#0f0'); }
    const c = newCanvas(W * S, H * S), g = c.getContext('2d'); g.drawImage(ground, 0, 0); g.scale(S, S); if (quiz && !back) drawQuiet(g, 'source-over');
    g.globalCompositeOperation = 'lighter'; g.fillStyle = g.strokeStyle = '#00f'; drawTop(g, back, name, quiz); return c;
  }
  // không có WebGL2: foil là gradient tĩnh, chữ và thao tác giữ nguyên
  function flatPlate(back, name, quiz){
    const c = newCanvas(W * S, H * S), g = c.getContext('2d'); g.scale(S, S);
    const bg = g.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#140C52'); bg.addColorStop(.55, '#1B126D'); bg.addColorStop(1, '#2C1B87'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    const ink = g.createLinearGradient(0, 40, W, H); ['#8FD3F5', '#B3A6FF', '#FF9DC0', '#FFD98A', '#8FD3F5'].forEach((x, i) => ink.addColorStop(i / 4, x));
    const low = newCanvas(W * S, H * S), l = low.getContext('2d'); l.scale(S, S); l.globalAlpha = .1; drawGround(l, 'transparent', ink); l.globalAlpha = .22; drawGround(l, ink, 'transparent');
    // dịu nền theo hình tròn huy hiệu
    if (quiz){ l.globalAlpha = 1; if (!back) drawQuiet(l, 'destination-out'); }
    else if (!back){ l.globalAlpha = .8; l.globalCompositeOperation = 'destination-out'; l.beginPath(); l.arc(CX, CY, 104, 0, 7); l.fill(); }
    g.drawImage(low, 0, 0, W, H); g.fillStyle = g.strokeStyle = ink; drawTop(g, back, name, quiz); return c;
  }

  // ---------- shader ----------
  const f = n => n.toFixed(4);
  const FRAG = `#version 300 es
precision highp float;
uniform sampler2D M;      // bản khắc: R = vòng xoắn, G = cung logo, B = lớp nổi
uniform vec2 T,R;         // T = sin hai góc nghiêng, R = kích thước canvas
uniform float D,B;        // D = trôi chậm, B = 1 ở mặt sau
out vec4 o;
const float P=6.2831853;
float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
// mực "Sắc TELOS": sky, violet, pink, chớp yellow
vec3 ink(float t){
  float a=.5+.5*cos(P*t),b=.5+.5*cos(P*(t+.3)),c=.5+.5*cos(P*(t*.5+.1));
  vec3 k=mix(vec3(.25,.72,.95),vec3(.40,.30,.95),a);
  k=mix(k,vec3(.98,.29,.54),smoothstep(.45,.95,b));
  return mix(k,vec3(1.,.80,.30),smoothstep(.9,1.,c)*.85);
}
// độ sáng tối thiểu của mực, giữ tương phản chữ >= 3:1 ở mọi góc
vec3 legible(vec3 c,float q){
  vec3 l=pow(max(c,0.),vec3(2.2));float y=dot(l,vec3(.2126,.7152,.0722));
  return pow(mix(l,vec3(1.),clamp((q-y)/(1.-y+1e-4),0.,1.)),vec3(1./2.2));
}
float sweep(vec2 q,float k){return smoothstep(.2,1.,.5+.5*sin(dot(q,vec2(2.6,3.4))+10.*T.x+8.*T.y+k));}
void main(){
  vec2 uv=gl_FragCoord.xy/R;uv.y=1.-uv.y;
  vec2 q=vec2(uv.x,uv.y*${f(H / W)});
  vec3 V=normalize(vec3(-T.x,T.y,1.)),L=normalize(vec3(.35-1.6*T.x,.55+1.6*T.y,.75)),Hv=normalize(L+V);
  float base=dot(Hv.xy,vec2(1.7,1.1))*2.;
  // mặt thẻ nhựa tím than
  float g=clamp(dot(uv,vec2(.45,.55)),0.,1.);
  vec3 col=mix(mix(vec3(.078,.047,.322),vec3(.106,.071,.427),smoothstep(0.,.55,g)),vec3(.173,.106,.529),smoothstep(.55,1.,g));
  vec2 e=q-vec2(.62-1.5*T.x,.42+1.5*T.y);
  col+=(hash(floor(gl_FragCoord.xy))-.5)*.014+exp(-dot(e,e)*5.)*vec3(.06,.055,.08);
  // ba lớp mực, ba độ sâu
  vec2 s=T*vec2(1.,-1.);
  float mg=texture(M,uv-s*${f(HOLO.depthLine)}).r,mr=texture(M,uv-s*${f(HOLO.depthBase)}).g,mt=texture(M,uv).b;
  vec2 d=q-vec2(${f(CX / W)},${f(CY / W)});float r=length(d);vec2 dir=d/max(r,1e-3);dir.y=-dir.y;
  float sw=sweep(q,D),sr=sweep(vec2(1.-q.x,q.y),-2.2-16.*T.x);
  // vùng lặng ôm theo dáng chữ và dáng huy hiệu (đọc bản khắc ở mip thấp), không có khung chữ nhật
  float halo=max(textureLod(M,uv,4.).b,textureLod(M,uv,5.).b);
  float calm=(1.-.88*smoothstep(.02,.3,halo))*(B>.5?.45:1.);
  // cung logo: đổi sắc chậm, dải sáng quét ngược chiều vòng xoắn
  vec3 cr=legible(ink(dot(dir,Hv.xy)*.9*smoothstep(0.,.45,r)+r*.45+base*.6+.5),.36);
  col=mix(col,cr,mr*calm*(${f(HOLO.baseMin)}+${f(HOLO.baseMax - HOLO.baseMin)}*sr));
  // vòng xoắn: nét mảnh, đổi sắc nhanh
  vec3 cg=legible(ink(dot(dir,Hv.xy)*2.2+r*1.6+base),.36);
  col=mix(col,cg,clamp(mg*calm*(${f(HOLO.lineMin)}+${f(HOLO.lineMax - HOLO.lineMin)}*pow(sw,1.35)),0.,1.));
  // lớp nổi: viền dập có rãnh tròn quanh tâm, chữ có rãnh thẳng
  float inB=(1.-B)*step(r,.345);
  float tt=mix(q.x*1.15+q.y*.7+base*1.25,dot(dir,Hv.xy)*2.6+r*3.+base,inB);
  float st=mix(sweep(q*vec2(1.3,1.),D+.8),pow(.5+.5*dot(dir,normalize(Hv.xy+1e-3)),3.),inB);
  vec2 px=vec2(${f(.7 / W)},${f(.7 / H)});
  vec2 gr=vec2(texture(M,uv+vec2(px.x,0.)).b-texture(M,uv-vec2(px.x,0.)).b,texture(M,uv-vec2(0.,px.y)).b-texture(M,uv+vec2(0.,px.y)).b);
  vec3 ct=ink(tt)*(.72+.5*st)-dot(gr,normalize(L.xy))*.30+st*.10;
  col=mix(col,legible(ct,.36),mt);
  // glitter: gương nhỏ quay hướng riêng, chỉ có trong mực
  vec2 cell=uv*vec2(80.,112.),id=floor(cell),fr=fract(cell)-.5;
  float h1=hash(id),h2=hash(id+17.3),h3=hash(id+41.7);
  float fire=pow(max(dot(normalize(vec3(h1*1.5-.6,h2*1.5-.5,1.)),Hv),0.),240.)*step(.5,h3)*smoothstep(.5,.12,length(fr));
  col+=fire*mix(vec3(1.),.5+.5*cos(P*(h1+vec3(0.,.33,.67))),.45)*min(1.,mt+(mg*.9+mr*.22)*calm);
  o=vec4(clamp(col,0.,1.),1.);
}`;
  function painter(cv){
    const gl = cv.getContext('webgl2', { alpha:false, antialias:false, powerPreference:'low-power' }); if (!gl) return null;
    const p = gl.createProgram(), sh = (t, s) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(p, h); };
    sh(gl.VERTEX_SHADER, '#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0.,1.);}');
    sh(gl.FRAGMENT_SHADER, FRAG); gl.linkProgram(p);
    const lose = () => { const x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); };
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)){ console.warn('[Team Map] shader hologram:', gl.getProgramInfoLog(p)); lose(); return null; }
    gl.useProgram(p); const U = {}; ['T', 'R', 'D', 'B'].forEach(n => { U[n] = gl.getUniformLocation(p, n); });
    const tex = [gl.createTexture(), gl.createTexture()], an = gl.getExtension('EXT_texture_filter_anisotropic');
    return { lose,
      upload(i, c){ gl.bindTexture(gl.TEXTURE_2D, tex[i]); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D);
        if (an) gl.texParameterf(gl.TEXTURE_2D, an.TEXTURE_MAX_ANISOTROPY_EXT, 4);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); },
      draw(back, ax, ay, drift, plain){ const r = Math.PI / 180; gl.viewport(0, 0, cv.width, cv.height); gl.bindTexture(gl.TEXTURE_2D, tex[back ? 1 : 0]);
        gl.uniform2f(U.T, Math.sin(ay * r), Math.sin(ax * r)); gl.uniform2f(U.R, cv.width, cv.height); gl.uniform1f(U.D, drift); gl.uniform1f(U.B, back || plain ? 1 : 0); gl.drawArrays(gl.TRIANGLES, 0, 3); } };
  }

  // ---------- kiểu dáng: nạp cùng file để game và CMS giống nhau. 1 đơn vị thẻ = 100cqw / 300 ----------
  const u = n => `${(n / W * 100).toFixed(3)}cqw`;
  const CSS = `
.hcard{display:flex;flex-direction:column;align-items:center;}
.hc-stage{position:relative;width:var(--hc-w,min(280px,100%));aspect-ratio:${W}/${H};perspective:1300px;margin:14px auto 40px;}
.hc-stage::before{content:'';position:absolute;inset:-14% -24%;background:radial-gradient(closest-side,rgba(239,74,130,.42),rgba(69,53,184,.2) 60%,transparent);pointer-events:none;}
.hc-stage::after{content:'';position:absolute;left:10%;right:10%;bottom:-30px;height:20px;border-radius:50%;background:#EF4A82;filter:blur(16px);opacity:.5;pointer-events:none;}
.hc-in{position:absolute;inset:0;perspective:inherit;z-index:1;}
.hc-in.go{animation:hc-in .7s cubic-bezier(.16,1,.3,1) backwards;}
@keyframes hc-in{from{opacity:0;transform:translateY(40px) scale(.7);}}
.hc-sheet{position:absolute;inset:0;transform-style:preserve-3d;transform:rotateX(calc(var(--rx,0)*1deg)) rotateY(calc(var(--ry,0)*1deg));}
.hc-face,.hc-core{position:absolute;inset:0;border-radius:16px;overflow:hidden;}
.hc-core{background:var(--hc-edge,#7F74D6);}
.hc-face{backface-visibility:hidden;-webkit-backface-visibility:hidden;container-type:inline-size;background:#1B126D;color:#F4F1FF;transform:translateZ(1px);font-family:${FONT};}
.hc-back{transform:rotateY(180deg) translateZ(1px);}
.hc-face canvas{position:absolute;inset:0;width:100%;height:100%;display:block;}
.hc-t{position:absolute;left:0;right:0;margin:0;text-align:center;line-height:1.4;font-weight:600;text-shadow:0 0 .4em #1B126D,0 0 .4em #1B126D;}
.hc-cap{font-size:${u(11.5)};letter-spacing:.12em;text-transform:uppercase;transform:translateY(-50%);}
.hc-code{font:700 ${u(19)}/1.3 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.03em;color:#FFC945;transform:translateY(-50%);text-shadow:0 0 .35em #140C52,0 0 .35em #140C52,0 0 .7em #140C52;}
.hc-code.wait{font-weight:500;font-size:${u(14)};color:#D9D2F2;}
.hc-name{top:${u(NAME_Y)};transform:translateY(-50%);color:transparent;text-shadow:none;font-weight:800;}
.hc-name span{display:block;white-space:nowrap;}
.hc-img{position:absolute;left:${u(CX - R_IMG)};top:${u(CY - R_IMG)};width:${u(R_IMG * 2)};height:${u(R_IMG * 2)};box-sizing:border-box;border-radius:50%;border:${u(5)} solid var(--rim,#FFC945);background:var(--rim,#FFC945);object-fit:cover;}
.hc-info{position:absolute;left:8%;right:8%;top:${u(206)};display:flex;flex-direction:column;align-items:center;gap:${u(8)};text-align:center;text-shadow:0 0 .4em #1B126D,0 0 .4em #1B126D;}
.hc-info b{font-size:${u(17)};line-height:1.3;font-weight:800;}
.hc-info span{font-size:${u(13)};line-height:1.4;font-weight:500;}
.hc-info code{font:700 ${u(16)}/1.4 'JetBrains Mono',ui-monospace,monospace;letter-spacing:.03em;color:#FFC945;}
.hc-info code.wait{font-weight:500;font-size:${u(13)};color:#B9B0E6;}
.hc-turn{position:absolute;inset:-6px;z-index:2;padding:0;background:none;border:0;border-radius:20px;cursor:grab;touch-action:pan-y;-webkit-tap-highlight-color:transparent;}
.hc-turn:active{cursor:grabbing;}
.hc-turn:focus-visible{outline:3px solid #FFC945;outline-offset:2px;}
/* flashcard */
.hc-tag{position:absolute;left:50%;top:${u(34)};transform:translate(-50%,-50%);white-space:nowrap;padding:${u(4)} ${u(12)};border-radius:999px;background:var(--hc-edge,#40B0E0);color:#1B126D;font-size:${u(11.5)};line-height:1.4;font-weight:800;letter-spacing:.08em;text-transform:uppercase;}
.hc-q{position:absolute;left:${u(24)};right:${u(24)};top:${u(QUIZ.textY)};height:${u(QUIZ.textH)};display:flex;align-items:center;justify-content:center;text-align:center;font-weight:600;line-height:1.45;text-shadow:0 0 .4em #1B126D,0 0 .4em #1B126D;}
.hc-q span{overflow-wrap:anywhere;}
.hc-hint{font-size:${u(13)};font-weight:500;color:#D9D2F2;transform:translateY(-50%);}
.hcard.locked .hc-turn{cursor:default;}
@media (prefers-reduced-motion:reduce){.hc-in.go{animation:none;}}`;
  let styled = false;
  function assets(){ if (styled) return; styled = true;
    const st = node('style'); st.textContent = CSS; document.head.appendChild(st);
    document.head.appendChild(node('link', '', { rel:'stylesheet', href:'https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@500;600;800&family=JetBrains+Mono:wght@700&display=swap' })); }

  // ---------- thẻ ----------
  // host: phần tử rỗng. b: { name, image, rim }. o: { intro, serial, serialWait, dateText, reduceMotion, en, quiz }
  // quiz = { text, tag, color }: thẻ flashcard, b để {}. Đổi câu: ask(quiz). Hiện đáp án và mở khoá lật: reveal(tên).
  function card(host, b, iso, o = {}){
    assets(); const L = (vi, en) => o.en ? en : vi;
    const still = matchMedia('(prefers-reduced-motion: reduce)'), calmMode = () => o.reduceMotion || still.matches;
    let badge = b, serial = o.serial || '', wait = o.serialWait || '', name = fitName(b.name), alive = true;
    let quiz = o.quiz || null, locked = !!quiz; host.classList.add('hcard'); host.classList.toggle('locked', locked); host.textContent = '';
    const stage = node('div', 'hc-stage'), inner = node('div', 'hc-in' + (o.intro ? ' go' : '')), sheet = node('div', 'hc-sheet');
    const front = node('div', 'hc-face hc-front'), back = node('div', 'hc-face hc-back', { 'aria-hidden':'true' });
    const turn = node('button', 'hc-turn', { type:'button', 'aria-pressed':'false' });
    const cap = (t, y) => { const p = node('div', 'hc-t hc-cap'); p.style.top = u(y); p.textContent = t; return p; };
    const CAP = [L('Huy hiệu · Product Map', 'Badge · Product Map'), 32];
    const code = node('div', 'hc-t hc-code');               // mã huy hiệu ở mặt trước; huy hiệu không có mã thì hiện TELOS Academy
    const img = node('img', 'hc-img', { alt:'', crossorigin:'anonymous', draggable:'false' }), title = node('div', 'hc-t hc-name'), info = node('div', 'hc-info');
    const ask = node('div', 'hc-q'), askText = node('span'), tags = [node('div', 'hc-tag'), node('div', 'hc-tag')];
    code.style.top = u(CODE_Y);
    if (quiz){ ask.append(askText); title.style.top = u(QUIZ.nameY); const hint = node('div', 'hc-t hc-hint'); hint.style.top = u(QUIZ.hintY); hint.textContent = L('Chạm thẻ để xem lại mô tả', 'Tap the card to see the description again');
      front.append(tags[0], ask, cap('TELOS Academy', CODE_Y)); back.append(tags[1], title, hint, cap('TELOS Academy', CODE_Y)); }
    else { front.append(cap(CAP[0], CAP[1]), img, title, code); back.append(info, cap('TELOS Academy', CODE_Y)); }
    sheet.append(node('div', 'hc-core'), front, back); inner.append(sheet, turn); stage.append(inner); host.append(stage);

    // --- nội dung ---
    img.onerror = () => { const alt = logoFace(badge.rim, 512).toDataURL(); if (img.src !== alt) img.src = alt; };   // hình lỗi / chưa cho CORS → logo
    function fillTitle(){ title.textContent = ''; title.style.fontSize = u(name.size); title.style.lineHeight = name.lh / name.size;
      name.lines.forEach((l, i) => { const s = node('span'); s.textContent = l + (i < name.lines.length - 1 ? ' ' : ''); title.append(s); }); }
    function fillAsk(){ host.style.setProperty('--hc-edge', quiz.color); tags[0].textContent = quiz.tag; askText.textContent = quiz.text;
      for (let n = 20; n >= 10; n -= .5){ ask.style.fontSize = u(n); if (askText.offsetHeight <= ask.clientHeight) break; } }   // cỡ chữ lớn nhất còn nằm gọn
    function fill(){
      if (quiz){ fillAsk(); fillTitle(); return; }
      img.style.setProperty('--rim', badge.rim); img.src = badge.image || logoFace(badge.rim, 512).toDataURL();
      fillTitle(); fillCode(); }
    function fillCode(){
      code.textContent = serial || wait || 'TELOS Academy'; code.className = 'hc-t ' + (serial ? 'hc-code' : wait ? 'hc-code wait' : 'hc-cap');
      info.textContent = ''; const add = (tag, t, cls) => { if (t){ const n = node(tag, cls); n.textContent = t; info.append(n); } };
      add('b', badge.name); const d = iso && o.dateText ? o.dateText(iso) : ''; add('span', d && `${L('Đạt ngày', 'Earned on')} ${d}`);
      if (serial) add('code', serial); else add('code', wait, 'wait'); }

    // --- mực ---
    let cv = newCanvas(2, 2), ink = painter(cv), flats = null, side = null, dirty = true, scale = 1;
    front.prepend(cv);
    function etch(which){
      if (ink){ if (which !== 1) ink.upload(0, plate(false, name, quiz)); if (which !== 0) ink.upload(1, plate(true, name, quiz)); }
      else { if (flats) flats.forEach(c => c.remove()); flats = [flatPlate(false, name, quiz), flatPlate(true, name, quiz)]; front.prepend(flats[0]); back.prepend(flats[1]); }
      dirty = true; }
    function goFlat(){ if (!alive || !ink) return; ink = null; cv.remove(); etch(); }
    if (!ink) cv.remove(); else cv.addEventListener('webglcontextlost', goFlat);
    fill(); etch();
    // phông nạp xong thì đo và khắc lại tên
    const refit = () => { if (alive){ name = fitName(badge.name); fill(); if (quiz) etch(); else etch(0); } };
    const fontReady = () => document.fonts.load(nameFont(30), badge.name || 'A').then(l => { if (l.length) refit(); }).catch(() => {});
    if (document.fonts && document.fonts.load){ fontReady(); const css = [...document.querySelectorAll('link[href*="wght@500;600;800"]')].pop(); if (css && !css.sheet) css.addEventListener('load', fontReady, { once:true }); }

    // --- chuyển động ---
    const st = { x:0, y:o.intro && !calmMode() ? -380 : -14, vx:0, vy:0 };
    let face = 0, aim = null, drag = null, keys = null, running = false, last = 0, clock = 0, away = -1e9, seen = true, frames = 0, slow = 0, dragged = false, px, py;
    function step(dt, now){
      let tx = 0, ty = face * 180;
      if (aim){ tx = aim.x; ty += aim.y; } else if (keys){ tx = keys.x; ty += keys.y; }
      else if (!calmMode() && now - away > IDLE.wait){ clock += dt; const amp = quiz ? QUIZ.idle : 1; tx = amp * IDLE.x[0] * Math.sin(clock * IDLE.x[1] * 2); ty += amp * IDLE.y[0] * Math.sin(clock * IDLE.y[1] * 2 - 1.2); }
      for (let n = 0; n < 4; n++){ const h = dt / 4, [kx, cx] = HOLO.springX, [ky, cy] = HOLO.springY;
        st.vx += (kx * (tx - st.x) - cx * st.vx) * h; st.x += st.vx * h;
        if (!(drag && drag.moved)){ st.vy += (ky * (ty - st.y) - cy * st.vy) * h; st.y += st.vy * h; } }
    }
    function resize(){ const k = Math.min(devicePixelRatio || 1, 2) * scale, w = Math.max(2, Math.round(stage.offsetWidth * k)), h = Math.max(2, Math.round(stage.offsetHeight * k)); if (cv.width !== w || cv.height !== h){ cv.width = w; cv.height = h; } }
    function draw(){
      const b2 = Math.cos(st.y * Math.PI / 180) < 0;
      if (b2 !== side){ side = b2; front.setAttribute('aria-hidden', b2); back.setAttribute('aria-hidden', !b2); if (ink) (b2 ? back : front).prepend(cv); }   // canvas đổi mặt đúng lúc thẻ nằm nghiêng 90 độ
      sheet.style.setProperty('--rx', st.x.toFixed(3)); sheet.style.setProperty('--ry', st.y.toFixed(3));
      if (ink){ resize(); ink.draw(b2, st.x, st.y - (b2 ? 180 : 0), calmMode() ? 0 : clock * .12, !!quiz); } }
    function loop(now){
      if (!alive || !seen || document.hidden){ running = false; return; }
      requestAnimationFrame(loop); const raw = last ? now - last : 16; last = now; step(Math.min(raw / 1000, .033), now);
      if (dirty || Math.abs(st.x - px) > .004 || Math.abs(st.y - py) > .004){ dirty = false; px = st.x; py = st.y; draw();
        // khung hình chậm: tự hạ độ phân giải
        if (raw < 250){ frames++; slow += raw; if (frames === 45){ if (slow / 45 > 24 && scale > .5){ scale = Math.max(.5, scale - .2); dirty = true; } frames = slow = 0; } } } }
    function wake(){ if (alive && !running){ running = true; last = 0; dirty = true; requestAnimationFrame(loop); } }
    const io = window.IntersectionObserver ? new IntersectionObserver(es => { seen = es[es.length - 1].isIntersecting; if (seen) wake(); }) : null; if (io) io.observe(stage);
    const onVis = () => { if (!document.hidden) wake(); }; document.addEventListener('visibilitychange', onVis);

    function setFace(n){ face = n; const bk = Math.abs(n) % 2 === 1; turn.setAttribute('aria-pressed', bk); turn.tabIndex = locked ? -1 : 0; turn.setAttribute('aria-label', locked ? L('Thẻ câu hỏi, trả lời để lật', 'Question card, answer to flip') : bk ? L('Lật về mặt trước của thẻ', 'Flip to the front of the card') : L('Lật sang mặt sau của thẻ', 'Flip to the back of the card')); }
    function flip(d){ setFace(face + d); if (calmMode()){ st.y = face * 180 + (aim ? aim.y : keys ? keys.y : 0); st.vy = 0; dirty = true; } }
    setFace(0);

    // --- thao tác: rê = lò xo, kéo = bám trực tiếp, thả = giữ vận tốc ---
    turn.addEventListener('pointermove', e => {
      if (drag && e.pointerId === drag.id){ const dx = e.clientX - drag.x;
        if (!drag.moved){ if (Math.abs(dx) > 5) Object.assign(drag, { moved:true, y0:st.y, x:e.clientX, lx:e.clientX, lt:e.timeStamp }), st.vy = 0; return; }
        st.y = drag.y0 + dx * HOLO.drag; const t = e.timeStamp - drag.lt;
        if (t > 0){ drag.v = drag.v * .6 + (e.clientX - drag.lx) * HOLO.drag / t * 1000 * .4; drag.lx = e.clientX; drag.lt = e.timeStamp; }
      } else if (e.pointerType !== 'touch' || locked){ keys = null; const r = stage.getBoundingClientRect();
        aim = { x:-clamp((e.clientY - r.top) / r.height * 2 - 1, -1, 1) * HOLO.tiltX, y:clamp((e.clientX - r.left) / r.width * 2 - 1, -1, 1) * HOLO.tiltY }; } });
    turn.addEventListener('pointerdown', e => { if (e.button || locked) return; drag = { id:e.pointerId, x:e.clientX, v:0, moved:false }; try { turn.setPointerCapture(e.pointerId); } catch (x) {} });
    const drop = e => { if (!drag || e.pointerId !== drag.id) return; const d = drag; drag = null; if (!d.moved) return;
      dragged = true; setTimeout(() => { dragged = false; }, 0); const v = e.timeStamp - d.lt > 90 || calmMode() ? 0 : clamp(d.v, -1600, 1600);
      st.vy = v; setFace(Math.round((st.y + v * CARRY) / 180)); away = performance.now(); aim = null; };
    turn.addEventListener('pointerup', drop); turn.addEventListener('pointercancel', drop);
    turn.addEventListener('pointerleave', () => { if (!drag){ aim = null; away = performance.now(); } });
    turn.addEventListener('click', e => { if (dragged || locked) return; const r = stage.getBoundingClientRect(); flip(e.detail && e.clientX < r.left + r.width / 2 ? -1 : 1); });
    turn.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' '){ e.stopPropagation(); return; }                       // để nút tự bấm, không lọt xuống game
      const k = { ArrowLeft:[0, -1], ArrowRight:[0, 1], ArrowUp:[1, 0], ArrowDown:[-1, 0] }[e.key]; if (!k) return;
      e.preventDefault(); e.stopPropagation(); keys = keys || { x:0, y:0 }; aim = null;
      keys.x = clamp(keys.x + k[0] * KEY, -HOLO.tiltX, HOLO.tiltX); keys.y = clamp(keys.y + k[1] * KEY, -HOLO.tiltY, HOLO.tiltY); });
    turn.addEventListener('blur', () => { keys = null; away = performance.now(); });
    draw(); wake();

    // --- ảnh tĩnh mặt trước ở góc cố định (dùng cho "Lưu ảnh"): canvas nền trong, cao h px ---
    async function snapshot(h){
      if (!img.complete) await new Promise(r => { img.addEventListener('load', r, { once:true }); setTimeout(r, 4000); });
      const w = Math.round(h * W / H), k = w / W, flat = newCanvas(w, h), g = flat.getContext('2d');
      g.beginPath(); const rad = 17 * k; g.moveTo(rad, 0); g.arcTo(w, 0, w, h, rad); g.arcTo(w, h, 0, h, rad); g.arcTo(0, h, 0, 0, rad); g.arcTo(0, 0, w, 0, rad); g.closePath(); g.clip();
      if (ink){ cv.width = w; cv.height = h; ink.draw(false, SHOT.x, SHOT.y, 0); g.drawImage(cv, 0, 0); dirty = true; if (!running) draw(); }   // đọc ngay trong cùng tác vụ nên không cần preserveDrawingBuffer
      else g.drawImage(flats[0], 0, 0, w, h);
      g.scale(k, k); g.fillStyle = badge.rim; g.beginPath(); g.arc(CX, CY, R_IMG, 0, 7); g.fill();
      g.save(); g.beginPath(); g.arc(CX, CY, R_IMG - 5, 0, 7); g.clip(); const n = Math.min(img.naturalWidth, img.naturalHeight), D = (R_IMG - 5) * 2;
      if (n) g.drawImage(img, (img.naturalWidth - n) / 2, (img.naturalHeight - n) / 2, n, n, CX - D / 2, CY - D / 2, D, D); g.restore();
      g.fillStyle = '#F4F1FF'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `600 11.5px ${FONT}`; if ('letterSpacing' in g) g.letterSpacing = '1.4px';
      g.fillText(CAP[0].toUpperCase(), CX, CAP[1]);
      if (!serial) g.fillText('TELOS ACADEMY', CX, CODE_Y);
      else { if ('letterSpacing' in g) g.letterSpacing = '.5px'; g.fillStyle = '#FFC945'; g.font = '700 19px "JetBrains Mono", ui-monospace, monospace'; g.shadowColor = '#140C52'; g.shadowBlur = 8 * k; g.fillText(serial, CX, CODE_Y); g.fillText(serial, CX, CODE_Y); g.shadowBlur = 0; }
      // phối cảnh xoay quanh trục đứng: chép từng dải dọc
      const a = SHOT.y * Math.PI / 180, cos = Math.cos(a), sin = Math.sin(a), d = 1300 / 280 * w, out = newCanvas(Math.ceil(w * 1.06), Math.ceil(h * 1.08)), x = out.getContext('2d'), mid = out.width / 2;
      x.imageSmoothingQuality = 'high';
      for (let i = 0; i < out.width; i++){ const X = i + .5 - mid, s = X * d / (d * cos - X * sin), sx = s + w / 2; if (sx < 0 || sx > w - 1) continue; const hh = h * d / (d + s * sin); x.drawImage(flat, sx, 0, 1, h, i, (out.height - hh) / 2, 1, hh); }
      return out;
    }
    function lock(on){ locked = on; host.classList.toggle('locked', on); drag = null; aim = null; }
    return { snapshot,
      // flashcard: câu mới hiện ở mặt trước, mặt sau giữ đáp án cũ tới lần reveal kế tiếp nên không lộ đáp án mới
      ask(q){ quiz = q; lock(true); fillAsk(); if (Math.abs(face) % 2) flip(1); else setFace(face); dirty = true; wake(); },
      reveal(answer){ badge = { name:answer }; name = fitName(answer); tags[1].textContent = quiz.tag; fillTitle(); etch(1); lock(false); if (Math.abs(face) % 2 === 0) flip(1); wake();
        if (document.fonts && document.fonts.check && !document.fonts.check(nameFont(30), answer)) fontReady(); },
      setSerial(c){ serial = c || ''; fillCode(); },
      update(nb){ const renamed = nb.name !== badge.name; badge = nb; if (renamed) name = fitName(nb.name); fill(); if (renamed) etch(0); },   // CMS: sửa tên / màu / hình xong cập nhật ngay
      destroy(){ if (!alive) return; alive = false; if (io) io.disconnect(); document.removeEventListener('visibilitychange', onVis); if (ink) ink.lose(); host.textContent = ''; } };
  }
  window.TM_COIN = { logoFace, card };
})();
