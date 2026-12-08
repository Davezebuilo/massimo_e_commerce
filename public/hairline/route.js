/**
 * Route: a rider on an upright bicycle, a parcel on the rear rack, on a short
 * road of five paving stones that ends at a front door. The pointer's place
 * along the road sets where the rider is, on a spring; the wheels and pedals
 * turn with the distance covered. When the rider reaches the last stone the
 * door swings open. The slider is how far the door opens, in degrees.
 *
 * The pattern: scrub. A spring for the position, a tween for the door (a
 * choice: arrived or not), and a hit test on the ground, which never moves.
 */
const {
  Cam, clamp, facing, fit, poly, prism, proj, rad, rings, rrect, seg, unproj,
  spring, stepS, tween, tset, tval, tdone, disposer, mk, pointer, put, register, solid,
} = HL;

const T = 20, STONES = 5, ROAD = T * STONES, W = 26, YC = W / 2;
const RW = 8, BASE = 26, XMAX = ROAD - BASE - RW - 4, REST_X = 20;
const DX = ROAD + 6, HY = 3, LEAF = W - 6, DOOR_H = 54, AJAR = 16;

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 2.5);
  fit(C, [[0, 0, -3], [0, W, -3], [ROAD, W, -3], [DX + 3, -2, 63], [DX + 3, W + 2, 63], [DX + LEAF, -4, DOOR_H], [0, YC, 48], [XMAX + 12, YC, 48]], 200, 166);
  const P = proj(C), front = facing(C);
  let swing = value, over = null;

  const g = mk("g", {}, svg);
  const stones = [];
  for (let i = 0; i < STONES; i++) {
    const s = solid(g);
    put(s, prism(P, front, ...rings(i * T + 1, 1, (i + 1) * T - 1, W - 1, 2.5, 1), -3, 0));
    stones.push(s);
  }
  const box = (x0, y0, x1, y1, z0, z1, r = 1.5) => { const s = solid(g); put(s, prism(P, front, ...rings(x0, y0, x1, y1, r, 0.8), z0, z1)); return s; };
  box(DX - 3, -2, DX + 3, HY, 0, 58);
  box(DX - 3, -2, DX + 3, W + 2, 58, 63);

  // The bicycle and rider, back to front: rear wheel, frame, far limbs, parcel, torso, head, near limbs, front wheel.
  const bike = mk("g", {}, g);
  const rearW = mk("path", { class: "nf sil" }, bike), rearS = mk("path", { class: "nf lo" }, bike);
  const frame = mk("path", { class: "nf sil" }, bike), farLimbs = mk("path", { class: "nf sil" }, bike);
  const parcel = solid(bike), tape = mk("path", { class: "nf lo" }, bike), torso = solid(bike);
  const head = mk("path", { class: "sil" }, bike), nearLimbs = mk("path", { class: "nf sil" }, bike);
  const frontW = mk("path", { class: "nf sil" }, bike), frontS = mk("path", { class: "nf lo" }, bike);

  box(DX - 3, W - HY, DX + 3, W + 2, 0, 58);
  const leaf = solid(g);

  const circle = (cx, cz, R, n = 28) => Array.from({ length: n }, (_, k) => {
    const a = (k / n) * 2 * Math.PI;
    return P(cx + R * Math.cos(a), YC, cz + R * Math.sin(a));
  });
  const wheel = (path, spokes, cx, phi) => {
    path.setAttribute("d", poly(circle(cx, RW, RW)) + poly(circle(cx, RW, RW - 1.6)));
    let d = "";
    for (let k = 0; k < 3; k++) {
      const a = -phi + (k * Math.PI) / 3, c = Math.cos(a) * (RW - 1.6), s = Math.sin(a) * (RW - 1.6);
      d += seg(P(cx + c, YC, RW + s), P(cx - c, YC, RW - s));
    }
    spokes.setAttribute("d", d);
  };
  const L = (pts) => pts.map((p) => P(...p));
  const limbs = (y, X, phi) => {
    const pedal = [X + 11 + 4 * Math.cos(-phi), y, RW + 4 * Math.sin(-phi)];
    const hip = [X + 9, y, 25], knee = [(hip[0] + pedal[0]) / 2 + 5, y, (hip[2] + pedal[2]) / 2 + 3];
    const [h, k, p] = L([hip, knee, pedal]), [sh, hand] = L([[X + 11, y, 36], [X + 22, y + (y > YC ? 0.5 : -0.5), 27]]);
    return seg(h, k) + seg(k, p) + seg(sh, hand);
  };

  let drawnX = NaN, drawnDoor = NaN;
  function drawBike(X) {
    if (X === drawnX) return;
    drawnX = X;
    const phi = X / RW;
    wheel(rearW, rearS, X, phi);
    wheel(frontW, frontS, X + BASE, phi);
    const [R, B, S, H, F, bar] = L([[X, YC, RW], [X + 11, YC, RW], [X + 8, YC, 22], [X + 23, YC, 23], [X + BASE, YC, RW], [X + 22, YC, 27]]);
    frame.setAttribute("d", seg(R, B) + seg(R, S) + seg(B, S) + seg(S, H) + seg(B, H) + seg(H, F) + seg(H, bar) +
      seg(P(X + 22, YC - 4, 27), P(X + 22, YC + 4, 27)) + seg(P(X + 5, YC, 23), P(X + 11, YC, 23)) +
      seg(R, P(X - 2, YC, 18)) + seg(P(X - 4, YC, 18), P(X + 7, YC, 18)));
    farLimbs.setAttribute("d", limbs(YC - 3, X, phi));
    nearLimbs.setAttribute("d", limbs(YC + 3, X, phi + Math.PI));
    put(parcel, prism(P, front, ...rings(X - 6, YC - 6, X + 6, YC + 6, 1.5, 0.8), 18, 28));
    tape.setAttribute("d", seg(P(X - 6, YC, 28), P(X + 6, YC, 28)) + seg(P(X + 6, YC, 28), P(X + 6, YC, 18)));
    put(torso, prism(P, front, ...rings(X + 5, YC - 4, X + 12, YC + 4, 3, 0.8), 24, 38));
    const c = P(X + 9.5, YC, 43), r = c[1] - P(X + 9.5, YC, 47.5)[1];
    head.setAttribute("d", poly(Array.from({ length: 20 }, (_, k) => [c[0] + r * Math.cos((k / 20) * 2 * Math.PI), c[1] + r * Math.sin((k / 20) * 2 * Math.PI)])));
  }
  // The leaf turns on its hinge post, opening toward the viewer.
  const leafRing = rrect(DX - 1, HY, DX + 1, HY + LEAF, 0.8), leafInner = rrect(DX - 0.4, HY + 0.6, DX + 0.4, HY + LEAF - 0.6, 0.3);
  const turn = (ring, th) => {
    const c = Math.cos(rad(th)), s = Math.sin(rad(th));
    return ring.map((q) => ({ u: DX + (q.u - DX) * c + (q.v - HY) * s, v: HY - (q.u - DX) * s + (q.v - HY) * c, nu: q.nu * c + q.nv * s, nv: -q.nu * s + q.nv * c }));
  };
  function drawDoor(th) {
    if (th === drawnDoor) return;
    drawnDoor = th;
    put(leaf, prism(P, front, turn(leafRing, th), turn(leafInner, th), 0, DOOR_H));
  }

  const pos = spring(REST_X, { eps: 0.02 }), door = tween(AJAR);
  const B = register(stage, (dt, now) => {
    const m = stepS(pos, dt);
    drawBike(pos.x);
    drawDoor(tval(door, now));
    return m || !tdone(door, now);
  });
  bag.add(B.unregister);

  function retarget() {
    const now = performance.now();
    pos.t = over ? clamp(over[0] - BASE / 2, 0, XMAX) : REST_X;
    const atDoor = over !== null && pos.t >= XMAX - 3, stop = clamp(Math.floor((pos.t + BASE / 2) / T), 0, STONES - 1);
    tset(door, atDoor ? swing : AJAR, now, 0);
    parcel.sil.classList.toggle("hi", !over);
    stones.forEach((s, i) => s.sil.classList.toggle("hi", over !== null && !atDoor && i === stop));
    leaf.sil.classList.toggle("hi", atDoor);
    read.textContent = !over ? "rest" : atDoor ? "door" : `stop ${stop + 1}`;
    B.wake();
  }

  bag.add(pointer(stage, {
    move: (p) => { over = unproj(C, p[0], p[1], 0); retarget(); },
    leave: () => { over = null; retarget(); },
  }));
  bag.add(() => svg.replaceChildren());
  retarget();

  return {
    set: (v) => { swing = v; retarget(); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "route",
  means: "A rider carries a parcel along five stones to a door; the pointer sets how far along they are, and the door opens on arrival.",
  rules: [1, 5, 8, 9],
  range: [45, 75, 105],
  tour: [[150, 170], [210, 200], [262, 228], null],
  mount,
});
