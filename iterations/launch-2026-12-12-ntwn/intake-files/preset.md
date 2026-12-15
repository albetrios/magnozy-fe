# Preset: magnozy Aubergine Pastel

- Id: magnozy-aubergine-pastel
- Scope: accent-only
- Rationale: magnozy is a friendly Instagram DM-automation tool for creators and small shops; a deep aubergine primary (`#2A1F4D`) gives calm, high-contrast actions while a pastel family (lilac, mint, butter, blush, sky) carries the playful, social tone of the product in tiles, tags and status chips. Bold grotesk headings and crisp ink borders keep busy lists of automations, conversations and contacts precise and scannable.

## Axes

| Axis        | Value     |
| ----------- | --------- |
| accentColor | violet    |
| baseColor   | zinc      |
| harmony     | triadic   |
| intensity   | balanced  |
| contrast    | crisp     |
| density     | cozy      |
| typeScale   | grand     |
| headingFont | grotesk   |
| bodyFont    | grotesk   |
| radius      | rounded   |
| shape       | mixed     |
| elevation   | flat      |
| separation  | border    |
| focus       | offset    |
| motion      | calm      |
| menu        | default   |
| iconLibrary | lucide    |
| iconWeight  | regular   |
| layoutWidth | contained |

## Colour tokens

Values in OKLCH (`oklch(L C H)`). Source hex from the prototype in trailing comments. Include the whole table — omit no row.

| Token              | Light                                                  | Dark                                                                 |
| ------------------ | ------------------------------------------------------ | -------------------------------------------------------------------- |
| primary            | `oklch(0.279 0.082 291.2)` <!-- #2A1F4D -->            | `oklch(0.834 0.093 295.4)` <!-- #CDBDFF (brand lilac) -->            |
| primary-foreground | `oklch(1.000 0 0)` <!-- #FFFFFF -->                    | `oklch(0.227 0.048 295.2)` <!-- #1E1730 -->                          |
| accent             | `oklch(0.927 0.040 296.7)` <!-- #E9E2FF -->            | `oklch(0.343 0.052 295.8)` <!-- #3B3351 = #CDBDFF @16% over #1F1930 --> |
| accent-foreground  | `oklch(0.372 0.154 285.0)` <!-- #3D2A8C -->            | `oklch(0.908 0.051 297.7)` <!-- #E4DAFF -->                          |
| ring               | `oklch(0.227 0.048 295.2)` <!-- #1E1730 (ink) -->      | `oklch(0.958 0.023 299.4)` <!-- #F3EEFF (ink, dark) -->              |
| chart-1            | `oklch(0.372 0.154 285.0)` <!-- #3D2A8C -->            | `oklch(0.834 0.093 295.4)` <!-- #CDBDFF (brand lilac) -->            |
| chart-2            | `oklch(0.512 0.117 157.4)` <!-- #0E7A4B -->            | `oklch(0.859 0.115 158.0)` <!-- #8CE8B4 -->                          |
| chart-3            | `oklch(0.399 0.082 84.4)` <!-- #5C4300 -->             | `oklch(0.924 0.115 93.9)` <!-- #FFE58A -->                           |
| chart-4            | `oklch(0.386 0.135 5.9)` <!-- #7A1639 -->              | `oklch(0.874 0.073 359.3)` <!-- #FFC2D4 -->                          |
| chart-5            | `oklch(0.390 0.135 262.9)` <!-- #1B3F8C -->            | `oklch(0.879 0.060 257.8)` <!-- #BFD9FF -->                          |

> Exact values are filled because the brand palette matters: the axes alone would not produce the aubergine primary or the pastel family.

## Contrast (WCAG AA 4.5:1)

Ratios computed in code (WCAG 2.x relative luminance) from the source hex values above.

| Pair                         | Mode  | Resolved hex       | Ratio   | Passes AA? |
| ---------------------------- | ----- | ------------------ | ------- | ---------- |
| primary / primary-foreground | light | #FFFFFF on #2A1F4D | 14.98:1 | Yes        |
| primary / primary-foreground | dark  | #1E1730 on #CDBDFF | 10.09:1 | Yes        |
| accent / accent-foreground   | light | #3D2A8C on #E9E2FF | 8.80:1  | Yes        |
| accent / accent-foreground   | dark  | #E4DAFF on #3B3351 | 8.87:1  | Yes        |

**Non-text exemptions.** `ring` and `chart-1` … `chart-5` carry no text, so 4.5:1 does not apply; they are still checked against WCAG 1.4.11 (3:1 for UI parts and graphics):

- `ring`: the prototype draws focus as `outline: 2px solid var(--ink); outline-offset: 2px`, so ring is the ink colour, not the lilac brand. #1E1730 on #FFFFFF = 17.21:1; #F3EEFF on #1F1930 = 14.91:1.
- `chart-1`: dark mode keeps the true brand lilac #CDBDFF (9.93:1 on card #1F1930). In light mode lilac on white is only 1.70:1, which fails 3:1 for graphics, so light `chart-1` uses the deep brand variant #3D2A8C (11.00:1).
- `chart-2`…`chart-5`: light mode uses the prototype's "deep ink" partner of each pastel (5.38–10.49:1 on white); dark mode uses the pastels themselves (11.23–13.57:1 on #1F1930).

## Notes

- **Brand colour compromise:** the brand lilac `#CDBDFF` is 1.70:1 on white, so it never carries text in light mode. In light mode it appears only as decorative fills (icon tiles, plan badges, chips) with ink `#1E1730` text on top (10.09:1). Every text-bearing primary uses the darkened aubergine `#2A1F4D`.
- **Surfaces not expressible here (scope kept accent-only):** the prototype has violet-tinted surfaces that no listed token name covers. They are listed here for reference only, not as tokens: light paper `#F6F3FA` / `oklch(0.968 0.010 305.4)`, canvas `#EFEAF7` / `oklch(0.945 0.018 303.4)`, card `#FFFFFF`; dark paper `#15111F` / `oklch(0.190 0.028 296.7)`, card `#1F1930` / `oklch(0.233 0.044 294.7)`. Text: ink `#1E1730` / dark `#F3EEFF`, muted `#5A5270` / dark `#B9B0CE`. `baseColor: zinc` is the closest cool neutral in the enum. The violet tint (hue ≈ 300) and the page's mint and blush corner glows (`radial-gradient` at 55% / 45% alpha) cannot be expressed through the axes.
- **Status colours (no token name, for reference only):** live `#0E7A4B` / dark `#8CE8B4`; danger `#C0283C` / dark `#FF8A8A`; switch-on `#17A566`.
- **Fonts:** the `grotesk` axis maps to the prototype's actual families: headings **Bricolage Grotesque** (opsz 12–96, weights 400–800) and body **Hanken Grotesk** (400/500/600/700). Numbers and meta text use **DM Mono** (400/500); no axis covers a third font.
- **Radius:** the prototype uses 10 / 14 / 18 px (sm / md / lg), 16 px on primary buttons and 999 px on chips and pills. That is why `radius: rounded` and `shape: mixed`.
- **Elevation:** most rows are flat. The one exception is the primary "New automation" call to action, which has a 1.5 px ink border and a small hard offset shadow (`--hard #1E1730`). No axis value covers that one treatment.
- **Motion:** most transitions are 150–180 ms `ease`, and the brand carousel on the login page changes scene every 4000 ms. With `prefers-reduced-motion`, transitions are removed and the confetti becomes a static emoji.
