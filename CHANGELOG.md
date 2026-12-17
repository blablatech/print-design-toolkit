# Changelog

## 0.3.1

- Removed the Print Costing tool and its calculation code. The other four toolkit tabs and download formats are unchanged.

## 0.3.0

- Added card-based QR content selection for websites, vCard contacts, Wi-Fi, email, phone, SMS, WhatsApp, locations, events and plain text.
- Extended QR encoding to versions 1–40 with a locally vendored MIT implementation and logo placement that avoids alignment patterns.
- Added card-based SVG, vector PDF, PNG, JPEG, WebP and TIFF downloads for QR and sheet layout, selectable raster resolutions and export limits.
- Added regression tests for QR payloads, extended capacity, export data and menu handlers; verified representative QR symbols using an independent decoder.

## 0.2.0

- The resolution tool now accepts 1:1, 1:2, 1:5, 1:10 and 1:20 artwork scales. Enter working-file dimensions and final-output bleed/PPI; the tool reports the final trim, full-bleed pixel requirement and effective PPI at final size. Paper presets reset the scale to 1:1. Example: 200 × 300 mm at 1:10 with a 4000 × 6000 pixel image gives 2000 × 3000 mm and 50.8 PPI at final trim.
- Added optional centre photo/logo in the SVG QR generator; high error correction, a bounded image plate, and embedded PNG export.
- Added focused regression tests and continuous integration.

## 0.1.0

- Initial release.
