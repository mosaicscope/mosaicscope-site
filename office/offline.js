// Turns on the on-device copy. A newer version is picked up as the app opens, before anything is typed.
export function offline() {
  if (!("serviceWorker" in navigator)) return;
  const sw = navigator.serviceWorker;
  let asked = false;
  sw.addEventListener("controllerchange", () => asked && location.reload());
  sw.register("sw.js").then((reg) => {
    if (reg.waiting && sw.controller && performance.now() < 4000) { asked = true; reg.waiting.postMessage("update"); }
  }).catch(() => {});
}
