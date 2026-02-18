import { Vector } from '../types';

export const add = (v1: Vector, v2: Vector): Vector => ({ x: v1.x + v2.x, y: v1.y + v2.y });
export const sub = (v1: Vector, v2: Vector): Vector => ({ x: v1.x - v2.x, y: v1.y - v2.y });
export const mult = (v: Vector, s: number): Vector => ({ x: v.x * s, y: v.y * s });
export const div = (v: Vector, s: number): Vector => ({ x: v.x / s, y: v.y / s });
export const mag = (v: Vector): number => Math.sqrt(v.x * v.x + v.y * v.y);
export const dist = (v1: Vector, v2: Vector): number => mag(sub(v1, v2));
export const normalize = (v: Vector): Vector => {
  const m = mag(v);
  return m === 0 ? { x: 0, y: 0 } : div(v, m);
};
export const dot = (v1: Vector, v2: Vector): number => v1.x * v2.x + v1.y * v2.y;

// point on a line seg 
export const closestPointOnSegment = (p: Vector, a: Vector, b: Vector): Vector => {
  const ab = sub(b, a);
  const t = dot(sub(p, a), ab) / dot(ab, ab);
  const clampedT = Math.max(0, Math.min(1, t));
  return add(a, mult(ab, clampedT));
};

/*
    ga(a) {
            a.m(this.Nh);
            if (!this.cf()) {
                a.Eb(this.D);
                a.R(this.ud);
                a.u(this.be);
                a.u(this.ae);
                a.u(this.bd);
                a.u(this.Gc);
                a.u(this.Te);
                a.R(this.td);
                a.u(this.bc);
                a.u(this.sc);
                a.u(this.mc);
                this.Kd.ga(a);
                a.Xb(this.mf);
                a.m(this.Ue);
                a.m(this.$f ? 1 : 0);
                a.m(this.Df ? 1 : 0);
                a.m(this.L.length);
                for (var b = 0, c = this.L.length; b < c; ) {
                    var d = b++;
                    let e = this.L[d];
                    e.Dd = d;
                    e.ga(a)
                }
                a.m(this.X.length);
                b = 0;
                for (c = this.X; b < c.length; )
                    c[b++].ga(a);
                a.m(this.sa.length);
                b = 0;
                for (c = this.sa; b < c.length; )
                    c[b++].ga(a);
                a.m(this.vc.length);
                b = 0;
                for (c = this.vc; b < c.length; )
                    c[b++].ga(a);
                a.m(this.H.length);
                b = 0;
                for (c = this.H; b < c.length; )
                    c[b++].ga(a);
                a.m(this.qb.length);
                b = 0;
                for (c = this.qb; b < c.length; )
                    c[b++].ga(a);
                a.m(this.Md.length);
                b = 0;
                for (c = this.Md; b < c.length; )
                    d = c[b],
                    ++b,
                    a.u(d.x),
                    a.u(d.y);
                a.m(this.vd.length);
                b = 0;
                for (c = this.vd; b < c.length; )
                    d = c[b],
                    ++b,
                    a.u(d.x),
                    a.u(d.y)
            }
        }
        ws(a) {
            function b() {
                let f = []
                  , g = a.F()
                  , h = 0;
                for (; h < g; ) {
                    ++h;
                    let k = new P(0,0);
                    k.x = a.w();
                    k.y = a.w();
                    f.push(k)
                }
                return f
            }

*/