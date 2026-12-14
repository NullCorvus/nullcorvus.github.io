# nullcorvus.github.io

Personal portfolio of David González Soler — https://nullcorvus.github.io

Static site in `site/` (plain HTML + CSS, no build step). Every push to `main` runs the content checks in `tests/` and deploys `site/` to GitHub Pages with GitHub Actions.

```bash
npm test   # content rules: no phone/email, no private repo links, anchors resolve
```

Icons: [Feather](https://www.streamlinehq.com/icons/feather-line) (MIT) via Streamline.
