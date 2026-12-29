// Run this expression in the browser console on the front page or full view.
// Use a fresh view. The check resets the experiment and operates its controls.
(async () => {
  const frame = document.querySelector("iframe")?.contentWindow || window;
  const find = selector => frame.document.querySelector(selector);
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  const check = (ok, message) => { if (!ok) throw Error(message); };
  for (let i = 0; i < 200 && !find("#fresh")?.onclick; i++) await wait(50);
  check(find("#fresh")?.onclick && find("#fallback").hidden, "Live view unavailable");
  const canvas = find("canvas");
  const click = selector => find(selector).click();
  const key = key => canvas.dispatchEvent(new frame.KeyboardEvent("keydown", { key }));
  const record = () => JSON.parse(find("pre").textContent);
  const point = (type, x, y) => canvas.dispatchEvent(new frame.PointerEvent(type, {
    clientX: x, clientY: y, pointerType: "touch", isPrimary: true, button: 0,
  }));
  const { width, height } = canvas.getBoundingClientRect();
  const cx = width / 2, cy = height / 2;
  click("#fresh");
  point("pointerdown", 1, 1);
  check(find("#instruments").hidden, "The void accepted a punch");
  point("pointerdown", cx, cy);
  const aligned = record();
  await wait(1100);
  point("pointerup", cx + 45, cy);
  check(JSON.stringify(record()) === JSON.stringify(aligned), "The release changed the receipt");
  const { control, forward, close } = aligned;
  check(forward.site === 0 && forward.contact.angle === 0, "Wrong opening address");
  check(control.total === 16 && control.outcome === "quiet", "Wrong control");
  check(forward.total === 17 && forward.outcome === "quake" &&
    forward.bond === 7 && forward.beam.join() === "6,1,1", "Wrong bridge");
  check(close.total === 17 && close.outcome === "quiet" &&
    close.bond === 12 && close.beam.join() === "0,1,1", "Wrong closure");
  click("#change");
  check(find("#reading").textContent.startsWith("Closure"), "Cannot replay closure");
  click("#control");
  check(find("#event").textContent.startsWith("Untouched"), "Cannot replay control");
  click("#inspect");
  const box = find("dialog");
  check(box.open && box.scrollWidth <= box.clientWidth, "Unreadable comparison");
  box.close();
  click("#fresh");
  key("ArrowRight");
  key("Enter");
  const away = record();
  check(away.forward.site === 47 && away.forward.contact.socket === 0 &&
    away.forward.contact.angle === 1 && !away.close &&
    away.forward.outcome === "quiet" && away.forward.heat[47] === 1, "Moving address");
  click("#change");
  check(JSON.stringify(record()) === JSON.stringify(aligned), "Worked punch differs");
  click("#again");
  key("ArrowRight");
  check(JSON.stringify(record()) === JSON.stringify(aligned), "Replay differs");
  return { aligned, away: away.forward, viewport: [width, height] };
})();
