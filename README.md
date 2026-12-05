# PodsNBooks

Minimal Spotify client focused exclusively on **podcasts and audiobooks**. Forked from [Spotifeur](https://github.com/jean-voila/Spotifeur) and optimized for the Mudita Kompakt e-ink display.

## Goal

Create a low-distraction Spotify client for the Mudita Kompakt that plays only podcasts and audiobooks. Music tracks and YouTube Music are removed entirely. The UI is monochrome, high-contrast, and scaled for the Kompakt’s 800×480 e-ink screen using Mudita’s MMD design system.

Original Spotifeur remains untouched on other devices (e.g. Motorola Edge). This is a dedicated fork for the Kompakt.

## Key Decisions

- **Single app** with settings to enable/disable podcasts and/or audiobooks (not three separate apps).
- **Podcasts + audiobooks only** — music tracks are removed.
- **YouTube Music support removed**.
- **Monochrome MMD UI** scaled for the Kompakt’s e-ink panel.
- Integrate [Mudita MMD](https://github.com/mudita/MMD) (Apache-2.0) for e-ink friendly Compose components and theming.

## Design Principles (MMD + E-Ink)

- Pure black & white, high contrast.
- Large touch targets and clear typography.
- Minimal redraws / ghosting-friendly layout.
- Flat design: no shadows, gradients, or ripple effects.
- Optimized for the Kompakt’s 800×480 e-ink display.

Conceptual mockups of the player, library, and episode list screens have been generated in this style.

## Technical Approach

- Based on Spotifeur (Kotlin, Jetpack Compose, Material 3, Spotify internal protocols via Login5/ClientToken, embedded Orbit audio engine from the official APK).
- Apply MMD theme (`ThemeMMD`, `eInkColorScheme`, `eInkTypography`, `ButtonMMD`, `TextMMD`, etc.).
- Invert Spotifeur’s music-only filter so the app surfaces podcasts and audiobooks instead of tracks.
- Strip music-specific UI and YouTube Music integration.
- Target Mudita Kompakt (AOSP / KompaktOS sideloading).

## Status

Early stage. Repository forked and renamed. Next steps:

1. Integrate MMD theme and monochrome components.
2. Restrict content to podcasts + audiobooks (invert the music-only filter).
3. Remove YouTube Music and music-track code paths.
4. Add settings toggles for content types.
5. Test on Kompakt hardware.

## Build

See the original Spotifeur build instructions in the history of this file or upstream. You still need the official Spotify APK (version 9.2.4.2135) supplied at build time for the native audio engine.

## License

GPL-3.0 (inherited from Spotifeur). MMD is Apache-2.0. See [LICENSE](LICENSE).

## References

- Upstream: [Spotifeur](https://github.com/jean-voila/Spotifeur)
- Design system: [Mudita MMD](https://github.com/mudita/MMD)
- Target device: Mudita Kompakt e-ink (800×480)
