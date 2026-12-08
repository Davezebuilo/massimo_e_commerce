/**
 * Unwrap: a gift box tied with a ribbon, a bow on its lid. The pointer's
 * height is a hand pulling the bow: the higher it goes, the looser the loops
 * and the higher the lid lifts off the box, on a spring. At rest the box is
 * shut and the bow is the bright mark; once the pointer pulls, the lid takes
 * the bright edge. The slider is how high the lid can lift.
 *
 * The pattern: scrub. One continuous value from the pointer's height, read
 * against fixed screen lines, so nothing that moves can change the answer.
 */
const {
  Cam, clamp, facing, fit, poly, prism, proj, rings, rrect, ringAt, seg, spring, stepS,
  disposer, mk, pointer, put, register, solid,
} = HL;

const BX = 20, BY = 16, BH = 30, LX = 22, LY = 18, LIP = 6, LT = 2, RB = 3, TOP = 64, BOTTOM = 250;

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 3.1);
  const high = BH + LT + 36 + 10;
  fit(C, [[-LX, -LY, 0], [LX, LY, 0], [LX, -LY, 0], [-LX, LY, 0], [-LX, -LY, high], [LX, LY, high]], 200, 166);
  const P = proj(C), front = facing(C);
  let reach = value, over = null;

  const g = mk("g", {}, svg);
  const body = solid(g);
  put(body, prism(P, front, ...rings(-BX, -BY, BX, BY, 3, 1.2), 0, BH));
  const rimD = poly(ringAt(P, rrect(-BX + 1.6, -BY + 1.6, BX - 1.6, BY - 1.6, 2), BH)), rim = mk("path", { class: "nf lo" }, g);
  // The ribbon round the box: two lines down each face we can see.
  mk("path", { class: "nf", d: [-RB, RB].map((o) => seg(P(BX, o, 0), P(BX, o, BH)) + seg(P(o, BY, 0), P(o, BY, BH))).join("") }, g);

  const lid = solid(g), lidBand = mk("path", { class: "nf" }, g);
  const bandX = mk("path", {}, g), bandY = mk("path", {}, g), tails = mk("path", { class: "nf" }, g);
  const farLoop = mk("path", { class: "sil" }, g), nearLoop = mk("path", { class: "sil" }, g), knot = mk("path", { class: "sil" }, g);
  const bow = [farLoop, nearLoop, knot];

  const loop = (side, z, k) => {
    const rx = 7 * k, rz = 4.6 * k, cx = side * (rx + 1.2);
    return poly(Array.from({ length: 24 }, (_, i) => {
      const a = (i / 24) * 2 * Math.PI;
      return P(cx + rx * Math.cos(a), 0, z + rz + rz * Math.sin(a) * 0.95);
    }));
  };
  const flat = (pts, z) => poly(pts.map(([x, y]) => P(x, y, z)));

  let drawn = NaN;
  function draw(o) {
    if (o === drawn) return;
    drawn = o;
    const z0 = BH - LIP + o * reach, z1 = BH + LT + o * reach, k = 1 - 0.5 * o;
    rim.setAttribute("d", o > 0.02 ? rimD : "");
    put(lid, prism(P, front, ...rings(-LX, -LY, LX, LY, 3, 1.2), z0, z1));
    lidBand.setAttribute("d", [-RB, RB].map((v) => seg(P(LX, v, z0), P(LX, v, z1)) + seg(P(v, LY, z0), P(v, LY, z1))).join(""));
    bandX.setAttribute("d", flat([[-LX + 0.5, -RB], [LX - 0.5, -RB], [LX - 0.5, RB], [-LX + 0.5, RB]], z1));
    bandY.setAttribute("d", flat([[-RB, -LY + 0.5], [RB, -LY + 0.5], [RB, LY - 0.5], [-RB, LY - 0.5]], z1));
    tails.setAttribute("d", seg(P(0, 0, z1), P(4 + 6 * o, 10 + 4 * o, z1)) + seg(P(0, 0, z1), P(-3 - 4 * o, 11 + 3 * o, z1)));
    farLoop.setAttribute("d", loop(-1, z1, k));
    nearLoop.setAttribute("d", loop(1, z1, k));
    const c = P(0, 0, z1 + 2.2), r = c[1] - P(0, 0, z1 + 4.4)[1];
    knot.setAttribute("d", poly(Array.from({ length: 16 }, (_, i) => [c[0] + r * Math.cos((i / 16) * 2 * Math.PI), c[1] + r * Math.sin((i / 16) * 2 * Math.PI)])));
  }

  const open = spring(0, { eps: 0.002 });
  const B = register(stage, (dt) => {
    const m = stepS(open, dt);
    draw(clamp(open.x, 0, 1.08));
    return m;
  });
  bag.add(B.unregister);

  function retarget() {
    open.t = over === null ? 0 : clamp((BOTTOM - over) / (BOTTOM - TOP), 0, 1);
    const pulled = over !== null && open.t > 0;
    bow.forEach((el) => el.classList.toggle("hi", !pulled));
    lid.sil.classList.toggle("hi", pulled);
    read.textContent = over === null ? "rest" : `lid ${Math.round(open.t * 10) * 10}%`;
    B.wake();
  }

  bag.add(pointer(stage, {
    move: (p) => { over = p[1]; retarget(); },
    leave: () => { over = null; retarget(); },
  }));
  bag.add(() => svg.replaceChildren());
  retarget();

  return {
    set: (v) => { reach = v; drawn = NaN; B.wake(); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "unwrap",
  means: "A gift box tied with a bow; raising the pointer pulls the bow loose and lifts the lid off the box.",
  rules: [1, 4, 5, 8],
  range: [18, 28, 36],
  tour: [[200, 220], [200, 150], [200, 90], null],
  mount,
});
