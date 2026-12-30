import { divert } from "../../star/divert.mjs";

// Run the host twice in opposite traversal orders off the UI thread.
self.postMessage(divert());
