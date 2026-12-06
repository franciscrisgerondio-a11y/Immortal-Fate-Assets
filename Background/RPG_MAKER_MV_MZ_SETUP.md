# RPG Maker MV / MZ Setup Guide

1. Open `04_RPGMaker_MV_MZ_1000x740/img/`.
2. Copy the PNG files from `img/battlebacks1/` into your RPG Maker project's `img/battlebacks1/` folder.
3. Copy `img/battlebacks2/blank.png` into your project's `img/battlebacks2/` folder.
4. In the RPG Maker Database (**Troops** or **Map -> Edit -> Battleback**):
   - Set **Battleback 1** to your chosen arena (e.g. `BB01-01_Lantern_Lit_Jianghu_Street`).
   - Set **Battleback 2** to `blank` (or `(None)`).

Technical note: Each `1000x740` RPG Maker asset is built from the exact 2x2 pixel-grid `1280x720`
render by center-cropping `1000x720` on an even 2px boundary and extending 10px edge padding top/bottom
(outside the `816x624` visible RPG Maker viewport), preserving 100% square pixel-art blocks with zero distortion.
