# Astronaut story module

This is a decorative, self-contained animation that runs as you scroll the page. Everything lives in this folder, and the script builds all of its own markup.

1. **Station.** Beside the About section, a small, far-away space station comes in from the right edge, and an astronaut floats at its handrail. A few seconds after the station comes into view (or as soon as you scroll past it), his grip slips, his tether goes taut, the hook pops, and he drifts away.
2. **Cameo.** Further down, he drifts far behind one section of the page.
3. **Landing.** At the bottom, he comes in from deep space and floats down onto the Moon. He sits in an orange padded chair, facing us, with his arms on the armrests. He looks around slowly, and now and then he looks up at the sky. (A laptop on a tray table is built in but switched off: set `CONFIG.laptop.enabled` to `true` to bring it back.)

He is always **behind** the page text.

**Currently hidden:** `CONFIG.showAstronaut` is `false`, so the astronaut and his tether don't show (the station and the Moon scene stay). Set it to `true` to bring him back.

**Currently set to stay at the station:** `CONFIG.stayAtStation` is `true`, so he keeps holding the handrail beside About, and the slip, the cameo and the landing don't play (the Moon's chair stays empty). Set it to `false` to bring back the full story.

The story plays on its own timing. Scrolling only starts each scene. With `prefers-reduced-motion`, he is shown already seated, and nothing moves.

## Adding it to a page

Three lines:

```html
<head>
  …
  <link rel="stylesheet" href="astronaut/astronaut.css">
</head>
<body>
  …your page…

  <!-- Moon scene: full width, at the end of the page (a footer may follow it) -->
  <div data-astronaut="moon"></div>
  <script src="astronaut/astronaut.js" defer></script>
</body>
```

The optional hooks below are attributes you add to elements in your own page:

| Hook | Effect |
|---|---|
| `<div data-astronaut="station"></div>` | Places the station's top-right corner at this element. |
| `data-astronaut-station-align` on any element | Without a station mount, the station comes in from the right edge with its handrail 125px above this element. By default it uses the About section's opening line (`#about .font-display`), then `#about`; if neither exists, it sits at the top of the page. |
| `data-astronaut-station-align-mobile` on any element | The same for phones. The default is the top of `#about`, beside the heading. |
| `data-astronaut-cameo` on any section | The section he drifts behind. Without it, the script uses `#experience`. If neither exists, there's no cameo. |
| `data-astronaut-base="path/"` on the script tag | The folder that `images/` is loaded from. By default this is the folder that `astronaut.js` is in. |

If the page has no `data-astronaut="moon"` element, the module does nothing and throws no errors.

The Moon scene's height is published on `:root` as `--astro-moon-scene-h` (and the photo strip as `--astro-moon-h`). A page can use it to make its last section fill exactly the screen above the Moon, for example `height: calc(100svh - var(--astro-moon-scene-h))`. A footer can sit on the Moon itself: wrap the mount and the footer in a `position: relative` box and give the footer `position: absolute; bottom: 0`.

## Held scenes ("film scroll")

The page can hold a section on screen while the visitor keeps scrolling. To do that, it wraps the section in a taller container whose first child is a `position: sticky` frame:

```html
<div class="film-scene">                 <!-- taller than the frame by the hold length -->
  <div data-film-frame>                  <!-- position: sticky -->
    <section id="about">…</section>
  </div>
</div>
```

The module picks this up on its own. You don't need to change anything else.

- **Station.** If the station's About section is inside a sticky `[data-film-frame]`, the station and the astronaut's tether layer move into that frame. They then hold together with the About text. His grip slips once 55% of the hold has been scrolled (`CONFIG.film.slipAt`), or after the usual few seconds in view.
- **Cameo.** If the cameo section is held, he crosses behind it over the whole scene, including the hold.
- **No held scene.** If the frame isn't sticky (no film script, or reduced motion is on), everything behaves exactly as before.

Preview it on its own by opening `demo.html`.

## Layering (z-index)

| Layer | z-index | How to change it |
|---|---|---|
| Astronaut, tether and particles (all scenes) | `5` | Set the CSS variable `--astro-z` on `:root` |
| Station | `4` | Set the CSS variable `--astro-station-z` on `:root` |
| Moon scene | `4` | `#astro-moon-scene` in `astronaut.css` |

Everything sits **behind** the page content. The content needs to sit above `5`, for example `main { position: relative; z-index: 10; }`.

Nothing in the module can be clicked or focused: everything has `aria-hidden` and `pointer-events: none`.

## No conflicts with your code

- Every id, class and SVG gradient starts with `astro-`. The astronaut's own SVG ids start with `ast`.
- It doesn't depend on Tailwind or any other CSS or JS.
- The only global it creates is `window.AstronautJourney`, which has `init()`, `destroy()`, `debug()` and `CONFIG`.
- One `requestAnimationFrame` loop drives everything. It pauses while the tab is hidden, and the animation only changes `transform` and `opacity`.

## Files

```
astronaut.js     logic + markup (station, moon scene, chair, tray table + laptop (off), astronaut)
astronaut.css    styles (astro-* only)
images/          moon photo (avif/webp/jpg, 1920 + 3840 wide), foreground band, regolith patch
demo.html        standalone preview
```

## Credits

The lunar surface photo is NASA's Apollo 17 Station 6 panorama (jsc2004e52779, images.nasa.gov). It's public domain. I cropped and mirrored it, removed the réseau marks, and colour-graded it.

No credit line is shown on the page (public domain needs none); keep this note when sharing the module.

The station, chair, laptop table and astronaut are original vector drawings.
