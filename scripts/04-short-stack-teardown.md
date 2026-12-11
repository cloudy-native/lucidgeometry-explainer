# Short 3: 60-second stack teardown

**Format:** 9:16 vertical, about 60 seconds (roughly 160 words, fast read)
**Hook:** A 3D math toy, with no backend and no mesh files.
**Source:** `Canvas.tsx`, `GeometryApp.tsx`, `cdk/`, `deploy.sh`

Conventions: **[V]** is a visual cue, **[OS]** is on-screen text, **VO** is narration.

---

**[0:00–0:04]**
**[V]** A glass knot refracting a nebula HDRI.
**[OS]** "No backend. No mesh files."
**VO:** This is a static site. Here's the whole stack.

**[0:04–0:16]**
**[V]** Stacked layer cards slide in: Astro, React island, Three.js.
**[OS]** `Astro · React islands · Three.js · Tailwind 4`
**VO:** Astro ships static HTML. The canvas and controls are React islands that hydrate on load. The docs' math is KaTeX, rendered at build time.

**[0:16–0:30]**
**[V]** Points become a Catmull-Rom curve, which becomes a TubeGeometry wireframe and then a shaded tube.
**[OS]** `5k points → CatmullRomCurve3 → TubeGeometry(2N, r, 8, closed)`
**VO:** Up to 5,000 points from a sum of rotating vectors go through a closed Catmull-Rom spline and are swept into a tube. The tube is rescaled to 10 units, so thickness is shape-independent.

**[0:30–0:42]**
**[V]** The material swaps from Diamond to Ruby to Gold, with labels for IOR, transmission, and metalness.
**[OS]** `MeshPhysicalMaterial · IOR 2.418 · RGBELoader HDRI · ACES`
**VO:** Physical materials use real refraction indices, with diamond at 2.418. HDRI environments do the lighting, with ACES filmic tone mapping.

**[0:42–0:50]**
**[V]** Click Share, paste the URL, and zoom in on `?config=eyJzZWdt…`.
**[OS]** "The URL is the database."
**VO:** Share is base64 JSON in a query string. There's no server.

**[0:50–1:00]**
**[V]** Diagram: `s3 sync → S3 → CloudFront → Route 53`.
**[OS]** "CDK for infra. aws s3 sync for files."
**VO:** CDK provisions S3, CloudFront, and the certificate. Sixty 4K HDRIs are too big for BucketDeployment, so a shell script syncs the files and invalidates the cache.
**[OS]** `github.com/cloudy-native/lucidgeometry.com`
