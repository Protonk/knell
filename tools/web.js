// Evaluate on the front page, star or ?lab. Resets the run.
// Compare the flow result with tools/browser.mjs --record '<record JSON>'.
(async () => {
  const w = document.querySelector("iframe")?.contentWindow || window;
  const find = (selector) => w.document.querySelector(selector);
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const check = (ok, msg) => {
    if (!ok) throw Error(msg);
  };
  for (let i = 0; i < 200 && !find("#fresh")?.onclick; i++) await wait(50);
  check(
    find("#fresh")?.onclick && find("#fallback").hidden,
    "Live exhibit unavailable",
  );
  const read = find("canvas").read;
  const canvas = find("canvas");
  const click = (id) => find("#" + id).click();
  const { width, height } = canvas.getBoundingClientRect();
  const x = width / 2, y = height / 2, step = Math.min(width, height) * .13;
  function pointer(type, clientX = x, clientY = y, pointerId = 1) {
    canvas.dispatchEvent(
      new w.PointerEvent(type, {
        bubbles: true,
        pointerType: "touch",
        isPrimary: pointerId === 1,
        pointerId,
        clientX,
        clientY,
        button: 0,
      }),
    );
  }
  function tap(u, v) {
    pointer("pointerdown", u, v);
    pointer("pointerup", u, v);
  }
  function touch(type, points) {
    // Desktop WebKit exposes the listeners without Touch constructors.
    const event = new w.Event(type, { bubbles: true });
    const ended = type === "touchend" || type === "touchcancel";
    Object.assign(event, {
      touches: ended ? [] : points,
      changedTouches: points,
    });
    canvas.dispatchEvent(event);
  }
  const finger = (identifier, clientX, clientY) => ({
    identifier,
    clientX,
    clientY,
  });
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  click("fresh");
  const initial = read();
  if (!initial.frozen) click("freeze");
  const start = read();
  tap(x, y);
  check(!read().target && !read().record, "Unarmed tap acted");
  click("punch");
  tap(1, 1);
  pointer("pointerdown");
  pointer("pointercancel");
  pointer("pointerup");
  pointer("pointerdown");
  pointer("pointerdown", x, y, 2);
  pointer("pointerup", x, y, 2);
  pointer("pointerup");
  check(
    !read().target && find("#punch").disabled,
    "Void or cancelled touch selected",
  );
  touch("touchstart", [finger(73, x, y)]);
  touch("touchcancel", [finger(73, x, y)]);
  check(!read().target && find("#punch").disabled, "touchcancel selected");
  pointer("pointerdown");
  touch("touchstart", [finger(73, x, y)]);
  pointer("pointercancel");
  touch("touchend", [finger(73, x, y)]);
  check(!read().target, "Cancelled pointer selected on touchend");
  touch("touchstart", [finger(74, x, y), finger(75, x + 4, y)]);
  touch("touchend", [finger(74, x, y), finger(75, x + 4, y)]);
  check(!read().target && find("#punch").disabled, "multitouch selected");
  pointer("pointerdown", x, y);
  pointer("pointermove", x + 6, y + 2);
  pointer("pointerup", x + 6, y + 2);
  const first = read().target;
  check(
    first && !find("#punch").disabled,
    "Small finger movement lost the mark",
  );
  // WebKit may deliver both streams. Pointer-up must not commit the pointer
  // coordinates after touchstart has taken ownership. Touchend commits once.
  pointer("pointerdown", x - step, y + step);
  touch("touchstart", [finger(71, x - step, y + step)]);
  pointer("pointerup", x - step + 1, y + step);
  pointer("lostpointercapture");
  check(same(first, read().target), "Pointer end committed a mixed gesture");
  touch("touchend", [finger(71, x - step + 6, y + step + 2)]);
  const second = read().target;
  check(second && !same(first, second), "Touchend did not retarget");
  touch("touchstart", [finger(74, x, y)]);
  touch("touchmove", [finger(74, x + step, y)]);
  touch("touchend", [finger(74, x, y)]);
  check(same(second, read().target), "Drag selected");
  pointer("pointerdown");
  pointer("pointerup", x + step, y + step);
  check(
    !same(start.camera, read().camera) && same(start.state, read().state),
    "Drag moved matter or missed rotation",
  );
  click("freeze");
  touch("touchstart", [finger(72, x - step, y)]);
  touch("touchend", [finger(72, x - step, y)]);
  const target = read().target;
  check(target && !same(target, second), "Tap while spinning missed");
  for (let i = 0; i < 100 && read().position === 0; i++) await wait(50);
  click("freeze");
  const before = read();
  check(
    before.frozen && before.position > 0 && same(before.target, target),
    "Release failed to advance with the same target",
  );
  click("punch");
  const hit = read();
  check(
    hit.frozen && hit.record.site === target.site &&
      same(hit.record.point, target.point),
    "Wrong strike point or lost freeze",
  );
  if (hit.mode === "flow") {
    const { at, exposure, live, control, changed } = hit.state;
    check(
      hit.position === before.position &&
        hit.record.contact.at === before.state.at &&
        same(hit.record.before.totals, before.state.live.totals) &&
        same(hit.record.after, hit.state) &&
        at === before.state.at + exposure,
      "Mismatched exposures",
    );
    for (const { totals, bands, patch } of [live, control]) {
      check(
        totals.total === totals.incoming && patch.site === target.site,
        "Unbalanced or wrong cell",
      );
      check(
        bands.reduce((a, b) => a + b) ===
          totals.escaped - hit.record.before.totals.escaped,
        "Exposure differs from boundary transfer",
      );
    }
    check(
      live.totals.total - control.totals.total === 256 &&
        control.totals.total === before.state.live.totals.total &&
        changed > 0 && !hit.trial,
      "Wrong intervention or missing light response",
    );
  } else {
    check(
      hit.record.contact.angle === before.state.angle &&
        hit.record.contact.pulse === before.state.pulse && hit.trial,
      "Wrong belt contact",
    );
  }
  click("punch");
  tap(x, y);
  check(
    same(hit.record, read().record) && find("#punch").hidden,
    "Repeated strike",
  );
  if (hit.trial) {
    click("inspect");
    check(
      find("dialog").open && find("#permalink").href.includes("point="),
      "Missing lab replay",
    );
    find("dialog").close();
    click("again");
    check(
      read().frozen && find("#freeze").textContent === "Release",
      "Lab pause changed",
    );
    click("fresh");
    if (!read().frozen) click("freeze");
    click("punch");
    tap(x, y);
    click("punch");
    const { trial } = read();
    check(
      trial.forward.site === 0 && trial.forward.outcome === "quake" &&
        trial.close.outcome === "quiet" && trial.control.total === 16,
      "Belt replay changed",
    );
    click("change");
    check(
      find("#reading").textContent.startsWith("Closure"),
      "Missing closure",
    );
    click("control");
    check(
      find("#event").textContent.startsWith("Untouched"),
      "Missing control",
    );
  } else check(find("#instruments").hidden, "Unexpected instruments");
  click("fresh");
  const fresh = read();
  check(
    !fresh.target && !fresh.record && !fresh.armed &&
      same(fresh.camera, initial.camera) &&
      fresh.frozen === initial.frozen && same(fresh.state, initial.state),
    "Reset retained intervention",
  );
  return {
    record: hit.record,
    lab: Boolean(hit.trial),
    viewport: [width, height],
  };
})();
