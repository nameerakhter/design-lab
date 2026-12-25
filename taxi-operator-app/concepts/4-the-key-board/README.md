# 4. The key board

**The office key wall is the app. A tag is a trip, a key is a driver with their car, and a key-shaped hole is a trip nobody is driving.**

## Screens

| 1. Open the app | 2. Take a booking | 3. Fix a trip |
|---|---|---|
| <img src="../../media/4-the-key-board/1-light.png" width="250" alt="1. Open the app"> | <img src="../../media/4-the-key-board/2-light.png" width="250" alt="2. Take a booking"> | <img src="../../media/4-the-key-board/3-light.png" width="250" alt="3. Fix a trip"> |

### Dark mode

| 1. Open the app | 2. Take a booking | 3. Fix a trip |
|---|---|---|
| <img src="../../media/4-the-key-board/1-dark.png" width="250" alt="1. Open the app"> | <img src="../../media/4-the-key-board/2-dark.png" width="250" alt="2. Take a booking"> | <img src="../../media/4-the-key-board/3-dark.png" width="250" alt="3. Fix a trip"> |

### More states

| Set your price with the knob | Slide the tag to the hook to accept | Check before you give the key |
|---|---|---|
| <img src="../../media/4-the-key-board/states/2-price.png" width="250" alt="Set your price with the knob"> | <img src="../../media/4-the-key-board/states/2-confirm.png" width="250" alt="Slide the tag to the hook to accept"> | <img src="../../media/4-the-key-board/states/3-confirm.png" width="250" alt="Check before you give the key"> |

| All 40 trips on one screen | A bad day: 15 problems | All clear |
|---|---|---|
| <img src="../../media/4-the-key-board/states/all-40.png" width="250" alt="All 40 trips on one screen"> | <img src="../../media/4-the-key-board/states/bad-day.png" width="250" alt="A bad day: 15 problems"> | <img src="../../media/4-the-key-board/states/all-clear.png" width="250" alt="All clear"> |

## How it works

- **A missing key needs no reading.** A red tag with a hole means no driver. The label says it too.
- **The fix is the picture.** Put a key in the hole.
- **Drivers become objects you know.** Each driver keeps one key shape and colour. "The pink square is Suresh."
- **Three places, no tab bar.** The wall (your trips), the counter (new bookings) and the drawer (everything else).
- **Distance means urgency.** Trips that need you hang in front, large. The rest hang far back, small. As problems clear, the far keys come forward.
- **Prices sit side by side.** About six booking tags are visible at once. The tag shape is the trip type: pointed for one way, round for a round trip, square for a rental.
- **The price knob stops hard at the fare**, because the price can never go above it. Buttons and typing do the same job.
- **Everything works with taps.** Lifting, sliding and turning are extras.

## Motion and haptics

| Event | Motion | Android haptic |
|---|---|---|
| Pick up a key or tag | Lifts, grows 12%, tilts with speed | Virtual key |
| Knob notch (₹10) | The pointer turns 12°, the drums roll | Clock tick |
| Knob at the fare | Stops dead, the tag shakes | Long press |
| Key on the hook | Drops, swings about 1 s, settles | Confirm, with a small key sound |
| Booking lost | The string lets go, the tag falls away | Reject |
| Brush the wall | Keys swing one by one | Clock tick |

Reduced motion: no swing, instant changes.

## References

| Seen | Taken | Where |
|---|---|---|
| Playdate | One friendly object in one solid colour | Keys, tags, knob |
| Teenage Engineering Pocket Operators | A wall of hanging units, each a character | The wall and rails |
| !Boring apps | A daily tool made like a game: 3D, physics, haptics | Swing, clack, knob |
| Areaware glass stoppers | Simple silhouettes that you can tell apart at once | Six key shapes |
| Indian matchbox labels | Flat, loud colour | Red, marigold, pink and blue on green |
| Old taximeters | Number drums in a dark window | Price display |

The two-tone painted wall comes from Indian offices, and the outlines from workshop tool boards.

## Building it for real

- The objects are 53 Blender renders, about 440 KB with shadows. Only position, angle and size animate, which suits cheap phones.
- Lifting a key out of a scrolling tray needs careful gesture rules: up lifts, sideways scrolls.
- A screen reader needs each hook as one sentence: "17:45 Airport. No driver."

## Weakest point

In a real office, a key on the hook means the car is still here. In this app it means the trip has a driver. Some owners will read it the other way at first, and the words under each trip carry that risk. Shape and colour also give only 36 different keys.


## Try it

Open [`index.html`](index.html) in a browser. Everything is clickable. Useful links:

- `index.html?moment=1`: open at moment 1, 2 or 3; also `clear` and `busy`
- `index.html?theme=dark`: dark mode
- `index.html?lang=hi`: Hindi
- `index.html?fs=1.3`: larger text

[Back to all five concepts](../../README.md)
