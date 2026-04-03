# Design Methodology

For all future video generation requests:
- Strictly use the `AiryDesignSystem` components (`SceneShell`, `HeroText`, `FloatingCard`, `CenterObject`, `MetaRow`) located in `src/components/AiryDesignSystem/AiryDesignSystem.tsx`.
- Follow the visual style: soft white background, blue accent typography, floating UI cards, restrained 3D depth, and gentle product-demo motion.
- Any natural language request should be converted into a React component utilizing these tokens and exported `remotion` components.
