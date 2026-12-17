# Print & Design Toolkit

A small, privacy-friendly collection of production tools for graphic designers, sign makers and print shops. No account, build step, server or paid API is needed.

## Quick start

1. Download or clone the repository.
2. Double-click `index.html` to open it in a modern browser.
3. Select a tool. All calculations and SVG generation happen locally.
4. For a sheet layout or QR code, download the SVG and open it in Illustrator or another vector editor.

## Features (v0.2.0)

| Tool | Purpose |
|---|---|
| Resolution & size | Convert physical dimensions and target PPI to required pixel dimensions, include bleed, check effective PPI. |
| Sheet layout | Compare uniform normal and 90° rotated grids, with margins, bleed and gaps; export millimetre-sized SVG trim/bleed guides. |
| Colour converter | Preview six-digit HEX/RGB and approximate mathematical CMYK conversion. |
| Print costing | Estimate area-based printing costs in AED; include waste, fixed costs, markup and optional user-entered tax. |
| SVG QR code | Generate vector QR symbols for short text and links, optionally with an embedded centre photo/logo using high error correction. |
| Illustrator script (experimental) | Create a new CMYK A3/A4/A5 or custom document with an optional non-printing visual bleed guide. |

## Adobe Illustrator 2022

Save `illustrator/Create_Print_Artboard.jsx` locally. In Illustrator, choose **File → Scripts → Other Script**, select the file and follow the prompts. It creates a new document and does not edit your current document. Actual document bleed must still be configured in Document Setup. The script is experimental: its syntax was checked, but it has not been executed in Adobe Illustrator.

## Limitations and print production checks

- Colour values are approximate, not managed using ICC profiles. Confirm profiles and colours using a calibrated proof.
- The sheet layout compares two uniform grids, not mixed-orientation, irregular or optimized nesting. SVG guides are not finished artwork, registration marks or cutter instructions.
- SVG colours are RGB; set the required CMYK profile and spot colours in the actual production file.
- The plain QR encoder supports 1–106 ASCII bytes at low correction (L, versions 1–5). Centre image mode supports 1–58 ASCII bytes (57 with UTF-8 ECI) at high correction (H, versions 4–6). Both have a four-module white quiet zone. The optional centre photo is converted locally to a PNG and embedded inside a small module-aligned white plate; the QR path stays vector. PNG/JPEG/WebP only, 5 MB/25 megapixels maximum. The embedded image is raster, not editable vector artwork. Longer links need shortening or plain mode. Even high correction does not guarantee scanning with a photo: scan the SVG output and a printed proof using multiple devices before production.
- Resolution calculations specify pixel requirements; they do not resample or restore images.
- The costing calculator uses only the entered numbers and is not accounting or tax advice.

## Version 0.2.0

The resolution tool now accepts 1:1, 1:2, 1:5, 1:10 and 1:20 artwork scales. Enter working-file dimensions and final-output bleed/PPI; the tool reports the final trim, full-bleed pixel requirement and effective PPI at final size. Paper presets reset the scale to 1:1. Example: 200 × 300 mm at 1:10 with a 4000 × 6000 pixel image gives 2000 × 3000 mm and 50.8 PPI at final trim.


### Centre photo or logo in a QR SVG

1. Open **SVG QR code**, enter a short link, and choose a printed size.
2. Choose a PNG, JPEG or WebP photo/logo. The tool switches automatically to H error correction and keeps the image small, centred and aspect-preserved.
3. Download the SVG and test it on a phone. In Illustrator, the QR modules are a vector path and the centre image is a separate embedded raster element. Do not enlarge the centre image or shrink the quiet zone.
4. If the payload is too long, remove tracking parameters only if the destination still works, use a short link, or remove the centre image.

Implementation reference for QR codeword block parameters: https://www.thonky.com/qr-code-tutorial/error-correction-table

## Tests

Run `node tests/test_toolkit.js` from the repository root with Node.js 18 or newer. It tests calculation functions, SVG output sizes and QR structure without dependencies.

Optional independent QR scans: on Linux with Python 3, Pillow, Inkscape, and the libzbar shared library installed, run `python3 tests/test_toolkit.py`. Seven plain payloads (versions 1–5) and eight image-mode payloads (versions 4–6, including Unicode text) are decoded. Image-mode tests also render the actual exported SVG with Inkscape and scan the raster result. These synthetic tests do not guarantee every image or printed QR will scan.

The web UI and Adobe Illustrator integration still need manual testing in real applications.

The GitHub Actions workflow also runs the Node tests on push and pull requests (Node 22 and 24). Browser and device-specific checks remain manual.

## Contributing

Feedback from real production workflows is especially welcome. Open an issue with an explanation, input values, expected output and observed result. For code changes, include a regression test and describe manual checks performed. Avoid posting customer data, copyrighted logos, or private print jobs.

This is an early release. Potential improvements include mixed-layout nesting, ICC-managed colour workflows, other currencies, and additional Illustrator automation. No feature is promised until implemented and validated.

## License

MIT — see LICENSE. Source is open for reuse and improvement.
