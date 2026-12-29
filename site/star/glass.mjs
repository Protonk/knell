import { axes, home, drag as rotate, pick as select, project as locate } from "./orbit.mjs";

const turn = 2 * Math.PI;
const radius = (w, h) => 0.395 * Math.min(w, h);

const vertex = `#version 300 es
void main() {
  gl_Position = vec4(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1., 0., 1.);
}`;

const fragment = `#version 300 es
precision highp float;
precision highp sampler2D;
uniform mat3 toWorld;
uniform vec4 aim;
uniform vec3 frame, beam;
uniform vec2 spin;
uniform sampler2D cells;
uniform float count, pulse;
out vec4 pixel;
const float tau = 6.28318530718;

float band(float x) { return exp(-x*x); }
float gyroid(vec3 p) { return dot(sin(p),cos(p.yzx)); }
vec3 fold(vec3 p) { return sin(p.yzx) + cos(p.zxy); }

vec3 fissure(vec2 p) {
  float x=p.x, y=p.y;
  float tip=band(y*6.);
  float cut=x-.012*sin(39.*y)-.022*sin(17.*y)-.004*sin(115.*y);
  float fork=cut+.32*abs(y-.017);
  float r=min(abs(cut),abs(fork)+.0015);
  float seam=tip*band(r*360.) + 1.7*band(cut*70.)*band(y*16.);
  float body=tip*band(cut*27.);
  return (vec3(2.2,.42,.065)*seam+vec3(.84,.1,.035)*body
    + vec3(1.,.86,.51)*tip*band(r*660.))*(1.-smoothstep(.037,.064,abs(x)));
}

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
  // One newly deposited unit supplies a white core and amber spill.
  // After transfer only a pin remains to witness the original point.
  if (aim.w>2.5) {
    color+=vec3(1.,.18,.014)*1.9*band(d/13.);
    color+=vec3(1.,.5,.18)*band(p.y/.9)*band(p.x/20.);
    color+=vec3(1.,.72,.34)*band(p.x/.8)*band(p.y/14.);
  }
  float edge=abs(d-radius);
  color=mix(color,shadow,.82*ink(edge,1.6));
  color=mix(color,paper,ink(edge,.67));
  color=mix(color,shadow,ink(d,3.2));
  color=mix(color,paper,ink(d,1.95));
  return vec4(color,1.);
}

void main() {
  vec2 p=(gl_FragCoord.xy-frame.xy)/frame.z;
  float d=length(p), h=d-1.;
  if(h>.32) {pixel=expose(vec3(0));return;}
  vec2 r=p/max(1.,d);
  float z=sqrt(max(0.,1.-dot(r,r)));
  vec3 q=toWorld*vec3(r,z);
  float Y=q.y;
  vec3 w=vec3(spin.x*q.x-spin.y*q.z,Y,spin.y*q.x+spin.x*q.z);
  float a=length(q.xz)<1.e-7 ? 0. : atan(q.x,q.z);
  float sector=length(w.xz)<1.e-7 ? 0. : atan(w.x,w.z)*count/tau;
  float lane=fract(sector+.5)-.5;
  int slot=int(mod(floor(sector+.5),count));
  vec4 crust=texelFetch(cells,ivec2(slot,0),0);

  float sky=dot(r,vec2(-.61,.7924));
  float key=.5+.5*sky;
  float rim=.34+.94*key;
  float halo=exp(-max(h,0.)*24.);
  vec3 outer=rim*(vec3(.075,.16,.48)*halo+vec3(.24,.56,1.2)*pow(halo,4.)
            +vec3(.92,1.,1.1)*pow(halo,18.));
  if(h>.004){pixel=expose(outer);return;}

  vec3 u=w*3.3+vec3(.61,-.8,.3);
  vec3 v=u+.39*fold(u);
  float plate=gyroid(v);
  v+=.12*fold(v.zxy*3.1);
  float grain=gyroid(v*5.7);
  v+=.037*fold(13.*v.yzx);
  float lode=gyroid(v*11.2);
  float fine=gyroid(v*27.4);
  float frost=gyroid(v*59.3);
  float ridge=abs(plate+.2*grain+.087*lode+.031*fine+.014*frost);
  float seam=band(7.*ridge);
  float sheet=.64*plate+.32*grain+.17*lode+.125*fine+.083*frost;
  float facet=.6+.22*sheet+.105*abs(lode)+.08*abs(fine);
  float lattice=abs(gyroid(w*175.+.44*fold(v*22.)));
  float pearl=max(.0,.55+.35*sheet+.10*frost+.13*lattice);
  float sun=pow(max(.0,.89*sky+.465*z),2.);
  float glow=(.29+.74*sun+.43*key)*facet;
  float flame=(.23+1.2*sun)*(.35+pearl)*(.35+seam+.41*band(ridge*37.));
  vec3 col=vec3(.072,.15,.36)*glow+vec3(.09,.18,.27)*flame+
    vec3(.12,.23,.26)*pow(pearl,3.)*(.34+sun)+
    vec3(.19,.065,.31)*max(.0,-sheet)*(.53+.75*key);
  // Intersecting cuts from three families of equally spaced planes.
  vec3 planes=abs(fract(3.*v + .008*fine)-.5);
  float edge=min(planes.x,min(planes.y,planes.z));
  float cut=band(43.*edge);
  float filigree=band(100.*edge);
  float glaze=band(2.*(ridge-.17))*(.17+.83*pearl)*(.15+.85*sun);
  col+=vec3(.21,.38,.62)*(cut+filigree)*glaze;
  col+=vec3(.25,.28,.31)*band(34.*ridge)*(.39+pearl)*(.13+sun);
  col*=.935+.085*clamp(gyroid(370.*w+.3*fold(34.*v)), -1.,1.);
  float grazing=exp(-z*4.);
  col+=rim*(vec3(.26,.59,1.06)*grazing+vec3(1.6,1.4,1.3)*exp(-z*13.));
  col+=rim*vec3(.34,.14,.65)*band((z-.25)*5.)*pearl;
  // Heat stays on a meridian. Axial strain changes its luminous split.
  float profile=band(lane*5.);
  float hot=crust.y*profile*band((Y+.14)*10.);
  col+=vec3(.98,.35,.08)*hot*(.6+pearl);
  col+=vec3(1.,.68,.24)*hot*band((Y+.14)*34.);
  col+=fissure(vec2(lane*tau/count,Y-.235)) * crust.x * (.6+.10*crust.z);

  // Two bands carry the blue crest. Red stock gives it a longer, wider
  // skirt, so a transfer from the loaded bond changes the moving light.
  float delta=sin(.5*(a-pulse))*2.;
  float wave=band(delta*4.8);
  float stripe=wave*band(110.*Y+grain*.4);
  col+=vec3(.09,.79,1.)*beam*wave*band(Y*16.)*(.38+.85*pearl);
  col+=vec3(.33,.94,1.)*beam*stripe;
  float red=beam.r*beam.r;
  col+=vec3(.04,.008,.001)*red*band(delta*2.6)*band(Y*8.)*(.4+.8*pearl);
  pixel=expose(mix(col,outer,smoothstep(-.6,.6,h*frame.z)));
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
  const frame = loc("frame"), spin = loc("spin"), pulse = loc("pulse"), count = loc("count");
  const beam = loc("beam");
  const toWorld = loc("toWorld"), aim = loc("aim");
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  for (const key of [gl.TEXTURE_MAG_FILTER, gl.TEXTURE_MIN_FILTER]) {
    gl.texParameteri(gl.TEXTURE_2D, key, gl.NEAREST);
  }
  let data = new Float32Array(0);
  return (view, width, height, rad, scale, camera, target, struck) => {
    const { n, angle, cells } = view;
    if (data.length !== n * 4) data = new Float32Array(n * 4);
    gl.uniformMatrix3fv(toWorld, false, axes(camera));
    let heatAtPoint = 0;
    if (target && struck) {
      // The flaw has one preloaded unit. Localise only the added
      // unit while present, leaving any transported heat on its cell.
      const cell = cells[target.site];
      heatAtPoint = Math.min(1, Math.max(0, cell.heat - cell.flaw));
    }
    const tip = target && locate(target.point, camera, angle);
    if (tip?.visible) {
      gl.uniform4f(aim, width / 2 + rad * tip.u, height / 2 + rad * tip.v,
        scale, struck ? 2 + heatAtPoint : 1);
    } else {
      gl.uniform4f(aim, 0, 0, scale, 0);
    }
    const bands = [0, 0, 0];
    for (let i = 0; i < n; ++i) {
      const c = cells[i];
      const heat = i === target?.site ? c.heat - heatAtPoint : c.heat;
      data.set([c.flaw, heat, c.strain, 0], i * 4);
      for (let j = 0; j < 3; j++) bands[j] += c.light[j];
    }
    gl.uniform3fv(beam, bands);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, n, 1, 0, gl.RGBA, gl.FLOAT, data);
    gl.viewport(0, 0, width, height);
    gl.uniform3f(frame, width * .5, height * .5, rad);
    gl.uniform2f(spin, Math.cos(angle), Math.sin(angle));
    gl.uniform1f(pulse, view.pulse * turn / n);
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
    presented = { w, h, r, camera, angle: view.angle, n: view.n };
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
    const { camera, angle, n } = presented;
    return select(...screen(clientX, clientY), camera, angle, n);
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
