# Richard Lund Winther — 3D-CV

En scrolldrevet 3D-CV: en liten lavpoly-øy i three.js der kameraet reiser fra stopp til
stopp i karrieren mens du scroller – DB Schenker, bachelor og master ved USN,
Innomotics (Siemens) og frivillige verv – før den lander på prosjektene. Norsk og engelsk.

A scroll-driven 3D résumé: a small low-poly island built in three.js, where the camera
travels from one career stop to the next as you scroll. Norwegian and English.

## Kjør lokalt / Run locally

```bash
cd web
npm install
npm run dev   # http://localhost:5173
```

## Innhold / Content

| Hva | Hvor |
| --- | --- |
| Om meg-tekst og etiketter | `web/src/App.tsx` (`COPY`) |
| CV-tidslinjen | `web/src/ui/Resume.tsx` |
| Prosjekter | `web/src/data/works.ts` |
| Figuren (hår, briller, klær) | `web/src/scene/Character.tsx` (`look`) |
| Øya og stasjonene | `web/src/scene/World.tsx` |
| Kamerastopp | `web/src/scene/Scene.tsx` (`KEYS`) |

Det gamle LO-FI Arcade-spillet ligger fortsatt på `web/public/arcade/`.

## Credits

Built on the open-source code of [sen-3d-resume](https://github.com/dayinji/sen-3d-resume)
by [Sen Zheng](https://about.senbuzy.com) (MIT — see [`LICENSE`](LICENSE) and
[`NOTICE`](NOTICE)), following NextWork's "Build a 3D Resume Site" project. All personal
content, the 3D scene and the figure in this repo are my own.
