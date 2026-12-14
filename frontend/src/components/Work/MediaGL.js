/* ------------------------------------------------------------------
   Curved WebGL media card for the Work page.
   - rounded card with bent (curved) edges that bend more while scrolling
   - glitch / RGB-split / slice transition between project images
   - film grain + soft chromatic fringe
------------------------------------------------------------------- */

const VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main(){
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const FRAG = `
precision mediump float;
varying vec2 vUv;
uniform sampler2D uA;
uniform sampler2D uB;
uniform float uARa;
uniform float uARb;
uniform float uBox;
uniform float uP;
uniform float uBend;
uniform float uTime;
uniform float uDir;

float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

float sdRound(vec2 p, vec2 b, float r){
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

vec2 cover(vec2 uv, float ar){
  vec2 s = vec2(1.0);
  if (uBox > ar) s.y = ar / uBox; else s.x = uBox / ar;
  return (uv - 0.5) * s + 0.5;
}

vec3 tap(sampler2D t, vec2 uv, float ar, float split){
  vec2 c = cover(uv, ar);
  float r = texture2D(t, c + vec2(split, 0.0)).r;
  float g = texture2D(t, c).g;
  float b = texture2D(t, c - vec2(split, 0.0)).b;
  return vec3(r, g, b);
}

void main(){
  vec2 p = vUv * 2.0 - 1.0;

  float bend = 0.045 + uBend * 0.12;
  p.y /= 1.0 - bend * (1.0 - p.x * p.x);
  p.x /= 1.0 - bend * 0.35 * (1.0 - p.y * p.y);

  vec2 inner = vec2(0.9, 0.86);
  vec2 q = p * vec2(uBox, 1.0);
  float d = sdRound(q, inner * vec2(uBox, 1.0), 0.09);
  float a = 1.0 - smoothstep(-0.006, 0.006, d);
  if (a <= 0.0) { gl_FragColor = vec4(0.0); return; }

  vec2 uv = p / inner * 0.5 + 0.5;

  float t = sin(uP * 3.14159);
  float tick = floor(uTime * 24.0);

  float row = floor(uv.y * 26.0);
  float sl = hash(vec2(row, tick)) - 0.5;
  uv.x += sl * 0.18 * t * step(0.45, hash(vec2(row * 1.3, tick + 2.0)));

  float order = hash(vec2(row, 7.0));
  float m = smoothstep(0.0, 0.18, uP * 1.25 - order * 0.25);

  float split = 0.0025 + 0.035 * t + abs(uBend) * 0.01;
  vec3 ca = tap(uA, uv, uARa, split);
  vec3 cb = tap(uB, uv + vec2(-uDir * (1.0 - uP) * 0.08 * t, 0.0), uARb, split);
  vec3 col = mix(ca, cb, m);

  float n = hash(vUv * 900.0 + uTime * 3.0) - 0.5;
  col += n * (0.10 + 0.25 * t);
  col *= 0.94 + 0.06 * sin(vUv.y * 700.0);
  col *= 1.0 - 0.22 * dot(p * 0.75, p * 0.75);

  gl_FragColor = vec4(col * a, a);
}`;

function makeShader(gl, type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    console.warn(gl.getShaderInfoLog(s));
    return null;
  }
  return s;
}

export default class MediaGL {
  constructor(canvas, sources) {
    this.canvas = canvas;
    this.ok = false;
    const gl = canvas.getContext("webgl", {
      premultipliedAlpha: true,
      antialias: true,
      alpha: true,
    });
    if (!gl) return;
    this.gl = gl;

    const vs = makeShader(gl, gl.VERTEX_SHADER, VERT);
    const fs = makeShader(gl, gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return;
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    this.prog = prog;

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
      gl.STATIC_DRAW,
    );
    const loc = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    this.u = {};
    [
      "uA",
      "uB",
      "uARa",
      "uARb",
      "uBox",
      "uP",
      "uBend",
      "uTime",
      "uDir",
    ].forEach((n) => (this.u[n] = gl.getUniformLocation(prog, n)));
    gl.uniform1i(this.u.uA, 0);
    gl.uniform1i(this.u.uB, 1);

    this.textures = sources.map((src) => this.loadTexture(src));
    this.from = 0;
    this.to = 0;
    this.progress = 1;
    this.bend = 0;
    this.dir = 1;
    this.ok = true;
    this.resize();
  }

  loadTexture(src) {
    const gl = this.gl;
    const entry = { tex: gl.createTexture(), ar: 16 / 10 };
    gl.bindTexture(gl.TEXTURE_2D, entry.tex);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      1,
      1,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      new Uint8Array([30, 30, 30, 255]),
    );
    this.params();

    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const w = img.naturalWidth || 1200;
      const h = img.naturalHeight || 900;
      const scale = Math.min(1, 1600 / Math.max(w, h));
      const c = document.createElement("canvas");
      c.width = Math.round(w * scale);
      c.height = Math.round(h * scale);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      entry.ar = c.width / c.height;
      gl.bindTexture(gl.TEXTURE_2D, entry.tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
      this.params();
    };
    img.src = src;
    return entry;
  }

  params() {
    const gl = this.gl;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }

  resize() {
    if (!this.ok) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const { width, height } = this.canvas.getBoundingClientRect();
    this.canvas.width = Math.max(1, Math.round(width * dpr));
    this.canvas.height = Math.max(1, Math.round(height * dpr));
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    this.box = width / Math.max(1, height);
  }

  /** Start a transition to project `i`. */
  show(i, dir) {
    if (!this.ok || i === this.to) return;
    this.from = this.progress < 0.5 ? this.from : this.to;
    this.to = i;
    this.dir = dir;
    this.progress = 0;
  }

  render(time, velocity) {
    if (!this.ok) return;
    const gl = this.gl;
    this.progress = Math.min(1, this.progress + 0.028);
    this.bend += (velocity - this.bend) * 0.08;

    const A = this.textures[this.from];
    const B = this.textures[this.to];
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, A.tex);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, B.tex);

    gl.uniform1f(this.u.uARa, A.ar);
    gl.uniform1f(this.u.uARb, B.ar);
    gl.uniform1f(this.u.uBox, this.box || 1.6);
    gl.uniform1f(this.u.uP, this.progress);
    gl.uniform1f(this.u.uBend, this.bend);
    gl.uniform1f(this.u.uTime, time);
    gl.uniform1f(this.u.uDir, this.dir);

    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  destroy() {
    if (!this.ok) return;
    this.textures.forEach((t) => this.gl.deleteTexture(t.tex));
    this.gl.getExtension("WEBGL_lose_context")?.loseContext();
    this.ok = false;
  }
}
