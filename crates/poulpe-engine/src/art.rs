//! Filtres artistiques de la galerie (flou de mouvement et radial, torsion, vague, peinture à
//! l'huile, contours, relief, trame, cristaux, halo). Portage de `applyArtFilter`
//! (packages/core/src/artFilters.ts) : mêmes formules, mêmes arrondis, même ordre des sommes.

use crate::adjust::Options;
use crate::blur::gaussian_blurred;
use crate::js::{clamp_u8, luma, round};
use crate::par::each_row;

/// Un filtre de la galerie, avec ses réglages (comme `ArtFilter` côté TypeScript).
#[derive(Debug, Clone, Copy)]
pub enum Art {
    MotionBlur { distance: f64, angle: f64 },
    RadialBlur { amount: f64, zoom: bool },
    Twirl { angle: f64, radius: f64 },
    Wave { amplitude: f64, wavelength: f64 },
    OilPaint { radius: f64, levels: f64 },
    FindEdges { strength: f64 },
    Emboss { angle: f64, depth: f64 },
    Halftone { size: f64 },
    Crystallize { size: f64 },
    Glow { amount: f64, radius: f64 },
}

#[inline(always)]
fn clampf(v: f64, lo: f64, hi: f64) -> f64 {
    if v < lo {
        lo
    } else if v > hi {
        hi
    } else {
        v
    }
}

#[inline(always)]
fn clampi(v: i64, lo: i64, hi: i64) -> i64 {
    v.max(lo).min(hi)
}

/// Échantillon bilinéaire (alpha prémultiplié) en (x, y) : somme pondérée dans `acc`, bords répétés.
#[inline(always)]
fn accumulate(src: &[u8], w: usize, h: usize, x: f64, y: f64, acc: &mut [f64; 4]) {
    let mut fx = x - 0.5;
    let mut fy = y - 0.5;
    let wm = (w - 1) as f64;
    let hm = (h - 1) as f64;
    fx = if fx < 0.0 {
        0.0
    } else if fx > wm {
        wm
    } else {
        fx
    };
    fy = if fy < 0.0 {
        0.0
    } else if fy > hm {
        hm
    } else {
        fy
    };
    let x0 = fx as usize;
    let y0 = fy as usize;
    let x1 = if x0 + 1 < w { x0 + 1 } else { w - 1 };
    let y1 = if y0 + 1 < h { y0 + 1 } else { h - 1 };
    let ax = fx - x0 as f64;
    let ay = fy - y0 as f64;
    let i00 = (y0 * w + x0) * 4;
    let i10 = (y0 * w + x1) * 4;
    let i01 = (y1 * w + x0) * 4;
    let i11 = (y1 * w + x1) * 4;
    let k00 = (1.0 - ax) * (1.0 - ay);
    let k10 = ax * (1.0 - ay);
    let k01 = (1.0 - ax) * ay;
    let k11 = ax * ay;
    let a00 = src[i00 + 3] as f64 * k00;
    let a10 = src[i10 + 3] as f64 * k10;
    let a01 = src[i01 + 3] as f64 * k01;
    let a11 = src[i11 + 3] as f64 * k11;
    let s = |o: usize| {
        src[i00 + o] as f64 * a00
            + src[i10 + o] as f64 * a10
            + src[i01 + o] as f64 * a01
            + src[i11 + o] as f64 * a11
    };
    acc[0] += s(0);
    acc[1] += s(1);
    acc[2] += s(2);
    acc[3] += a00 + a10 + a01 + a11;
}

/// Couleur (non prémultipliée) et opacité d'un échantillon bilinéaire.
#[inline(always)]
fn sample(src: &[u8], w: usize, h: usize, x: f64, y: f64) -> [f64; 4] {
    let mut acc = [0.0; 4];
    accumulate(src, w, h, x, y, &mut acc);
    let a = acc[3];
    if a > 0.0 {
        [acc[0] / a, acc[1] / a, acc[2] / a, a]
    } else {
        [0.0, 0.0, 0.0, a]
    }
}

#[inline(always)]
fn put(px: &mut [u8], p: [f64; 4]) {
    px[0] = clamp_u8(p[0]);
    px[1] = clamp_u8(p[1]);
    px[2] = clamp_u8(p[2]);
    px[3] = clamp_u8(p[3]);
}

/// Écrit la moyenne des `steps` échantillons accumulés (les couleurs restent si tout est transparent).
#[inline(always)]
fn put_mean(px: &mut [u8], acc: &[f64; 4], steps: f64) {
    let al = acc[3];
    if al > 0.0 {
        px[0] = clamp_u8(acc[0] / al);
        px[1] = clamp_u8(acc[1] / al);
        px[2] = clamp_u8(acc[2] / al);
    }
    px[3] = clamp_u8(al / steps);
}

#[inline(always)]
fn lum_at(src: &[u8], i: usize) -> f64 {
    luma(src[i] as f64, src[i + 1] as f64, src[i + 2] as f64)
}

/// Applique le filtre aux pixels RGBA (`w` × `h`), sur place.
pub fn apply(data: &mut [u8], w: usize, h: usize, art: &Art, opts: &Options) {
    if w * h == 0 {
        return;
    }
    let scale = opts.scale;
    let [ox, oy] = opts.origin;
    let [fx, fy, fw, fh] = opts.frame.unwrap_or([0.0, 0.0, w as f64, h as f64]);
    let (cx, cy) = (fx + fw / 2.0, fy + fh / 2.0);
    let src = data.to_vec();
    let src = &src[..];
    match *art {
        Art::MotionBlur { distance, angle } => {
            let len = (distance * scale).max(1.0);
            let steps = clampf(round(len), 1.0, 96.0) as usize;
            let a = angle * std::f64::consts::PI / 180.0;
            let (dx, dy) = (a.cos() * len, -a.sin() * len);
            each_row(data, w * 4, |y, row| {
                for x in 0..w {
                    let mut acc = [0.0; 4];
                    for s in 0..steps {
                        let t = if steps == 1 {
                            0.0
                        } else {
                            s as f64 / (steps - 1) as f64 - 0.5
                        };
                        accumulate(
                            src,
                            w,
                            h,
                            x as f64 + 0.5 + dx * t,
                            y as f64 + 0.5 + dy * t,
                            &mut acc,
                        );
                    }
                    put_mean(&mut row[x * 4..x * 4 + 4], &acc, steps as f64);
                }
            });
        }
        Art::RadialBlur { amount, zoom } => {
            let steps = 20usize;
            let k = (amount / 100.0) * 0.5;
            each_row(data, w * 4, |y, row| {
                for x in 0..w {
                    let vx = x as f64 + 0.5 - cx;
                    let vy = y as f64 + 0.5 - cy;
                    let mut acc = [0.0; 4];
                    for s in 0..steps {
                        let t = (s as f64 / (steps - 1) as f64 - 0.5) * k;
                        let (sx, sy) = if zoom {
                            (cx + vx * (1.0 + t), cy + vy * (1.0 + t))
                        } else {
                            let (c, sn) = (t.cos(), t.sin());
                            (cx + vx * c - vy * sn, cy + vx * sn + vy * c)
                        };
                        accumulate(src, w, h, sx, sy, &mut acc);
                    }
                    put_mean(&mut row[x * 4..x * 4 + 4], &acc, steps as f64);
                }
            });
        }
        Art::Twirl { angle, radius } => {
            let rad = ((radius / 100.0) * (fw.min(fh) / 2.0)).max(1.0);
            let ang = angle * std::f64::consts::PI / 180.0;
            each_row(data, w * 4, |y, row| {
                for x in 0..w {
                    let vx = x as f64 + 0.5 - cx;
                    let vy = y as f64 + 0.5 - cy;
                    let d = vx.hypot(vy);
                    if d >= rad {
                        continue;
                    }
                    let t = 1.0 - d / rad;
                    let a = ang * t * t;
                    let (c, s) = (a.cos(), a.sin());
                    let p = sample(src, w, h, cx + vx * c - vy * s, cy + vx * s + vy * c);
                    put(&mut row[x * 4..x * 4 + 4], p);
                }
            });
        }
        Art::Wave {
            amplitude,
            wavelength,
        } => {
            let amp = amplitude * scale;
            let wl = (wavelength * scale).max(2.0);
            let k = (std::f64::consts::PI * 2.0) / wl;
            each_row(data, w * 4, |y, row| {
                for x in 0..w {
                    let ax = x as f64 - ox;
                    let ay = y as f64 - oy;
                    let p = sample(
                        src,
                        w,
                        h,
                        x as f64 + 0.5 + amp * (ay * k).sin(),
                        y as f64 + 0.5 + amp * (ax * k).sin(),
                    );
                    put(&mut row[x * 4..x * 4 + 4], p);
                }
            });
        }
        Art::OilPaint { radius, levels } => {
            let r = clampf(round(radius * scale), 1.0, 12.0) as i64;
            let levels = clampf(round(levels), 2.0, 64.0) as usize;
            each_row(data, w * 4, |y, row| {
                let mut count = vec![0u32; levels];
                let mut sums = vec![[0u32; 3]; levels];
                let y0 = (y as i64 - r).max(0) as usize;
                let y1 = (y as i64 + r).min(h as i64 - 1) as usize;
                for x in 0..w {
                    count.iter_mut().for_each(|c| *c = 0);
                    sums.iter_mut().for_each(|s| *s = [0; 3]);
                    let x0 = (x as i64 - r).max(0) as usize;
                    let x1 = (x as i64 + r).min(w as i64 - 1) as usize;
                    for yy in y0..=y1 {
                        for xx in x0..=x1 {
                            let i = (yy * w + xx) * 4;
                            let v = (((lum_at(src, i) / 256.0) * levels as f64).floor() as usize)
                                .min(levels - 1);
                            count[v] += 1;
                            sums[v][0] += src[i] as u32;
                            sums[v][1] += src[i + 1] as u32;
                            sums[v][2] += src[i + 2] as u32;
                        }
                    }
                    let mut best = 0;
                    for v in 1..levels {
                        if count[v] > count[best] {
                            best = v;
                        }
                    }
                    let c = if count[best] == 0 { 1 } else { count[best] } as f64;
                    let o = x * 4;
                    row[o] = clamp_u8(sums[best][0] as f64 / c);
                    row[o + 1] = clamp_u8(sums[best][1] as f64 / c);
                    row[o + 2] = clamp_u8(sums[best][2] as f64 / c);
                }
            });
        }
        Art::FindEdges { strength } => {
            let k = strength / 100.0;
            let l = |x: i64, y: i64| {
                let i = (clampi(y, 0, h as i64 - 1) as usize * w
                    + clampi(x, 0, w as i64 - 1) as usize)
                    * 4;
                lum_at(src, i)
            };
            each_row(data, w * 4, |y, row| {
                let yi = y as i64;
                for x in 0..w {
                    let xi = x as i64;
                    let gx = -l(xi - 1, yi - 1) - 2.0 * l(xi - 1, yi) - l(xi - 1, yi + 1)
                        + l(xi + 1, yi - 1)
                        + 2.0 * l(xi + 1, yi)
                        + l(xi + 1, yi + 1);
                    let gy = -l(xi - 1, yi - 1) - 2.0 * l(xi, yi - 1) - l(xi + 1, yi - 1)
                        + l(xi - 1, yi + 1)
                        + 2.0 * l(xi, yi + 1)
                        + l(xi + 1, yi + 1);
                    let e = clampf(255.0 - gx.hypot(gy), 0.0, 255.0);
                    let i = (y * w + x) * 4;
                    for c in 0..3 {
                        let s = src[i + c] as f64;
                        row[x * 4 + c] = clamp_u8(s + (e - s) * k);
                    }
                }
            });
        }
        Art::Emboss { angle, depth } => {
            let a = angle * std::f64::consts::PI / 180.0;
            let (dx, dy) = (a.cos(), -a.sin());
            let k = depth / 100.0;
            let l = |x: f64, y: f64| {
                let yy = clampf(round(y), 0.0, h as f64 - 1.0) as usize;
                let xx = clampf(round(x), 0.0, w as f64 - 1.0) as usize;
                lum_at(src, (yy * w + xx) * 4)
            };
            each_row(data, w * 4, |y, row| {
                for x in 0..w {
                    let (xf, yf) = (x as f64, y as f64);
                    let v = clamp_u8(clampf(
                        128.0 + (l(xf + dx, yf + dy) - l(xf - dx, yf - dy)) * k,
                        0.0,
                        255.0,
                    ));
                    row[x * 4] = v;
                    row[x * 4 + 1] = v;
                    row[x * 4 + 2] = v;
                }
            });
        }
        Art::Halftone { size } => {
            let s = (size * scale).max(3.0);
            let half = s / 2.0;
            each_row(data, w * 4, |y, row| {
                for x in 0..w {
                    let gx = x as f64 - ox;
                    let gy = y as f64 - oy;
                    let ccx = ((gx / s).floor() + 0.5) * s + ox;
                    let ccy = ((gy / s).floor() + 0.5) * s + oy;
                    let ci = (clampf(ccy.floor(), 0.0, h as f64 - 1.0) as usize * w
                        + clampf(ccx.floor(), 0.0, w as f64 - 1.0) as usize)
                        * 4;
                    let dark = 1.0 - lum_at(src, ci) / 255.0;
                    let rad = dark.sqrt() * half * 1.15;
                    let d = (x as f64 + 0.5 - ccx).hypot(y as f64 + 0.5 - ccy);
                    let cover = clampf(rad - d + 0.5, 0.0, 1.0);
                    let v = clamp_u8(255.0 * (1.0 - cover));
                    row[x * 4] = v;
                    row[x * 4 + 1] = v;
                    row[x * 4 + 2] = v;
                }
            });
        }
        Art::Crystallize { size } => {
            let s = (size * scale).max(3.0);
            let seed = |cx: f64, cy: f64| {
                let hsh = (cx * 127.1 + cy * 311.7).sin() * 43758.5453;
                let hs2 = (cx * 269.5 + cy * 183.3).sin() * 43758.5453;
                (
                    (cx + 0.15 + 0.7 * (hsh - hsh.floor())) * s,
                    (cy + 0.15 + 0.7 * (hs2 - hs2.floor())) * s,
                )
            };
            each_row(data, w * 4, |y, row| {
                for x in 0..w {
                    let gx = x as f64 - ox;
                    let gy = y as f64 - oy;
                    let bx = (gx / s).floor();
                    let by = (gy / s).floor();
                    let mut best = f64::INFINITY;
                    let (mut sx, mut sy) = (0.0, 0.0);
                    for j in -1..=1 {
                        for i in -1..=1 {
                            let (px2, py2) = seed(bx + i as f64, by + j as f64);
                            let d = (px2 - gx).powi(2) + (py2 - gy).powi(2);
                            if d < best {
                                best = d;
                                sx = px2;
                                sy = py2;
                            }
                        }
                    }
                    let ci = (clampf((sy + oy).floor(), 0.0, h as f64 - 1.0) as usize * w
                        + clampf((sx + ox).floor(), 0.0, w as f64 - 1.0) as usize)
                        * 4;
                    row[x * 4..x * 4 + 3].copy_from_slice(&src[ci..ci + 3]);
                }
            });
        }
        Art::Glow { amount, radius } => {
            let blurred = gaussian_blurred(src, w, h, (radius * scale) / 2.0);
            let k = amount / 100.0;
            each_row(data, w * 4, |y, row| {
                for x in 0..w {
                    let i = (y * w + x) * 4;
                    for c in 0..3 {
                        let a = src[i + c] as f64 / 255.0;
                        let b = (blurred[i + c] as f64 / 255.0) * k;
                        row[x * 4 + c] = clamp_u8(255.0 * (1.0 - (1.0 - a) * (1.0 - b)));
                    }
                }
            });
        }
    }
}
