# Five ideas for a taxi operator app

![Five phone screens, one for each concept](media/cover.png)

Taxi fleet owners in India run their day from a phone. Two jobs matter most: **take a new booking before someone else does**, and **fix a trip that has no driver**. Most apps for this are the same dashboard: counters, cards and a tab bar.

This is a set of five answers to one question: **what if the app was not a dashboard at all?** Each concept has its own structure, not only its own colours, and each one is a working prototype.

**These are design explorations, not a shipped product.** All names, trips, plates and phone numbers are made up.

## The five concepts

| | Concept | Best at | Weakest at |
|---|---|---|---|
| <img src="media/1-the-gate/1-light.png" width="150" alt="The gate"> | **[The gate](concepts/1-the-gate/README.md)**<br>Trips wait as taxis at a gate. Fix the front one and it drives away. | Showing the problem without words | Slow with 40 trips |
| <img src="media/2-the-day-is-a-road/1-light.png" width="150" alt="The day is a road"> | **[The day is a road](concepts/2-the-day-is-a-road/README.md)**<br>The day is one winding road, and a car with no driver has no colour. | The whole day in one picture | Comparing prices |
| <img src="media/3-the-app-that-talks/1-light.png" width="150" alt="The app that talks"> | **[The app that talks](concepts/3-the-app-that-talks/README.md)**<br>An assistant says one thing in huge words. You tap an answer. | The least to learn, three taps to assign | Repetitive over time |
| <img src="media/4-the-key-board/1-light.png" width="150" alt="The key board"> | **[The key board](concepts/4-the-key-board/README.md)**<br>The office key wall. A key-shaped hole is a trip with no driver. | Many trips and prices at once | A key on a hook can be read two ways |
| <img src="media/5-every-trip-is-a-poster/1-light.png" width="150" alt="Every trip is a poster"> | **[Every trip is a poster](concepts/5-every-trip-is-a-poster/README.md)**<br>Each trip paints its own street poster. Trouble tears it. | Seeing the state of a trip at a glance | Loud for a long shift |

Open [`index.html`](index.html) to see all of them on one page, with a light and dark switch.

## The brief

Every concept had to handle the same three moments, connected in one phone:

1. **Open the app.** 7 trips need attention, 12 new bookings are open.
2. **Take a new booking.** See it, set a price, confirm, get the result.
3. **Fix a trip with no driver.** Find it, pick a driver and car, confirm.

And pass the same three tests:

- **Greyscale test.** Remove all colour and type. If it could be any other dashboard, start again.
- **Memory test.** Someone who saw it for 5 seconds can describe it in one sentence tomorrow.
- **Uncle test.** A 55-year-old fleet owner who uses only WhatsApp and calls can do all three moments without help.

## Limits that shaped the work

- Cheap Android phones, 360 px wide, often in sunlight.
- English and Hindi, and text 1.3 times larger.
- Light mode first. Dark mode is designed, not inverted.
- Every gesture also has a visible button.
- Taking a booking always ends in a deliberate confirm.
- Minimum 12 px text, 48 px touch targets, AA contrast.

## Where the look comes from

Indian matchbox labels, painted trucks, scroll paintings, road milestones, office key walls and film posters. Also games and objects: Papers, Please, Mini Motorways, Playdate and Teenage Engineering. Each case study lists what was taken and where it was used. The artwork is original.

## What came out of it

- A picture can explain a problem faster than a label: an empty seat, a missing key, a torn poster.
- One thing at a time feels calm with 7 trips and slow with 40. Every concept needed a "see all" view.
- Comparing prices is a different job from fixing a trip. Only the key board does it well.
- A strong theme is memorable, but it can feel playful for a tool people use all day. The next round moved to a quieter, more familiar direction and kept the useful interactions.

## What was checked

The prototypes were clicked through in desktop Chrome, in light and dark, and in Hindi. They have not been tested on a real phone or with real operators.

## Run it

No install and no build. Clone the repository and open `index.html`. The pages use Google Fonts, so they need internet for the right type.

To retake the screenshots (Node 22 and Chrome): `node tools/shoot.mjs`

Made with HTML, CSS, SVG and plain JavaScript. The key board objects were rendered in Blender. Prototypes were built with Claude Code.
