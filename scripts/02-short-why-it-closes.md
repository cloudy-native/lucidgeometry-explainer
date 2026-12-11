# Short 1: Why every Spirograph curve closes

**Format:** 9:16 vertical, about 60 seconds (roughly 150 words)
**Hook:** The loop always closes. Here's the one line of number theory that guarantees it.
**Source:** `src/utils/path.ts`

Conventions: **[V]** is a visual cue, **[OS]** is on-screen text, **VO** is narration. Put on-screen text in the upper third, clear of the platform UI.

---

**[0:00–0:04]**
**[V]** A tube is being drawn live and approaches its own start point. Freeze one frame before contact.
**[OS]** "Why does it ALWAYS close?"
**VO:** Every shape on this site is a closed loop. That isn't luck. It's a GCD and an LCM.

**[0:04–0:15]**
**[V]** Three spinning arrows summing tip-to-tail, shown vertically.
**[OS]** `P(t) = Σ Lᵢ · rot(sᵢ · t)`
**VO:** Each shape is a sum of spinning arms. Every arm's speed is a fraction, n over d.

**[0:15–0:28]**
**[V]** `4/6` animates down to `2/3`. Then one arm's dot completes 2 laps while a clock reads "2π·3".
**[OS]** "Reduce n/d first."
**VO:** Reduce each fraction first. An arm at n over d is back home after 2π times d over |n|, and that always divides 2π times d.

**[0:28–0:42]**
**[V]** Denominators `3`, `7`, `2` collapse into `LCM = 42`. A timeline shows all three arms hitting home at the same tick.
**[OS]** `T = 2π · lcm(d₁, d₂, …)`
**VO:** So run time out to 2π times the LCM of the denominators. Every arm lands on a whole number of turns at the same moment. The curve has no choice but to close.

**[0:42–0:54]**
**[V]** Code snippet: `Math.min(lcm, 512)` and `Math.min(points, 5000)`, with the console warning highlighted.
**[OS]** "Caps: LCM ≤ 512, points ≤ 5,000"
**VO:** Co-prime denominators blow up the LCM fast. The code caps it at 512 and caps the points at 5,000. Past that, it welds the last point to the first and warns you.

**[0:54–1:00]**
**[V]** The finished tube snaps closed with a gold glint. Logo.
**[OS]** `lucidgeometry.com`
**VO:** Rational speeds give you closure, for free.
