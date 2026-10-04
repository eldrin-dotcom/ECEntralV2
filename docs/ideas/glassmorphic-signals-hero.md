# Idea: Glassmorphic Signals Hero & UI

## Problem Statement
How might we infuse a minimalist "electronics vibe" into the landing page hero and establish a premium, modern app-like background, without losing our clean, airy aesthetic?

## Recommended Direction
**Glassmorphic Signals.** We will use a cool, tech-forward off-white for the global app background to eliminate the "plain" feel. The hero section will feature animated, SVG-based data waves (oscilloscope style) layered behind floating, frosted-glass geometric elements. This achieves an unmistakable "electronics" identity while looking like a top-tier, modern software product. 

*Addition: Full dark mode support to allow the neon colors to pop at night.*

## Key Assumptions to Validate
- [ ] **Performance:** We are assuming we can build these flowing waves and glass overlays purely with CSS/SVG without causing lag or battery drain on mobile devices.
- [ ] **Contrast:** We are assuming our cool off-white background will still provide WCAG AA compliant contrast for our slate-colored text.

## MVP Scope
- Update `global.css` body background to a premium off-white (`#F4F7FB`).
- Build an SVG/CSS-animated wave background for the `index.astro` hero.
- Add 1-2 decorative floating glassmorphic shapes (using `backdrop-blur`) to the hero that interact visually with the waves.
- Implement a Dark Mode toggle and preference persistence.

## Not Doing (and Why)
- **No heavy 3D engines (e.g., Three.js, Spline):** We want instantaneous load times and perfect mobile performance. We will achieve depth purely through CSS layering and blur.
- **No interactive mouse-tracking particles:** Often feels gimmicky and doesn't translate well to mobile touch screens.
