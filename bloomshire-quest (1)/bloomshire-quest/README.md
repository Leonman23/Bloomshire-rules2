# Bloomshire Game Quest page

Static site. No build step.

    index.html      page content (rules, links)
    css/style.css   colors and layout (colors are at the top)
    js/main.js      tabs, preview pop-up, copy button (settings at the top)
    video/          preview clips, same names as img (sword-1.mp4 ...)
    img/            weapon-*.png style icons: sword-1.png, axe-1.png ... (transparent icons)

## Deploy on Vercel
Import the folder (or the GitHub repo), Framework Preset: Other, no build command, output directory: ./

## Common edits
- Play button link: `href` of `#play` in index.html
- Add an item: put `sword-6.png` in img/, `sword-6.mp4` in video/, and add its name to CONFIG at the top of js/main.js
- Colors: top of css/style.css
