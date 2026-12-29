# 2. The misted window

**You sit by the window in the rain and write where you want to go on the glass.**

![First screen](../../media/2-the-misted-window/desktop-1.jpg)

**Idea.** The page is the side window of a taxi on a rainy evening. Headlines, codes and numbers are written with a finger in the mist, and water runs down from the letters. A hand wipes a patch, and behind it are the wet road and the lights. When you scroll, the glass moves and the world outside stays. At the end the glass stops: clear morning, the sea, and the phone number.

**You can touch it.** The pointer wipes the glass, and it mists over again. A drop place or a popular trip changes what is outside. "Breathe on the glass" starts it again. Rain sound is off until asked.

**References.** mont-fort.com (weather carries the page), davidwhyte.com/experience (mist and calm dark text), 100yearsmonet.com (light, not things).

**Technique.** WebGL2, no library. Outside scene, then a camera blur, then a glass shader with mist, drops and lamps. Mist and writing are masks drawn on canvas. Palms and towns are our own renders. The sea and sky are drawn by the shader. Type: Kalam, Caveat Brush, Figtree (all OFL).

**Load.** 0.5 MB, nothing from outside.

**Measured here.** Text on the glass reaches AA at 1440 and 360, checked at 20 scroll positions. The script also reports text that is half under the fixed window frame while it scrolls by; that is normal for a fixed bar. No sideways scroll at 360, no console errors. Main thread 9.5 ms per frame on desktop, 4.6 ms at phone size: the highest of the three.

**Weakest point.** Rain is a mood, not a promise: some people want a sunny trip. It also draws all the time, so it uses the most battery.

**Not checked.** Real phones, Safari, Firefox, screen readers and the true frame rate.

## More screens

| | |
|---|---|
| ![](../../media/2-the-misted-window/desktop-2.jpg) | ![](../../media/2-the-misted-window/desktop-3.jpg) |
| ![](../../media/2-the-misted-window/desktop-4.jpg) | ![](../../media/2-the-misted-window/desktop-5.jpg) |

<p><img src="../../media/2-the-misted-window/phone-1.jpg" width="200" alt="Phone screen 1"> <img src="../../media/2-the-misted-window/phone-2.jpg" width="200" alt="Phone screen 2"> <img src="../../media/2-the-misted-window/phone-3.jpg" width="200" alt="Phone screen 3"> <img src="../../media/2-the-misted-window/phone-4.jpg" width="200" alt="Phone screen 4"></p>
