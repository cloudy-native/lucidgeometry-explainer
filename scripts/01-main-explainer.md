# Lucid Geometry: Spirograph in 3D, from math to pixels

**Format:** Main explainer, 16:9
**Runtime:** about 9 to 10 minutes (roughly 1,350 words of narration)
**Audience:** Developers and math-literate viewers. Assumes you know vectors, complex numbers, and what a GPU does.
**Source of truth:** `cloudy-native/lucidgeometry.com`, mainly `src/utils/path.ts`, `src/components/Canvas.tsx`, `src/components/GeometryApp.tsx`, `cdk/lib/lucidgeometry.com-stack.ts`

Conventions: **[V]** is a visual or screen cue. **[OS]** is on-screen text or a lower third. **VO** is narration.

---

## 0. Cold open (0:00–0:25)

**[V]** Black screen. A gold tube fades in. It's a knotted, three-lobed form that rotates slowly and catches the light of an HDRI sunset. Hard cut to the same shape in glass, then diamond, then ruby.

**VO:**
This entire object is defined by a handful of integers: lengths, fractions, and axis letters. There's no mesh file and no sculpting. Everything else is derived from that state, every frame, in your browser.

**[OS]** `lucidgeometry.com`

---

## 1. The idea (0:25–1:10)

**[V]** Overhead shot of a physical Spirograph: a pen in a gear hole, tracing a hypotrochoid. Then a slow match-cut to the same curve in the app, flat on the Z plane.

**VO:**
Spirograph turns discrete inputs, such as tooth counts and hole positions, into a continuous curve. Lucid Geometry keeps that contract and swaps the hardware. Gears become rotating vectors. Paper becomes R³.

In this video we'll cover the model, the math that makes it close, the 3D generalization, and then the rendering and delivery stack. The stack is Astro, React, Three.js, and an S3 bucket behind CloudFront.

**[OS]** Chapter cards: `Model · Closure · 3D · Rendering · Animation · Shipping`

---

## 2. The model: a sum of spinning arms (1:10–2:30)

**[V]** Screen recording of the Segment Editor. Three rows, each with Length, Ratio (num/den), and Axis.

**VO:**
The UI is a list of segments. Each segment has a length, a rational speed n over d, and an axis: X, Y, or Z.

**[V]** Animated diagram. Three arrows anchored at the origin spin at different rates. The arrows are then re-drawn tip-to-tail, and the last tip leaves a trail.

**VO:**
Each segment is an arm anchored at the origin, spinning about its own axis. The traced point is the vector sum of all the arms:

**[OS]**
```
P(t) = Σᵢ R(âᵢ, sᵢ·t) · vᵢ
```

**VO:**
Here R is a rotation by angle sᵢ times t about axis aᵢ, and vᵢ is a base vector perpendicular to that axis, scaled by the segment's length. Z-axis arms start on +X, X-axis arms start on +Y, and Y-axis arms start on +Z.

Two consequences follow. First, addition commutes, so segment order doesn't matter. Drawing the arms tip-to-tail is just a visualization. Second, a negative length is free: it's the same arm with a phase offset of π.

**[V]** Drag two rows in the editor to swap them. The shape is unchanged. Flip a length's sign. The shape rotates.

---

## 3. Same axis = complex plane (2:30–3:45)

**[V]** All segments set to Axis Z. The camera is locked top-down. The curve is planar.

**VO:**
Put every segment on Z and you're back to paper. Treat the XY plane as ℂ, and the curve becomes a finite sum of complex exponentials:

**[OS]**
```
z(t) = Σₖ Lₖ · e^(i·sₖ·t)
```

**VO:**
Two terms give the classic Spirograph families. When both speeds have the same sign, you get an epitrochoid: a circle rolling outside a circle. When the signs are opposite, you get a hypotrochoid: a circle rolling inside one.

**[V]** Live edits:
- `1/1` and `-1/3` gives an astroid-like four-cusp star.
- `1/1` and `-1/2` gives a three-cusp deltoid-like star.

**[OS]** "Exact cusps need the right length ratio. Other ratios give the rounded 'trochoid' versions."

**VO:**
The symmetry falls out of the algebra. With integer speeds a and b, shift t by 2π over |a − b|. Both terms pick up the same phase factor, so the whole curve rotates rigidly. That gives |a − b|-fold rotational symmetry.

**[OS]**
```
k = |a − b|
1 and −2 → 3-fold
1 and −3 → 4-fold
1 and −6 → 7-fold
```

**[V]** Show `5 @ 1` and `4 @ -6`. Count the lobes on screen: seven.

**VO:**
So an outer arm at speed 1 with an inner arm at minus 6 gives seven lobes, not six. This is the same idea as a Fourier series. You're synthesizing a closed curve from a few harmonics, and the gap between frequencies sets the symmetry.

---

## 4. Closure: why it always loops (3:45–5:00)

**[V]** A ratio row shows `4/6`. It animates down to `2/3`, with "GCD = 2" flashing.

**VO:**
Rational speeds are what make the curve close. In `generatePathPoints`, each ratio is first reduced by its GCD. Only the reduced denominator matters.

**[OS]** Code snippet, `src/utils/path.ts`:
```ts
const denominators = segments.map((s) => {
  if (s.speed.num === 0) return 1;
  const g = gcd(Math.abs(s.speed.num), s.speed.den);
  return s.speed.den / g;
});
const lcmOfDenominators = denominators.reduce((acc, d) => lcm(acc, d), 1);
const totalTime = 2 * Math.PI * Math.min(lcmOfDenominators, 512);
```

**VO:**
A term with reduced speed n over d returns to its start after 2π times d over |n|. That always divides 2π times d. So at T = 2π · lcm(d₁…dₙ), every arm has completed a whole number of turns. Substitute τ = t / lcm and every frequency becomes an integer. You have a genuine finite Fourier series on a circle, which is closed by construction.

**[V]** Split screen. On the left, `1/1`, `-1/3`: LCM 3, period 6π. On the right, add `2/7`: LCM 21, period 42π, and the trail takes visibly longer to close.

**VO:**
The cost is that the period grows with the LCM. Co-prime denominators multiply fast, so the code applies two hard caps. The LCM is clamped to 512, and the point count is clamped to 5,000.

**[OS]**
```
N = min(⌊T · resolution⌋, 5000)     resolution default = 500
Δt = T / N
```

**VO:**
Resolution defaults to 500 samples per radian, so even LCM 2 hits the 5,000-point cap. In practice the cap is the normal operating point, not an edge case. When the LCM is clamped, closure isn't guaranteed. The code logs a one-time `console.warn` and then appends the first point to the end anyway, which forces the loop shut.

**[OS]** Lower third: "Docs say 20,000 points. The code says 5,000. Trust the code."

---

## 5. Going 3D (5:00–6:15)

**[V]** Start with a planar Z-only rose. Add one segment on Axis X. The curve lifts off the plane into a 3D form. Orbit around it.

**VO:**
Now the actual contribution: mix axes. A Z-axis arm sweeps the XY plane, an X-axis arm sweeps YZ, and a Y-axis arm sweeps ZX. Group the segments by axis, and the 3D curve is a sum of three planar trigonometric curves living in orthogonal planes:

**[OS]**
```
P(t) = ( Σ_Z L cos(st) + Σ_Y L sin(st),
         Σ_Z L sin(st) + Σ_X L cos(st),
         Σ_X L sin(st) + Σ_Y L cos(st) )
```

**VO:**
Each coordinate is a trigonometric polynomial in t. That puts these curves in the same family as Lissajous figures and Fourier knots: smooth, closed, and frequency-limited. With well-chosen speeds you get helical roses and genuinely knotted tubes. None of these have a planar Spirograph equivalent.

**[V]** Hit "Randomize" several times quickly. Each result is a new 3D knot.

**VO:**
The randomizer is biased toward this. With three or more segments, it assigns every axis at least once and then shuffles. It also rejects zero numerators and avoids duplicate reduced ratios, so you don't get degenerate, coincident arms.

---

## 6. A note on quaternions (6:15–6:50)

**[V]** Code: `rotation.setFromAxisAngle(data.axis, angle); armVector.applyQuaternion(rotation);`

**VO:**
Each arm is rotated with a quaternion from `setFromAxisAngle`. The docs justify this with gimbal lock. Strictly, gimbal lock can't happen here, because every segment is a single rotation about a fixed coordinate axis. There are no composed Euler angles to collapse. The math reduces to a 2D rotation in one coordinate plane: a cosine and a sine.

The quaternion is really an API convenience. It gives one code path for all three axes, and Three.js already ships it. The hot loop reuses one `Quaternion` and one `Vector3` to avoid allocating per sample.

**[OS]** "Equivalent: v' = (L·cos θ, L·sin θ) in the arm's plane"

---

## 7. From points to a surface (6:50–7:50)

**[V]** Wireframe view: a polyline of points, then a smooth curve through them, then a tube mesh built around the curve, then a PBR shaded result.

**VO:**
The points are just a polyline. `Canvas.tsx` turns them into geometry in three steps.

The first step fits a closed `CatmullRomCurve3` through the points. The second sweeps a `TubeGeometry` along it, with tubular segments equal to twice the point count and 8 radial segments, closed. The third normalizes scale. The bounding box's largest dimension is scaled to 10 world units, and the tube radius is divided by that same scale, so the Thickness slider means the same thing for every shape.

**[OS]**
```ts
new THREE.TubeGeometry(curve, points.length * 2, thickness / scale, 8, true)
```

**[V]** Material picker cycling through Gold, Silver, Glass, Diamond, Ruby, Sapphire, Emerald, and Lava.

**VO:**
Shading is `MeshPhysicalMaterial`. The metals are metalness 1 with low roughness. The gems use transmission with a physical index of refraction: 1.5 for glass, 1.77 for ruby and sapphire, and 2.418 for diamond. Lighting comes almost entirely from image-based lighting. About sixty equirectangular `.hdr` environments are loaded with `RGBELoader`, and each one is both the background and the light source.

The renderer uses ACES filmic tone mapping into sRGB output, plus a directional light whose shadow frustum is resized to fit the normalized shape. `OrbitControls` handles the camera.

---

## 8. Animation: the LFO (7:50–8:40)

**[V]** Toggle animation. The shape breathes as arms grow and shrink out of phase.

**VO:**
Each random segment also gets an LFO, a low-frequency oscillator on its length:

**[OS]**
```
L(t) = L₀ · (1 + sin(2π·t/period + φ))     ∈ [0, 2L₀]
```

**VO:**
The period is a random number of seconds, and the phase φ is uniform in [0, 2π). The implementation is deliberately brute-force. When any LFO is active, every animation frame regenerates up to 5,000 points, refits the Catmull-Rom spline, and rebuilds the tube from scratch, disposing the old buffers first.

That's roughly ten thousand tube rings per frame on the CPU. It works because the per-sample math is cheap. If you wanted to push it further, the obvious next step is moving point generation into a vertex shader, since P(t) is a closed form.

**[V]** Brief overlay of a DevTools performance trace with long frames highlighted. (Capture this on a mid-range laptop.)

---

## 9. State and sharing (8:40–9:05)

**[V]** Click "Share", see the toast "Link copied", and paste the URL. The `?config=` value is highlighted.

**VO:**
There's no backend. Share serializes segments, HDRI, material, and thickness to JSON, base64-encodes it, and puts it in a `?config=` query param. On load, the app decodes it, validates the shape, and hydrates React state. The URL is the database.

---

## 10. Shipping it (9:05–9:40)

**[V]** Architecture diagram, built up box by box:
`Astro (static) → dist/ → aws s3 sync → S3 → CloudFront (ACM cert, HTTPS redirect) → Route 53 A-alias (apex + www)`

**VO:**
The site is Astro. The pages are static HTML. The 3D canvas and controls are React islands that hydrate on the client, and the docs are Markdown rendered with remark-math and KaTeX at build time. Styling is Tailwind 4.

Infrastructure is CDK. It creates an S3 website origin behind CloudFront with an ACM certificate, an HTTPS redirect, and Route 53 aliases for the apex and www. One detail: the CDK stack doesn't deploy the files. Sixty 4K HDRIs make `dist/` too large for `BucketDeployment`'s Lambda. So `deploy.sh` reads the bucket and distribution IDs from the CloudFormation outputs, runs `aws s3 sync`, and invalidates the cache.

---

## 11. Close (9:40–10:00)

**[V]** Return to the cold-open shape. Slowly pull back as Randomize fires a few more times.

**VO:**
To recap: rational speeds give closure, the LCM gives the period, frequency differences give symmetry, and orthogonal planes give the third dimension. The rest is a tube, a physically-based material, and a good sky.

It's open source and MIT licensed. Go break it.

**[OS]** `lucidgeometry.com · github.com/cloudy-native/lucidgeometry.com`

---

## Production notes

- **Fact-check items** (the code and docs disagree, and the script follows the code):
  - The docs list two point caps, 20,000 and 5,000. `path.ts` uses 5,000.
  - The docs give "5 @ 1 + 4 @ −6 → 6 petals". The symmetry argument gives 7. Verify on screen before recording section 3.
  - The docs cite gimbal lock as the reason for quaternions. It doesn't apply here (see section 6). Soften that section if the author prefers.
- **Capture setup:** Desktop Chrome, 1920×1080 canvas, Fullscreen toggle on for hero shots, Gentle Rotation off for code-sync shots.
- **Share URLs for B-roll:** Build them in the app, then click Share. Keep the list in a sheet so shots are reproducible.
