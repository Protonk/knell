const button = document.querySelector("#wire");
const output = document.querySelector("#transfer");

function describe({ hosts, trials, circuitSize, receiver }) {
  const [control, direct, diverted] = hosts;
  const { transfer } = diverted;
  const result = {
    never: "unreachable",
    possible: "possible on some paths",
    forced: "inevitable",
    open: "undecided",
  };
  const withVisitor = trials.filter((t) => t.wire && t.approach === "contact")
    .map((t) => result[t.verdict] + " in " + t.model).join(" and ");
  const safe = trials.every((t) =>
    (t.wire && t.approach === "contact") ||
    t.verdict === "never"
  );
  return "After " + circuitSize + " exchanges the untouched sphere has " +
    control.book.broken + " breaks. With one erg it has " + direct.book.broken +
    ". Diverting " + transfer + " quanta away from " + receiver +
    " leaves " + diverted.book.broken +
    ". The specimen receives the smaller pulse. " +
    "Add the visitor and permanent loss is " + withVisitor + "." +
    (safe
      ? " Neither the pulse alone nor the visitor alone can cause it."
      : "");
}

button.addEventListener("click", () => {
  button.disabled = true;
  output.textContent =
    "Running the struck and untouched spheres in both traversal orders…";
  let worker;
  function finish(text) {
    worker?.terminate();
    button.disabled = false;
    output.textContent = text;
  }
  function fail() {
    finish(
      "The calculation did not finish. Try again or run deno run tools/divert.mjs from the source archive.",
    );
  }
  try {
    worker = new Worker(new URL("./wire-worker.mjs", import.meta.url), {
      type: "module",
    });
    worker.onerror = fail;
    worker.onmessage = ({ data }) => {
      output.read = () => structuredClone(data);
      finish(describe(data));
    };
  } catch {
    fail();
  }
});
