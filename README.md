# Print & Design Toolkit

A small, privacy-friendly collection of production tools for graphic designers, sign makers and print shops. No account, build step, server or paid API is needed.

## Quick start

1. Download or clone the repository.
2. Double-click `index.html` to open it in a modern browser.
3. Select a tool. All calculations, QR content and downloads are generated locally. Keep the `vendor/` folder beside `index.html` when using the toolkit offline.
4. For a sheet layout or QR code, choose an output format from its download cards.

## Features (v0.3.0)

| Tool | Purpose |
|---|---|
| Resolution & size | Convert physical dimensions and target PPI to required pixel dimensions, include bleed, check effective PPI. |
| Sheet layout | Compare uniform normal and 90° rotated grids, with margins, bleed and gaps; export millimetre-sized vector guides or high-resolution raster images. |
| Colour converter | Preview six-digit HEX/RGB and approximate mathematical CMYK conversion. |
| Print costing | Estimate area-based printing costs in AED; include waste, fixed costs, markup and optional user-entered tax. |
| QR code | Generate QR codes from websites, text, contact cards, Wi-Fi, email, telephone, SMS, WhatsApp, locations and calendar events; optionally include a photo/logo. |
| Illustrator script (experimental) | Create a new CMYK A3/A4/A5 or custom document with an optional non-printing visual bleed guide. |

## Adobe Illustrator 2022

Save `illustrator/Create_Print_Artboard.jsx` locally. In Illustrator, choose **File → Scripts → Other Script**, select the file and follow the prompts. It creates a new document and does not edit your current document. Actual document bleed must still be configured in Document Setup. The script is experimental: its syntax was checked, but it has not been executed in Adobe Illustrator.

## Limitations and print production checks

- Colour values are approximate, not managed using ICC profiles. Confirm profiles and colours using a calibrated proof.
- The sheet layout compares two uniform grids, not mixed-orientation, irregular or optimized nesting. SVG guides are not finished artwork, registration marks or cutter instructions.
- SVG colours are RGB; set the required CMYK profile and spot colours in the actual production file.
- QR Model 2 supports versions 1–40 with byte-mode capacity up to 2,953 ASCII bytes at L correction, or 1,273 at H with a photo/logo. Non-ASCII content uses UTF-8 ECI and may require more bytes. The white quiet zone is four modules; the small logo plate is placed near the centre without covering alignment patterns. Logo uploads are PNG/JPEG/WebP only, at most 5 MB/25 megapixels. A logo, dense content, poor contrast or small prints may reduce scan reliability. Test every actual output with multiple devices at its final size.
- Resolution calculations specify pixel requirements; they do not resample or restore images.
- The costing calculator uses only the entered numbers and is not accounting or tax advice.

## Version 0.2.0

The resolution tool now accepts 1:1, 1:2, 1:5, 1:10 and 1:20 artwork scales. Enter working-file dimensions and final-output bleed/PPI; the tool reports the final trim, full-bleed pixel requirement and effective PPI at final size. Paper presets reset the scale to 1:1. Example: 200 × 300 mm at 1:10 with a 4000 × 6000 pixel image gives 2000 × 3000 mm and 50.8 PPI at final trim.


### QR content and download menu

Choose a content card and fill in the displayed fields. Contact card uses vCard 3.0 (names, company, title, mobile/work phones, email, website, postal address, notes). Other cards encode HTTP(S) links, plain text, Wi-Fi network credentials, email, phone, SMS, WhatsApp chat links, map coordinates and UTC calendar events. Scanning behavior depends on the device and app. A QR does not restrict access to its contents: share only details you intend others to read. File/PDF and social links must already be hosted; this toolkit does not upload files or create hosted landing pages.

Choose the optional photo/logo to switch to H error correction. The image stays raster; QR modules remain vector in SVG and PDF. Its plate can shift slightly from the centre to avoid alignment patterns on larger QR symbols.

Both the sheet layout and QR code have six download cards:

| Format | Use |
|---|---|
| SVG | Editable vector artwork at the specified physical dimensions |
| PDF | Single-page RGB vector artwork at actual size, with a raster logo if supplied |
| PNG | Lossless RGB image with physical-resolution metadata |
| JPEG | High-quality lossy image (95% browser quality setting) |
| WebP | High-quality lossy image for web use, where supported by the browser |
| TIFF | Uncompressed baseline RGB with physical-resolution metadata |

Select 96, 150, 300, 600 or 1200 PPI for raster output. The preview shows calculated pixel dimensions; QR dimensions round up to an integer number of pixels per module. SVG and PDF are independent of the PPI selection. Raster output is capped at 8,192 px per side and 32 megapixels, and PDF at 5,080 mm per side. Use a lower PPI or vector format for larger jobs. JPEG/WebP embed browser-dependent resolution metadata; use PNG/TIFF or vector PDF for reliable physical size. PDF is not PDF/X, preflight-certified, or ICC-managed; confirm production requirements with your printer.

QR encoding uses the MIT-licensed Project Nayuki implementation adapted from `@rc-component/qrcode` 1.1.2, vendored locally with its [license notice](vendor/qrcodegen-LICENSE.txt). No network service is required.

## Tests

Run `node tests/test_toolkit.js` from the repository root with Node.js 18 or newer. It tests calculations, QR content builders, capacity and logo positioning, PDF/TIFF/PNG structure and card-menu handlers using a minimal DOM, without runtime dependencies.

Optional independent QR scans: on Linux with Python 3, Pillow, Inkscape, and the libzbar shared library installed, run `python3 tests/test_toolkit.py`. Synthetic short and extended QR payloads (including contact cards, calendar events, Unicode and logos) are decoded. Image-mode tests also render the actual exported SVG with Inkscape and scan the raster result. These synthetic tests do not guarantee every image or printed QR will scan.

Native browser image encoders, the complete web UI and Adobe Illustrator integration still need manual testing in real applications.

Browser and device-specific checks remain manual.

## Contributing

Feedback from real production workflows is especially welcome. Open an issue with an explanation, input values, expected output and observed result. For code changes, include a regression test and describe manual checks performed. Avoid posting customer data, copyrighted logos, or private print jobs.

This is an early release. Potential improvements include mixed-layout nesting, ICC-managed colour workflows, other currencies, and additional Illustrator automation. No feature is promised until implemented and validated.

## License

MIT — see LICENSE. Source is open for reuse and improvement.
