# Remotion starter – airy product motion system

This starter recreates the style direction from the references: soft white background, blue accent typography, floating UI cards, restrained 3D depth, and gentle product-demo motion.

## Files

- `AnimatedProductSystem.tsx` – single-file starter with theme tokens, reusable components, and 3 sample scenes.
- `package.json` – minimal dependencies for Remotion + React.

## Quick start

1. Create a new Remotion project or use an existing one.
2. Copy `AnimatedProductSystem.tsx` into your `src/` folder.
3. Import `RemotionRoot` in `src/Root.tsx` or replace your existing root.
4. Install dependencies:
   ```bash
   npm install remotion react react-dom
   ```
5. Preview:
   ```bash
   npm run dev
   ```

## What is included

- Design tokens for colors, spacing, radius, and type.
- Reusable components: `SceneShell`, `HeroText`, `FloatingCard`, `CenterObject`, and `MetaRow`.
- Three scenes:
  - MultipleLanguagesScene
  - AnyLanguageInstantlyScene
  - ProductFeatureGridScene
- Motion helpers for subtle spring + opacity timing.

## Customization ideas

- Swap fonts to Satoshi, General Sans, Inter, or SF Pro lookalikes.
- Replace thumbnail images with your own product stills.
- Adjust `accentBlue` and `strokeBlue` for stronger or softer brand identity.
- Keep rotations under 12 degrees and avoid heavy bounce.
