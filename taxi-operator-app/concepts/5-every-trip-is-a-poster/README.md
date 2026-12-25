# 5. Every trip is a poster

**Your day is a street wall. Each trip is a loud painted poster made from its own data. Trouble tears the poster. Fixing it stamps it and drains it to one quiet ink.**

## Screens

| 1. Open the app | 2. Take a booking | 3. Fix a trip |
|---|---|---|
| <img src="../../media/5-every-trip-is-a-poster/1-light.png" width="250" alt="1. Open the app"> | <img src="../../media/5-every-trip-is-a-poster/2-light.png" width="250" alt="2. Take a booking"> | <img src="../../media/5-every-trip-is-a-poster/3-light.png" width="250" alt="3. Fix a trip"> |

### Dark mode

| 1. Open the app | 2. Take a booking | 3. Fix a trip |
|---|---|---|
| <img src="../../media/5-every-trip-is-a-poster/1-dark.png" width="250" alt="1. Open the app"> | <img src="../../media/5-every-trip-is-a-poster/2-dark.png" width="250" alt="2. Take a booking"> | <img src="../../media/5-every-trip-is-a-poster/3-dark.png" width="250" alt="3. Fix a trip"> |

### More states

| Booking taken: stamped and drained | Driver found: the hole is filled |
|---|---|
| <img src="../../media/5-every-trip-is-a-poster/states/2-done.png" width="250" alt="Booking taken: stamped and drained"> | <img src="../../media/5-every-trip-is-a-poster/states/3-done.png" width="250" alt="Driver found: the hole is filled"> |

| Find: the whole wall | All clear: a bare wall |
|---|---|
| <img src="../../media/5-every-trip-is-a-poster/states/wall.png" width="250" alt="Find: the whole wall"> | <img src="../../media/5-every-trip-is-a-poster/states/all-clear.png" width="250" alt="All clear: a bare wall"> |

## How it works

- **One poster, one message, one yellow button.**
- **You see the problem before you read it.** A torn-out driver, a car on bricks, a ripped road, a suitcase alone.
- **Full colour means "needs you". One ink means "fine".** The app gets quieter as you work.
- **A city always has the same picture, colour and lettering.** After a week, Nashik is "the grapes".
- **Two piles:** trips to fix, and new bookings. Flick a poster left or right, or use the arrows.
- **Find** opens all 40 trips as small labels, and "Plain list" turns the art off.

## The generator

No artist and no AI per trip. The poster is built from the trip's data:

| Trip data | What it controls |
|---|---|
| Destination | Ground colour, lettering, picture and layout. 17 places are drawn |
| Unknown place | A hash of the name picks all four, and the picture is a rosette with petals from the length of the name |
| Pickup time | Height of the sun from 5 am to 8 pm. After that: dark print, moon and stars |
| Distance | Number of sun rays |
| Trip type | Border: arrows (one way), rings (round), dots (local), stripes (airport) |
| Car type | One of 4 drawn vehicles |
| Fare | Price plate. It repaints live while you change your price |
| Problem | No driver: hole. Not left: bricks. Not reached: rip. No customer: suitcase |

The art changes, but the reading order never does: from, city, picture, message, time, button. Red and torn paper are only for trouble. 400 made-up place names gave no broken poster.

## Motion and haptics

| Event | Motion | Haptic |
|---|---|---|
| Flick | The poster swings away in 300 ms, the next one is already under it | Light tick |
| Driver picked | Their label flies into the hole | Medium tap |
| Accept | The stamp drops in 380 ms, then the colour washes out in 560 ms | One heavy thud |
| Booking lost | A "GONE" strip, no stamp | Double buzz |

Nothing loops or blinks. With reduced motion, use a simple fade.

## References

| Seen | Taken | Where |
|---|---|---|
| 24 Indian matchbox labels, 1920s to 1940s | One big object, flat inks, black base block | The whole poster |
| Painted truck tailgates | Border bands and shaded two-tone letters | Frames and city names |
| "Alam Ara" (1931) and "Aanchal" (1960) film posters | The title is a picture, the slant adds energy | The slash layout |
| La Jolla Playhouse identity, Pentagram | One fixed system, endless posters | The generator rules |
| (Not Boring) Weather | One giant object instead of a dashboard | The opening screen |
| Rozha One | Display type with matching Hindi | City lettering |

## Building it for real

- A poster has about 390 SVG nodes. Draw it once, keep it as a bitmap, and move only the bitmap.
- The colour wash needs a circular mask, with a 200 ms fade as the fallback.
- Every new city picture needs a person to draw it. The rosette covers the rest.

## Weakest point

It is slow for comparing, because one poster shows one price. It is also loud for an eight-hour shift.


## Try it

Open [`index.html`](index.html) in a browser. Everything is clickable. Useful links:

- `index.html?moment=1`: open at moment 1, 2 or 3
- `index.html?theme=dark`: dark mode
- `index.html?lang=hi`: Hindi
- `index.html?large`: larger text
- `index.html?narrow`: small phone

[Back to all five concepts](../../README.md)
