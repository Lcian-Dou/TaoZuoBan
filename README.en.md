<p align="center"><a href="https://taozuoban.pages.dev/"><img width="100%" src="docs/hero.png" alt="Xiaoman, Taotao and Cucu welcome you to the peach orchard. Open the exhibition."></a></p>

<h1 align="center">TaoZuoBan · Hengshui Peach Vinegar</h1>

<p align="center"><a href="README.md">简体中文</a>　·　<b>English</b>　·　<a href="https://taozuoban.pages.dev/"><b>Visit the exhibition</b></a>　·　<a href="https://github.com/Lcian-Dou/TaoZuoBan/releases/tag/v1.0.0">v1.0.0</a></p>

<p align="center"><img src="docs/stack.svg" width="384" alt="JavaScript · Three.js r170 · WebGL · MIT"></p>

How does a peach from Shenzhou make its way from the orchard to the dinner table? Follow Xiaoman through six illustrated scenes, turn a bottle to inspect its label, then meet the people at the market. The exhibition brings packaging, illustration and everyday objects together in a browser.

## Take a tour

<p align="center"><a href="https://taozuoban.pages.dev/#home"><img width="32%" src="docs/book.gif" alt="The illustrated journey from ripe peach to gift box"></a> <a href="https://taozuoban.pages.dev/#home"><img width="32%" src="docs/friends.png" alt="Three orchard characters, each with a different story"></a> <a href="https://taozuoban.pages.dev/#pack"><img width="32%" src="docs/wine.gif" alt="A bottle rotates through four label designs"></a></p>

| Visit | Try this |
| --- | --- |
| [Illustrated scroll](https://taozuoban.pages.dev/#home) | Scroll through the harvest or swipe sideways to turn a page. |
| [Gift box](https://taozuoban.pages.dev/#show/gift/0) | Lift the lid to see how the two bottles fit together. |
| [Umbrella](https://taozuoban.pages.dev/#show/umbrella/0) | Open the canopy and watch the illustration fold along the ribs as you close it. |

<p align="center"><a href="https://taozuoban.pages.dev/"><img src="docs/visit.png" width="156" alt="QR code for the live exhibition"></a><br><a href="https://taozuoban.pages.dev/">Scan or tap to visit on mobile</a></p>

Favorites and stamps stay in the current browser on the same site. Collect all six stamps to unlock four seasonal keepsake cards you can sign.

## Run locally

With Node.js 20 or later, run the following command in the repository root. The bundled 3D engine works without installing dependencies.

```sh
node demo.cjs
```

Open [the local preview](http://127.0.0.1:4173/) and press `Ctrl+C` to stop. The preview uses labeled placeholders and hides the soundtrack and film controls. Visit the [live exhibition](https://taozuoban.pages.dev/) for the artwork, cutout shapes and pre-rendered mobile effects.

## Where to make changes

| Task | Files |
| --- | --- |
| Layout and themes | [index.html](index.html) · [style.css](style.css) · [gallery.js](gallery.js) |
| Scroll and gestures | [orchard.js](orchard.js) · [play.js](play.js) |
| Exhibits and controls | [catalog.js](catalog.js) · [app.js](app.js) · [studio.js](studio.js) |
| Models and spaces | [model.mjs](model.mjs) · [more-models.mjs](more-models.mjs) · [places.mjs](places.mjs) · [walk.mjs](walk.mjs) |

After editing the model sources, rebuild `engine.js` and restart the preview.

```sh
npm install
npm run build
```

See [the image manifest](media-sizes.json) for filenames and dimensions. To use your own artwork, place it in `media/` and serve the project with a static file server. The demo server always returns placeholders.

## Release history

[**v1.0.0 · First public release**](https://github.com/Lcian-Dou/TaoZuoBan/releases/tag/v1.0.0) includes the illustrated scroll, 3D products, walkable scenes, favorites, stamps and a local demo.

## Credits and license

Created by [逗号不方 · Lcian-Dou](https://github.com/Lcian-Dou). The original code uses the [MIT license](LICENSE). Three.js retains its [upstream license](LICENSE-three.txt).

Screenshots and recordings illustrate the project. The code license excludes the branding, characters, illustrations, packaging artwork, cards, audio and video. Replace the branding and use assets you have permission to use.
