# 1. The gate

**Your trips wait as taxis at a gate. Fix the one in front, the gate lifts, it drives away, and the next taxi rolls up.**

## Screens

| 1. Open the app | 2. Take a booking | 3. Fix a trip |
|---|---|---|
| <img src="../../media/1-the-gate/1-light.png" width="250" alt="1. Open the app"> | <img src="../../media/1-the-gate/2-light.png" width="250" alt="2. Take a booking"> | <img src="../../media/1-the-gate/3-light.png" width="250" alt="3. Fix a trip"> |

### Dark mode

| 1. Open the app | 2. Take a booking | 3. Fix a trip |
|---|---|---|
| <img src="../../media/1-the-gate/1-dark.png" width="250" alt="1. Open the app"> | <img src="../../media/1-the-gate/2-dark.png" width="250" alt="2. Take a booking"> | <img src="../../media/1-the-gate/3-dark.png" width="250" alt="3. Fix a trip"> |

## How it works

- **The taxi shows the problem.** No driver: the driver's seat is a dashed "?" and the number plate says NO CAR. Customer not in the car: the back seat is a "?".
- **The gate arm is the one big action.** "Choose a driver", "Accept ₹4,200", "Assign Ramesh". When the job is done, the arm lifts.
- **The queue is the pile of work.** Seven taxis on the road means seven trips to fix. The number is also written.
- **New bookings use the same gate.** People stand in line, each holding a board with the fare.
- **The two meet.** An accepted booking becomes a taxi with an empty driver's seat, at the front of your queue.
- **All clear.** The gate is open, the road is empty, and a street dog sleeps on it.
- **The sky has a meaning.** Tomato: pickup is close or late. Turquoise: there is time. Blue: new booking. Yellow: clear. The words always say the same thing.

## The two hard questions

**How do I see everything?** "See all 7" is always on screen. The view rises above the road and shows every taxi in order, with its problem, route and time. Tap one and it comes to the front.

**How do I skip a trip I cannot fix now?** "Not now", or push the taxi sideways. If there is time, it parks on the side and comes back 30 minutes before pickup. If the pickup is close or late it cannot be hidden, so it goes to the back of the line. "Road is clear" never shows while a taxi is parked.

## Motion, haptics and sound

| Event | Motion | Haptic |
|---|---|---|
| Trip fixed | The arm lifts in 0.4 s, the taxi drives at you and off the bottom in 0.8 s, the queue moves up | Rolling buzz |
| Driver picked | The driver flies from the tile into the seat, then the plate is typed in | Heavy thud |
| Price step | The customer turns the board over | Light tick |
| Booking lost | A stamp lands on the board | Double buzz |

The optional sound is a two-note horn when a taxi leaves. It is off by default. Reduced motion is respected.

## References

| Seen | Taken | Where |
|---|---|---|
| Papers, Please | A booth: one case at a time, the line waits behind | The whole structure |
| Tamil "Indian Cat" matchbox label, 1940s | Sun rays, navy as the black, few inks | Sky, outlines, ground |
| "Ashrafi" and "Anil" matchbox labels | Flat tomato with cream lettering, thick frames | Urgent sky, boards, buttons |
| "Horn OK Please" truck boards | Painted letters with a hard offset shadow | Headlines |
| Premier Padmini | Round lamps, wide grille, chrome bumper | The taxi |
| Playdate | One object fills the view and has character | One big taxi, not a card |
| Mini Motorways | Roads and cars from above | "See all" view |

## Building it for real

- The taxi and people are SVG. Draw them once, then move them as cached images. Animate only transform and opacity.
- Draw at most 8 taxis or people. The rest are only a number.
- A screen reader must read the front trip as one sentence and skip the queue behind it.

## Weakest point

It is slow for an expert with many trips. With 7 it feels great. With 40, or when comparing 12 fares, people will live in "See all", and that is a list.


## Try it

Open [`index.html`](index.html) in a browser. Everything is clickable. Useful links:

- `index.html?moment=1`: open at moment 1, 2 or 3
- `index.html?theme=dark`: dark mode
- `index.html?lang=hi`: Hindi
- `index.html?font=1.3`: larger text
- `index.html?w=360`: small phone
- `index.html?grey`: greyscale test

[Back to all five concepts](../../README.md)
