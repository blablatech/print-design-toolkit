// Print & Design Toolkit v0.1.0 — MIT License.
// Adobe Illustrator ExtendScript; intended for Illustrator 2022 and compatible versions.
// Creates a NEW CMYK document; never modifies an existing document.
#target illustrator
(function () {
    var mmToPt = 72 / 25.4;
    var size = prompt("Paper size: A4, A5, A3 or custom", "A4");
    if (size === null) return;
    size = String(size).toUpperCase();
    var w, h;
    if (size === "A4") { w = 210; h = 297; }
    else if (size === "A5") { w = 148; h = 210; }
    else if (size === "A3") { w = 297; h = 420; }
    else if (size === "CUSTOM") {
        var a = prompt("Width in mm", "210"), b = prompt("Height in mm", "297");
        if (a === null || b === null) return;
        w = Number(a); h = Number(b);
    } else { alert("Choose A4, A5, A3 or custom."); return; }
    var orientation = prompt("Orientation: portrait or landscape", "portrait");
    if (orientation === null) return;
    orientation = String(orientation).toLowerCase();
    if (orientation !== "portrait" && orientation !== "landscape") {
        alert("Choose portrait or landscape."); return;
    }
    if ((orientation === "landscape" && h > w) || (orientation === "portrait" && w > h)) {
        var temp = w; w = h; h = temp;
    }
    var bleedText = prompt("Bleed guide per side (mm)", "3");
    if (bleedText === null) return;
    var bleed = Number(bleedText);
    if (!isFinite(w) || !isFinite(h) || !isFinite(bleed) || w <= 0 || h <= 0 || bleed < 0 || w + 2 * bleed > 5700 || h + 2 * bleed > 5700) {
        alert("Invalid size or bleed. Maximum extent is 5700 mm."); return;
    }
    try {
        var doc = app.documents.add(DocumentColorSpace.CMYK, w * mmToPt, h * mmToPt);
        var art = doc.artboards[0]; art.name = size + " trim";
        if (bleed > 0) {
            var r = art.artboardRect, bp = bleed * mmToPt;
            var guideLayer = doc.layers.add(); guideLayer.name = "Bleed guide (non-printing)";
            guideLayer.printable = false;
            var guide = guideLayer.pathItems.rectangle(r[1] + bp, r[0] - bp, (w + 2 * bleed) * mmToPt, (h + 2 * bleed) * mmToPt);
            guide.filled = false; guide.stroked = true; guide.guides = true;
            guideLayer.locked = true;
            doc.activeLayer = doc.layers[doc.layers.length - 1];
        }
        alert("Created CMYK artboard " + w + " × " + h + " mm. The bleed guide is visual only; set actual document bleed separately in Document Setup.");
    } catch (e) { alert("Unable to create the artboard: " + e.message); }
}());
