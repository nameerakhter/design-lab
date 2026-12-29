# 1. The fleet

**Taxis seen from the sky park themselves into your trip.**

![First screen](../../media/1-the-fleet/desktop-1.jpg)

**Idea.** The page is one long parking lot. All text is paint on the asphalt, and about 300 real 3D taxis drive in and write what the text says: "30%", an arrow, a plane, a clock that shows the chosen time, 15%, 10%, a road, an equals sign, 24. For popular trips one car stands for about Rs.300, so a long row is a dear trip. At the end it is night and the lamps go on.

**You can touch it.** Cars move away from the pointer. "Fly lower" tilts the drone. The horn is off until asked. A click on a trip type parks the cars again.

**References.** terminal-industries.com (work seen from above), messenger.abeto.co (things become the headline), landonorris.com (one loud colour carries a long page).

**Technique.** three.js 0.180 (MIT), WebGL. Four car models, our own, baked to one picture and painted in the shader. Page pixels and metres share one scale, so cars and HTML line up. Shapes are SVG paths turned into parking places. Type: Sofia Sans Extra Condensed and Semi Condensed (OFL).

**Load.** 1.4 MB on desktop, 1.2 MB on a phone, nothing from outside. three.js is 0.7 MB of it before compression.

**Measured here.** Contrast AA at 20 scroll positions at 1440 and 360. No text covered, no sideways scroll at 360, no console errors. Main thread 1.9 ms per frame on desktop, 1.4 ms at phone size.

**Weakest point.** Without WebGL the shapes are missing, so each needs a still picture. The cars are models for a view from above, not for a close look.

**Not checked.** Real phones, Safari, Firefox, screen readers and the true frame rate.

## More screens

| | |
|---|---|
| ![](../../media/1-the-fleet/desktop-2.jpg) | ![](../../media/1-the-fleet/desktop-3.jpg) |
| ![](../../media/1-the-fleet/desktop-4.jpg) | ![](../../media/1-the-fleet/desktop-5.jpg) |

<p><img src="../../media/1-the-fleet/phone-1.jpg" width="200" alt="Phone screen 1"> <img src="../../media/1-the-fleet/phone-2.jpg" width="200" alt="Phone screen 2"> <img src="../../media/1-the-fleet/phone-3.jpg" width="200" alt="Phone screen 3"> <img src="../../media/1-the-fleet/phone-4.jpg" width="200" alt="Phone screen 4"></p>
