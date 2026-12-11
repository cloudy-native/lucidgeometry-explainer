# Lucid Geometry explainer: shot list

Every clip is a real render: three.js 0.179.1 (the site's version), with `generatePathPoints` and the tube builder ported line for line from `src/utils/path.ts` and `src/components/Canvas.tsx`. Materials use the app's exact `MeshPhysicalMaterial` props, the sunset/nebula HDRIs come from `public/hdri/`, and tone mapping is ACES like the app.

- `clips/main/`: 1920×1080, 30 fps, H.264
- `clips/shorts/`: 1080×1920, 30 fps, H.264, with on-screen text in the upper third or the bottom card
- Demos are deterministic, so any clip re-renders identically (`./render_all.sh`, or a single line from `jobs.txt`).

Look rules: shots that stand for the live site are silver on a space HDRI, always rotating, at half the old tube thickness. No glass or diamond anywhere.

## Main explainer (01-main-explainer.md)

| Beat | Clip | Len | What's on screen |
|---|---|---|---|
| §0 Cold open | `main/01_cold_open.mp4` | 12s | Moves like the live site: 3-axis shape (Z 6@1, X 4@−4/3, Y 3@5/3; LCM 3), every arm's length on the app's LFO (real 31–45 s periods, tube rebuilt each frame), and Gentle Rotation 0.5 (mesh spin + OrbitControls autoRotate). Silver on the Nebula 1 space HDRI, tube thickness 0.1, always rotating. Fades up from black. `lucidgeometry.com` tag. |
| §1 The idea | `main/02_spirograph.mp4` | 22s | A 36-tooth gear rolls inside a 96-tooth ring with a pen in a hole and traces an 8-point star (closes after 3 laps). The gears then dissolve into two arms: **5 @ 1 + 2.2 @ −5/3**, the same curve. |
| §1 match-cut | `main/02b_matchcut_tube.mp4` | 9s | The same star as a silver tube on Nebula 1 (thickness 0.06), top-down and slowly spinning, then tilting to show it's a 3D tube. |
| §2 Model | `main/03_arms_sum.mp4` | 20s | Three arms (5@1, 2.6@−4, 1.3@6) spin at the origin with their own labels. They re-stack tip-to-tail and the last tip traces the curve. `P(t) = Σ R(âᵢ, sᵢt)·vᵢ` card. Bonus: the result is 5-fold, which is \|1−(−4)\|. |
| §2 consequences | `main/04_commute_sign.mp4` | 22s | (A) [A,B,C] and [C,A,B] stacked side by side trace the identical curve with different elbows. (B) 5@1+4@−6 vs 5@1+**−4**@−6. A gold copy rotates by π/7 and lands exactly on the cyan one. |
| §3 Complex plane / families | `main/05_families.mp4` | 20s | Three panels: (1,−2) k=3 deltoid-like, (1,−3) k=4 astroid-like, (1,4) k=3 epitrochoid. L₂/L₁ sweeps from rounded to exact cusps (=1/\|b\|) to loops and back, with a live ratio readout. |
| §3 Seven lobes | `main/07_seven_lobes.mp4` | 21s | 5@1 + 4@−6 is drawn by its arms, then lobes 1–7 are numbered. `k = |1 − (−6)| = 7`. A ghost rotates by 2π/7 and lands on itself, with the `t → t + 2π/7 ⇒ z → e^{2πi/7}z` card. |
| §4 GCD | `main/08_gcd_reduce.mp4` | 15s | 4/6 ÷ gcd 2 → 2/3. A dial runs t = 0→6π and the arm completes 2 laps (spiral trail), ending on "= 2π·3 ✓". |
| §4 Closure split | `main/09_closure_split.mp4` | 18s | One shared clock. Left: 5@1 + 3@−1/3, LCM 3, closes at 6π. Right: + 1.5@2/7, LCM 21, closes at 42π, 7× later. Red dot marks the start, and "✓ closed" appears at each close. |
| §4 LCM clock | `main/10_lcm_clock.mp4` | 18s | Dials at 1/3, 1/7, 1/2 with lap counters, plus a tick timeline of each arm's home times. They coincide only at 84π = 2π·lcm(3,7,2) = 2π·42 (14, 6 and 21 laps). |
| §4 Caps | `main/11_point_budget.mp4` | 19s | Real `generatePathPoints` output for 5@1 + 3@−(2d+1)/d, with d = 1, 2, 4, 16, 64, 128, 600. HUD shows lcm, T, wanted, N and points per 2π. LCM 1 → 3,141 pts. LCM 2 already capped at 5,000. The first-2π samples thin to 39/turn at LCM 128. d=600 clamps to 512 (red). The `console.warn` badge appears from LCM 2 on. |
| §5 Going 3D | `main/12_lift_to_3d.mp4` | 16s | The 7-lobe gold tube starts top-down on the XY grid. An X-axis arm grows from 0 to 2.5 @ 2 and the camera swings to 3/4 as the curve lifts off the paper. The tube is rebuilt every frame by the app's pipeline. |
| §5 Three planes | `main/13_three_planes.mp4` | 22s | Box with three walls: Z-arms' curve on XY (back), X-arms' on YZ (left), Y-arms' on ZX (floor), each with a moving dot. In the middle, the three component vectors add tip-to-tail and the gold tip traces P(t). The coloured per-coordinate formula is on screen. |
| §5 Randomize | `main/14_randomize.mp4` | 14.4s | Six shapes from a seeded port of `generateRandomSegments` (app rules: 3 segments, one per axis, ±7 / 1–7), re-rolled until lcm ≤ 2 so they stay readable. Each shape gets a different material (silver, gold, ruby, mirror, sapphire, copper) and HDRI (Nebula 1, Cedar Bridge, Artist Workshop, Cayley, Bambanani, Photo Studio). Table shows segments, lcm, material and HDRI. The live app doesn't change material or HDRI on Randomize; this shows the range. |
| §6 Quaternions | `main/15_quaternion.mp4` | 18s | A single arm on Z, then X, then Y, with its rotation plane and projections. The live readout puts `setFromAxisAngle + applyQuaternion` next to `(L cos θ, L sin θ)` in the arm's plane: identical, Δ = 0. "One fixed axis per arm → nothing to lock". |
| §7 Points → surface | `main/16_points_to_tube.mp4` | 20s | 5,000 points (camera pushes in to show discrete samples) → CatmullRomCurve3 → TubeGeometry wireframe (push in on 2N × 8 segments) → gold PBR under the HDRI. The code line for each step is on screen. |
| §7 Materials | `main/17_materials.mp4` | 14.4s | Gold, Silver, Mirror, Copper, Ruby, Sapphire, Jade, Lava, each with its real props. No glass or diamond. |
| §7 Backgrounds | `main/23_backgrounds.mp4` | 15s | Silver tube moving like the live site (LFO + Gentle Rotation 0.5, thickness 0.1). Two HDRIs per theme: Space (Nebula 1, Deep Dark Space), Sunset (Bambanani, Cedar Bridge), Indoor (Artist Workshop, Cayley Interior), with theme and app name on a card. |
| §8 LFO | `main/18_lfo.mp4` | 20s | Three arms on Z/X/Y breathing (periods 41/33/47 s, shown as a 10× time-lapse) with length bars and the `L(t)` formula. Rebuilt every frame. Dark Deep Dark Space background (sunset still lights the gold), slow live-site rotation at real-time speed. |
| §9 Share | `main/19_share_url.mp4` | 16s | The real JSON of a config types out, then `btoa`, then the URL with `?config=` highlighted. "Link copied" toast. "The URL is the database." Load path: atob → JSON.parse → check → setState. |
| §10 Shipping | `main/20_architecture.mp4` | 18s | Boxes build up: Astro build → dist/ → deploy.sh → S3 website bucket → CloudFront → Route 53, with the CDK stack note. |
| §11 Close | `main/22_close_pullback.mp4` | 12s | Your saved settings: Z 10 @ −1/6 (LFO 36 s), Y 6 @ 2/3 (31 s), X 4 @ 4/3 (30 s), X 2 @ −5/4 (41 s); Mirror, Nebula 1, thickness 0.10, rotation 0.5. Moves like the live site. |

Not rendered, still to capture from the live app: §2 the Segment Editor screen recording (drag rows, flip sign), §8 the DevTools performance trace, and §9 the real Share click. `04_commute_sign` and `19_share_url` are stand-ins until then.

## Short 1: Why it always closes (9:16)

| Time | Clip |
|---|---|
| 0:00–0:04 | `shorts/s1_01_hook_almost_closed.mp4`. Silver on Nebula 1, rotating. The tube grows to 98.5% and stops just short of its start. |
| 0:04–0:15 | `shorts/s1_02_arms_sum.mp4` |
| 0:15–0:28 | `shorts/s1_03_gcd_reduce.mp4` |
| 0:28–0:42 | `shorts/s1_04_lcm_clock.mp4` |
| 0:42–0:54 | `shorts/s1_05_point_budget.mp4` |
| 0:54–1:00 | `shorts/s1_06_snap_closed.mp4`. The tube grows to 100% with an exposure glint on close. |

## Short 2: Count the petals (9:16)

| Time | Clip |
|---|---|
| 0:00–0:35 | `shorts/s2_01_seven_lobes.mp4`. Draw, number 1–7, then the 2π/7 self-map with the shift card. |
| 0:35–0:48 | `shorts/s2_02_families.mp4`. Three panels: (1,−2) k=3, (1,−3) k=4, (1,4) k=3. |
| 0:48–1:00 | `shorts/s2_03_lift_to_3d.mp4` |

## Short 3: Stack teardown (9:16)

| Time | Clip |
|---|---|
| 0:00–0:04 | `shorts/s3_01_silver_nebula.mp4`. Silver knot on Nebula 1, rotating. |
| 0:04–0:16 | `shorts/s3_02_stack_layers.mp4` |
| 0:16–0:30 | `shorts/s3_03_points_to_tube.mp4` |
| 0:30–0:42 | `shorts/s3_04_materials.mp4`. Silver → Ruby → Gold. |
| 0:42–0:50 | `shorts/s3_05_share_url.mp4` |
| 0:50–1:00 | `shorts/s3_06_architecture.mp4` |

## Fact-check items found while building (code wins)

These are for whoever owns the script and docs.

1. **No "Emerald".** The material list has Jade (transmission 0.9, no IOR set). Script §7 lists Emerald.
2. **There's no animation toggle.** `isAnimated` is passed around but never used (`Canvas` doesn't read it, and `SegmentEditor` binds it to `_isAnimated`). The LFO runs whenever any segment has `lfoPeriod`, which is every randomized segment and every shared config made from one. Script §8 "Toggle animation" needs rewording.
3. **The `console.warn` fires far more often than the script implies.** It triggers when the LCM is clamped *or* the points are capped. At resolution 500, every LCM ≥ 2 caps the points, so it fires (once per key) nearly always. It's not only for LCM > 512.
4. **HDRI count:** 55 entries in `availableHdris` and 55 files, not "about sixty".
5. **"React islands that hydrate":** `index.astro` uses `<GeometryApp client:only="react" />`, so it renders client-side only and isn't SSR-hydrated.
6. **www probably doesn't work.** The CDK makes a `www` A-alias to CloudFront, but the Distribution's `domainNames` and the ACM cert cover the apex only. CloudFront would reject the `www` host. Worth checking before the video says "apex + www".
7. **Negative length = "the shape rotates" holds for two arms only.** It's a rigid rotation by −a·π/(b−a) (π/7 for 1, −6; shown in `04_commute_sign`). With three or more arms, flipping one sign generally changes the shape.
8. **Gentle Rotation** spins the mesh *and* turns on OrbitControls `autoRotate`, so there are two rotations at once. Turn it off for code-sync shots, as the production notes already say.
9. Confirmed against the code: point cap 5,000, LCM cap 512, speeds 1 and −6 give 7 lobes, base arms start at Z→+X, X→+Y and Y→+Z, the LFO range is [0, 2L₀] with periods of 30–50 s, the randomizer rejects zero numerators and duplicate reduced ratios, the IORs are 1.5 / 1.77 / 2.418, and the tube is `TubeGeometry(curve, 2N, thickness/scale, 8, true)` normalized to 10 units.
