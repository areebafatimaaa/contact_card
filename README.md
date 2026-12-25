# Contact card

A digital contact card made for phones. Tap an NFC tag and it opens in the browser as an ID card hanging from a lanyard. You can drag it, swing it and flip it over.

## Live demo

<!-- TODO: replace both copies of YOUR-DEMO-URL below with the deployed address -->
**[YOUR-DEMO-URL][(https://areebassocials.vercel.app/)]**

It works on a computer too, but it's best on a phone.

## What's on the card

- **Front:** portrait, name, occupation and a barcode-style "tap to see more" button that flips the card
- **Back:** a greeting that appears letter by letter, a short intro, and links to email, LinkedIn and GitHub

The lanyard swings in when the page opens, and you can drag the card around. If your device is set to reduce motion, the swing-in, flip and letter animations are skipped.

## Built with

- [React](https://react.dev)
- [Vite](https://vite.dev)
- [Tailwind CSS v4](https://tailwindcss.com)
- Canvas and a small hand-written physics simulation for the lanyard, with no physics library
- [Shadows Into Light](https://fonts.google.com/specimen/Shadows+Into+Light) for the handwritten text

## Run it locally

You'll need [Node.js](https://nodejs.org) installed.

```bash
npm install
npm run dev
```

To try it on your phone, connect the phone to the same Wi-Fi, run the command below and open the "Network" address it prints:

```bash
npm run dev -- --host
```

To make a production build, run `npm run build`. The output goes in `dist/`.

## Project structure

```
public/
  avatar.png        card portrait (see the artwork disclaimer)
  favicon.svg
src/
  App.jsx           puts the card on the lanyard
  main.jsx          entry point
  index.css         Tailwind, grid background, fonts and letter animation
  components/
    Card.jsx        two-sided card, flip buttons and size settings
    Front.jsx       portrait, name and occupation
    Back.jsx        greeting, intro and links
    Icons.jsx       email and arrow icons
    Lanyard.jsx     strap, metal clip, physics and dragging
```

To make it your own, edit the text and links in `Front.jsx` and `Back.jsx`, and replace `public/avatar.png` with your own picture.

## Artwork disclaimer

**Please don't take the portrait.** It was drawn by someone I know, and it's here only as part of my card.

The artwork (`public/avatar.png` and any other copy or edited version of it) is © the artist, all rights reserved. Please don't copy, repost, edit, redistribute or use it anywhere else without written permission.

Being able to see or download the image here doesn't give you a license to use it. If a license is ever added for this project's code, it won't cover the artwork. If you fork the project, please swap in your own picture.
