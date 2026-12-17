# Changelog

## 0.2.0

- The resolution tool now accepts 1:1, 1:2, 1:5, 1:10 and 1:20 artwork scales. Enter working-file dimensions and final-output bleed/PPI; the tool reports the final trim, full-bleed pixel requirement and effective PPI at final size. Paper presets reset the scale to 1:1. Example: 200 × 300 mm at 1:10 with a 4000 × 6000 pixel image gives 2000 × 3000 mm and 50.8 PPI at final trim.
- Added optional centre photo/logo in the SVG QR generator; high error correction, a bounded image plate, and embedded PNG export.
- Added focused regression tests and continuous integration.

## 0.1.0

- Initial release.
