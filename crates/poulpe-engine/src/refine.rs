//! Affinage d'un masque de sélection (lissage, agrandir/réduire, adoucir). Portage exact de
//! `refineMask` (packages/core/src/brushTools.ts) : le même flou que `gaussian_blurred`, mais sur
//! le seul plan d'opacité (quatre fois moins de calcul), avec les mêmes arrondis.

use crate::blur::box_sizes;
use crate::js::{clamp_u8, round};
use crate::par::each_row;

/// Flou en boîte horizontal d'une ligne.
fn box_row(src: &[f32], dst: &mut [f32], r: usize) {
    let w = src.len();
    let k = 1.0 / (2.0 * r as f64 + 1.0);
    let (first, last) = (src[0] as f64, src[w - 1] as f64);
    let mut acc = first * (r as f64 + 1.0);
    for x in 0..r {
        acc += src[x.min(w - 1)] as f64;
    }
    for x in 0..w {
        let add = if x + r < w { src[x + r] as f64 } else { last };
        let sub = if x > r { src[x - r - 1] as f64 } else { first };
        acc += add - sub;
        dst[x] = (acc * k) as f32;
    }
}

/// Flou en boîte vertical par bandes de colonnes (la mémoire est lue dans l'ordre).
fn box_v(src: &[f32], dst: &mut [f32], w: usize, h: usize, r: usize) {
    const STRIP: usize = 256;
    let k = 1.0 / (2.0 * r as f64 + 1.0);
    // Chaque bande de lignes `STRIP` colonnes de large est indépendante : on la calcule dans un
    // tampon local, puis on la recopie.
    let strips: Vec<usize> = (0..w).step_by(STRIP).collect();
    let compute = |x0: usize| -> Vec<f32> {
        let x1 = (x0 + STRIP).min(w);
        let n = x1 - x0;
        let first: Vec<f64> = src[x0..x1].iter().map(|v| *v as f64).collect();
        let last: Vec<f64> = src[(h - 1) * w + x0..(h - 1) * w + x1]
            .iter()
            .map(|v| *v as f64)
            .collect();
        let mut acc: Vec<f64> = first.iter().map(|v| v * (r as f64 + 1.0)).collect();
        for y in 0..r {
            let row = &src[y.min(h - 1) * w + x0..y.min(h - 1) * w + x1];
            for i in 0..n {
                acc[i] += row[i] as f64;
            }
        }
        let mut out = vec![0f32; n * h];
        for y in 0..h {
            for i in 0..n {
                let ad = if y + r < h {
                    src[(y + r) * w + x0 + i] as f64
                } else {
                    last[i]
                };
                let su = if y > r {
                    src[(y - r - 1) * w + x0 + i] as f64
                } else {
                    first[i]
                };
                acc[i] += ad - su;
                out[y * n + i] = (acc[i] * k) as f32;
            }
        }
        out
    };
    #[cfg(feature = "parallel")]
    let parts: Vec<Vec<f32>> = {
        use rayon::prelude::*;
        strips.par_iter().map(|&x0| compute(x0)).collect()
    };
    #[cfg(not(feature = "parallel"))]
    let parts: Vec<Vec<f32>> = strips.iter().map(|&x0| compute(x0)).collect();
    for (part, &x0) in parts.iter().zip(&strips) {
        let n = (x0 + STRIP).min(w) - x0;
        for y in 0..h {
            dst[y * w + x0..y * w + x0 + n].copy_from_slice(&part[y * n..(y + 1) * n]);
        }
    }
}

/// Flou gaussien approché du plan d'opacité (octets), comme `gaussian_blurred` sur l'alpha.
fn blur_plane(plane: &mut [u8], w: usize, h: usize, sigma: f64) {
    if sigma < 0.3 {
        return;
    }
    let mut a: Vec<f32> = plane.iter().map(|v| *v as f32).collect();
    let mut b = vec![0f32; a.len()];
    for r in box_sizes(sigma) {
        if r < 1.0 {
            continue;
        }
        let r = r as usize;
        let rh = r.min(w);
        each_row(&mut b, w, |y, row| box_row(&a[y * w..(y + 1) * w], row, rh));
        box_v(&b, &mut a, w, h, r.min(h));
    }
    for (o, v) in plane.iter_mut().zip(&a) {
        *o = clamp_u8(*v as f64);
    }
}

fn threshold(plane: &mut [u8], lo: f64, hi: f64) {
    for p in plane.iter_mut() {
        let a = *p as f64;
        *p = if a <= lo {
            0
        } else if a >= hi {
            255
        } else {
            clamp_u8(round(((a - lo) / (hi - lo)) * 255.0))
        };
    }
}

/// Affine le masque (opacité des pixels RGBA, `w` × `h`) sur place ; les couleurs deviennent blanches.
pub fn apply(data: &mut [u8], w: usize, h: usize, adjust: f64, smooth: f64, feather: f64) {
    if w * h == 0 {
        return;
    }
    let mut plane: Vec<u8> = data.chunks_exact(4).map(|p| p[3]).collect();
    if smooth > 0.0 {
        blur_plane(&mut plane, w, h, smooth / 2.0);
        threshold(&mut plane, 118.0, 138.0);
    }
    if adjust != 0.0 {
        blur_plane(&mut plane, w, h, adjust.abs() / 2.0);
        if adjust > 0.0 {
            threshold(&mut plane, 1.0, 8.0);
        } else {
            threshold(&mut plane, 247.0, 254.0);
        }
    }
    if feather > 0.0 {
        blur_plane(&mut plane, w, h, feather / 2.0);
    }
    for (px, a) in data.chunks_exact_mut(4).zip(&plane) {
        px[0] = 255;
        px[1] = 255;
        px[2] = 255;
        px[3] = *a;
    }
}
