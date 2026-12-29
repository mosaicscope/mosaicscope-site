// Files are kept in this browser (IndexedDB). Cloud sync copies them; it never replaces this store.
const open = () => new Promise((ok, no) => {
  const r = indexedDB.open("mosaic-office", 1);
  r.onupgradeneeded = () => r.result.createObjectStore("docs", { keyPath: "id" });
  r.onsuccess = () => ok(r.result);
  r.onerror = () => no(r.error);
});
let db;
const run = async (mode, fn) => {
  db ||= await open();
  return new Promise((ok, no) => {
    const tx = db.transaction("docs", mode), req = fn(tx.objectStore("docs"));
    tx.oncomplete = () => ok(req.result);
    tx.onerror = tx.onabort = () => no(tx.error);
  });
};
export const store = {
  all: () => run("readonly", (s) => s.getAll()),
  get: (id) => run("readonly", (s) => s.get(id)),
  put: (doc) => run("readwrite", (s) => s.put(doc)),
  remove: (id) => run("readwrite", (s) => s.delete(id)),
};
