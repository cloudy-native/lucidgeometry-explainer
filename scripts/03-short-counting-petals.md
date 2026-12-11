# Short 2: Count the petals before you draw

**Format:** 9:16 vertical, about 60 seconds (roughly 150 words)
**Hook:** You can predict a Spirograph's symmetry with one subtraction.
**Source:** `/docs`, plus the complex-exponential form of the path

Conventions: **[V]** is a visual cue, **[OS]** is on-screen text, **VO** is narration.

---

**[0:00–0:05]**
**[V]** A 7-lobed planar rose spins in gold, viewed top-down.
**[OS]** "Why 7?"
**VO:** Speeds 1 and minus 6. Seven lobes. Here's why.

**[0:05–0:18]**
**[V]** The XY plane relabels as the complex plane ℂ.
**[OS]** `z(t) = a·e^(i·1·t) + b·e^(−i·6·t)`
**VO:** Put both arms on the Z axis, and the plane becomes the complex numbers. The curve is just two complex exponentials.

**[0:18–0:35]**
**[V]** Shift t by 2π/7. Show both terms gaining the same factor e^(2πi/7), and the curve rotating onto itself.
**[OS]** `t → t + 2π/7  ⇒  z → e^(2πi/7)·z`
**VO:** Shift time by 2π over 7. The first term rotates by 2π over 7. The second rotates by minus 12π over 7, which is the same angle mod 2π. The whole curve turns rigidly onto itself. That's seven-fold symmetry.

**[0:35–0:48]**
**[V]** A quick grid of three shapes, each labelled with its speeds and fold count.
**[OS]**
```
k = |a − b|
 1, −2 → 3   (deltoid-like)
 1, −3 → 4   (astroid-like)
 1,  4 → 3   (epitrochoid)
```
**VO:** In general, the symmetry is the absolute difference of the speeds. When the signs are opposite, the arm rolls inside and you get stars and roses. When the signs match, it rolls outside and you get loops.

**[0:48–1:00]**
**[V]** Add an X-axis arm. The rose lifts into 3D and twists into a knot.
**[OS]** "Now mix axes."
**VO:** That's flat Spirograph. Put an arm on another axis, and the symmetry is no longer confined to the plane.
**[OS]** `lucidgeometry.com`
