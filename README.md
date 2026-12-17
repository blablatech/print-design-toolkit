# Print & Design Toolkit

A small, privacy-friendly collection of production tools for graphic designers, sign makers and print shops. No account, build step, server or paid API is needed.

## Quick start

1. Download or clone the repository.
2. Double-click `index.html` to open it in a modern browser.
3. Select a tool. All calculations and SVG generation happen locally.
4. For a sheet layout or QR code, download the SVG and open it in Illustrator or another vector editor.

## Features (v0.1.0)

| Tool | Purpose |
|---|---|
| Resolution & size | Convert physical dimensions and target PPI to required pixel dimensions, include bleed, check effective PPI. |
| Sheet layout | Compare uniform normal and 90° rotated grids, with margins, bleed and gaps; export millimetre-sized SVG trim/bleed guides. |
| Colour converter | Preview six-digit HEX/RGB and approximate mathematical CMYK conversion. |
| Print costing | Estimate area-based printing costs in AED; include waste, fixed costs, markup and optional user-entered tax. |
| SVG QR code | Generate locally encoded editable QR Model 2 symbols for short text and links (versions 1–5, L error correction). |
| Illustrator script (experimental) | Create a new CMYK A3/A4/A5 or custom document with an optional non-printing visual bleed guide. |

## Adobe Illustrator 2022

Save `illustrator/Create_Print_Artboard.jsx` locally. In Illustrator, choose **File → Scripts → Other Script**, select the file and follow the prompts. It creates a new document and does not edit your current document. Actual document bleed must still be configured in Document Setup. The script is experimental: its syntax was checked, but it has not been executed in Adobe Illustrator.

## Limitations and print production checks

- Colour values are approximate, not managed using ICC profiles. Confirm profiles and colours using a calibrated proof.
- The sheet layout compares two uniform grids, not mixed-orientation, irregular or optimized nesting. SVG guides are not finished artwork, registration marks or cutter instructions.
- SVG colours are RGB; set the required CMYK profile and spot colours in the actual production file.
- The QR encoder supports 1–106 ASCII bytes, or slightly fewer when UTF-8 ECI is needed. It uses low error correction and a standard four-module white quiet zone. Verify the printed code at its intended size and avoid covering it with artwork.
- Resolution calculations specify pixel requirements; they do not resample or restore images.
- The costing calculator uses only the entered numbers and is not accounting or tax advice.

## Tests

Run `node tests/test_toolkit.js` from the repository root with Node.js 18 or newer. It tests calculation functions, SVG output sizes and QR structure without dependencies.

Optional independent QR scans: on Linux with Python 3, Pillow, and the libzbar shared library installed, run `python3 tests/test_toolkit.py`. Seven payloads spanning QR versions 1–5, including Unicode text, have been independently decoded.

The web UI and Adobe Illustrator integration still need manual testing in real applications.

## Contributing

Feedback from real production workflows is especially welcome. Open an issue with an explanation, input values, expected output and observed result. For code changes, include a regression test and describe manual checks performed. Avoid posting customer data, copyrighted logos, or private print jobs.

This is an early release. Potential improvements include mixed-layout nesting, ICC-managed colour workflows, other currencies, and additional Illustrator automation. No feature is promised until implemented and validated.

## License

MIT — see LICENSE. Source is open for reuse and improvement.
