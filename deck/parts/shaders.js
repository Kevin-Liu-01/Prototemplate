  /* the shader openers (canvas[data-shader]): flow, smoke, fire and metal, drawn live on the stage and as one still frame
     everywhere else. They share a second WebGL context and copy into each canvas, like the lit pictures. Flow and metal print
     in ink through the 8x8 Bayer screen and follow the theme. Smoke and fire keep their own color in both themes.
     data-head is the heading's box on the sheet (x y w h), which every shader leaves clear. With data-relief as well, the
     shader runs behind that carved word: the lines fade out before it, and smoke and fire darken inside its cut.
     Smoke, fire and metal adapt gem smoke and liquid metal from Paper Shaders 0.0.78, Copyright 2026 Paper, Apache-2.0,
     https://shaders.paper.design; flow adapts src/app/d/chroma-flow/lib/flow-field.ts. */
  var ground = (function () {
    var HEAD = `#version 300 es
precision highp float;
uniform vec2 res; uniform vec3 box; uniform float time; uniform vec3 ink; uniform vec4 head; uniform sampler2D word;
out vec4 o;
const float PI = 3.14159265;
vec2 sheetAt() { return (vec2(gl_FragCoord.x, res.y - gl_FragCoord.y) - box.xy) / box.z; }
vec2 turn(vec2 v, float a) { return mat2(cos(a), sin(a), -sin(a), cos(a)) * v; }
float headDist(vec2 p) { vec2 c = head.xy + head.zw * .5, q = abs(p - c) - head.zw * .5; return length(max(q, 0.)) + min(max(q.x, q.y), 0.); }
float cutAt(vec2 p) { return smoothstep(.045, .1, texture(word, p / vec2(1600., 900.)).b); }
float wordDist(vec2 p, float far) { float d = far; for (int i = 0; i < 90; i++) { float a = float(i) * 2.39996, r = far * sqrt(float(i) / 90.); if (cutAt(p + vec2(cos(a), sin(a)) * r) > .5) d = min(d, r); } return d; }
float b2(vec2 a) { a = floor(a); return fract(a.x / 2. + a.y * a.y * .75); }
float b4(vec2 a) { return b2(.5 * a) * .25 + b2(a); }
float b8(vec2 a) { return b4(.5 * a) * .25 + b2(a); }
void dots(float t) { bool on = t > b8(vec2(gl_FragCoord.x, res.y - gl_FragCoord.y)) + .5 / 64.; o = on ? vec4(ink * .92, .92) : vec4(0.); }
`;
    var FLOW = HEAD + `
float hash(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p), q = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), q.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1.)), q.x), q.y);
}
float fbm(vec2 p) { float v = 0., a = .5; for (int i = 0; i < 4; i++) { v += a * noise(p); p = p * 2.03 + vec2(11.7, 5.1); a *= .5; } return v; }
void main() {
  const float GAP = 92.; float GAUGE = max(7., 1.4 / box.z), APART = max(13., 2.2 / box.z);
  vec2 p = sheetAt(), c = head.xy + head.zw * .5, rad = head.zw * vec2(.7, .74), uv = (p - c) / rad;
  float r2 = dot(uv, uv);
  /* a stream past an ellipse: the lines are the levels of its stream function, so they part around the heading */
  vec2 across = normalize(vec2(.3, 1.));
  float psi = dot(uv * rad, across) * (1. - 1. / max(r2, .32)) / GAP;
  float open_ = smoothstep(1., 2.4, r2);
  vec2 q = turn(p, .29) / GAP;
  psi += ((fbm(q / vec2(6.5, 3.6) - vec2(time * .16, 0.)) - .5) * .3 + (fbm(q / vec2(14., 8.) - vec2(time * .09, 0.) + vec2(7.31, 2.17)) - .5) * 3.2) * open_;
  float slope = max(length(vec2(dFdx(psi), dFdy(psi))) * box.z, 1e-6), far = abs(fract(psi) - .5) / slope, room = 1. / slope;
  float line = 1. - smoothstep(GAUGE * .5 - .6, GAUGE * .5 + .9, abs(far - APART * .5 - GAUGE * .25));
  line *= smoothstep(22., 34., room) * step(1.1, r2);
  if (p.y > 856. && p.y < 892. && (abs(p.x - 81.) < 21. || abs(p.x - 1503.) < 38.)) line = 0.; /* the sheet's mark and page number */
  line *= smoothstep(92., 170., wordDist(p, 170.)) * mix(.5, 1.1, smoothstep(.3, .62, fbm(q / vec2(9., 5.) - vec2(time * .12, 0.) + vec2(3.7, 9.2))));
  dots(line * step(.12, line));
}`;
    var SMOKE = HEAD + `
uniform vec3 back, c1, c2, c3; uniform float count, innerBend, outerBend, innerGlow, outerGlow; uniform vec3 place;
float fall(vec2 v) { return 1. - smoothstep(0., 1., length(.4 * v)); }
void swirl(inout vec2 v, float s) {
  for (int i = 1; i < 5; i++) {
    float f = float(i), stretch = max(length(dFdx(v)), length(dFdy(v))) * box.z, k = s / (1. + stretch * 8.) / f;
    v.x += k * cos(time + f * 2.9 * v.y); v.y += k * cos(time + f * 1.5 * v.x);
  }
}
void main() {
  vec2 p = sheetAt(), uv = (p - place.xy) / place.z * vec2(1., -1.);
  float edge = 0.;
  for (int i = 0; i < 5; i++) {
    float f = float(i), s = 1.5 + 2. / 3. * sin(f * 12.345), a = -f * 1.5;
    vec2 path = .4 * (vec2(cos(a), sin(a)) * sin(time * s + f * 1.23) + vec2(cos(a + 1.57), sin(a + 1.)) * cos(time * s * .7 + f * 2.17));
    edge += pow(1. - clamp(length(uv * vec2(1., -1.) * 1.3 + path), 0., 1.), 4.);
  }
  edge = pow(1. - smoothstep(.65, .9, edge), 4.);
  float inside = 1. - smoothstep(.9 - 2. * fwidth(edge), .9, edge), round_ = 1. - edge;
  vec2 a = uv * 1.6, b = a;
  a.y += innerBend * (fall(a) - .4); b.y += outerBend * (fall(b) - .4);
  swirl(a, innerBend * round_); swirl(b, outerBend);
  float body = exp(-1.5 * dot(a, a)) * (.01 + .99 * innerGlow) * inside + exp(-1.5 * dot(b, b)) * outerGlow * outerGlow * (1. - inside);
  float m = body * count * mix(.1, 1., smoothstep(-20., 230., headDist(p)));
  vec3 smoke = mix(mix(c1, c2, smoothstep(0., 1., m - 1.)), c3, smoothstep(0., 1., m - 2.));
  vec3 rgb = mix(back, smoke, smoothstep(0., 1., m));
  rgb = mix(rgb, back * .3, cutAt(p));
  o = vec4(rgb + (fract(sin(dot(.014 * gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - .5) / 256., 1.);
}`;
    var METAL = HEAD + `
uniform vec3 place;
vec3 permute(vec3 x) { return mod(((x * 34.) + 1.) * x, 289.); }
float snoise(vec2 v) {
  const vec4 C = vec4(.211324865405187, .366025403784439, -.577350269189626, .024390243902439);
  vec2 i = floor(v + dot(v, C.yy)), x0 = v - i + dot(i, C.xx), i1 = x0.x > x0.y ? vec2(1., 0.) : vec2(0., 1.);
  vec4 x12 = x0.xyxy + C.xxzz; x12.xy -= i1; i = mod(i, 289.);
  vec3 p = permute(permute(i.y + vec3(0., i1.y, 1.)) + i.x + vec3(0., i1.x, 1.));
  vec3 m = max(.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.); m *= m; m *= m;
  vec3 x = 2. * fract(p * C.www) - 1., h = abs(x) - .5, a0 = x - floor(x + .5);
  m *= 1.79284291400159 - .85373472095314 * (a0 * a0 + h * h);
  return 130. * dot(m, vec3(a0.x * x0.x + h.x * x0.y, a0.yz * x12.xz + h.yz * x12.yw));
}
void main() {
  const float CYCLE = 3., SOFT = .05, CONTOUR = .6, BEND = .07;
  float t = .3 * (time + 2.8);
  vec2 uv = (sheetAt() - place.xy) / place.z + .5;
  vec2 s = turn(uv - .5, .25 * PI) * 1.42 + .5, mask = pow(smoothstep(0., .15, min(s, 1. - s)), vec2(.25));
  float edge = clamp(1. - mask.x * mask.y, 0., 1.), body = 1. - smoothstep(.9 - 2. * fwidth(edge), .9, edge);
  if (body <= 0.) { o = vec4(0.); return; }
  edge = 1.8 * pow(edge, 1.5);
  float up = uv.x - uv.y, deep = smoothstep(.5, 1., CONTOUR), rim = smoothstep(0., 1., edge);
  vec2 g = uv - .5; float dist = length(g + vec2(0., .2 * up));
  float way = turn(g, (.25 - .2 * up) * PI).x, bump = (1. - pow(1.8 * dist, 1.2)) * pow(uv.y, .3);
  float n = snoise(uv - t), w0 = .12 * (1. - .4 * bump), w1 = .07 * (1. + .4 * bump), w2 = 1. - (w0 + w1) / CYCLE;
  edge += (1. - edge) * BEND * n;
  rim = smoothstep(0., 1., edge);
  way += up; way -= 2. * n * up * rim * (1. - rim);
  way *= mix(1., 1. - edge, deep); way -= 1.7 * edge * deep; way += .2 * pow(CONTOUR, 4.) * (1. - rim);
  bump *= clamp(pow(uv.y, .1), .3, 1.);
  way *= (.1 + (1.1 - edge) * bump) * (.4 + .6 * (1. - smoothstep(.5, 1., edge)));
  way += .18 * smoothstep(.1, .2, uv.y) * (1. - smoothstep(.2, .4, uv.y)) + .03 * smoothstep(.1, .2, 1. - uv.y) * (1. - smoothstep(.2, .4, 1. - uv.y));
  way = way * (.5 + .5 * uv.y * uv.y) * CYCLE - t;
  w1 -= .02 * smoothstep(0., 1., edge + bump);
  float f = fract(way), blur = SOFT / 15. + fwidth(f), lo = .1, hi = .98, at = w0;
  float v = mix(lo, hi, smoothstep(0., 2. * blur, f));
  v = mix(v, lo, smoothstep(at, at + 2. * blur, f));
  at = w0 + .4 * (1. - bump) * w1; v = mix(v, hi, smoothstep(at, at + 2. * blur, f));
  at = w0 + .5 * (1. - bump) * w1; v = mix(v, lo, smoothstep(at, at + 2. * blur, f));
  at = w0 + w1; v = mix(v, hi, smoothstep(at, at + 2. * blur, f));
  v = mix(v, mix(hi, lo, smoothstep(0., 1., (f - w0 - w1) / w2)), smoothstep(at, at + .5 * blur, f));
  dots(clamp((v * body - .06) / .92, 0., 1.));
}`;
    var BLUE = { back: [0.184, 0.361, 0.878], c1: [1, 1, 1], c2: [0.525, 0.659, 1], c3: [0.525, 0.659, 1], count: 2, innerBend: 0.8, outerBend: 0.6, innerGlow: 1, outerGlow: 0.55, place: [900, 380, 1500] };
    var FIRE = { back: [0, 0, 0], c1: [0.996, 0.357, 0.086], c2: [0.969, 1, 0.38], c3: [1, 1, 1], count: 3, innerBend: 0.6, outerBend: 0.8, innerGlow: 0.65, outerGlow: 1, place: [1000, 380, 1500] };
    var KINDS = {
      flow: { fs: FLOW, set: {}, rest: 8, rate: 1, dots: true },
      smoke: { fs: SMOKE, set: BLUE, rest: 0, rate: 0.3 },
      fire: { fs: SMOKE, set: FIRE, rest: 6, rate: 0.3 },
      metal: { fs: METAL, set: { place: [1200, 344, 550] }, rest: 0, rate: 1, dots: true }
    };
    var gl = null, gcan = null, progs = {}, words = {}, raf = 0, last = 0, t0 = 0, on = null;
    var still = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: true };
    function boot() {
      if (gl !== null) return gl;
      gcan = document.createElement('canvas');
      gl = gcan.getContext('webgl2', { alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false }) || false;
      if (gl) { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); }
      return gl;
    }
    function program(kind) {
      if (progs[kind]) return progs[kind];
      var p = gl.createProgram(), u = {};
      [[gl.VERTEX_SHADER, '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'], [gl.FRAGMENT_SHADER, KINDS[kind].fs]].forEach(function (part) {
        var o = gl.createShader(part[0]); gl.shaderSource(o, part[1]); gl.compileShader(o);
        if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o));
        gl.attachShader(p, o);
      });
      gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      return (progs[kind] = { p: p, at: function (n) { return n in u ? u[n] : (u[n] = gl.getUniformLocation(p, n)); } });
    }
    /* the relief map of the carved word a shader runs behind, so it can make room for the word */
    function word(src) {
      if (!words[src]) words[src] = new Promise(function (ok, no) {
        var im = new Image();
        im.onload = function () {
          var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          words[src].tex = t; ok();
        };
        im.onerror = function () { no(new Error('could not load a carved word')); };
        im.src = src;
      });
      return words[src];
    }
    function draw(c, time) {
      var name = c.getAttribute('data-shader'), kind = KINDS[name], r = c.getBoundingClientRect();
      /* on the stage the sheet's own place and scale hold, so a picture keeps clear of its heading in any window */
      var s = c === backTone ? sheet.getBoundingClientRect() : r;
      var px = kind.dots ? dotPx(c, r) : 1 / Math.min(window.devicePixelRatio || 1, 2), W = Math.round(r.width / px), H = Math.round(r.height / px);
      if (W < 2 || H < 2) return;
      if (gcan.width !== W || gcan.height !== H) { gcan.width = W; gcan.height = H; }
      var g = program(name), ink = getComputedStyle(document.documentElement).getPropertyValue('--ink').trim().replace('#', ''), head = (c.getAttribute('data-head') || '0 0 1 1').split(' ').map(Number);
      gl.viewport(0, 0, W, H); gl.useProgram(g.p); gl.bindTexture(gl.TEXTURE_2D, (words[c.getAttribute('data-relief')] || {}).tex || null);
      gl.uniform2f(g.at('res'), W, H); gl.uniform3f(g.at('box'), (s.left - r.left) / px, (s.top - r.top) / px, s.width / 1600 / px);
      gl.uniform1f(g.at('time'), time); gl.uniform4f(g.at('head'), head[0], head[1], head[2], head[3]);
      gl.uniform3f(g.at('ink'), parseInt(ink.slice(0, 2), 16) / 255, parseInt(ink.slice(2, 4), 16) / 255, parseInt(ink.slice(4, 6), 16) / 255);
      for (var n in kind.set) { var v = kind.set[n]; if (v.length) gl.uniform3f(g.at(n), v[0], v[1], v[2]); else gl.uniform1f(g.at(n), v); }
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
      var x = c.getContext('2d'); x.clearRect(0, 0, W, H); x.drawImage(gcan, 0, 0);
    }
    function live() { return mode === 'slide' && !still.matches && backTone && !backTone.hidden && backTone.hasAttribute('data-shader') ? backTone : null; }
    /* the clock starts at the still frame each time a shader opener comes on stage, so it moves off from its thumbnail */
    function clock(kind, now) { if (on !== kind) { on = kind; t0 = now; } return KINDS[kind].rest + (now - t0) / 1000 * KINDS[kind].rate; }
    function tick(now) {
      raf = 0; var c = live(); if (!c || c.hasAttribute('data-relief') || document.hidden) { on = null; return; }
      raf = requestAnimationFrame(tick);
      if (now - last < 30) return; last = now;
      draw(c, clock(c.getAttribute('data-shader'), now));
    }
    document.addEventListener('visibilitychange', function () { if (!raf && live()) raf = requestAnimationFrame(tick); });
    return {
      word: function (c) { return boot() ? word(c.getAttribute('data-relief')) : Promise.resolve(); },
      /* paints the shader under a carved word, on the clock of the light that moves over the word */
      under: function (c) { if (boot()) { var kind = c.getAttribute('data-shader'); draw(c, c === live() ? clock(kind, performance.now()) : KINDS[kind].rest); } },
      show: function (c) {
        if (!boot()) return;
        var kind = c.getAttribute('data-shader');
        if (c !== live()) { draw(c, KINDS[kind].rest); return; }
        draw(c, clock(kind, performance.now())); if (!raf) raf = requestAnimationFrame(tick);
      }
    };
  })();
