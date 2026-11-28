# Astronaut story module

This is a decorative, self-contained animation that runs as you scroll the page. Everything lives in this folder, and the script builds all of its own markup.

1. **Station.** At the top of the page, an astronaut works at a space-station handrail. His grip slips, his tether goes taut, the hook pops, and he drifts away.
2. **Cameo.** Further down, he drifts far behind one section of the page, with the film clapperboard he lost.
3. **Landing.** At the bottom, he comes in from deep space and floats down onto the Moon next to a laptop table. He sits in a red lounge chair and starts editing on the laptop. Then the Earth slowly rises.

The story plays on its own timing. Scrolling only starts each scene. With `prefers-reduced-motion`, he is shown already seated and working, and nothing moves.

## Adding it to a page

Three lines:

```html
<head>
  …
  <link rel="stylesheet" href="astronaut/astronaut.css">
</head>
<body>
  …your page…

  <!-- Moon scene: full width, as the very last thing on the page (after the footer) -->
  <div data-astronaut="moon"></div>
  <script src="astronaut/astronaut.js" defer></script>
</body>
```

The optional hooks below are attributes you add to elements in your own page:

| Hook | Effect |
|---|---|
| `<div data-astronaut="station"></div>` | Places the station's top-right corner at this element. Without it, the station sits in the top-right corner of the page. |
| `data-astronaut-cameo` on any section | The section he drifts behind. Without it, the script uses `#experience`. If neither exists, there's no cameo. |
| `data-astronaut-base="path/"` on the script tag | The folder that `images/` is loaded from. By default this is the folder that `astronaut.js` is in. |

If the page has no `data-astronaut="moon"` element, the module does nothing and throws no errors.

Preview it on its own by opening `demo.html`.

## Layering (z-index)

| Layer | z-index | How to change it |
|---|---|---|
| Astronaut, tether and particles (station scene and flight) | `40` | Set the CSS variable `--astro-z` on `:root` |
| Overlay during the cameo, so he passes **behind** the content | `5` | `CONFIG.cameo.zIndex` in `astronaut.js` |
| Station | `30` | Set the CSS variable `--astro-station-z` on `:root` |
| Moon scene | `10` | `#astro-moon-scene` in `astronaut.css` |

Keep the site header and any modals above `40`, for example at `z-index: 50`. For the cameo to pass behind the content, the content needs to sit above `5`, for example `main { position: relative; z-index: 10; }`.

Nothing in the module can be clicked or focused: everything has `aria-hidden` and `pointer-events: none`. The one exception is the small photo credit, which stays selectable.

## No conflicts with your code

- Every id, class and SVG gradient starts with `astro-`. The astronaut's own SVG ids start with `ast`.
- It doesn't depend on Tailwind or any other CSS or JS.
- The only global it creates is `window.AstronautJourney`, which has `init()`, `destroy()`, `debug()` and `CONFIG`.
- One `requestAnimationFrame` loop drives everything. It pauses while the tab is hidden, and the animation only changes `transform` and `opacity`.

## Files

```
astronaut.js     logic + markup (station, moon scene, chair, laptop table, astronaut)
astronaut.css    styles (astro-* only)
images/          moon photo (avif/webp/jpg, 1920 + 3840 wide), foreground band, regolith patch
demo.html        standalone preview
```

## Credits

The lunar surface photo is NASA's Apollo 17 Station 6 panorama (jsc2004e52779, images.nasa.gov). It's public domain. I cropped and mirrored it, removed the réseau marks, and colour-graded it. A small credit line is shown in the lower-left corner of the moon scene.

The station, chair, laptop table and astronaut are original vector drawings.
