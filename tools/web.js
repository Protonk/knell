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
  if (initial.frozen) click("freeze");
  const releasedStart = read();
  check(
    !releasedStart.frozen && find("#freeze").textContent === "Command",
    "Release label",
  );
  const targetBefore = releasedStart.target;
  tap(x, y);
  check(same(targetBefore, read().target), "Unarmed released tap selected");
  const cameraReleased = read().camera;
  pointer("pointerdown", x, y);
  pointer("pointermove", x + step, y + step);
  pointer("pointerup", x + step, y + step);
  check(same(cameraReleased, read().camera), "Unarmed released drag rotated");
  click("freeze");
  const heldStart = read();
  check(
    heldStart.frozen && find("#freeze").textContent === "Release",
    "Command label",
  );
  pointer("pointerdown", x, y);
  pointer("pointermove", x + step, y + step);
  pointer("pointerup", x + step, y + step);
  check(
    !same(heldStart.camera, read().camera) &&
      same(heldStart.state, read().state),
    "Unarmed held drag did not rotate the view alone",
  );
  const heldCamera = read().camera, heldState = read().state;
  click("punch");
  check(
    read().armed && find("#punch").textContent === "Punch" &&
      find("#punch").disabled,
    "Arm should wait for contact",
  );
  pointer("pointerdown", x + step, y);
  let target = read().target;
  check(
    target && find("#mark") && !find("#mark").hidden,
    "Held armed contact did not mark immediately",
  );
  const marker = find("#mark").getBoundingClientRect();
  check(
    Math.abs(marker.left + marker.width / 2 - (x + step)) < 3 &&
      Math.abs(marker.top + marker.height / 2 - y) < 3,
    "Marker missed picked screen point",
  );
  pointer("pointermove", x + step + 30, y + 12);
  const retarget = read().target;
  check(
    retarget && !same(target, retarget) && same(heldCamera, read().camera) &&
      same(heldState, read().state),
    "Armed slide failed to retarget or changed camera/material",
  );
  pointer("pointerup", x + step + 30, y + 12);
  target = retarget;
  pointer("pointerdown", 1, 1);
  pointer("pointerup", 1, 1);
  check(same(target, read().target), "Void tap lost prior mark");
  pointer("pointerdown", x, y);
  const duringCancel = read().target;
  check(
    duringCancel && !same(target, duringCancel),
    "Primary cancel did not start a new mark",
  );
  pointer("pointercancel");
  pointer("pointerup");
  check(
    same(target, read().target),
    "Primary cancellation did not restore prior mark",
  );
  pointer("pointerdown", x, y);
  const duringTwo = read().target;
  check(
    duringTwo && !same(target, duringTwo),
    "Primary pointer did not set two-finger rollback point",
  );
  pointer("pointerdown", x + 2, y, 2);
  pointer("pointerup", x + 2, y, 2);
  pointer("pointerup", x, y);
  check(same(target, read().target), "Two fingers did not restore prior mark");
  pointer("pointerdown", x - step, y + step);
  const mixedStart = read().target;
  check(
    mixedStart && !same(mixedStart, target),
    "Mixed pointer did not mark on down",
  );
  touch("touchstart", [finger(76, x - step, y + step)]);
  pointer("pointerup", x - step + 2, y + step + 1);
  pointer("lostpointercapture");
  check(
    same(mixedStart, read().target),
    "Early pointer-up changed mixed target",
  );
  touch("touchmove", [finger(76, x - step + 30, y + 12)]);
  const mixedMoved = read().target;
  check(
    mixedMoved && !same(mixedMoved, mixedStart) &&
      same(heldCamera, read().camera),
    "Mixed touchmove failed to retarget without rotation",
  );
  touch("touchend", [finger(76, x - step + 30, y + 12)]);
  target = read().target;
  check(same(target, mixedMoved), "Mixed touchend changed final target");
  touch("touchstart", [finger(77, x, y)]);
  const cancelledTarget = read().target;
  check(
    cancelledTarget && !same(cancelledTarget, target),
    "Touch cancel setup failed",
  );
  touch("touchcancel", [finger(77, x, y)]);
  check(same(target, read().target), "Touchcancel did not restore prior mark");
  click("freeze");
  check(!read().frozen, "Release failed while armed");
  touch("touchstart", [finger(72, x - step, y)]);
  const spinningTarget = read().target;
  check(
    spinningTarget && !same(spinningTarget, target) &&
      same(heldCamera, read().camera),
    "Armed spinning contact did not retarget without rotating",
  );
  target = spinningTarget;
  touch("touchend", [finger(72, x - step, y)]);
  for (let i = 0; i < 100 && read().position === releasedStart.position; i++) {
    await wait(50);
  }
  click("freeze");
  const before = read();
  check(
    before.frozen && before.position > releasedStart.position &&
      same(before.target, target),
    "Release did not advance while preserving the target",
  );
  const markerBeforeStrike = find("#mark").getBoundingClientRect();
  click("punch");
  const hit = read();
  const markerAfterStrike = find("#mark").getBoundingClientRect();
  check(
    hit.frozen && hit.record.site === target.site &&
      same(hit.record.point, target.point) &&
      find("#mark").classList.contains("struck") &&
      markerAfterStrike.width < markerBeforeStrike.width &&
      getComputedStyle(find("#mark")).color === "rgb(255, 189, 89)",
    "Wrong strike point, marker state or lost freeze",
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
