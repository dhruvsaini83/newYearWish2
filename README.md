# Happy New Year 2027 Wish Page 🎆

A customizable, interactive **Happy New Year** wish page inspired by the classic sky-shot fireworks canvas from [`julkwel/bonane`](https://github.com/julkwel/bonane) — redesigned cleanly without the middle contributor carousel.

## 🌐 Live Demo

**https://newyearwish2.vercel.app**

### Example personalized short links
- `https://newyearwish2.vercel.app/?t=Rahul&f=Dhruv`
- `https://newyearwish2.vercel.app/?t=Rahul&f=Dhruv&p=5&c=n`

## ✨ Features

- **Sky Shot Fireworks Engine** (`js/fireworks.js`)
  - 6 cracker types: Chrysanthemum, Willow, Ring, Heart, Star, and Crackle
  - Interactive click/tap anywhere to launch sky shots
  - Glowing **2027 / Name in the Sky** text fireworks
  - Procedural **city skyline silhouette** with warm glowing windows & floating bokeh
- **Live Countdown & Midnight Grand Finale**
  - Real-time `HH : MM : SS` countdown to `2027`
  - Automatic Grand Finale barrage + confetti burst at midnight (plus a manual **Finale** button)
- **Well Wishes & Full Customization**
  - Rotating heartfelt New Year well wishes
  - 1-click presets (`Heartfelt`, `Success`, `Friends`, `Family`, `Hinglish`)
  - Live **To**, **From**, **Greeting**, **Year**, **Message**, and **Theme** editor
  - Short shareable URL codes:
    - `t` = To, `f` = From
    - `p=1`..`5` = Preset well wishes
    - `c` = Theme (`g` Gold, `n` Neon, `r` Rose Gold, `e` Emerald)
    - `g`, `y`, `m` = Custom greeting, year, message
- **4 Color Themes** — Royal Gold, Midnight Neon, Rose Gold, Emerald Night
- **Intro Reveal Overlay** — *"Tap to Open Your New Year Wish ✨"* cleanly unlocks audio & launches opening fireworks
- **Audio Engine** (`js/audio.js`) — Zero-dependency Web Audio API cracker SFX & soft ambient festive chimes
- **Shareability** (`js/card-export.js`) — 1-click **9:16 Greeting Card (PNG)** download for WhatsApp Status / Instagram Story + native/WhatsApp sharing

## 🛠️ Customize Defaults

Edit [`wish.config.js`](wish.config.js) to change the default greeting, year, message, rotating well wishes, or theme.
