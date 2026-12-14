# Niki Portfolio — MERN + GSAP + Lenis

Retro cartoon-TV loader and hero:
**glitch % loader → CRT power-on dot/line → ring iris → TV + arched title → scroll zooms into the TV.**

## Run it

```bash
npm run install:all          # installs root, backend, frontend
cp backend/.env.example backend/.env   # then fill in MONGO_URI etc. (optional)
npm run dev                  # API on :5000 + React on :5173
```

Production: `npm run build` then `npm start`. Express serves `frontend/dist` and the API.

> Delete the old `node_modules` folders before installing. They were installed on another OS.

## Where to put YOUR image + text

Everything is in **`frontend/src/config/site.js`**:

| What | Key |
|---|---|
| Big yellow title | `name` |
| "Present" / "Scroll to the Program" | `presentText`, `ctaText` |
| Logo badge, footer corners | `logo`, `version`, `year` |
| What plays inside the TV | `screens` (`text`, `image` or `video` slides) |
| Menu, socials, project cards | `menu`, `socials`, `projects` |

Put your images and videos in `frontend/public/screens/` and use them as `'/screens/my-shot.jpg'`.
The loader preloads every TV screen automatically.

## Structure

```
frontend/src
  config/site.js           ← your content
  lib/gsap.js              GSAP + ScrollTrigger + useGSAP registration
  hooks/useLenis.js        Lenis smooth scroll synced to ScrollTrigger
  hooks/useSound.jsx       sound button (Web Audio hum + channel blips)
  components/Loader        glitch % counter with real preloading
  components/Hero          Hero, RetroTV, ArcTitle, Rings + Sparkles
  components/Header        logo, sound, MENU + full-screen menu
  components/Program       section the TV zooms into
  components/Contact       form → POST /api/contact
  components/Grain         film grain overlay
backend
  server.js  config/db.js  models/Contact.js  controllers/  routes/
```

## Tweaking the animation
- Loader speed: `minDuration` on `<Loader>` (App.jsx)
- Intro timing: the `tl` timeline in `Hero.jsx`
- Scroll zoom length: `end: '+=140%'` in `Hero.jsx`
- Ring colours and sizes: `RINGS` in `Decor.jsx`
- TV size and position: `--tvh` and `--cy` at the top of `Hero.css`
