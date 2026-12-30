/* WO-834: what the guest picked, kept on this phone only. Picks in localStorage, photos in IndexedDB. Nothing here can send.
   A floor plan may be a PDF (WO-839): it is kept as it came, and told from a photo by its first four letters. */
window.Store = (() => {
  const KEY = 'bigc-bot-1', DB = 'bigc-bot-1';
  let db = null, mem = {}, photos = {}; // photos: 'c5:all' -> [Blob]
  const tx = (mode) => db.transaction('p', mode).objectStore('p');
  const done = (r) => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  // waits for the whole write, not only the request: a page reloaded in between would lose the photo (WO-843)
  const write = (f) => new Promise((ok, no) => { const t = db.transaction('p', 'readwrite'); t.oncomplete = () => ok(); t.onerror = t.onabort = () => no(t.error); f(t.objectStore('p')); });
  async function link() { if (db) return; try { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => r.result.createObjectStore('p'); db = await done(r); } catch { db = null; } }
  const kind = (b) => String.fromCharCode(...new Uint8Array(b.slice(0, 1024))).includes('%PDF') ? 'application/pdf' : 'image/jpeg';
  async function open() {
    try {
      await link();
      const s = tx('readonly'), [k, v] = await Promise.all([done(s.getAllKeys()), done(s.getAll())]);
      // Blobs in IndexedDB go missing in some in-app browsers, so the bytes are kept instead
      k.forEach((key, i) => { photos[key] = v[i].map((b) => new Blob([b], { type: kind(b) })); });
    } catch { db = null; }
    try { mem = JSON.parse(localStorage.getItem(KEY)) || {}; } catch { mem = {}; }
    if (typeof mem !== 'object' || mem.ver !== BOT.version) mem = { ver: BOT.version, a: {}, x: {}, at: 'cover' };
    return mem;
  }
  const save = () => { try { if (Object.keys(mem.a).length || Object.keys(mem.x).length || Object.keys(photos).length || mem.wait) localStorage.setItem(KEY, JSON.stringify(mem)); else localStorage.removeItem(KEY); } catch { /* private window: picks stay until the page closes */ } };
  async function setPhotos(key, list) {
    if (list.length) photos[key] = list; else delete photos[key];
    save();
    await link(); if (!db) return;
    try { const bytes = await Promise.all(list.map((b) => b.arrayBuffer())); await write((s) => list.length ? s.put(bytes, key) : s.delete(key)); } catch { /* full disk: the photo stays until the page closes */ }
  }
  async function wipe() {
    mem.a = {}; mem.x = {}; mem.at = 'cover'; photos = {}; mem.edit = false; for (const k of ['o', 'sent', 'wait', 'ret', 'who', 'got', 'bot', 'go', 'm']) delete mem[k];
    try { localStorage.removeItem(KEY); } catch { /* nothing was kept */ }
    await link(); // emptied first: deleting the store waits while another tab has it open
    if (db) { try { await write((s) => s.clear()); } catch { /* deleted below */ } db.close(); db = null; }
    try { await new Promise((ok) => { const r = indexedDB.deleteDatabase(DB); r.onsuccess = r.onerror = r.onblocked = ok; }); } catch { /* nothing was kept */ }
  }
  /** redraws the photo at 1600 px or less (a floor plan at 3000, its sizes have to stay readable): smaller, upright, and without the place it was taken */
  async function shrink(file, max = 1600) {
    if (kind(await file.slice(0, 1024).arrayBuffer()) === 'application/pdf') { if (max < 3000) throw new Error('pdf'); if (file.size > 15 * 1048576) throw new Error('big'); return new Blob([await file.arrayBuffer()], { type: 'application/pdf' }); }
    const url = URL.createObjectURL(file);
    try {
      const im = new Image(); im.src = url; await im.decode();
      const k = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas');
      c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k);
      const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
      return await new Promise((ok, no) => c.toBlob((b) => b ? ok(b) : no(new Error('empty')), 'image/jpeg', .84));
    } finally { URL.revokeObjectURL(url); }
  }
  return { open, save, setPhotos, wipe, shrink, get photos() { return photos; } };
})();
