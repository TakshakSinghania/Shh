// The paper the room is drawn on. One light decides everything: in the dark it is white pen on solid ballpoint blue,
// in the light it is blue pen and watercolour on paper, and between the two the light is hatched, like a drawing.
import { Pen, PAINTS, STRIDE, edge, store, type P } from './pen.ts';

export type Cam = { x: number; y: number; s: number };
export type Mood = { look: P; blink: boolean; t: number; awake: number; poked: number; talk: boolean };
export const REST: Mood = { look: [0, 0.2], blink: false, t: 0, awake: 0, poked: 0, talk: false };
type Mesh = { vao: WebGLVertexArrayObject; vbo: WebGLBuffer; ibo: WebGLBuffer; n: number; ink: number };
type Draw = (p: Pen, m: Mood) => void;

/** One thing in the room. `still` is drawn once, `live` is drawn again every few frames, like animation on threes. */
export class Thing {
  id: string; x: number; y: number; still?: Draw; live?: Draw; face: P; pivot: P; reach: number; near = 0;
  turn = 0; dx = 0; dy = 0; sx = 1; sy = 1; vt = 0; vy = 0; poked = 0; awake = 0; hidden = false; talk = 0; phase: number; born = 0; from: P = [0, 0]; a?: Mesh; b?: Mesh; box?: [number, number, number, number]; beat = -1; rigid = false; springy = true; twice = true;
  constructor(id: string, x: number, y: number, o: Partial<Pick<Thing, 'still' | 'live' | 'face' | 'pivot' | 'reach' | 'near' | 'hidden' | 'springy' | 'twice'>> = {}) { this.id = id; this.x = x; this.y = y; this.face = [0, 0]; this.pivot = [0, 0]; this.reach = 900; this.phase = (x * 0.137 + y * 0.071) % 50; Object.assign(this, o); }
}

const VERT = /* glsl */ `#version 300 es
layout(location=0) in vec2 p; layout(location=1) in vec4 q; layout(location=2) in vec4 a; layout(location=3) in vec3 b;
uniform vec3 cam; uniform vec2 res, at, pivot; uniform mat2 M; uniform float frame, pen;
out vec2 vLoc, vWorld, vOwn; flat out float vKind, vSeed, vExtra; out float vHalf, vWhen, vAlong;
float h1(float n){ return fract(sin(n*127.1+11.7)*43758.5453); }
float wv(float x, float s){ float i=floor(x), f=fract(x); f=f*f*(3.-2.*f); return mix(h1(i+s), h1(i+1.+s), f)*2.-1.; }
void main(){
  vKind=b.x; vWhen=b.y; vExtra=b.z; vSeed=a.z; vAlong=a.y; vec2 o=p; float s=a.z*57.31+frame*13.;
  if (vKind != 3.) o += vec2(wv(a.y/40., s), wv(a.y/40., s+31.*57.31)) * a.w * .5;
  vHalf = vKind == 0. ? max(a.x*pen*.5, .42) : a.x; vOwn = p;
  vec2 w = at + pivot + M*(o-pivot), n = q.zw; vLoc = n;
  if (vKind == 0.) { float grow=(vHalf+1.)/vHalf; w += M*q.xy*(vHalf+1.)/cam.z; vLoc = n*grow; }
  vWorld = w; vec2 c = (w-cam.xy)*cam.z/res*2.; gl_Position = vec4(c.x, -c.y, 0., 1.);
}`;
const FRAG = /* glsl */ `#version 300 es
precision highp float;
in vec2 vLoc, vWorld, vOwn; flat in float vKind, vSeed, vExtra; in float vHalf, vWhen, vAlong; out vec4 colour;
uniform vec4 lights[6]; uniform vec4 see; uniform float day, reveal, frame, gap, flatlit; uniform vec3 cam; uniform sampler2D sdf, noise, type; uniform vec3 paints[10];
const vec3 NIGHT=vec3(.137,.251,.788), PAPER=vec3(.973,.973,.961);
vec4 N(vec2 v){ return texture(noise, v/8.); }
float lit(){
  if (flatlit >= 0.) return flatlit;
  float n = N(vWorld*.0062 + frame*.31).r - .5, v = day*1.6;
  for (int i=0; i<6; i++) if (lights[i].z > 0.) v = max(v, .5 + (lights[i].z*(1.+n*.55) - length(vWorld-lights[i].xy))/lights[i].w);
  float q = dot(vWorld-lights[0].xy, vec2(.6,.8))*cam.z/gap + (N(vWorld*.004).g-.5)*2.2, h = abs(fract(q)-.5)*2., e = min(.5, fwidth(q)*1.6);
  return smoothstep(-e, e, v*1.5-.25-h);
}
void main(){
  float L = lit(), far = mix(see.w, 1., smoothstep(see.z*1.4, see.z*.85, length((vWorld-see.xy)*vec2(1.,1.2))));
  vec3 dark = mix(NIGHT, PAPER, far), pen = mix(dark, NIGHT, L);
  if (vKind == 1.) { if (vWhen > reveal) discard; colour = vec4(mix(NIGHT*(1.-.3*vExtra), PAPER*(1.-.05*vExtra), L), 1.); return; }
  if (vWhen > reveal) discard;
  if (vKind == 0.) { float a = clamp((1.-length(vLoc))*vHalf+.5, 0., 1.); a *= .9 + .1*smoothstep(.2,.6,N(vOwn*.4+vSeed).a); colour = vec4(pen*a, a); return; }
  if (vKind == 2.) { colour = vec4(pen, 1.); return; }
  if (vKind == 4.) { float a = texture(type, vLoc).a; colour = vec4((vExtra > .5 ? mix(NIGHT, PAPER, L) : pen)*a, a); return; }
  // Watercolour, from Rickety's coffee stains: the edge creeps, the rim dries dark, and old shorelines stay behind
  vec2 o = vOwn*.62 + vSeed*17.7; float d = texture(sdf, vLoc).r*.62; vec4 a = N(o*.021), b = N(o*.013+.37), c = N(o*.05+.71), e = N(o*.42);
  d += (a.r-.5)*13. + (c.g-.5)*3.6 + (e.a-.5)*1.1; float inside = smoothstep(.7,-.7,d), k = max(-d,0.);
  float rim = (exp(-k/1.1)*1.05 + exp(-k/5.)*.34)*(.35+1.15*smoothstep(.25,.75,a.b));
  float body = .1 + .6*smoothstep(.2,.8,b.r) + .16*c.b + rim, tide = 0.;
  for (int i=0; i<3; i++) { float f=float(i), g = k - (7.+16.*f+26.*(N(o*.02+.17*f).g-.3)); tide += smoothstep(.42,.62,N(o*.017+.29*f).b)*(exp(-abs(g)/.8)*.3 + (g>0. ? exp(-g/9.)*.15 : 0.)); }
  body = (body+tide)*(1.+(e.a-.5)*.3);
  vec3 through = exp(-paints[int(vExtra)]*body*vHalf*inside*1.2); float least = min(through.r, min(through.g, through.b));
  float ghost = inside*vHalf*(.09+.12*body)*(.25+.75*far);
  colour = mix(vec4(vec3(.62,.72,1.)*ghost, ghost), vec4(through-least, 1.-least), L);
}`;

export class Stage {
  gl: WebGL2RenderingContext; private at: Record<string, WebGLUniformLocation | null> = {}; private wall: Mesh; private dirty = true; private maps: WebGLTexture[]; private tiles = 0; w = 1; h = 1; dpr = 1; canvas: HTMLCanvasElement;
  static TILE = 64; static MAP = 2048; static SHEET = 2048;
  constructor(canvas: HTMLCanvasElement) {
    const gl = canvas.getContext('webgl2', { antialias: devicePixelRatio < 1.5, alpha: false, powerPreference: 'high-performance' }); if (!gl) throw new Error('no webgl2'); this.gl = gl; this.canvas = canvas;
    const prog = gl.createProgram(); for (const [t, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) { const s = gl.createShader(t)!; gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'shader'); gl.attachShader(prog, s); }
    gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) ?? 'link'); gl.useProgram(prog);
    for (const n of ['cam', 'res', 'at', 'pivot', 'M', 'frame', 'pen', 'lights', 'see', 'day', 'reveal', 'gap', 'flatlit', 'sdf', 'noise', 'type', 'paints']) this.at[n] = gl.getUniformLocation(prog, n);
    gl.uniform3fv(this.at.paints!, Object.values(PAINTS).flat()); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    // Shapes to paint (kept as distances to their edge), paper grain, and lettering
    const { MAP, TILE, SHEET } = Stage, across = MAP / TILE; this.maps = [0, 1, 2].map(() => gl.createTexture());
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.maps[0]!); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.R16F, MAP, MAP); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]] as const) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, this.maps[2]!); gl.texStorage2D(gl.TEXTURE_2D, 5, gl.RGBA8, SHEET, SHEET); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    store.wash = (shape, [x0, y0, x1, y1]) => {
      const n = this.tiles++; if (n >= across * across) throw new Error('out of paint'); const X = (n % across) * TILE, Y = Math.floor(n / across) * TILE, f = new Float32Array(TILE * TILE);
      for (let j = 0; j < TILE; j++) for (let i = 0; i < TILE; i++) f[j * TILE + i] = edge(shape, x0 + ((i - 0.5) / (TILE - 2)) * (x1 - x0), y0 + ((j - 0.5) / (TILE - 2)) * (y1 - y0));
      gl.activeTexture(gl.TEXTURE0); gl.texSubImage2D(gl.TEXTURE_2D, 0, X, Y, TILE, TILE, gl.RED, gl.FLOAT, f); return { u: (X + 1) / MAP, v: (Y + 1) / MAP, s: (TILE - 2) / MAP };
    };
    const slip = document.createElement('canvas'), x = slip.getContext('2d', { willReadFrequently: true })!, done = new Map<string, ReturnType<NonNullable<typeof store.type>>>(); let tx = 4, ty = 4, row = 0;
    store.type = (text, weight) => {
      const key = weight + text, old = done.get(key); if (old) return old; const px = text.length > 14 ? 52 : text.length < 4 ? 64 : 84, font = `${weight} ${px}px 'Shantell Sans Variable'`; x.font = font; const w = Math.ceil(x.measureText(text).width) + 12, h = Math.ceil(px * 1.5);
      if (tx + w > SHEET - 4) { tx = 4; ty += row + 6; row = 0; } if (ty + h > SHEET) throw new Error('out of paper for lettering'); slip.width = w; slip.height = h; x.font = font; x.fillStyle = '#fff'; x.textBaseline = 'middle'; x.fillText(text, 6, h / 2);
      gl.activeTexture(gl.TEXTURE2); gl.texSubImage2D(gl.TEXTURE_2D, 0, tx, ty, gl.RGBA, gl.UNSIGNED_BYTE, slip); this.dirty = true; const t = { u: tx / SHEET, v: ty / SHEET, du: w / SHEET, dv: h / SHEET, wide: w / px, tall: h / px }; tx += w + 6; row = Math.max(row, h); done.set(key, t); return t;
    };
    this.grain(); const p = new Pen(1e6, 1); p.stroke([[-3e4, -9e3], [4e4, -9e3], [4e4, 9e3], [-3e4, 9e3]], { sharp: true, close: true, fill: true, w: 0, wob: 0 }); this.wall = this.mesh(p);
  }
  private grain() {
    const n = 256, d = new Uint8Array(n * n * 4), h = (x: number, y: number, s: number) => { const q = Math.sin(x * 127.1 + y * 311.7 + s * 74.7) * 43758.5453; return q - Math.floor(q); };
    const value = (x: number, y: number, per: number, s: number) => { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), m = (a: number, b: number) => h(((a % per) + per) % per, ((b % per) + per) % per, s); return (m(i, j) * (1 - u) + m(i + 1, j) * u) * (1 - v) + (m(i, j + 1) * (1 - u) + m(i + 1, j + 1) * u) * v; };
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) for (let c = 0; c < 4; c++) { let a = 0.5, s = 0, per = c === 3 ? 64 : 8; for (let o = 0; o < (c === 3 ? 2 : 5); o++) { s += a * value((x / n) * per, (y / n) * per, per, c * 9 + o); a *= 0.5; per *= 2; } d[(y * n + x) * 4 + c] = Math.min(255, s * 255 * (c === 3 ? 1.33 : 1.03)); }
    const gl = this.gl; gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.maps[1]!); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, n, n, 0, gl.RGBA, gl.UNSIGNED_BYTE, d); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.uniform1i(this.at.noise!, 1); gl.uniform1i(this.at.sdf!, 0); gl.uniform1i(this.at.type!, 2);
  }
  mesh(p: Pen, old?: Mesh): Mesh {
    const gl = this.gl, m = old ?? { vao: gl.createVertexArray(), vbo: gl.createBuffer(), ibo: gl.createBuffer(), n: 0, ink: 0 }, use = old ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW; gl.bindVertexArray(m.vao); gl.bindBuffer(gl.ARRAY_BUFFER, m.vbo); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(p.v), use); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.ibo); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(p.i), use);
    if (!old) [[0, 2, 0], [1, 4, 2], [2, 4, 6], [3, 3, 10]].forEach(([i, n, from]) => { gl.enableVertexAttribArray(i!); gl.vertexAttribPointer(i!, n!, gl.FLOAT, false, STRIDE * 4, from! * 4); });
    m.n = p.i.length; m.ink = p.used; return m;
  }
  size() { const c = this.canvas, d = Math.min(2, devicePixelRatio), w = c.clientWidth, h = c.clientHeight; if (this.w !== w || this.h !== h || this.dpr !== d) { this.w = w; this.h = h; this.dpr = d; c.width = Math.round(w * d); c.height = Math.round(h * d); } }
  /** How much room a thing takes up, so that you can touch it */
  private measure(t: Thing, p: Pen) { if (t.box || !p.v.length) return; const b: [number, number, number, number] = [1e9, 1e9, -1e9, -1e9]; for (let i = 0; i < p.v.length; i += STRIDE) { const x = p.v[i]!, y = p.v[i + 1]!; b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.max(b[2], x); b[3] = Math.max(b[3], y); } t.box = b; }
  /** Draws the part that never changes. The room does this a little at a time, before it is needed. */
  ready(t: Thing) { if (!t.still || t.a) return false; const p = new Pen(); t.still(p, REST); this.measure(t, p); t.a = this.mesh(p); return true; }
  /** Everything on, for one frame. The room is a loop, so things near the seam are drawn twice. */
  draw(things: Thing[], cam: Cam, o: { lights: number[]; see: [number, number, number, number]; day: number; beat: number; reveal: number; loop: number; mood: (t: Thing) => Mood; flat?: number; box?: [number, number, number, number] }) {
    const gl = this.gl, A = this.at, d = this.dpr, [bx, by, bw, bh] = o.box ?? [0, 0, this.w, this.h], S = cam.s * d; if (this.dirty) { this.dirty = false; gl.activeTexture(gl.TEXTURE2); gl.generateMipmap(gl.TEXTURE_2D); }
    gl.viewport(bx * d, (this.h - by - bh) * d, bw * d, bh * d); if (o.box) { gl.enable(gl.SCISSOR_TEST); gl.scissor(bx * d, (this.h - by - bh) * d, bw * d, bh * d); }
    gl.uniform3f(A.cam!, cam.x, cam.y, S); gl.uniform2f(A.res!, bw * d, bh * d); gl.uniform1f(A.frame!, o.beat % 3); gl.uniform1f(A.pen!, d * Math.min(1.5, Math.max(0.55, cam.s ** 0.5 * 1.06))); gl.uniform4fv(A.lights!, o.lights); gl.uniform4f(A.see!, ...o.see); gl.uniform1f(A.day!, o.day); gl.uniform1f(A.gap!, 9 * d); gl.uniform1f(A.flatlit!, o.flat ?? -1);
    const put = (m: Mesh, x: number, y: number, t?: Thing) => { if (!m.n) return; gl.bindVertexArray(m.vao); const c = Math.cos(t?.turn ?? 0), s = Math.sin(t?.turn ?? 0), sx = t?.sx ?? 1, sy = t?.sy ?? 1; gl.uniform2f(A.at!, x, y); gl.uniform2f(A.pivot!, t?.pivot[0] ?? 0, t?.pivot[1] ?? 0); gl.uniformMatrix2fv(A.M!, false, [c * sx, s * sx, -s * sy, c * sy]); gl.uniform1f(A.reveal!, o.reveal >= 1 || !t ? 1e9 : o.reveal * m.ink); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_INT, 0); };
    put(this.wall, 0, 0); const half = bw / 2 / cam.s;
    for (const t of things) {
      if (t.hidden) continue;
      for (const k of o.box ? [0] : [0, 1]) {
        const x = t.x + k * o.loop + t.dx + (cam.x - t.x - k * o.loop) * -t.near; if (Math.abs(x - cam.x) > half + t.reach || (k && !t.twice)) continue;
        this.ready(t);
        if (t.live && t.beat !== o.beat) { t.beat = o.beat; const p = new Pen(6, 1.25); t.live(p, o.mood(t)); this.measure(t, p); t.b = this.mesh(p, t.b); }
        if (t.a) put(t.a, x, t.y + t.dy, t); if (t.b) put(t.b, x, t.y + t.dy, t);
      }
    }
    gl.disable(gl.SCISSOR_TEST);
  }
}
