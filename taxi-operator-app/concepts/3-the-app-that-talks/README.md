# 3. The app that talks

**The phone is the face of Munshi ji, an assistant with big glasses and a moustache. He says one thing in huge words and gives you the answers to tap.**

## Screens

| 1. Open the app | 2. Take a booking | 3. Fix a trip |
|---|---|---|
| <img src="../../media/3-the-app-that-talks/1-light.png" width="250" alt="1. Open the app"> | <img src="../../media/3-the-app-that-talks/2-light.png" width="250" alt="2. Take a booking"> | <img src="../../media/3-the-app-that-talks/3-light.png" width="250" alt="3. Fix a trip"> |

### Dark mode

| 1. Open the app | 2. Take a booking | 3. Fix a trip |
|---|---|---|
| <img src="../../media/3-the-app-that-talks/1-dark.png" width="250" alt="1. Open the app"> | <img src="../../media/3-the-app-that-talks/2-dark.png" width="250" alt="2. Take a booking"> | <img src="../../media/3-the-app-that-talks/3-dark.png" width="250" alt="3. Fix a trip"> |

### More states

| The moustache droops as you lower the price | Final confirm | Booking won |
|---|---|---|
| <img src="../../media/3-the-app-that-talks/states/price-droops.png" width="250" alt="The moustache droops as you lower the price"> | <img src="../../media/3-the-app-that-talks/states/accept.png" width="250" alt="Final confirm"> | <img src="../../media/3-the-app-that-talks/states/won.png" width="250" alt="Booking won"> |

| Someone else was faster | 40 trips, one line each | All clear is a wink |
|---|---|---|
| <img src="../../media/3-the-app-that-talks/states/too-late.png" width="250" alt="Someone else was faster"> | <img src="../../media/3-the-app-that-talks/states/all-40.png" width="250" alt="40 trips, one line each"> | <img src="../../media/3-the-app-that-talks/states/all-clear.png" width="250" alt="All clear is a wink"> |

## How it works

- **The glasses show what is waiting.** Left lens: trips to fix. Right lens: new bookings. A lens closes when its number is 0, so "all clear" is a wink.
- **The sentence is the screen.** One fact and one question. The text grows until it fills the space.
- **White words can be changed.** Tap the driver, the vehicle, the price or the trip inside the sentence.
- **The moustache is the divider and the mood.** Above it he speaks, below it you answer. It rises on good news and droops as you lower your price.
- **Colour is the topic.** Yellow home, orange trip to fix, blue booking, green done, pink all clear. The words always say the same thing.
- **Three taps to give a trip a driver:** Find a driver, Ramesh, Yes.
- **"Read it out"** speaks the sentence with the phone's own voice, for people who read slowly.

## Motion, haptics and sound

- Words arrive one by one, all within 0.6 s. The answers work at once, so nobody waits for the animation.
- The moustache is one path between three drawn poses, moved by a spring.
- Lowering the price gives a light tick for every ₹10. Accepting ticks at each third, then gives a firm buzz.
- With reduced motion, words and poses change at once.

## References

| Seen | Taken | Where |
|---|---|---|
| Pentagram work page | The filter is a sentence | White words you can change |
| CARROT Weather | One dry line of character next to real data | The voice |
| Indian matchbox labels | Flat yellow, red, blue and black, one bold figure | Full-colour face, print-cut lines in the moustache |
| Rozha One type specimen | Fat, sharp letters with real Devanagari | All sentences, English and Hindi |
| Big Type | Letters grow until they fill the frame | Sentence size |
| Playdate | One object, one colour, short honest sentences | Layout and copy length |

## Building it for real

- React Native cannot put a padded tile inside running text. The sentence must be a wrapping row of word views with its own size fitting.
- Hindi word order is different, so every sentence needs its own Hindi template, not a translation of the English one.
- Real addresses are long. The sentence needs a short place name, with the full address in the small line.

## Weakest point

He gets repetitive. On day 30, someone with 40 trips may live in the one-line list, and then Munshi ji is only a header.


## Try it

Open [`index.html`](index.html) in a browser. Everything is clickable. Useful links:

- `index.html?moment=1`: open at moment 1, 2 or 3
- `index.html?theme=dark`: dark mode
- `index.html?lang=hi`: Hindi
- `index.html?moment=2&result=lost`: lose the booking

[Back to all five concepts](../../README.md)
