# Cinematic Knowledge Atlas · LP-02 review

Serve the repository root on loopback with `python -m http.server 4010 --bind 127.0.0.1` and open http://127.0.0.1:4010/prototypes/lp02/. No production route is mounted. Application links leave the study. Keep the public theme script, study mark and LP-01 artwork, fonts and licenses at their original paths.

## Film source

The film is a silent 25-second candidate. The original remains at public/assets/omnilearn-film.mp4. From this directory, with the existing Step 01.5 Node canvas and FFmpeg tools available, render to a separate directory.

```sh
mkdir -p /tmp/atlas-proof
node render.cjs proof /tmp/atlas-proof
node render.cjs | ffmpeg -f rawvideo -s 1920x1080 -pix_fmt rgba -r 30 -i - -c:v libx264 -crf 18 -threads 3 -preset fast -pix_fmt yuv420p -movflags +faststart /tmp/atlas-proof/master.mp4
ffmpeg -i /tmp/atlas-proof/master.mp4 -vf scale=1280:720:flags=lanczos -c:v libx264 -threads 3 -crf 23 -preset slow -movflags +faststart /tmp/atlas-proof/web.mp4
ffmpeg -xerror -i /tmp/atlas-proof/web.mp4 -f null -
```

Use media/atlas.vtt with either encode. The poster is the one-second frame at 1280×720. The renderer adapts the earlier canvas workflow and uses a local weight-650 instance of LP-01 Space Grotesk (OFL). Its inputs are committed, including the original 2× PNGs. PDF selection, lesson and front/back come from Step 01.5. Tutor, notes and sources were captured from the local app in Chromium with the same seeded lesson and an illustrative conversation. No inference, upload or user account is required to reproduce the film. The example flashcard is a separate fixture. WebP details in the feature viewer are crops of those PNGs.

Review the page independently of the renderer. The HTML uses native browser APIs, with the film loaded when eligible. The standalone owner export embeds all media and duplicates the MP4 for the direct download action. Use the directory preview when measuring page weight.

## Approved LP-02 refinement handoff

The four mobile WebPs are lossless crops from the same fixture at 360 CSS pixels and device scale factor 3. The picture element selects them through 820px. Keep the full-size PNGs for Perbesar. The renderer also reads lesson-mobile.webp and chat-mobile.webp, so regenerate the film if those two crops change. The 18.85 s cut matches the caption change. The player draws the only jade progress line from media time and duration.

For LP-03, carry the preview markup, styles, behavior, both image variants, enlargement sources, film, VTT and poster together. Reuse the existing theme script, mark and LP-01 font and artwork assets with their licenses. Keep renderer inputs that are not referenced by the page outside the production payload. Map preview links to the existing same-origin dashboard routes and recheck them after porting. Do not replace the original film.
