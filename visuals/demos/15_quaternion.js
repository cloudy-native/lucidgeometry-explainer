// §6 — why gimbal lock doesn't apply. Each arm is ONE rotation about a FIXED coordinate axis.
// setFromAxisAngle + applyQuaternion (what path.ts does) vs plain (L·cos θ, L·sin θ) in the arm's plane:
// the two readouts are computed independently each frame and are identical. Cycles Z → X → Y arms.
import { THREE, C, VERTICAL, run, makeRenderer, fatLine, arrow3D, circle, baseArm, el, show, seg, fade, ease } from "../lib/common.js";

const D = 18, EACH = 6, L = 4;
const renderer = makeRenderer();
renderer.toneMapping = THREE.NoToneMapping;
const scene = new THREE.Scene();
scene.background = new THREE.Color(C.bg);
const cam = new THREE.PerspectiveCamera(30, renderer.domElement.width / renderer.domElement.height, 0.1, 500);
scene.add(new THREE.AmbientLight(0xffffff, 1.3));
const dl = new THREE.DirectionalLight(0xffffff, 1.4); dl.position.set(6, 9, 8); scene.add(dl);

const AX = { x: new THREE.Vector3(1, 0, 0), y: new THREE.Vector3(0, 1, 0), z: new THREE.Vector3(0, 0, 1) };
const COL = { x: C.x, y: C.y, z: C.z };
// world axes
Object.entries(AX).forEach(([k, v]) => {
  const a = arrow3D(COL[k], 0.04); a.set(v.clone().multiplyScalar(-5.5), v.clone().multiplyScalar(5.5)); scene.add(a);
});
const axLbl = Object.entries(AX).map(([k, v]) => ({ e: el(`<b style="color:${COL[k]};font-size:30px">${k.toUpperCase()}</b>`, "lbl"), p: v.clone().multiplyScalar(6.1) }));
// arm, its plane disc + circle, rotation-axis highlight
const arm = arrow3D(C.gold, 0.11); scene.add(arm);
const disc = new THREE.Mesh(new THREE.CircleGeometry(L, 96), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.06, side: THREE.DoubleSide, depthWrite: false })); scene.add(disc);
const ring = fatLine("#ffffff", 2, { opacity: 0.4 }); ring.setPts(circle(L)); scene.add(ring);
const axisGlow = fatLine("#ffffff", 7, { opacity: 0.9 }); scene.add(axisGlow);
const projA = fatLine("#ffffff", 2, { dashed: true, dashSize: 0.2, gapSize: 0.15, opacity: 0.7 }); scene.add(projA);
const projB = fatLine("#ffffff", 2, { dashed: true, dashSize: 0.2, gapSize: 0.15, opacity: 0.7 }); scene.add(projB);

const code = el(`<div class="mono" style="font-size:26px;line-height:1.6"><span style="color:${C.dim}">// path.ts hot loop</span><br>rotation.setFromAxisAngle(axis, angle);<br>armVector.applyQuaternion(rotation);</div>`, "lbl card", VERTICAL ? { left: "50%", top: "8%" } : { left: "74%", top: "17%" });
const read = el("", "lbl card mono", VERTICAL ? { left: "50%", top: "82%", fontSize: "28px", lineHeight: 1.6 } : { left: "74%", top: "52%", fontSize: "28px", lineHeight: 1.6, width: "720px" });
const cap = el(`One fixed axis per arm → no composed Euler angles → nothing to lock`, "lbl", { left: "50%", top: VERTICAL ? "94%" : "92%", fontSize: VERTICAL ? "27px" : "32px", color: C.dim, fontWeight: 600 });
const q = new THREE.Quaternion();
const f3 = (v) => [v.x, v.y, v.z].map((n) => (n >= 0 ? " " : "") + n.toFixed(3)).join(", ");

run({
  duration: D,
  async setup() {},
  frame(time) {
    const idx = Math.min(2, Math.floor(time / EACH));
    const ax = ["z", "x", "y"][idx];
    const u = time - idx * EACH;
    const theta = 1.3 * u;
    const seg0 = { length: L, axis: ax };
    // (1) quaternion path — exactly as path.ts
    const vq = baseArm(seg0); q.setFromAxisAngle(AX[ax], theta); vq.applyQuaternion(q);
    // (2) closed form in the arm's plane
    const c = L * Math.cos(theta), s = L * Math.sin(theta);
    const vc = ax === "z" ? new THREE.Vector3(c, s, 0) : ax === "x" ? new THREE.Vector3(0, c, s) : new THREE.Vector3(s, 0, c);
    arm.set(new THREE.Vector3(), vq);
    const orient = ax === "z" ? new THREE.Euler(0, 0, 0) : ax === "x" ? new THREE.Euler(0, Math.PI / 2, 0) : new THREE.Euler(Math.PI / 2, 0, 0);
    disc.rotation.copy(orient); ring.rotation.copy(orient);
    axisGlow.setPts([AX[ax].clone().multiplyScalar(-5.5), AX[ax].clone().multiplyScalar(5.5)]);
    axisGlow.material.color.set(COL[ax]);
    // projections onto the two in-plane axes
    const [p, r] = ax === "z" ? ["x", "y"] : ax === "x" ? ["y", "z"] : ["z", "x"];
    const onP = AX[p].clone().multiplyScalar(vq.dot(AX[p])), onR = AX[r].clone().multiplyScalar(vq.dot(AX[r]));
    projA.setPts([vq, onP]); projB.setPts([vq, onR]);
    read.innerHTML = `arm on <b style="color:${COL[ax]}">${ax.toUpperCase()}</b> · θ = ${(theta % (2 * Math.PI)).toFixed(2)}<br>
      quaternion &nbsp;(${f3(vq)})<br>cos / sin &nbsp;&nbsp;(${f3(vc)})<br>
      <span style="color:${vq.distanceTo(vc) < 1e-9 ? C.y : C.red}">Δ = ${vq.distanceTo(vc).toExponential(1)}</span>`;
    const az = 0.75 + 0.12 * Math.sin(time * 0.3), r0 = VERTICAL ? 40 : 30;
    cam.position.set(r0 * Math.cos(0.5) * Math.sin(az), r0 * Math.sin(0.5), r0 * Math.cos(0.5) * Math.cos(az));
    cam.lookAt(0, 0, 0);
    cam.filmOffset = VERTICAL ? 0 : 7; cam.updateProjectionMatrix();
    axLbl.forEach(({ e, p }) => { cam.updateMatrixWorld(); const v = p.clone().project(cam); e.style.left = (v.x * 0.5 + 0.5) * renderer.domElement.width + "px"; e.style.top = (-v.y * 0.5 + 0.5) * renderer.domElement.height + "px"; });
    show(code, fade(time, 0.2, 0.8, D - 0.4, D));
    show(read, fade(time, 0.6, 1.2, D - 0.4, D));
    show(cap, fade(time, 2, 2.6, D - 0.4, D));
    renderer.render(scene, cam);
  },
});
