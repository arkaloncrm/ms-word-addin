# Draft360 | Brand standards

**Status: implementation candidate — founder approval of the reconstructed artwork required.**

## Identity

Draft360 is an intelligent legal workspace for Australian lawyers. Inside Word. Beyond Word. The angled document represents contracts, the gradient review loop represents full-cycle review, and red markup represents tracked changes.

## Source of truth

The approved raster Concept 1 is in 10-Approved-References. All generated assets derive from a single manually reconstructed SVG design. It is not a pixel-identical trace: lettering, paper curvature, gradients and spacing have been approximated. The dark presentation reference is directional only. Do not substitute it for the approved original.

## Colour

| Token | HEX | RGB | Approx. CMYK % |

|---|---|---|---|

| navy | #0B2032 | 11, 32, 50 | 78, 36, 0, 80 |

| emerald | #087B45 | 8, 123, 69 | 93, 0, 44, 52 |

| dark_background | #071B2B | 7, 27, 43 | 84, 37, 0, 83 |

| paper | #FAFAF6 | 250, 250, 246 | 0, 0, 2, 2 |

| revision_red | #C81E2D | 200, 30, 45 | 0, 85, 78, 22 |

| dark_emerald | #35C88B | 53, 200, 139 | 74, 0, 31, 22 |

| white | #FFFFFF | 255, 255, 255 | 0, 0, 0, 0 |

CMYK values are mathematical starting points, not ICC-profiled separations. Printer proof and output profile are required.

## Gradients

Front loop: bottom-left to top-right, #00372D at 0%, #007B47 at 40%, #23C875 at 78%, #007B49 at 100%. Back loop: top-left to bottom-right, #3DEA87 at 0%, #087B45 at 45%, #003A2E at 100%. The SVG is the authoritative geometry and other gradient stops.

## Typography

Wordmark is outlined from Noto Serif Bold (D) and Lato Heavy (raft360), with adjusted spacing; tagline Lato Italic. This is an approximation of the AI-rendered source, whose original font cannot be identified. These font families are distributed under the SIL Open Font License; no font binaries are included. Obtain the official fonts and review their license before redistribution. Use Lato or system sans-serif for UI.

## Usage

Use light-horizontal-tagline on white or soft white; dark-horizontal-tagline on deep navy or charcoal. The dark version uses white lettering, a brighter emerald numeral gradient, and a small edge highlight on the document. Use transparent assets on compatible backgrounds. Monochrome variants are for one-colour reproduction. Use the flat version for limited-colour print.

Proposed clear space: at least one quarter of the symbol width on every side. Proposed minimum horizontal lockup width: 320 px with tagline, 160 px without. At smaller sizes use symbol only. Do not stretch, recolour, add shadows or change the tagline. Avoid complex or low-contrast backgrounds.

## Icons

Word add-in: use the supplied transparent light/dark ribbon assets at native resolution. Use 16, 32 and 80 px for applicable ribbon slots and 64/128 px as applicable to the add-in manifest. Check current Microsoft documentation before submission. Windows: use Draft360.ico for executable and shortcuts. Favicons: ICO plus PNG and SVG. The 16–32 px assets omit the faint paper detail and simplify small gradients only; the full master remains unchanged.

## Accessibility

Use contrast-tested UI text colours, not the logo gradient as body text. Navy on white and white on navy are preferred. Provide text alternatives (Draft360) for images; mark redundant decorative logos appropriately.

## Production and QA

SVGs contain vector paths, gradients and shapes, no embedded raster images or external fonts. Logo PNGs use RGBA; background versions deliberately have opaque backgrounds. PDF exports are vector RGB; A4 and business card PDFs use exact trim size, but no bleed or PDF/X output intent. Marketing layouts are editable SVG concepts and PowerPoint has editable text. The proof sheet shows actual raster icon sizes; Word, Windows and marketplace tests require Claude Code on the target platform. No trademark clearance performed.

## Approval gates

Approve the vector artwork against the original reference; inspect 16/32 px on Word light/dark ribbon; verify Windows ICO at target DPI; approve type and colour tokens; validate marketplace rules; printer to supply CMYK proof and bleed before press.
