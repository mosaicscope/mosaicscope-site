/* Saves the world as one .glb file (glTF 2.0) for Unity, Godot, Unreal, Blender and other game tools.
   Metres, floor at height zero. It carries shapes, colours, textures and lamps as they are at this moment.
   It does not carry physics, animation, flames or smoke: those live in the Studio. */
window.StudioGameExport = function (api) {
  'use strict';
  const KEEP = ['position', 'normal', 'uv', 'color'];
  // Textures made from raw numbers are painted onto a canvas, which is what the exporter can save
  const MAPS = ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'aoMap', 'alphaMap', 'bumpMap'];
  function pictures(T, mat, done) {
    if (done.has(mat)) return done.get(mat);
    let out = mat;
    MAPS.forEach(k => {
      const t = mat[k], im = t && t.image;
      if (!im || !im.data) return;
      if (!done.has(t)) {
        const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = im.width; c.height = im.height;
        const d = x.createImageData(c.width, c.height), per = im.data.length / (c.width * c.height), bytes = im.data instanceof Uint8Array || im.data instanceof Uint8ClampedArray;
        for (let i = 0; i < c.width * c.height; i++) for (let q = 0; q < 4; q++) d.data[i * 4 + q] = q < per ? im.data[i * per + q] * (bytes ? 1 : 255) : q === 3 ? 255 : im.data[i * per];
        x.putImageData(d, 0, 0);
        const made = new T.CanvasTexture(c); ['wrapS', 'wrapT', 'colorSpace', 'flipY', 'channel'].forEach(p => { made[p] = t[p]; }); made.repeat.copy(t.repeat); made.offset.copy(t.offset); done.set(t, made);
      }
      if (out === mat) out = mat.clone();
      out[k] = done.get(t);
    });
    done.set(mat, out);
    return out;
  }
  // A clean copy: only what a game engine can read
  function copy(T, o, done) {
    if (!o.visible || o.userData.volume) return null;
    let out;
    if (o.isMesh) {
      const g = o.geometry, mats = [].concat(o.material);
      if (!g.attributes.position || !g.attributes.position.count || mats.some(m => m.isShaderMaterial)) return null;
      const n = new T.BufferGeometry();
      KEEP.forEach(k => { if (g.attributes[k]) n.setAttribute(k, g.attributes[k]); });
      // A posed body is saved as it stands
      if (o.isSkinnedMesh) { const a = g.attributes.position, p = new Float32Array(a.count * 3), v = new T.Vector3(); o.skeleton.update(); for (let i = 0; i < a.count; i++) { o.getVertexPosition(i, v); v.toArray(p, i * 3); } n.setAttribute('position', new T.BufferAttribute(p, 3)); }
      n.setIndex(g.index); if (o.isSkinnedMesh) n.computeVertexNormals(); g.groups.forEach(q => n.addGroup(q.start, q.count, q.materialIndex));
      out = new T.Mesh(n, Array.isArray(o.material) ? mats.map(m => pictures(T, m, done)) : pictures(T, o.material, done));
    } else if (o.isDirectionalLight || o.isPointLight || o.isSpotLight) {
      out = o.isPointLight ? new T.PointLight(o.color, o.intensity, o.distance, 2) : o.isSpotLight ? new T.SpotLight(o.color, o.intensity, o.distance, o.angle, o.penumbra, 2) : new T.DirectionalLight(o.color, o.intensity);
      if (out.target) { out.target.position.set(0, 0, -1); out.add(out.target); }
    } else out = new T.Group();
    out.position.copy(o.position); out.quaternion.copy(o.quaternion); out.scale.copy(o.scale);
    o.children.forEach(c => { const k = copy(T, c, done); if (k) out.add(k); });
    return out;
  }
  async function build() {
    const T = window.ThreeKit.THREE, { GLTFExporter } = await import('three/addons/exporters/GLTFExporter.js');
    const world = new T.Group(), R = api.ensureRenderer3D();
    api.place(R);
    world.name = 'MosaicScope world';
    world.position.y = -api.floor;
    const done = new Map();
    api.state.objs3D.filter(e => !e.hide).forEach(e => { const c = copy(T, e.root, done); if (!c) return; c.name = e.name; world.add(c); });
    if (!world.children.length) return null;
    const scene = new T.Scene(); scene.add(world);
    const data = await new GLTFExporter().parseAsync(scene, { binary: true, onlyVisible: true });
    return { data, things: world.children.length };
  }
  const btn = document.getElementById('btnGameExport');
  btn.addEventListener('click', async () => {
    btn.disabled = true;
    try {
      const made = await build();
      if (!made) api.showToast('There is nothing to export yet. Build a world first.');
      else { api.download(new Blob([made.data], { type: 'model/gltf-binary' }), 'mosaicscope-world.glb'); api.showToast('Saved ' + made.things + ' things as mosaicscope-world.glb'); }
    } catch (err) { console.error(err); api.showToast('The export failed: ' + err.message); }
    btn.disabled = false;
  });
  return { build };
};
