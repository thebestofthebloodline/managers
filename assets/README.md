# Assets

Drop your token image here as `manager-logo.png` (or any name you like).

Then in `index.html`, find `const HUB` and set:

```js
image: "./assets/manager-logo.png",
```

## Image guidelines

- **Aspect ratio**: 1:1 (square)
- **Size**: minimum 600×600, ideally 1024×1024 for retina sharpness
- **Format**: PNG (transparent or solid) or JPG
- **File size**: keep under ~200 KB for fast loading

The site renders the image with `object-fit: cover` inside a rounded square (~340px on desktop, ~320px on mobile).

Before you add the image, a gold `$` placeholder shows in its place — so the layout stays balanced if you're testing without an image yet.
