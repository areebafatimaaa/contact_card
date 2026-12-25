# Lanyard Member Card

An interactive member card that hangs from a woven fabric lanyard. Grab the card, drag it around and let go: the strap flows like real fabric and the card swings and settles. Press the button on the card to flip it over and see the back.

Built with React, Tailwind CSS and a small hand-written physics engine. There are no animation or physics libraries.

<!-- Add a screenshot or demo GIF here: ![Demo](docs/demo.gif) -->

## Features

- **Flowing strap:** the lanyard is a rope simulation (Verlet integration), so it bends and swings instead of moving as one stiff piece.
- **Fabric texture:** the strap is drawn on a canvas with a twill weave, ribs, a stitched hem and a folded end where it wraps the ring.
- **Metal hook:** an original inline SVG swivel clasp, with gradients for the metallic look. It clips through a punched slot in the card.
- **Draggable card:** grab it anywhere. It follows your pointer with a soft pull and keeps its momentum when you release. Works with mouse and touch.
- **3D flip:** a button on each side turns the card over with a CSS 3D transform.
- **Accessible details:** the flip button is keyboard-focusable and labelled, the hidden side is marked `aria-hidden`, and the flip animation is turned off for people who prefer reduced motion.

## Tech stack

| Part | Tool |
| --- | --- |
| UI | React |
| Styling | Tailwind CSS v4 |
| Build tool | Vite |
| Strap and physics | HTML canvas + custom Verlet rope simulation |
| Hook and icons | Inline SVG |

## Getting started

These steps assume Windows with WSL (Ubuntu). On macOS or native Linux, skip step 1.

### 1. Open WSL

Open the Start menu, search for **Ubuntu** (or run `wsl` in PowerShell). All commands below run in that Ubuntu terminal.

### 2. Install Node.js

You need Node.js 20 or newer. Check whether you already have it:

```bash
node --version
```

This prints the installed version, for example `v22.11.0`. If you get `command not found` or a number below 20, install it with nvm (Node Version Manager, a tool that installs and switches Node versions):

```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.1/install.sh | bash
```

This downloads and runs nvm's install script. Then **close and reopen the terminal** so `nvm` is available, and run:

```bash
nvm install --lts
```

`--lts` installs the Long Term Support release, the stable one. Check again with `node --version`.

### 3. Get the code

```bash
git clone https://github.com/<your-username>/<repo-name>.git
cd <repo-name>
```

`git clone` downloads a copy of the repository. `cd` moves you into the new folder.

### 4. Install dependencies

```bash
npm install
```

`npm install` reads `package.json` and downloads everything the project needs into a `node_modules/` folder. It can take a minute.

### 5. Start the dev server

```bash
npm run dev
```

This starts Vite's development server and prints a local address, usually `http://localhost:5173`. Open that address in your browser (a Windows browser can reach a server running inside WSL). Edits you save appear in the browser straight away. Press `Ctrl+C` in the terminal to stop the server.

### Other commands

```bash
npm run build     # makes an optimised production build in dist/
npm run preview   # serves the production build locally so you can check it
```

## Project structure

```text
src/
├── components/
│   ├── Card.jsx      # the card: front and back faces, punched slot, flip button
│   └── Lanyard.jsx   # strap, hook, physics and dragging; wraps whatever you pass it
├── App.jsx           # puts the card on the lanyard
├── main.jsx          # React entry point
└── index.css         # imports Tailwind
```

## Using the components

`Lanyard` wraps any card. `Card` takes the content for each side:

```jsx
import Card from "./components/Card"
import Lanyard from "./components/Lanyard"

function App() {
  return (
    <main className="min-h-screen bg-stone-100">
      <Lanyard>
        <Card
          front={<h1 className="text-2xl font-semibold">Member card</h1>}
          back={<p>Terms and details go here.</p>}
        />
      </Lanyard>
    </main>
  )
}
```

### Lanyard props

| Prop | Default | What it does |
| --- | --- | --- |
| `strapLength` | `240` | How far the card hangs below the top of the screen, in pixels |
| `strapWidth` | `34` | Width of the strap, in pixels |
| `strapColor` | `"#ecebe4"` | Base colour of the fabric |

### Card size and slot

`CARD_W`, `CARD_H` and `SLOT_Y` are exported from `Card.jsx`. `Lanyard.jsx` reads them, so changing the card size or the slot position there updates the physics too.

### Tuning the feel

Constants at the top of `Lanyard.jsx`:

| Constant | Effect |
| --- | --- |
| `GRAVITY` | Higher means a heavier, faster swing |
| `DAMPING` | Closer to `1` swings for longer; lower settles faster |
| `SEGMENTS` | More segments make the strap smoother but cost more CPU |
| `ITERATIONS` | Higher makes the rope stiffer and less stretchy |

## How it works

1. **Chain of points.** The strap, the ring, the hook and the card are one chain of points joined by fixed-length links. The top point is pinned to the top centre of the screen.
2. **Verlet integration.** Every frame each point moves by its previous velocity plus gravity. Then the links are solved repeatedly to pull the points back to their correct distances. This gives the flowing, springy motion.
3. **Card as a rigid stick.** The card is two heavier points (its slot and its bottom). The line between them sets the card's rotation.
4. **Dragging.** Where you grab the card is remembered. Each step, a soft pull moves that point towards your pointer, and the rest of the chain follows.
5. **Drawing.** The strap is drawn on a canvas as a ribbon along a smooth curve through the rope points. The card and hook are normal DOM elements moved with CSS transforms.

## Assets and licensing

- The hook is an original SVG made for this project. There are no third-party images, fonts or physics libraries in the code.
- Any fonts, images or logos you add to the card content need their own licences.
- If you replace the hook with an AI-generated image, check your image generator's terms for commercial use. Purely AI-generated images may not be protected by copyright in some countries.

## Ideas for later

- Pointer-follow tilt on the card
- A sound or small kick when the card flips
- Different strap patterns (printed text along the strap)
- A second layer of physics for a swivelling hook

## Licence

MIT. See `LICENSE`. (Add a `LICENSE` file, or change this line to the licence you prefer.)
