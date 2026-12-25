# SHH
## A Portfolio Told by a Bedroom While Its Owner Sleeps

```text
███████╗██╗  ██╗██╗  ██╗
██╔════╝██║  ██║██║  ██║
███████╗███████║███████║
╚════██║██╔══██║██╔══██║
███████║██║  ██║██║  ██║
╚══════╝╚═╝  ╚═╝╚═╝  ╚═╝
```

[![Live Demo](https://img.shields.io/badge/Demo-Live_on_Vercel-success?style=flat&logo=vercel)](https://shh-takshak.vercel.app)
[![Node.js](https://img.shields.io/badge/Node.js-24+-5FA04E.svg?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-7.1-3178C6.svg?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8.4-646CFF.svg?logo=vite&logoColor=white)](https://vite.dev/)
[![WebGL2](https://img.shields.io/badge/Room-WebGL2-990000.svg?logo=webgl&logoColor=white)](src/stage.ts)
[![Web Audio](https://img.shields.io/badge/Sounds-Web_Audio-2340C9.svg)](src/foley.ts)
[![UI framework](https://img.shields.io/badge/UI_framework-none-2340C9.svg)](#tech-stack)
[![Tests](https://img.shields.io/badge/Tests-5_Passing-brightgreen.svg)](#automated-testing)

> [!IMPORTANT]
> **CREATIVE FRONT-END & UI/UX SHOWCASE**<br>
> **Shh** is the portfolio of Takshak Singhania. It's the middle of the night and he's asleep, so his room does the
> portfolio for him. Your pointer is a torch: wherever it goes, **white pen on blue turns into watercolour** and the
> furniture wakes up and talks about him. Play the guitar he never learned and **he wakes up**. There are no
> illustrations, photos, icon packs or sound recordings on the page. Every line is drawn in code, and every sound is
> worked out in code.
>
> 🌐 **Live Demo**: [https://shh-takshak.vercel.app](https://shh-takshak.vercel.app)

<p align="center">
  <img src="docs/screenshots/opening.webp" alt="A bedroom at night in white pen on blue, with SHH in giant letters on the wall. A torch turns it into watercolour. The view runs past the wall of posters and the guitar, then it is morning: two pieces fall off the wall, SHH becomes HI, and Takshak sits up in bed and waves." width="100%">
  <br>
  <sub><b>From SHH to HI.</b> The word on the wall is made of planks. In the morning a few of them fall off, and the rest say hello.</sub>
</p>

---

## Table of Contents

- [Overview](#overview)
- [Visual Showcase](#visual-showcase)
  - [The Night](#the-night)
  - [The Morning](#the-morning)
  - [On a Phone](#on-a-phone)
- [Design System](#design-system)
  - [1. Colour](#1-colour)
  - [2. Type](#2-type)
  - [3. Motion](#3-motion)
  - [4. Sound](#4-sound)
  - [5. Voice](#5-voice)
  - [6. Accessibility & Responsiveness](#6-accessibility--responsiveness)
- [How It Is Drawn](#how-it-is-drawn)
- [System Architecture](#system-architecture)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Local Development & Setup](#local-development--setup)
- [Deployment](#deployment)
- [Automated Testing](#automated-testing)
- [Limitations](#limitations)
- [License & Authorship](#license--authorship)

---

## Overview

Most portfolios are the owner talking about themselves. In **Shh** the owner is asleep, and that decides everything else:

- **The room does the talking**: the pillow introduces him, the computer complains about his 41 tabs, and the bin has
  eaten the five portfolios he made before this one.
- **Scrolling is a night**: a small monitor watches the bed while its clock runs from 03:12 to 07:00.
- **Light is the interface**: the torch shows what can be touched, and whatever it finds opens its eyes.
- **Skills are shown, not listed**: a button has to be dragged to the exact middle, the film posters are for
  real projects, and a bookworm sums up CSS as a manga that is thirty-four volumes long.
- **The visitor ends the story**: playing the guitar wakes him, or he can be woken straight away from the top corner.
- **The room is a loop**: its last wall is its first one, so the story ends where it began, in daylight.

---

## Visual Showcase

### The Night

<p align="center">
  <img src="docs/screenshots/night.webp" alt="The whole bedroom in white pen on blue. A torch lights two of the giant letters, which turn gold and pink where the light falls." width="100%">
  <br>
  <sub><b>03:12.</b> The torch colours in whatever it touches. The lump under the quilt is Takshak.</sub>
</p>

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/screenshots/computer.webp" alt="A tired computer with bags under its eyes, showing a button slightly off centre" width="100%">
      <br><sub><b>The computer.</b> One button isn't quite in the middle, and it can't sleep. Drag it there, or use the arrow keys.</sub>
    </td>
    <td width="50%" valign="top">
      <img src="docs/screenshots/bin.webp" alt="A grinning green bin that has just thrown up an old poster of tiny people carrying the word EASY" width="100%">
      <br><sub><b>The bin.</b> It coughs up the five earlier portfolios, one at a time. They were all real.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/screenshots/wall.webp" alt="Three hand-drawn film posters for Rickety, Routewise and Sentosa under a string of lights" width="100%">
      <br><sub><b>The wall.</b> Three projects as film posters, with links to the live sites beside them.</sub>
    </td>
    <td width="50%" valign="top">
      <img src="docs/screenshots/shelf.webp" alt="A bookshelf of manga series called CSS, TYPE, REACT, GL and A11Y with a bookworm living in the gap" width="100%">
      <br><sub><b>The shelf.</b> Skills as long-running manga, with a bookworm who spoils the plots.</sub>
    </td>
  </tr>
</table>

<p align="center">
  <img src="docs/screenshots/guitar.webp" alt="A large acoustic guitar with long eyelashes, looking at the visitor" width="85%">
  <br>
  <sub><b>The guitar.</b> Six strings to brush with the pointer or a finger. Every brush across them is the next chord of the song, so it always sounds like one.</sub>
</p>

### The Morning

<p align="center">
  <img src="docs/screenshots/morning.webp" alt="The same bedroom in full watercolour. The wall says HI, the sun is up, and Takshak sits in bed with curly hair, glasses and a checked shirt, waving." width="100%">
  <br>
  <sub><b>07:00.</b> He's up. The furniture pretends it never said a word.</sub>
</p>

### On a Phone

<table>
  <tr>
    <td width="33%" valign="top">
      <img src="docs/screenshots/phone-night.webp" alt="Phone screen with SHH above the bed at night" width="100%">
      <br><sub><b>Same room, new angle.</b> The camera reframes every stop for a tall screen.</sub>
    </td>
    <td width="33%" valign="top">
      <img src="docs/screenshots/phone-shelf.webp" alt="Phone screen with the bookshelf above the bookworm's words" width="100%">
      <br><sub><b>Drawing above, words below.</b> The words and buttons stay within reach of a thumb.</sub>
    </td>
    <td width="33%" valign="top">
      <img src="docs/screenshots/phone-morning.webp" alt="Phone screen with HI on the wall and Takshak waving from bed" width="100%">
      <br><sub><b>Good morning.</b> HI moves over to make room for him.</sub>
    </td>
  </tr>
</table>

---

## Design System

### 1. Colour

Two flat colours carry the interface, and swap places when the sun comes up. Everything else is paint.

| Role | Value | At night | In the morning |
|---|---|---|---|
| **Ballpoint** | ![#2340C9](https://img.shields.io/badge/%232340C9-2340C9?style=flat-square) | The dark | Lines, text and buttons |
| **Paper** | ![#F8F8F5](https://img.shields.io/badge/%23F8F8F5-F8F8F5?style=flat-square) | Lines, text and buttons | The wall |

Contrast between the two is 7.45:1, either way round. The ten paints have no fixed hex value. Each one is stored as
how strongly it absorbs red, green and blue light, so it comes out pale where it's thin and deep where it pools.

### 2. Type

One typeface, [Shantell Sans](https://shantellsans.com/), used as a variable font. Body text stays calm. Headings turn
up its *informality* and *bounce* axes and change them three times in half a second, so big words shimmer like
hand-drawn animation. SHH and HI aren't type at all: they're planks, nailed to the wall.

### 3. Motion

- **Alive when still**: lines are redrawn eight times a second with small differences, the way animators "boil" a line.
- **Everything is on a spring**: poke a thing and it rocks. When a letter falls off the wall, everything near it jumps.
- **Attention is a reward**: eyes open when the light arrives and follow the pointer while it's there.
- **Off when asked**: with *reduce motion* turned on, the wobble, the springs and the gliding all stop.

### 4. Sound

- **Things sound like what they're made of**: wood knocks, tin rattles, glass rings, and the pillow does almost nothing.
- **Made, not recorded**: 71 short sounds are worked out one sample at a time, then played in a small room with soft
  walls.
- **The guitar behaves like one**: a soft pluck sent round a loop and heard through a wooden box. It plays four chords
  that always go together.
- **Polite**: nothing plays before the first tap or key press, and there's a sound button in the top corner.

### 5. Voice

Everyone in the room likes him, and nobody protects him. The jokes belong to the furniture. Links, buttons, contact
details and what he's looking for are always said plainly.

### 6. Accessibility & Responsiveness

- Every word needed is real text in [`index.html`](index.html), in reading order, with headings, lists and buttons.
- Works with a keyboard: tabbing to something walks the room there, and the computer's button moves with the arrow keys.
- A skip link goes straight to the contact details, focus is always visible, and speech is announced to screen readers.
- Checked at 320, 390 and 1440 px wide.
- Without WebGL2 the words appear one after another on a plain page, and every link still works.

---

## How It Is Drawn

| Piece | File | How it works |
|---|---|---|
| **Pen** | [`src/pen.ts`](src/pen.ts) | Lines wander, change weight and overshoot their corners. The pen writes triangles instead of pixels, so the whole room can shimmer at once |
| **Light** | [`src/stage.ts`](src/stage.ts) | The room is drawn once and coloured twice: white pen on blue, and blue pen with watercolour on paper. One shader chooses between them, and hatches the edge of the light like a drawing |
| **Watercolour** | [`src/stage.ts`](src/stage.ts) | Each painted shape gets its own patch of paint, with colour gathering at the rim |
| **Life** | [`src/faces.ts`](src/faces.ts) | Eyes, mouths and arms that anything can wear. They're redrawn every few frames, while the furniture behind them is only drawn once |
| **Takshak** | [`src/bed.ts`](src/bed.ts) | Drawn after his own avatar: curls, glasses, beard and a checked shirt. At night there's only a lump and four fingers |
| **Sounds** | [`src/foley.ts`](src/foley.ts) | Knocks, creaks, crumples and mumbles built from a few simple materials |

The page loads about 42 kB of JavaScript (gzipped) plus the font. It stayed at 60 frames per second on the Mac it was
built on.

---

## System Architecture

```text
+-------------------------------------------------------------------------------+
|                       THE WORDS (index.html and words.ts)                     |
|                                                                               |
|  Real headings, lists, links and buttons       What everybody says            |
+-------------------------------------------------------------------------------+
                                       |
                                       v
+-------------------------------------------------------------------------------+
|                            THE NIGHT (main.ts)                                |
|                                                                               |
|  scroll   -> where the camera stands, and what time it is                     |
|  pointer  -> the torch, pokes, the button, the strings                        |
|  guitar   -> the morning                                                      |
+-------------------------------------------------------------------------------+
        |                              |                              |
        v                              v                              v
+-----------------------+  +-------------------------+  +-----------------------+
|       THE ROOM        |  |        THE LIGHT        |  |       THE SOUND       |
|                       |  |                         |  |                       |
|  bed.ts    desk.ts    |  |  stage.ts               |  |  foley.ts makes it    |
|  shelf.ts  faces.ts   |->|  WebGL2: dark, light,   |  |  sound.ts plays it    |
|  drawn with pen.ts    |  |  watercolour, wobble    |  |  (Web Audio)          |
+-----------------------+  +-------------------------+  +-----------------------+
```

---

## Tech Stack

| Layer | Technology | Version | Purpose |
|---|---|---|---|
| **Language** | TypeScript | 7.1 | Everything, with no UI framework |
| **Graphics** | WebGL2 | built in | Pen, watercolour and light |
| **Sound** | Web Audio | built in | Playing sounds that are made in code |
| **Type** | Shantell Sans Variable | 5.3 | Self-hosted through Fontsource |
| **Build** | Vite | 8.4 | Development server and static build |
| **Testing** | `node:test` | built in | Drawings, words, sounds and tuning |

Nothing except the font reaches the visitor's browser from a package.

---

## Project Structure

```text
Shh/
├── index.html              # Every word you need, as real text
├── src/
│   ├── main.ts             # The walk, the torch, the games and the morning
│   ├── pen.ts              # The pen, the paint and the hatching
│   ├── stage.ts            # Light, dark, watercolour and wobble, in WebGL2
│   ├── faces.ts            # Eyes, mouths and arms
│   ├── bed.ts              # Letters, window, quilt, and Takshak
│   ├── desk.ts             # Computer, chair, bin and posters
│   ├── shelf.ts            # Manga, records and the guitar
│   ├── words.ts            # What everybody says
│   ├── foley.ts            # What everything sounds like
│   ├── sound.ts            # Playing it in a small room
│   ├── room.test.ts        # Tests
│   └── style.css           # The words on top of the drawing
├── public/                 # Icon and link preview picture
├── vercel.json             # Tells Vercel this is a Vite site
└── docs/screenshots/       # Pictures in this README
```

---

## Local Development & Setup

### Prerequisites

* **Node.js** 24 or newer (built with 26.14).

### 1. Clone the Repository

```bash
git clone https://github.com/TakshakSinghania/Shh.git
cd Shh
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Turn Off the Lights

```bash
npm run dev
```

The room is at http://localhost:5210.

### 4. Production Build

```bash
npm run build
```

The finished site is plain static files in `dist/`.

---

## Deployment

The [live site](https://shh-takshak.vercel.app) runs on Vercel as static files, and every push to `main` updates it.
There is no server, database or environment variable, so any static host works. If the address changes, change it in
the `og:` lines of [`index.html`](index.html) too, because social sites need the full address for the preview picture.

---

## Automated Testing

```bash
npm test
```

| Test | What it covers |
|---|---|
| **Drawings** | Everything in the room can be drawn, awake and asleep, without a broken line |
| **Words** | Everybody with something to say is really in the room |
| **Shelf** | Every manga has a cover, a plot and its own space |
| **Sounds** | Everything you can touch has a sound, and no sound clicks or breaks |
| **Guitar** | Every note is in tune, to within a few hundredths of a semitone |

---

## Limitations

- Checked in Chrome's engine at phone and desktop sizes. Not yet tried on a real phone.
- The room needs WebGL2. Without it, only the words and links are shown.
- The jokes about Takshak are mostly jokes.

---

## License & Authorship

No open-source license has been added to this repository yet. Shantell Sans is used under the SIL Open Font License.

Designed and engineered by **Takshak Singhania**.
