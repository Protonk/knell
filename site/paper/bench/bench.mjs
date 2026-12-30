import { begin, depth, opening } from "../../star/exposure.mjs?v=4";
import { createGlass } from "../../star/glass.mjs";

const find = selector => document.querySelector(selector);
const canvas = find("canvas");
const main = find("main");
const buttons = [...document.querySelectorAll("button")];
const radius = (w,h) => .395 * Math.min(w,h);
const format = n => n.toLocaleString("en-US");

function report(value, detail) {
  find("#value").textContent = value;
  find("#detail").textContent = detail;
}

// Read the drawing buffer before compositing. Count only pixel centres
// inside the disk. A missing drawing buffer cannot certify a dark frame.
function audit(gl) {
  const { width:w, height:h } = canvas;
  const bytes = new Uint8Array(4*w*h);
  gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, bytes);
  if (gl.isContextLost() || gl.getError() !== gl.NO_ERROR) throw Error("Pixel read failed");
  const r2 = radius(w,h)**2;
  let disk = 0, lit = 0, first, same = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if ((x+.5-w/2)**2 + (y+.5-h/2)**2 >= r2) continue;
      const k = 4*(y*w+x);
      const rgb = bytes[k]*65536 + bytes[k+1]*256 + bytes[k+2];
      disk++;
      if (rgb) lit++;
      first ??= rgb;
      if (rgb === first) same++;
    }
  }
  if (!disk) throw Error("Empty disk");
  return { disk, lit, same };
}

function start() {
  const glass = createGlass(canvas);
  if (!glass) return;
  const gl = canvas.getContext("webgl2");
  const { state: { graph }, light } = begin(undefined, { model: "legacy" }).live;
  const test = new Float64Array(light.length);
  let mode = "open", target, sealed, changed;
  main.hidden = false;
  find("#error").hidden = true;
  function draw() {
    if (main.hidden) return;
    for (const button of buttons) button.setAttribute("aria-pressed", String(button.id === mode));
    if (mode === "zero" || mode === "uniform") {
      const uniform = mode === "uniform";
      glass.draw({ graph, light: test.fill(uniform ? 12 : 0), angle: 0 });
      try {
        const { disk, lit, same } = audit(gl);
        report(format(lit) + " of " + format(disk) + " disk pixels lit",
          uniform ? "12 quanta per band everywhere. " + format(same) + " pixels match the first disk pixel exactly."
            : "All three bands zero at every cell. A pixel counts as lit if any RGB byte is positive.");
      } catch {
        report("Pixel count unavailable", "Reload to try the measurement again.");
      }
      return;
    }
    const { site } = target;
    if (mode === "seal" && !sealed) {
      sealed = begin(graph, { model: "legacy", blocked: site }).live.light;
      changed = 0;
      for (let i = 0; i < light.length; i += 3) {
        if (light[i] !== sealed[i] || light[i+1] !== sealed[i+1] || light[i+2] !== sealed[i+2]) changed++;
      }
    }
    const closed = mode === "seal";
    const bands = closed ? sealed : light;
    glass.draw({ graph, light: bands, angle: 0 }, undefined, target);
    const k = 3*site;
    report("Cell " + site + " · " + bands[k] + " red · " + bands[k+1] + " green · " + bands[k+2] + " blue",
      closed ? "Open values were " + light.slice(k,k+3).join(", ") + ". Sealing changed " +
        format(changed) + " of " + format(graph.M) + " cells."
        : "Quanta escaping over encounters " + (opening-depth+1) + "–" + opening + ". Seal this vent to compare.");
  }
  function choose(x,y) {
    const picked = glass.pick(x,y);
    if (!picked) return;
    if (picked.site !== target?.site) sealed = null;
    target = picked;
    mode = "open";
    draw();
  }
  for (const button of buttons) button.onclick = () => { mode = button.id; draw(); };
  canvas.onclick = ({ clientX:x, clientY:y, detail }) =>
    !detail && !x && !y ? centre() : choose(x,y);
  const arrows = { ArrowUp: [0,-1], ArrowDown: [0,1], ArrowLeft: [-1,0], ArrowRight: [1,0] };
  canvas.onkeydown = event => {
    if (event.key === "Enter" || event.key === " ") centre();
    else if (Object.hasOwn(arrows, event.key)) {
      const { x,y } = glass.project(target.point);
      const [dx,dy] = arrows[event.key];
      const b = canvas.getBoundingClientRect();
      const step = radius(b.width,b.height) / graph.side;
      choose(x+step*dx, y+step*dy);
    } else return;
    event.preventDefault();
  };
  function centre() {
    const b = canvas.getBoundingClientRect();
    choose(b.left+b.width/2, b.top+b.height/2);
  }
  glass.draw({ graph, light, angle: 0 });
  centre();
  new ResizeObserver(draw).observe(canvas);
}

function unavailable() {
  main.hidden = true;
  find("#error").hidden = false;
  find("#error").textContent = "WebGL 2 unavailable. Reload or follow the camera notes below.";
}
canvas.addEventListener("webglcontextlost", unavailable);
try { start(); } catch (error) { console.error(error); unavailable(); }
