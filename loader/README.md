# Intro loader

This is the intro that plays before the landing page.

1. **Standby.** A slowly turning starfield. Its "stars" are tiny video colour bars: Premiere Pro's original label colours (Violet, Iris, Caribbean, Lavender, Cerulean, Forest, Rose, Mango) plus Claude's Clay `#D97757`. The text reads **PRESS START** (**TAP TO START** on phones).
2. **Pulled in.** Any key, a click, a tap or the scroll wheel starts it. If nobody does anything, it starts by itself 6 s after the page has loaded. The view draws toward the vanishing point while speed builds, and every star glides out into a left or right stream (no popping).
3. **Light speed.** Two walls of light trails stream sideways out to the left and right (2001 Star Gate slit-scan, styled after Codrops' Hyperspeed). Like Hyperspeed's two lanes of lights, the left wall is warm (Clay, Mango, Rose, Lavender) and the right is cool (Iris, Cerulean, Caribbean, Violet, Forest). Each trail has a soft glow and a bright head, with bloom around the lights. To make it cinematic, letterbox bars close in to widescreen and the camera rolls slowly (one ~2° drift), under a vignette and fine film grain. There's no centre glow and no centre line. It only waits for the page's structure and fonts. If those still aren't ready, it keeps going for at most 1.2 s more, then releases anyway.
4. **Release.** The letterbox opens again. This is adapted from Codrops' Hyperspeed, where speed and field of view ease back when you let go. The view springs back with a small overshoot, the walls burst past and dim as the speed falls away, and the landing page **opens from the centre of the tunnel** (an iris on the vanishing point) while the Earth-rise and title settle in.

Timing: 0.9 s pulled in, 1.4 s light speed, 1.3 s release.

## Behaviour
- It plays **once per browser session**. Add `?intro` to the URL to see it again, or `?intro=go` to start the jump as soon as the page is ready (for testing).
- The phases are driven by timers, not animation frames, so the hand-over to the site always happens, even in a background tab.
- **Skip** (top-right) or **Esc** goes straight to the site.
- **Sound** (bottom-right) is off by default. When on, it plays a whoosh and hum made with the Web Audio API, so there are no audio files. The choice is remembered.
- **Reduced motion:** there is no jump. It shows a still frame and fades out as soon as the page has loaded.
- **No JS:** the loader never appears, because the script creates all of its own markup.
- If anything goes wrong, it removes itself so the page is never left covered.

## Adding it to a page

```html
<link rel="stylesheet" href="loader/loader.css">   <!-- in <head> -->
<body>
  <script src="loader/loader.js"></script>          <!-- first thing in <body>, not deferred -->
```

Every id and class starts with `ldr-`. The only global it creates is `window.Loader`, with `start()` and `skip()`. Its tuning values (`PALETTE`, `T`) are at the top of `loader.js`.
