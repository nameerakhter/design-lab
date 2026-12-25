# 2. The day is a road

**Your day is one winding road. You stand at a stall called NOW, your trips are cars on it, and a car with no driver is a car with no colour.**

## Screens

| 1. Open the app | 2. Take a booking | 3. Fix a trip |
|---|---|---|
| <img src="../../media/2-the-day-is-a-road/1-light.png" width="250" alt="1. Open the app"> | <img src="../../media/2-the-day-is-a-road/2-light.png" width="250" alt="2. Take a booking"> | <img src="../../media/2-the-day-is-a-road/3-light.png" width="250" alt="3. Fix a trip"> |

### Dark mode

| 1. Open the app | 2. Take a booking | 3. Fix a trip |
|---|---|---|
| <img src="../../media/2-the-day-is-a-road/1-dark.png" width="250" alt="1. Open the app"> | <img src="../../media/2-the-day-is-a-road/2-dark.png" width="250" alt="2. Take a booking"> | <img src="../../media/2-the-day-is-a-road/3-dark.png" width="250" alt="3. Fix a trip"> |

### More states

| The whole day, rolled up | All clear |
|---|---|
| <img src="../../media/2-the-day-is-a-road/states/whole-day.png" width="250" alt="The whole day, rolled up"> | <img src="../../media/2-the-day-is-a-road/states/all-clear.png" width="250" alt="All clear"> |

## How it works

- **Up is later, down is earlier.** The road is time, not a map. Nothing on it claims to be a live location.
- **"No driver" needs no reading.** The car is an empty dashed outline. It works without colour and without words.
- **Two road signs do the work.** "7 trips need you" and "12 new bookings". Each one drives you to the right place, so scrolling is optional.
- **Zoom, not pages.** Tap a car or a person and the camera moves in. "Back to road" is always at the top left.
- **One bend per hour.** A busy hour gets more bends, so cars never overlap. Trips that are fine fold into a count. A trip that needs you is never folded.
- **Quiet hours become a tunnel**, and three or more bookings in one hour wait together at a bus shelter.
- **One story.** Take a booking and the customer gets into your empty car. Then the app asks who will drive it.
- **A rule for the eye.** A black outline means you can touch it. Scenery uses only the ground colour.
- **Dark mode is the same road at night**, with headlights on.

## Motion and haptics

| Event | Motion | Haptic |
|---|---|---|
| Open | The road rolls to NOW in 1.1 s | None |
| Tap a car or person | The camera moves in, 0.75 s | Light tick |
| Accept | Slide the empty car to the customer, or hold a button | Tick at each third, firm tap at the end |
| Assign | The colour snaps into the lines and the car hops | Success |

Reduced motion removes all of it.

## References

| Seen | Taken | Where |
|---|---|---|
| Indian matchbox labels, 1920s to 1940s | Flat inks, thick black line, colour printed slightly off the line | All drawing. The off-line colour is the preview before you assign |
| Milestones in India | Yellow-topped stone | Hour markers |
| Mini Motorways | Thick round road, tiny cars that carry state | The road |
| Alto's Adventure and Odyssey | Hour of day as one colour mood | Ground goes green, mustard, coral, night blue |
| Structured | The day as one vertical line | Hours and bends |
| Phad and Pattachitra scroll painting | A story on a cloth roll | The whole-day view, and side-view cars on a top-view road |

## Building it for real

- Draw each bend as an image, keep only the visible bends mounted, and animate one transform.
- A scaled SVG blurs on a phone, so a zoomed car needs its own sharp drawing that swaps in.
- A screen reader needs the road as an ordered list.

## Weakest point

Comparing. Someone who wants the best price of 12 bookings sees one or two at a time. A list is faster for that.


## Try it

Open [`index.html`](index.html) in a browser. Everything is clickable. Useful links:

- `index.html?moment=1`: open at moment 1, 2 or 3
- `index.html?theme=dark`: dark mode
- `index.html?scene=clear`: all clear; also `busy` and `empty`
- `index.html?day`: the whole day
- `index.html?lang=hi&fs=1.3`: Hindi with larger text

[Back to all five concepts](../../README.md)
