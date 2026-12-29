# Three landing pages for a taxi service

![Overview of the three pages](media/cover.jpg)

Taxi booking sites look alike: a form, a stock photo of a car, a row of icons. This is a set of three answers to one question: **what if the page was a place, not a template?** All three carry the same content and the same booking form.

**These are design explorations, not a shipped product.** The name, phone number and email are made up, and the form sends nothing.

## The three concepts

| | Concept | Best at | Weakest at |
|---|---|---|---|
| <img src="media/1-the-fleet/desktop-1.jpg" width="300" alt="The fleet"> | **[The fleet](concepts/1-the-fleet/README.md)**<br>Taxis seen from the sky park themselves into your trip. | Explaining the offer at once | Needs WebGL, and the cars are not made for close views |
| <img src="media/2-the-misted-window/desktop-1.jpg" width="300" alt="The misted window"> | **[The misted window](concepts/2-the-misted-window/README.md)**<br>You sit by the window in the rain and write where you want to go on the glass. | Mood | Uses the most battery |
| <img src="media/3-one-white-line/desktop-1.jpg" width="300" alt="One white line"> | **[One white line](concepts/3-one-white-line/README.md)**<br>Every trip starts at your door with a kolam, and one white line draws the whole journey. | Being unlike any other taxi site, and only 0.1 MB | Shows no real car |

## Open them

The pages use JavaScript modules, so they need a local server:

```sh
cd taxi-landing-pages
python3 -m http.server 8000
```

Then open http://localhost:8000.

## What was checked

Contrast, keyboard use, console errors and sideways scroll, in desktop Chromium at desktop and phone sizes. They have not been tested on a real phone, in Safari or in Firefox.

Fonts are under the OFL and three.js is under the MIT licence. The licence files are in each concept's `a` folder.
