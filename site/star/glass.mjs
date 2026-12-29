import { cell } from "./shell.mjs";
import { axes, home, drag as rotate, pick as select, project as locate } from "./orbit.mjs";

const radius = (w, h) => 0.395 * Math.min(w, h);

// Optical extension by one sample. A lateral tap beyond an edge takes
// the actual neighbour's reading. The three charts meeting at a corner
// use the same three-cell mean for the one tap with no physical cell.
export function plate(graph, light, data) {
  const { side: s, next } = graph;
  const stride = s + 2;
  if (graph.kind !== "sphere" || light.length !== 3 * graph.M) {
    throw RangeError("Expected one RGB triple per surface cell");
  }
  if (!data) data = new Float32Array(3 * 6 * stride * stride);
  const copy = (k, i) => {
    data[3*k] = light[3*i];
    data[3*k+1] = light[3*i+1];
    data[3*k+2] = light[3*i+2];
  };
  for (let f = 0; f < 6; f++) {
    const base = f*s*s;
    const first = f*stride*stride + stride + 1;
    for (let j = 0; j < s; j++) {
      const src = 3*(base + j*s);
      data.set(light.subarray(src, src + 3*s), 3*(first + j*stride));
      copy(first + j*stride - 1, next[4*(base + j*s) + 2]);
      copy(first + j*stride + s, next[4*(base + j*s + s-1)]);
      copy(first - stride + j, next[4*(base + j) + 3]);
      copy(first + s*stride + j, next[4*(base + s*(s-1) + j) + 1]);
    }
    for (const dx of [-1, 1]) {
      for (const dy of [-stride, stride]) {
        const at = first + (dx > 0 ? s-1 : 0) + (dy > 0 ? stride*(s-1) : 0);
        for (let k = 3*at; k < 3*at + 3; k++) {
          data[k + 3*(dx+dy)] = (data[k] + data[k+3*dx] + data[k+3*dy]) / 3;
        }
      }
    }
  }
  return data;
}

const vertex = `#version 300 es
void main() {
  gl_Position = vec4(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1., 0., 1.);
}`;

const fragment = `#version 300 es
precision highp float;
precision highp sampler2D;
uniform mat3 toWorld;
uniform vec4 aim;
uniform vec3 frame;
uniform vec2 spin;
uniform sampler2D cells;
uniform float count;
uniform bool sphere;
out vec4 pixel;
const float tau = 6.28318530718;

// The viewed mark keeps a constant size in CSS pixels. Its position
// and visibility are projected from the stored material point.
float ink(float distance, float radius) {
  return 1. - smoothstep(radius-.5, radius+.5, distance);
}
vec4 expose(vec3 color) {
  vec2 p=(gl_FragCoord.xy-aim.xy)/aim.z;
  float d=length(p);
  if (aim.w<.5 || d>46.) return vec4(color,1.);
  bool struck=aim.w>1.5;
  vec3 paper=struck ? vec3(1.,.67,.27) : vec3(1.,.985,.865);
  vec3 shadow=vec3(.013,.02,.045);
  float radius=struck ? 6.5 : 11.5;
  float edge=abs(d-radius);
  color=mix(color,shadow,.82*ink(edge,1.6));
  color=mix(color,paper,ink(edge,.67));
  if (!struck || !sphere) {
    color=mix(color,shadow,ink(d,3.2));
    color=mix(color,paper,ink(d,1.95));
  }
  return vec4(color,1.);
}

// Inverse of shell.centre. Face ties follow shell.cell. The camera
// integrates the four nearest samples with a tent of unit spacing.
vec3 measure(vec3 p) {
  vec3 d=abs(p);
  vec2 uv;
  int face;
  if(d.z>=max(d.x,d.y)) {
    uv=vec2(sign(p.z)*p.x,p.y)/d.z;
    face=p.z>0.?0:2;
  } else if(d.x>=d.y) {
    uv=vec2(-sign(p.x)*p.z,p.y)/d.x;
    face=p.x>0.?1:3;
  } else {
    uv=vec2(p.x,-sign(p.y)*p.z)/d.y;
    face=p.y>0.?4:5;
  }
  vec2 at=(uv+1.)*(.5*count)+.5;
  ivec2 k=ivec2(floor(at))+ivec2(0,face*(int(count)+2));
  vec2 t=fract(at);
  vec3 a=texelFetch(cells,k,0).rgb;
  vec3 b=texelFetch(cells,k+ivec2(1,0),0).rgb;
  vec3 c=texelFetch(cells,k+ivec2(0,1),0).rgb;
  vec3 d1=texelFetch(cells,k+ivec2(1,1),0).rgb;
  return mix(mix(a,b,t.x),mix(c,d1,t.x),t.y);
}

void main() {
  vec2 p=(gl_FragCoord.xy-frame.xy)/frame.z;
  float d=dot(p,p);
  if (d>1.) {pixel=expose(vec3(0));return;}
  vec3 q=toWorld*vec3(p,sqrt(1.-d));
  vec3 w=vec3(spin.x*q.x-spin.y*q.z,q.y,spin.y*q.x+spin.x*q.z);
  if (sphere) {
    const mat3 response=mat3(vec3(1.6,.28,.05),vec3(.02,1.6,.38),vec3(.125,.6,1.6));
    vec3 light=response*measure(w);
    pixel=expose(light/(vec3(24.)+light));
    return;
  }
  float sector=length(w.xz)<1.e-7 ? 0. : atan(w.x,w.z)*count/tau;
  int slot=int(mod(floor(sector+.5),count));
  vec3 rgb=texelFetch(cells,ivec2(slot,0),0).rgb;
  pixel=expose(rgb/(vec3(1.)+rgb));
}`;

function renderer(gl) {
  const program = gl.createProgram();
  function attach(kind, source) {
    const shader = gl.createShader(kind);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  attach(gl.VERTEX_SHADER, vertex);
  attach(gl.FRAGMENT_SHADER, fragment);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const loc = (name) => gl.getUniformLocation(program, name);
  const frame = loc("frame"), spin = loc("spin"), count = loc("count");
  const sphere = loc("sphere");
  const toWorld = loc("toWorld"), aim = loc("aim");
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const key of [gl.TEXTURE_MAG_FILTER, gl.TEXTURE_MIN_FILTER]) {
    gl.texParameteri(gl.TEXTURE_2D, key, gl.NEAREST);
  }
  let data = new Float32Array(0);
  return (view, width, height, rad, scale, camera, target, struck) => {
    const { graph, angle, cells } = view;
    const n = graph ? graph.side : view.n;
    const cols = graph ? n + 2 : n;
    const rows = graph ? cols * 6 : 1;
    if (data.length !== cols * rows * 3) data = new Float32Array(cols * rows * 3);
    gl.uniformMatrix3fv(toWorld, false, axes(camera));
    const tip = target && locate(target.point, camera, angle);
    if (tip?.visible) {
      gl.uniform4f(aim, width / 2 + rad * tip.u, height / 2 + rad * tip.v,
        scale, struck ? 2 : 1);
    } else {
      gl.uniform4f(aim, 0, 0, scale, 0);
    }
    gl.uniform1i(sphere, graph ? 1 : 0);
    if (graph) {
      plate(graph, view.light, data);
    } else {
      // Belt diagnostic. Add heat to red, loaded brace to blue.
      for (let i = 0; i < n; ++i) {
        const { heat, strain, flaw, light: [r, g, b] } = cells[i];
        data[3*i] = r + heat;
        data[3*i+1] = g;
        data[3*i+2] = b + flaw * (8 + strain) / 4;
      }
    }
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB32F, cols, rows, 0, gl.RGB, gl.FLOAT, data);
    gl.viewport(0, 0, width, height);
    gl.uniform3f(frame, width * .5, height * .5, rad);
    gl.uniform2f(spin, Math.cos(angle), Math.sin(angle));
    gl.uniform1f(count, n);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}

export function createGlass(canvas) {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, preserveDrawingBuffer: true });
  if (!gl) return null;
  const paint = renderer(gl);
  let presented;
  function draw(view, camera = home(), target = null, struck = false) {
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return;
    const scale = Math.min(devicePixelRatio, 2, Math.sqrt(2200000 / (width * height)));
    const w = Math.round(width * scale), h = Math.round(height * scale);
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;
    const r = radius(w, h);
    paint(view, w, h, r, scale, camera, target, struck);
    presented = { w, h, r, camera, angle: view.angle, n: view.n, side: view.graph?.side };
  }
  function screen(clientX, clientY) {
    const { w, h, r } = presented;
    const box = canvas.getBoundingClientRect();
    return [
      ((clientX - box.left) / box.width - .5) * w / r,
      (.5 - (clientY - box.top) / box.height) * h / r,
    ];
  }
  function pick(clientX, clientY) {
    if (!presented) return null;
    const { camera, angle, n, side } = presented;
    const hit = select(...screen(clientX, clientY), camera, angle, n ?? 1);
    if (hit && side) hit.site = cell(hit.point, side);
    return hit;
  }
  function project(point) {
    if (!presented) return null;
    const { w, h, r, camera, angle } = presented;
    const { u, v, visible } = locate(point, camera, angle);
    const box = canvas.getBoundingClientRect();
    return {
      x: box.left + box.width * (.5 + u * r / w),
      y: box.top + box.height * (.5 - v * r / h),
      visible,
    };
  }
  function drag(camera, x0, y0, x1, y1) {
    if (!presented) return camera;
    return rotate(camera, screen(x0, y0), screen(x1, y1));
  }
  return { draw, pick, drag, project };
}
