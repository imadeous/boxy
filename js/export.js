/**
 * Boxy - Production Export Engine
 * True 1:1 mm Vector SVG, Layered DXF (with smooth curves & mm units),
 * True Vector PDF (1:1 Artboard & Tiled A4/Letter Print — with optional embedded Mockup Design),
 * High-DPI PNG (with optional Mockup Design), and JSON Specs.
 */
(function (global) {
    'use strict';

    function hexToRgb(hex) {
        const clean = (hex || '#000000').replace('#', '');
        const n = parseInt(clean.length === 3
            ? clean.split('').map(c => c + c).join('')
            : clean, 16);
        return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    }

    const BoxyExport = {
        download(blob, filename) {
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            setTimeout(() => URL.revokeObjectURL(url), 1500);
        },

        /**
         * Export true 1:1 mm layered SVG (optionally with layered mockup artwork)
         */
        exportSVG(geom, opts = {}, filename = 'boxy-dieline.svg') {
            const sheetSide = opts.sheetSide === 'inside' ? 'inside' : 'outside';
            const { svg } = global.BoxyCore.composeSVG(geom, {
                showGrid: false,
                showPanels: false,
                sheetOverlay: 'none',
                showDimensions: !!opts.includeDimensions,
                showLabels: !!opts.includeLabels,
                showBleed: !!opts.includeBleed,
                showArtwork: !!opts.includeDesign,
                hideDielines: !!opts.hideDielines,
                mockupLayers: opts.includeDesign ? (opts.mockupLayers || []) : [],
                sheetSide,
                bleedMm: opts.bleedMm || 3,
                colorScheme: opts.colorScheme || 'print',
                unit: opts.unit || 'mm',
                darkMode: false,
                forExport: true,
                transparentBg: opts.transparentBg !== false
            });

            const header = '<?xml version="1.0" encoding="UTF-8" standalone="no"?>\n';
            const blob = new Blob([header + svg], { type: 'image/svg+xml;charset=utf-8' });
            this.download(blob, filename);
        },

        /**
         * Export high-DPI PNG (150 or 300 DPI) — supports Export With Design!
         */
        exportPNG(geom, opts = {}, filename = 'boxy-dieline.png') {
            const dpi = opts.dpi || 150;
            const includeDesign = !!opts.includeDesign;
            const sheetSide = opts.sheetSide === 'inside' ? 'inside' : 'outside';
            const { svg, totalW, totalH } = global.BoxyCore.composeSVG(geom, {
                showGrid: !!opts.includeGrid,
                showPanels: !includeDesign && !!opts.includePanels,
                sheetOverlay: 'none',
                showDimensions: !!opts.includeDimensions,
                showLabels: !!opts.includeLabels,
                showBleed: !!opts.includeBleed,
                showArtwork: includeDesign,
                hideDielines: !!opts.hideDielines,
                mockupLayers: includeDesign ? (opts.mockupLayers || []) : [],
                sheetSide,
                bleedMm: opts.bleedMm || 3,
                colorScheme: opts.colorScheme || 'print',
                unit: opts.unit || 'mm',
                darkMode: false,
                forExport: false,
                transparentBg: !!opts.transparentBg
            });

            let pxW = Math.round((totalW / 25.4) * dpi);
            let pxH = Math.round((totalH / 25.4) * dpi);
            const maxDim = 8192;
            if (pxW > maxDim || pxH > maxDim) {
                const ratio = maxDim / Math.max(pxW, pxH);
                pxW = Math.round(pxW * ratio);
                pxH = Math.round(pxH * ratio);
            }

            const sizedSvg = svg.replace(
                /<svg id="box-svg"[^>]*>/,
                `<svg id="box-svg" width="${pxW}" height="${pxH}" viewBox="0 0 ${totalW} ${totalH}" xmlns="http://www.w3.org/2000/svg">`
            );

            const canvas = document.createElement('canvas');
            canvas.width = pxW;
            canvas.height = pxH;
            const ctx = canvas.getContext('2d');
            const img = new Image();

            const svgBlob = new Blob([sizedSvg], { type: 'image/svg+xml;charset=utf-8' });
            const svgUrl = URL.createObjectURL(svgBlob);

            img.onload = () => {
                if (!opts.transparentBg) {
                    ctx.fillStyle = '#ffffff';
                    ctx.fillRect(0, 0, pxW, pxH);
                }
                ctx.drawImage(img, 0, 0, pxW, pxH);
                URL.revokeObjectURL(svgUrl);
                canvas.toBlob(blob => {
                    if (blob) this.download(blob, filename);
                }, 'image/png');
            };
            img.onerror = () => URL.revokeObjectURL(svgUrl);
            img.src = svgUrl;
        },

        /**
         * Draw structured vector geometry directly onto a jsPDF page at exact 1:1 mm scale
         */
        _drawVectorOnPDF(pdf, geom, opts, offsetX = 0, offsetY = 0, sheetSide = 'outside') {
            const core = global.BoxyCore;
            const scheme = core.COLOR_SCHEMES[opts.colorScheme || 'print'] || core.COLOR_SCHEMES.print;
            const cutRgb = hexToRgb(scheme.cut);
            const foldRgb = hexToRgb(scheme.fold);
            const bleedRgb = hexToRgb(scheme.bleed);
            const perfRgb = hexToRgb(scheme.perf);
            const pad = geom.padding ?? 48;
            const totalW = geom.patternW + pad * 2;
            const isInside = sheetSide === 'inside';
            const mx = (x) => (isInside ? (totalW - x) : x) + offsetX;

            const drawPaths = (paths, rgb, lineWidth, dashPattern) => {
                if (!paths || !paths.length) return;
                pdf.setDrawColor(rgb[0], rgb[1], rgb[2]);
                pdf.setLineWidth(lineWidth);
                if (typeof pdf.setLineDashPattern === 'function') {
                    pdf.setLineDashPattern(dashPattern || [], 0);
                }
                paths.forEach(d => {
                    const polylines = core.parsePathToPolylines(d, 20);
                    polylines.forEach(pl => {
                        for (let i = 1; i < pl.length; i++) {
                            pdf.line(
                                mx(pl[i - 1][0]),
                                pl[i - 1][1] + offsetY,
                                mx(pl[i][0]),
                                pl[i][1] + offsetY
                            );
                        }
                    });
                });
            };

            if (!opts.hideDielines) {
                if (opts.includeBleed) {
                    const bleedMm = opts.bleedMm || 3;
                    const bleedPaths = (geom.bleeds && geom.bleeds.length)
                        ? geom.bleeds
                        : [`M ${pad - bleedMm} ${pad - bleedMm} L ${pad + geom.patternW + bleedMm} ${pad - bleedMm} L ${pad + geom.patternW + bleedMm} ${pad + geom.patternH + bleedMm} L ${pad - bleedMm} ${pad + geom.patternH + bleedMm} Z`];
                    drawPaths(bleedPaths, bleedRgb, 0.2, [1.5, 1.5]);
                }

                drawPaths(geom.folds, foldRgb, 0.25, [3, 2]);
                drawPaths(geom.perfs, perfRgb, 0.25, [1.2, 1.2]);
                drawPaths(geom.cuts, cutRgb, 0.35, []);

                if (typeof pdf.setLineDashPattern === 'function') {
                    pdf.setLineDashPattern([], 0);
                }
            }

            if (opts.includeLabels && Array.isArray(geom.labels)) {
                pdf.setTextColor(100, 116, 139);
                pdf.setFont('helvetica', 'normal');
                pdf.setFontSize(8);
                geom.labels.forEach(lbl => {
                    pdf.text(String(lbl.text), mx(lbl.x), lbl.y + offsetY, { align: 'center', baseline: 'middle' });
                });
            }

            if (opts.includeDimensions) {
                pdf.setTextColor(100, 116, 139);
                pdf.setFont('helvetica', 'normal');
                pdf.setFontSize(9);
                const sideNote = isInside ? ' · INSIDE (MIRRORED)' : '';
                const infoText = `Blank: ${core.formatLen(geom.patternW, opts.unit || 'mm')} × ${core.formatLen(geom.patternH, opts.unit || 'mm')} (Scale 1:1)${sideNote}`;
                pdf.text(infoText, pad + offsetX, pad - 8 + offsetY);
            }
        },

        /**
         * Export 100% True Vector PDF at exact 1:1 mm scale — with optional embedded Mockup Design!
         * Supports single exact artboard (Outside, Inside Mirrored, or Both Sides 2-Page Duplex)
         * OR multi-page tiled A4/Letter home printing.
         */
        async exportPDF(geom, opts = {}, filename = 'boxy-dieline.pdf') {
            if (!global.jspdf || !global.jspdf.jsPDF) {
                alert('PDF library failed to load. Check your internet connection.');
                return;
            }
            const { jsPDF } = global.jspdf;
            const pad = geom.padding ?? 48;
            const totalW = geom.patternW + pad * 2;
            const totalH = geom.patternH + pad * 2;
            const tileMode = opts.pdfMode || 'single';
            const reqSide = opts.sheetSide || 'outside';
            const sides = reqSide === 'both' ? ['outside', 'inside'] : [reqSide === 'inside' ? 'inside' : 'outside'];

            // Pre-rasterize layered mockup artwork per side if Export With Design is enabled
            const artBySide = {};
            const hasDesign = !!opts.includeDesign && Array.isArray(opts.mockupLayers) && opts.mockupLayers.some(l => l && l.visible);
            if (hasDesign && global.BoxyMockup) {
                for (const side of sides) {
                    try {
                        const art = await global.BoxyMockup.rasterizeArtworkCanvas(geom, opts.mockupLayers, {
                            pxPerMm: 5.5,
                            maxDim: 4096,
                            showBleed: !!opts.includeBleed,
                            bleedMm: opts.bleedMm || 3,
                            sheetSide: side
                        });
                        if (art && art.canvas) {
                            artBySide[side] = art.canvas.toDataURL('image/png');
                        }
                    } catch (err) {
                        console.warn(`Could not rasterize ${side} artwork for PDF:`, err);
                    }
                }
            }

            if (tileMode === 'single') {
                const orient = totalW > totalH ? 'landscape' : 'portrait';
                const pdf = new jsPDF({
                    orientation: orient,
                    unit: 'mm',
                    format: [totalW, totalH]
                });
                sides.forEach((side, sIdx) => {
                    if (sIdx > 0) pdf.addPage([totalW, totalH], orient);
                    if (artBySide[side]) {
                        pdf.addImage(artBySide[side], 'PNG', 0, 0, totalW, totalH);
                    }
                    this._drawVectorOnPDF(pdf, geom, opts, 0, 0, side);
                });
                pdf.save(filename);
                return;
            }

            // Tiled printable PDF with registration marks & assembly grid
            const pageW = tileMode === 'tiled-letter' ? 215.9 : 210;
            const pageH = tileMode === 'tiled-letter' ? 279.4 : 297;
            const margin = 15;
            const usableW = pageW - margin * 2;
            const usableH = pageH - margin * 2;

            const cols = Math.max(1, Math.ceil(geom.patternW / usableW));
            const rows = Math.max(1, Math.ceil(geom.patternH / usableH));

            const pdf = new jsPDF({
                orientation: 'portrait',
                unit: 'mm',
                format: [pageW, pageH]
            });

            let first = true;
            for (const side of sides) {
                const sideLabel = side === 'inside' ? 'INSIDE (MIRRORED)' : 'OUTSIDE';
                for (let r = 0; r < rows; r++) {
                    for (let c = 0; c < cols; c++) {
                        if (!first) pdf.addPage([pageW, pageH], 'portrait');
                        first = false;

                        const offX = margin - pad - c * usableW;
                        const offY = margin - pad - r * usableH;

                        if (artBySide[side]) {
                            pdf.addImage(artBySide[side], 'PNG', offX, offY, totalW, totalH);
                        }

                        this._drawVectorOnPDF(pdf, geom, opts, offX, offY, side);

                        // Mask page margins cleanly with white strips
                        pdf.setFillColor(255, 255, 255);
                        pdf.rect(0, 0, pageW, margin, 'F');
                        pdf.rect(0, pageH - margin, pageW, margin, 'F');
                        pdf.rect(0, 0, margin, pageH, 'F');
                        pdf.rect(pageW - margin, 0, margin, pageH, 'F');

                        pdf.setDrawColor(148, 163, 184);
                        pdf.setLineWidth(0.2);
                        if (typeof pdf.setLineDashPattern === 'function') {
                            pdf.setLineDashPattern([2, 2], 0);
                        }
                        pdf.rect(margin, margin, usableW, usableH, 'S');
                        if (typeof pdf.setLineDashPattern === 'function') {
                            pdf.setLineDashPattern([], 0);
                        }

                        const corners = [
                            [margin, margin],
                            [pageW - margin, margin],
                            [margin, pageH - margin],
                            [pageW - margin, pageH - margin]
                        ];
                        pdf.setDrawColor(30, 41, 59);
                        pdf.setLineWidth(0.25);
                        corners.forEach(([cx, cy]) => {
                            pdf.line(cx - 4, cy, cx + 4, cy);
                            pdf.line(cx, cy - 4, cx, cy + 4);
                        });

                        pdf.setFont('helvetica', 'bold');
                        pdf.setFontSize(8);
                        pdf.setTextColor(71, 85, 105);
                        pdf.text(
                            `BOXY 1:1 TILED [${sideLabel}] — Row ${r + 1}/${rows}, Col ${c + 1}/${cols}  |  Print at 100%`,
                            margin,
                            margin - 5
                        );

                        if (r === 0 && c === 0) {
                            const rx = pageW - margin - 50;
                            const ry = pageH - margin + 7;
                            pdf.setDrawColor(15, 23, 42);
                            pdf.setLineWidth(0.4);
                            pdf.line(rx, ry, rx + 50, ry);
                            pdf.line(rx, ry - 2, rx, ry + 2);
                            pdf.line(rx + 50, ry - 2, rx + 50, ry + 2);
                            pdf.setFont('helvetica', 'normal');
                            pdf.setFontSize(7);
                            pdf.text('50mm scale check', rx + 25, ry - 2.5, { align: 'center' });
                        }
                    }
                }
            }

            pdf.save(filename);
        },

        /**
         * Export CAD-ready AutoCAD DXF (1:1 mm, proper LAYERS, DASHED fold linetype, smooth tessellated curves)
         */
        exportDXF(geom, opts = {}, filename = 'boxy-dieline.dxf') {
            const core = global.BoxyCore;
            const pad = geom.padding ?? 48;
            const totalH = geom.patternH + pad * 2;
            const curves = opts.curveSegments || 24;

            let dxf = '';
            dxf += '0\nSECTION\n2\nHEADER\n';
            dxf += '9\n$ACADVER\n1\nAC1009\n';
            dxf += '9\n$INSUNITS\n70\n4\n';
            dxf += '9\n$MEASUREMENT\n70\n1\n';
            dxf += '0\nENDSEC\n';

            dxf += '0\nSECTION\n2\nTABLES\n';
            dxf += '0\nTABLE\n2\nLTYPE\n70\n2\n';
            dxf += '0\nLTYPE\n2\nCONTINUOUS\n70\n0\n3\nSolid line\n72\n65\n73\n0\n40\n0.0\n';
            dxf += '0\nLTYPE\n2\nDASHED\n70\n0\n3\nDashed __ __ __\n72\n65\n73\n2\n40\n6.0\n49\n4.0\n49\n-2.0\n';
            dxf += '0\nENDTAB\n';

            dxf += '0\nTABLE\n2\nLAYER\n70\n4\n';
            dxf += '0\nLAYER\n2\nCUT\n70\n0\n62\n1\n6\nCONTINUOUS\n';
            dxf += '0\nLAYER\n2\nFOLD\n70\n0\n62\n5\n6\nDASHED\n';
            dxf += '0\nLAYER\n2\nBLEED\n70\n0\n62\n3\n6\nDASHED\n';
            dxf += '0\nLAYER\n2\nPERF\n70\n0\n62\n30\n6\nDASHED\n';
            dxf += '0\nENDTAB\n';
            dxf += '0\nENDSEC\n';

            dxf += '0\nSECTION\n2\nBLOCKS\n0\nENDSEC\n';
            dxf += '0\nSECTION\n2\nENTITIES\n';

            const emitPaths = (paths, layer, linetype) => {
                if (!paths || !paths.length) return;
                paths.forEach(d => {
                    const polylines = core.parsePathToPolylines(d, curves);
                    polylines.forEach(pl => {
                        for (let i = 1; i < pl.length; i++) {
                            const x1 = pl[i - 1][0] - pad;
                            const y1 = (totalH - pl[i - 1][1]) - pad;
                            const x2 = pl[i][0] - pad;
                            const y2 = (totalH - pl[i][1]) - pad;
                            if (Math.hypot(x2 - x1, y2 - y1) < 0.001) continue;
                            dxf += `0\nLINE\n8\n${layer}\n6\n${linetype}\n`;
                            dxf += `10\n${x1.toFixed(4)}\n20\n${y1.toFixed(4)}\n30\n0.0\n`;
                            dxf += `11\n${x2.toFixed(4)}\n21\n${y2.toFixed(4)}\n31\n0.0\n`;
                        }
                    });
                });
            };

            emitPaths(geom.cuts, 'CUT', 'CONTINUOUS');
            emitPaths(geom.folds, 'FOLD', 'DASHED');
            emitPaths(geom.perfs, 'PERF', 'DASHED');
            if (opts.includeBleed) {
                const bleedMm = opts.bleedMm || 3;
                const bleedPaths = (geom.bleeds && geom.bleeds.length)
                    ? geom.bleeds
                    : [`M ${pad - bleedMm} ${pad - bleedMm} L ${pad + geom.patternW + bleedMm} ${pad - bleedMm} L ${pad + geom.patternW + bleedMm} ${pad + geom.patternH + bleedMm} L ${pad - bleedMm} ${pad + geom.patternH + bleedMm} Z`];
                emitPaths(bleedPaths, 'BLEED', 'DASHED');
            }

            dxf += '0\nENDSEC\n0\nEOF\n';

            const blob = new Blob([dxf], { type: 'application/dxf' });
            this.download(blob, filename);
        },

        /**
         * Export parametric design specification as JSON
         */
        exportJSON(styleId, params, unit = 'mm', filename = 'boxy-design.json', mockupLayers = []) {
            const payload = {
                app: 'Boxy Parametric Dieline Studio',
                version: 3,
                exportedAt: new Date().toISOString(),
                styleId,
                unit,
                params,
                mockupLayers
            };
            const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
            this.download(blob, filename);
        }
    };

    global.BoxyExport = BoxyExport;
})(window);
