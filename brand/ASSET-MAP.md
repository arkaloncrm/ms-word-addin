# Draft360 brand assets — Word add-in

Master pack (authoritative, not in git): `C:\Arkalon\Projects\Draft360-Brand-Pack\Draft360-Brand-Pack\`.
Founder approved the pack's vector reconstruction of Concept 1 as the master logo on 30 Nov 2026.
Do not redraw, recolour or simplify the logo. Colours and fonts: `brand-tokens.css` / `brand-tokens.json`.

| File in this repo | Source in the pack | Used by |
|---|---|---|
| public/assets/icon-16.png, -24, -32, -48, -64, -80, -128 | 02-Word-Addin/ribbon-light-<size>.png | Manifest ribbon and add-in icons (16/32/80), app bar mark, chat avatar |
| public/assets/icon-20.png, -40, -96 | resized from 02-Word-Addin/ribbon-light-256.png | Interim. Replace with the designer's hand-drawn small icons |
| public/assets/logo-512.png | 04-Website/web-app-512.png | Sign-in screen mark |
| public/assets/brand/draft360-logo-horizontal.svg | 01-Master-Logos/light-horizontal-no-tagline.svg | Task-pane header (src/ui/Header.tsx) |
| public/favicon.ico, public/favicon-32x32.png | 05-Favicons/favicon.ico, favicon-32.png | Browser tab when the pane is opened in a browser |
| src/ui/tokens.css --brand-* | emerald #087B45 and tints | Buttons, links, selected states |

Pending: hand-drawn 16/20/24/32/40 px icons from the designer (the scaled versions are hard to read at 16 px).
Icon file names are kept. The manifest adds ?v=draft360 to the icon URLs so Word fetches the new icons instead of its cached ArkLaw ones (seen in desktop Word, 1 Dec 2026). Change the v value whenever the icons change.
