# Intro loader

This is the intro that plays before the landing page.

1. **Standby.** A slowly turning starfield. Its "stars" are tiny video colour bars: Premiere Pro's original label colours (Violet, Iris, Caribbean, Lavender, Cerulean, Forest, Rose, Mango) plus Claude's Clay `#D97757`. The text reads **PRESS START** (**TAP TO START** on phones).
2. **Start.** Any key, a click, a tap or the scroll wheel starts it. If nobody does anything, it starts by itself 6 s after the page has loaded.
3. **Jump.** The camera flies forward and the stars streak away. Horizontal streaks of colour then stream sideways out to the left and right, forming two walls of light (2001 Star Gate-style slit-scan, drawn in these colours). There's no centre glow and no centre line. If the page is still loading, the jump keeps going until it's ready.
4. **Stop and fade.** The jump slows to a stop (the streaks shrink back into short bars and the walls dim) while the intro fades into the hero, and the Earth-rise and title settle in underneath.

Timing: 0.6 s charge, 1.4 s jump, then a 1 s stop-and-fade.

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
