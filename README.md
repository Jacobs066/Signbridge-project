# SignBridge

An ASL Text & Speech-to-Sign web application. Type or speak a sentence and watch it signed in American Sign Language.

## Tech Stack

- React + Vite
- Tailwind CSS
- Web Speech API (speech input)
- WLASL Dataset (sign videos)

## Getting Started

### 1. Install dependencies

```bash
npm install
```

### 2. Add sign language videos

Download the WLASL processed dataset from Kaggle:
https://www.kaggle.com/datasets/risangbaskoro/wlasl-processed

Place `.mp4` files into:
```
public/signs/words/    ← WLASL word clips (e.g. happy.mp4)
public/signs/letters/  ← A–Z fingerspelling clips (a.mp4 → z.mp4)
```

Fingerspelling clips can be sourced from https://www.handspeak.com/spell/

### 3. Build the dictionary

```bash
npm run build:dict
```

This scans `public/signs/words/` and generates `src/data/dictionary.json`.

### 4. Run the dev server

```bash
npm run dev
```

Open http://localhost:5173

## Deployment (Vercel)

```bash
npm run build
npx vercel --prod
```

> If video assets exceed Vercel's 100MB free limit, host videos on Cloudflare R2
> and update paths in `src/data/dictionary.json` to absolute URLs.

## Browser Compatibility

| Feature | Chrome | Edge | Firefox | Safari |
|---|---|---|---|---|
| Sign playback | ✅ | ✅ | ✅ | ✅ |
| Speech input | ✅ | ✅ | ❌ | ❌ |

Speech recognition uses the Web Speech API, which is currently only supported in Chrome and Edge.

## Dataset Credit

**WLASL** (Word-Level American Sign Language)  
Dongxu Li, Cristian Rodriguez, Xin Yu, Hongdong Li  
Licensed under C-UDA (Computational Use of Data Agreement — academic/non-commercial use)  
https://dxli94.github.io/WLASL/

## Future Extensions

- Ghanaian Sign Language (GSL) support
- Offline PWA mode
- 3D avatar signing
- Sentence-level ASL grammar optimisation
