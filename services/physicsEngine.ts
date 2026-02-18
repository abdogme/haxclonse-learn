import { GameState, Disc, Segment, InputState } from '../types';
import {
  PLAYER_ACCELERATION,
  KICK_STRENGTH,
  FIELD_WIDTH,
  FIELD_HEIGHT,
  GOAL_WIDTH,
  BORDER_RADIUS,
  PLAYER_RADIUS,
  BALL_RADIUS,
  PLAYER_MASS,
  PLAYER_DAMPING,
  BALL_MASS,
  BALL_DAMPING,
  BALL_BOUNCINESS
} from '../constants';
import { add, sub, mult, div, mag, normalize, dot, dist, closestPointOnSegment } from './mathUtils';

export const createInitialState = (): GameState => {
  const w = FIELD_WIDTH / 2;
  const h = FIELD_HEIGHT / 2;
  const goalH = GOAL_WIDTH / 2;

  const segments: Segment[] = [];




  const goalDepth = 40;


  // https://www.haxball.com/vx52BODu/__cache_static__/g/game-min.js
  // https://www.haxball.com/vx52BODu/__cache_static__/g/game.html
  // https://www.haxball.com/vx52BODu/__cache_static__/g/modernizr-custom.js
  // https://www.haxball.com/vx52BODu/__cache_static__/g/game.css


  /*

    class Y {
        constructor() {
            this.jc = -1;
            this.ic = null;
            this.Tb = this.Ob = this.Nc = this.Ta = 0;
            this.ke = u.ia;
            this.yc = this.Cb = 0;
            this.va = new Sa;
            this.Ga = 0;
            this.kb = 5;
            this.T = null
        }
        Cp(a) {
            this.Sa = a;
            this.kb = a.kb;
            this.Ga = a.Ga;
            this.T = a.T;
            this.va.L = this.T.L;
            this.va.sa = this.T.sa;
            this.va.X = this.T.X;
            this.va.qb = this.T.qb;
            a = 0;
            let b = this.T.H;
            for (; a < b.length; )
                this.va.H.push(b[a++].Zp());
            this.$k()
        }
        Wk(a) {
            if (a.fa == u.Oa)
                a.I = null;
            else {
                a.W = 0;
                var b = a.I;
                null == b && (b = new qa,
                a.I = b,
                this.va.H.push(b));
                var c = this.T.Kd;
                b.S = 0;
                b.V = c.V;
                b.ca = c.ca;
                b.Ea = c.Ea;
                b.o = c.o;
                b.i = 39;
                b.B = a.fa.B | c.B;
                var d = a.fa == u.ia ? this.T.Md : this.T.vd;
                0 == d.length ? (b.a.x = a.fa.Oh * this.T.bc,
                b.a.y = 0) : (a = b.a,
                d = d[d.length - 1],
                a.x = d.x,
                a.y = d.y);
                d = b.G;
                d.x = 0;
                d.y = 0;
                b = b.ra;
                c = c.ra;
                b.x = c.x;
                b.y = c.y
            }
        }
        A(a) {
            if (0 < this.Ta)
                120 > this.Ta && this.Ta--;
            else {
                var b = this.Sa.zt;
                null != b && b();
                b = this.Sa.K;
                for (var c = 0; c < b.length; ) {
                    var d = b[c];
                    ++c;
                    if (null != d.I) {
                        0 == (d.W & 16) && (d.Yb = !1);
                        var e = this.T.Kd;
                        0 < d.Zc && d.Zc--;
                        d.Bc < this.Sa.me && d.Bc++;
                        if (d.Yb && 0 >= d.Zc && 0 <= d.Bc) {
                            for (var f = !1, g = 0, h = this.va.H; g < h.length; ) {
                                var k = h[g];
                                ++g;
                                if (0 != (k.B & 64) && k != d.I) {
                                    var l = k.a
                                      , n = d.I.a
                                      , r = l.x - n.x;
                                    l = l.y - n.y;
                                    n = Math.sqrt(r * r + l * l);
                                    if (4 > n - k.V - d.I.V) {
                                        f = r / n;
                                        r = l / n;
                                        l = e.ef;
                                        var t = n = k.G;
                                        k = k.ca;
                                        n.x = t.x + f * l * k;
                                        n.y = t.y + r * l * k;
                                        t = d.I;
                                        k = -e.ff;
                                        n = l = t.G;
                                        t = t.ca;
                                        l.x = n.x + f * k * t;
                                        l.y = n.y + r * k * t;
                                        f = !0
                                    }
                                }
                            }
                            f && (null != this.Sa.zi && this.Sa.zi(d),
                            d.Yb = !1,
                            d.Zc = this.Sa.Gd,
                            d.Bc -= this.Sa.gd)
                        }
                        f = d.W;
                        h = g = 0;
                        0 != (f & 1) && --h;
                        0 != (f & 2) && ++h;
                        0 != (f & 4) && --g;
                        0 != (f & 8) && ++g;
                        0 != g && 0 != h && (f = Math.sqrt(g * g + h * h),
                        g /= f,
                        h /= f);
                        f = d.I.G;
                        k = d.Yb ? e.gf : e.Qe;
                        f.x += g * k;
                        f.y += h * k;
                        d.I.Ea = d.Yb ? e.hf : e.Ea
                    }
                }
                c = 0;
                d = this.va.H;
                e = 0;
                for (g = d.length; e < g; )
                    f = e++,
                    h = d[f],
                    0 != (h.B & 128) && (Y.yk[c] = f,
                    f = Y.ul[c],
                    h = h.a,
                    f.x = h.x,
                    f.y = h.y,
                    ++c);
                this.va.A(a);
                if (0 == this.Cb) {
                    for (a = 0; a < b.length; )
                        c = b[a],
                        ++a,
                        null != c.I && (c.I.i = 39 | this.ke.Jp);
                    b = this.va.H[0].G;
                    0 < b.x * b.x + b.y * b.y && (this.Cb = 1)
                } else if (1 == this.Cb) {
                    this.Nc += .016666666666666666;
                    for (a = 0; a < b.length; )
                        d = b[a],
                        ++a,
                        null != d.I && (d.I.i = 39);
                    d = u.Oa;
                    b = this.va.H;
                    for (a = 0; a < c && (d = a++,
                    d = this.T.ro(b[Y.yk[d]].a, Y.ul[d]),
                    d == u.Oa); )
                        ;
                    d != u.Oa ? (this.Cb = 2,
                    this.yc = 150,
                    this.ke = d,
                    d == u.ia ? this.Ob++ : this.Tb++,
                    null != this.Sa.dj && this.Sa.dj(d.Dg),
                    null != this.Sa.nm && this.Sa.nm(d.ba)) : 0 < this.Ga && this.Nc >= 60 * this.Ga && this.Tb != this.Ob && (null != this.Sa.fj && this.Sa.fj(),
                    this.Sm())
                } else if (2 == this.Cb)
                    this.yc--,
                    0 >= this.yc && (0 < this.kb && (this.Tb >= this.kb || this.Ob >= this.kb) || 0 < this.Ga && this.Nc >= 60 * this.Ga && this.Tb != this.Ob ? this.Sm() : (this.$k(),
                    null != this.Sa.Uq && this.Sa.Uq()));
                else if (3 == this.Cb && (this.yc--,
                0 >= this.yc && (b = this.Sa,
                null != b.M))) {
                    b.M = null;
                    a = 0;
                    for (c = b.K; a < c.length; )
                        d = c[a],
                        ++a,
                        d.I = null,
                        d.Nb = 0;
                    null != b.Kf && b.Kf(null)
                }
            }
        }
        Sm() {
            this.yc = 300;
            this.Cb = 3;
            null != this.Sa.ej && this.Sa.ej(this.Tb > this.Ob ? u.ia : u.Da)
        }
        $k() {
            let a = this.Sa.K;
            this.Cb = 0;
            for (var b = this.T.H, c = this.va.H, d = 0, e = this.T.Df ? b.length : 1; d < e; ) {
                var f = d++;
                b[f].Vk(c[f])
            }
            b = [0, 0, 0];
            for (c = 0; c < a.length; )
                if (d = a[c],
                ++c,
                this.Wk(d),
                e = d.fa,
                e != u.Oa) {
                    f = d.I.a;
                    var g = this.T
                      , h = b[e.ba]
                      , k = e == u.ia ? g.Md : g.vd;
                    0 == k.length ? (k = h + 1 >> 1,
                    0 == (h & 1) && (k = -k),
                    g = g.mc * e.Oh,
                    h = 55 * k) : (h >= k.length && (h = k.length - 1),
                    h = k[h],
                    g = h.x,
                    h = h.y);
                    f.x = g;
                    f.y = h;
                    b[e.ba]++;
                    d.Nb = b[e.ba]
                }
        }
        ga(a) {
            this.va.ga(a);
            a.R(this.yc);
            a.R(this.Cb);
            a.R(this.Tb);
            a.R(this.Ob);
            a.u(this.Nc);
            a.R(this.Ta);
            a.m(this.ke.ba)
        }
        ma(a, b) {
            this.va.ma(a);
            this.yc = a.N();
            this.Cb = a.N();
            this.Tb = a.N();
            this.Ob = a.N();
            this.Nc = a.w();
            this.Ta = a.N();
            a = a.zf();
            this.ke = 1 == a ? u.ia : 2 == a ? u.Da : u.Oa;
            this.Sa = b;
            this.kb = b.kb;
            this.Ga = b.Ga;
            this.T = b.T;
            this.va.L = this.T.L;
            this.va.X = this.T.X;
            this.va.sa = this.T.sa;
            this.va.qb = this.T.qb
        }
        uc() {
            let a = ra.Cc
              , b = this.ic;
            this.jc != a && (null == b && (this.ic = b = new Y),
            this.jc = a,
            Y.zd(b, this));
            return b
        }
        static zd(a, b) {
            a.Sa = b.Sa.uc();
            a.kb = b.kb;
            a.Ga = b.Ga;
            a.va = b.va.uc();
            a.yc = b.yc;
            a.Cb = b.Cb;
            a.Tb = b.Tb;
            a.Ob = b.Ob;
            a.Nc = b.Nc;
            a.Ta = b.Ta;
            a.T = b.T;
            a.ke = b.ke
        }

  */


  /*
this.Sa.K
this.va.H

Entites

ga(a)     // serialize
ma(a,b)   // deserialize
uc()      // clone
Y.zd()    // static copying method

A(dt)     // update
Wk(player) // body physics :littletoto:

  */
  segments.push({ p1: { x: w, y: -goalH }, p2: { x: w + goalDepth, y: -goalH }, bounciness: 0.1, visible: true });
  segments.push({ p1: { x: w + goalDepth, y: -goalH }, p2: { x: w + goalDepth, y: goalH }, bounciness: 0.1, visible: true });
  segments.push({ p1: { x: w + goalDepth, y: goalH }, p2: { x: w, y: goalH }, bounciness: 0.1, visible: true });


  segments.push({ p1: { x: -w, y: -goalH }, p2: { x: -w - goalDepth, y: -goalH }, bounciness: 0.1, visible: true });
  segments.push({ p1: { x: -w - goalDepth, y: -goalH }, p2: { x: -w - goalDepth, y: goalH }, bounciness: 0.1, visible: true });
  segments.push({ p1: { x: -w - goalDepth, y: goalH }, p2: { x: -w, y: goalH }, bounciness: 0.1, visible: true });

  return {
    discs: [

      {
        id: 'ball',
        pos: { x: 0, y: 0 },
        vel: { x: 0, y: 0 },
        radius: BALL_RADIUS,
        mass: BALL_MASS,
        damping: BALL_DAMPING,
        bounciness: BALL_BOUNCINESS,
        color: '#FFFFFF',
        isBall: true
      },

      {
        id: 'red1',
        pos: { x: -w / 1.5, y: 0 },
        vel: { x: 0, y: 0 },
        radius: PLAYER_RADIUS,
        mass: PLAYER_MASS,
        damping: PLAYER_DAMPING,
        bounciness: 0.5,
        color: '#E56E56',
        team: 'red'
      },
      {
        id: 'blue1',
        pos: { x: w / 1.5, y: 0 },
        vel: { x: 0, y: 0 },
        radius: PLAYER_RADIUS,
        mass: PLAYER_MASS,
        damping: PLAYER_DAMPING,
        bounciness: 0.5,
        color: '#5689E5',
        team: 'blue'
      }
    ],
    segments,
    goals: [
      { p1: { x: -w, y: -goalH }, p2: { x: -w, y: goalH }, team: 'red' },
      { p1: { x: w, y: -goalH }, p2: { x: w, y: goalH }, team: 'blue' }
    ],
    score: { red: 0, blue: 0 },
    time: 0,
    isPlaying: false,
  };
};

/*
 il(a, b, c) { ??????????????????????????????????????????????
          important -   if (!(0 >= c)) {
                var d = new G
                  , e = d.a;
                e.x = -a + c;
                e.y = -b;
                d.i = 0;
                e = new G;
                var f = e.a;
                f.x = -a;
                f.y = -b + c;
                e.i = 0;
                f = new G;
                var g = f.a;
                g.x = -a + c;
                g.y = b;
                f.i = 0;
                g = new G;
                var h = g.a;
                h.x = -a;
                h.y = b - c;
                g.i = 0;
                h = new G;
                var k = h.a;
                k.x = a - c;
                k.y = b;
                h.i = 0;
                k = new G;
                var l = k.a;
                
*/
export const updatePhysics = (state: GameState, inputs: Record<string, InputState>): GameState => {
  const newState = { ...state, time: state.time + 1 / 60 };


  newState.discs.forEach(disc => {
    if (disc.isBall) return;

    const input = inputs[disc.id];
    if (!input) return;

    const accel = { x: 0, y: 0 };
    if (input.up) accel.y -= 1;
    if (input.down) accel.y += 1;
    if (input.left) accel.x -= 1;
    if (input.right) accel.x += 1;

    if (mag(accel) > 0) {
      const norm = normalize(accel);
      disc.vel = add(disc.vel, mult(norm, PLAYER_ACCELERATION));
    }

    disc.isKicking = input.kick;
  });


  newState.discs.forEach(player => {
    if (player.isBall || !player.isKicking) return;

    const ball = newState.discs.find(d => d.isBall);
    if (!ball) return;

    const d = dist(player.pos, ball.pos);
    if (d < player.radius + ball.radius + 4) {
      const kickDir = normalize(sub(ball.pos, player.pos));
      ball.vel = add(ball.vel, mult(kickDir, KICK_STRENGTH));
    }
  });


  newState.discs.forEach(disc => {
    disc.pos = add(disc.pos, disc.vel);
    disc.vel = mult(disc.vel, disc.damping);
  });



  for (let i = 0; i < newState.discs.length; i++) {
    for (let j = i + 1; j < newState.discs.length; j++) {
      resolveDiscCollision(newState.discs[i], newState.discs[j]);
    }
  }


  newState.discs.forEach(disc => {
    resolveStadiumCollision(disc, newState.segments);
  });


  const ball = newState.discs.find(d => d.isBall);
  if (ball) {
    const w = FIELD_WIDTH / 2;
    if (ball.pos.x > w + ball.radius) {
      newState.score.red += 1;
      resetPositions(newState);
    } else if (ball.pos.x < -w - ball.radius) {
      newState.score.blue += 1;
      resetPositions(newState);
    }
  }

  return newState;
};

const resetPositions = (state: GameState) => {
  const w = FIELD_WIDTH / 2;
  state.discs.forEach(d => {
    d.vel = { x: 0, y: 0 };
    if (d.isBall) {
      d.pos = { x: 0, y: 0 };
    } else if (d.team === 'red') {
      d.pos = { x: -w / 1.5, y: 0 };
    } else if (d.team === 'blue') {
      d.pos = { x: w / 1.5, y: 0 };
    }
  });
};

const resolveDiscCollision = (d1: Disc, d2: Disc) => {
  const distVec = sub(d1.pos, d2.pos);
  const d = mag(distVec);
  const minDist = d1.radius + d2.radius;

  if (d < minDist && d > 0) {
    const n = normalize(distVec);
    const penetration = minDist - d;

    const m1 = d1.mass;
    const m2 = d2.mass;
    const totalMass = m1 + m2;

    const move1 = (m2 / totalMass) * penetration;
    const move2 = (m1 / totalMass) * penetration;

    d1.pos = add(d1.pos, mult(n, move1));
    d2.pos = sub(d2.pos, mult(n, move2));

    const vRel = sub(d1.vel, d2.vel);
    const velAlongNormal = dot(vRel, n);

    if (velAlongNormal > 0) return;

    const e = 0.5;
    let j = -(1 + e) * velAlongNormal;
    j /= (1 / m1 + 1 / m2);

    const impulse = mult(n, j);
    d1.vel = add(d1.vel, div(impulse, m1));
    d2.vel = sub(d2.vel, div(impulse, m2));
  }
};

const resolveStadiumCollision = (disc: Disc, segments: Segment[]) => {

  segments.forEach(seg => {
    const closest = closestPointOnSegment(disc.pos, seg.p1, seg.p2);
    const distVec = sub(disc.pos, closest);
    const d = mag(distVec);

    if (d < disc.radius) {
      const n = normalize(distVec);
      const penetration = disc.radius - d;

      disc.pos = add(disc.pos, mult(n, penetration));

      const velAlongNormal = dot(disc.vel, n);
      if (velAlongNormal < 0) {
        const bounce = seg.bounciness !== undefined ? seg.bounciness : 0.5;
        const j = -(1 + bounce) * velAlongNormal;
        const impulse = mult(n, j);
        disc.vel = add(disc.vel, impulse);
      }
    }
  });



  const w = FIELD_WIDTH / 2;
  const h = FIELD_HEIGHT / 2;
  const r = BORDER_RADIUS;
  const goalH = GOAL_WIDTH / 2;



  if (Math.abs(disc.pos.x) <= w - r) {

    if (disc.pos.y < -h + disc.radius) {
      disc.pos.y = -h + disc.radius;
      if (disc.vel.y < 0) disc.vel.y *= -0.5;
    }

    if (disc.pos.y > h - disc.radius) {
      disc.pos.y = h - disc.radius;
      if (disc.vel.y > 0) disc.vel.y *= -0.5;
    }
  }



  if (Math.abs(disc.pos.y) >= goalH && Math.abs(disc.pos.y) <= h - r) {

    if (disc.pos.x > w - disc.radius) {
      disc.pos.x = w - disc.radius;
      if (disc.vel.x > 0) disc.vel.x *= -0.5;
    }

    if (disc.pos.x < -w + disc.radius) {
      disc.pos.x = -w + disc.radius;
      if (disc.vel.x < 0) disc.vel.x *= -0.5;
    }
  }


  if (Math.abs(disc.pos.x) > w - r && Math.abs(disc.pos.y) > h - r) {
    const cornerCenters = [
      { x: -w + r, y: -h + r },
      { x: w - r, y: -h + r },
      { x: w - r, y: h - r },
      { x: -w + r, y: h - r }
    ];


    let closestCorner = cornerCenters[0];
    let minDist = Number.MAX_VALUE;
    for (const c of cornerCenters) {
      const distSq = (disc.pos.x - c.x) ** 2 + (disc.pos.y - c.y) ** 2;
      if (distSq < minDist) {
        minDist = distSq;
        closestCorner = c;
      }
    }

    const distVec = sub(disc.pos, closestCorner);
    const d = mag(distVec);
    const maxDist = r - disc.radius;


    if (d > maxDist) {
      const n = normalize(distVec);
      const penetration = d - maxDist;

      disc.pos = sub(disc.pos, mult(n, penetration));



      const vOutward = dot(disc.vel, n);
      if (vOutward > 0) {
        const bounce = 0.5;

        const j = -(1 + bounce) * vOutward;




        disc.vel = add(disc.vel, mult(n, j));
      }
    }
  }


  const posts = [
    { x: -w, y: -goalH }, { x: -w, y: goalH },
    { x: w, y: -goalH }, { x: w, y: goalH }
  ];
  const postRadius = 6;


  if (Math.abs(disc.pos.x) > w - 20) {
    posts.forEach(p => {
      const distVec = sub(disc.pos, p);
      const d = mag(distVec);
      if (d < disc.radius + postRadius) {
        const n = normalize(distVec);
        const pen = (disc.radius + postRadius) - d;
        disc.pos = add(disc.pos, mult(n, pen));
        const vn = dot(disc.vel, n);
        if (vn < 0) {
          disc.vel = sub(disc.vel, mult(n, (1.5 * vn)));
        }
      }
    });
  }
};


/*
    lk() {
            let a = q.qs;
            a.a = 0;
            this.ga(a);
            let b = new oc;
            b.Ls(a.Wb());
            b.hash = (b.hash += b.hash << 3) ^ b.hash >>> 11;
            b.hash += b.hash << 15;
            return b.hash | 0
        }
        ro(a, b) {
            let c = 0
              , d = this.vc;
            for (; c < d.length; ) {
                let h = d[c];
                ++c;
                var e = h.$
                  , f = h.ea
                  , g = b.x - a.x;
                let k = b.y - a.y;
                0 < -(e.y - a.y) * g + (e.x - a.x) * k == 0 < -(f.y - a.y) * g + (f.x - a.x) * k ? e = !1 : (g = f.x - e.x,
                f = f.y - e.y,
                e = 0 < -(a.y - e.y) * g + (a.x - e.x) * f == 0 < -(b.y - e.y) * g + (b.x - e.x) * f ? !1 : !0);
                if (e)
                    return h.Ae
            }
            return u.Oa
        }
        jd(a, b, c, d, e, f, g, h) {
            null == h && (h = 0);
            this.D = a;
            this.H.push(this.rg());
            this.bc = b;
            this.sc = c;
            this.ud = 1;
            this.td = 7441498;
            this.be = d;
            this.ae = e;
            this.bd = g;
            this.Gc = h;
            this.mc = .75 * d;
            400 < this.mc && (this.mc = 400);
            a = new Q;
            var k = a.ya;
            k.x = 0;
            k.y = 1;
            a.Va = -c;
            a.o = 0;
            this.sa.push(a);
            a = new Q;
            k = a.ya;
            k.x = 0;
            k.y = -1;
            a.Va = -c;
            a.o = 0;
            this.sa.push(a);
            a = new Q;
            k = a.ya;
            k.x = 1;
            k.y = 0;
            a.Va = -b;
            a.o = 0;
            this.sa.push(a);
            a = new Q;
            k = a.ya;
            k.x = -1;
            k.y = 0;
            a.Va = -b;
            a.o = 0;
            this.sa.push(a);
            this.sg(d, 1, f, 13421823, u.Da);
            this.sg(-d, -1, f, 16764108, u.ia);
            this.kl(g, c);
            b = new Q;
            c = b.ya;
            c.x = 0;
            c.y = 1;
            b.Va = -e;
            b.i = 1;
            this.sa.push(b);
            b = new Q;
            c = b.ya;
            c.x = 0;
            c.y = -1;
            b.Va = -e;
            b.i = 1;
            this.sa.push(b);
            b = new G;
            c = b.a;
            c.x = -d;
            c.y = -e;
            b.i = 0;
            c = new G;
            g = c.a;
            g.x = d;
            g.y = -e;
            c.i = 0;
            g = new G;
            a = g.a;
            a.x = d;
            a.y = -f;
            g.i = 0;
            a = new G;
            k = a.a;
            k.x = d;
            k.y = f;
            a.i = 0;
            k = new G;
            var l = k.a;
            l.x = d;
            l.y = e;
            k.i = 0;
            l = new G;
            var n = l.a;
            n.x = -d;
            n.y = e;
            l.i = 0;
            n = new G;
            var r = n.a;
            r.x = -d;
            r.y = f;
            n.i = 0;
            r = new G;
            var t = r.a;
            t.x = -d;
            t.y = -f;
            r.i = 0;
            f = new I;
            f.$ = c;
            f.ea = g;
            f.i = 1;
            f.bb = !1;
            t = new I;
            t.$ = a;
            t.ea = k;
            t.i = 1;
            t.bb = !1;
            let z = new I;
            z.$ = l;
            z.ea = n;
            z.i = 1;
            z.bb = !1;
            let K = new I;
            K.$ = r;
            K.ea = b;
            K.i = 1;
            K.bb = !1;
            this.L.push(b);
            this.L.push(c);
            this.L.push(g);
            this.L.push(a);
            this.L.push(k);
            this.L.push(l);
            this.L.push(n);
            this.L.push(r);
            this.X.push(f);
            this.X.push(t);
            this.X.push(z);
            this.X.push(K);
            this.il(d, e, h);
            this.qe()
        }
        jl(a, b, c, d, e, f, g, h) {
            this.D = a;
            this.H.push(this.rg());
            this.bc = b;
            this.sc = c;
            this.ud = 2;
            this.be = d;
            this.ae = e;
            this.bd = 75;
            this.Gc = h;
            this.Te = g;
            this.mc = .75 * (d - g);
            400 < this.mc && (this.mc = 400);
            a = new Q;
            var k = a.ya;
            k.x = 0;
            k.y = 1;
            a.Va = -c;
            a.o = 0;
            this.sa.push(a);
            a = new Q;
            k = a.ya;
            k.x = 0;
            k.y = -1;
            a.Va = -c;
            a.o = 0;
            this.sa.push(a);
            a = new Q;
            k = a.ya;
            k.x = 1;
            k.y = 0;
            a.Va = -b;
            a.o = 0;
            this.sa.push(a);
            a = new Q;
            k = a.ya;
            k.x = -1;
            k.y = 0;
            a.Va = -b;
            a.o = 0;
            this.sa.push(a);
            this.sg(d - g, 1, f, 13421823, u.Da, 63);
            this.sg(-d + g, -1, f, 16764108, u.ia, 63);
            this.kl(75, c);
            b = new Q;
            c = b.ya;
            c.x = 0;
            c.y = 1;
            b.Va = -e;
            b.i = 1;
            this.sa.push(b);
            b = new Q;
            c = b.ya;
            c.x = 0;
            c.y = -1;
            b.Va = -e;
            b.i = 1;
            this.sa.push(b);
            b = new Q;
            c = b.ya;
            c.x = 1;
            c.y = 0;
            b.Va = -d;
            b.i = 1;
            this.sa.push(b);
            b = new Q;
            c = b.ya;
            c.x = -1;
            c.y = 0;
            b.Va = -d;
            b.i = 1;
            this.sa.push(b);
            this.il(d, e, h);
            this.qe()
        }
        sg(a, b, c, d, e, f) {
            var g;
            null == g && (g = 32);
            null == f && (f = 1);
            var h = new G
              , k = h.a;
            k.x = a + 8 * b;
            k.y = -c;
            k = new G;
            var l = k.a;
            l.x = a + 8 * b;
            l.y = c;
            let n = new G;
            l = n.a;
            l.x = h.a.x + 22 * b;
            l.y = h.a.y + 22;
            let r = new G;
            l = r.a;
            l.x = k.a.x + 22 * b;
            l.y = k.a.y - 22;
*/