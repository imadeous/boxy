/**
 * Boxy Core Engine
 * Style registry, units conversion, geometry helpers, SVG path tessellator,
 * sheet-size calculator, and layered SVG composer.
 */
(function (global) {
    'use strict';

    const UNITS = {
        mm: { id: 'mm', label: 'mm', factor: 1, decimals: 1, step: 1 },
        cm: { id: 'cm', label: 'cm', factor: 10, decimals: 2, step: 0.1 },
        in: { id: 'in', label: 'in', factor: 25.4, decimals: 2, step: 0.05 }
    };

    const SHEETS = [
        { id: 'A4', name: 'A4', w: 210, h: 297 },
        { id: 'Letter', name: 'US Letter', w: 215.9, h: 279.4 },
        { id: 'A3', name: 'A3', w: 297, h: 420 },
        { id: 'Tabloid', name: 'Tabloid', w: 279.4, h: 431.8 },
        { id: 'SRA3', name: 'SRA3', w: 320, h: 450 },
        { id: 'A2', name: 'A2', w: 420, h: 594 },
        { id: 'B2', name: 'B2 (50×70)', w: 500, h: 707 },
        { id: 'A1', name: 'A1', w: 594, h: 841 },
        { id: 'B1', name: 'B1 (70×100)', w: 707, h: 1000 }
    ];

    const COLOR_SCHEMES = {
        print: {
            name: 'Print Standard',
            cut: '#e11d48',
            fold: '#2563eb',
            bleed: '#10b981',
            perf: '#d97706',
            panelFill: 'rgba(241, 245, 249, 0.72)',
            panelFillDark: 'rgba(30, 41, 59, 0.75)',
            dim: '#64748b',
            label: '#475569',
            labelDark: '#94a3b8',
            grid: '#e2e8f0',
            gridMajor: '#cbd5e1',
            gridDark: '#1e293b',
            gridMajorDark: '#334155'
        },
        blueprint: {
            name: 'Studio Classic',
            cut: '#0f172a',
            cutDark: '#f8fafc',
            fold: '#3b82f6',
            bleed: '#10b981',
            perf: '#f59e0b',
            panelFill: 'rgba(238, 242, 255, 0.55)',
            panelFillDark: 'rgba(30, 41, 59, 0.75)',
            dim: '#64748b',
            label: '#475569',
            labelDark: '#94a3b8',
            grid: '#e2e8f0',
            gridMajor: '#cbd5e1',
            gridDark: '#1e293b',
            gridMajorDark: '#334155'
        },
        laser: {
            name: 'Laser / Cutter RGB',
            cut: '#ff0000',
            fold: '#0000ff',
            bleed: '#00a844',
            perf: '#ff8800',
            panelFill: 'rgba(255, 247, 237, 0.45)',
            panelFillDark: 'rgba(30, 41, 59, 0.75)',
            dim: '#64748b',
            label: '#475569',
            labelDark: '#94a3b8',
            grid: '#e2e8f0',
            gridMajor: '#cbd5e1',
            gridDark: '#1e293b',
            gridMajorDark: '#334155'
        }
    };

    const MATERIAL_PRESETS = [
        { id: 'cardstock', name: 'Cardstock (300gsm)', caliper: 0.4 },
        { id: 'carton', name: 'Folding Carton (400gsm)', caliper: 0.6 },
        { id: 'eflute', name: 'E-Flute Corrugated', caliper: 1.5 },
        { id: 'bflute', name: 'B-Flute Corrugated', caliper: 3.0 },
        { id: 'rigid', name: 'Greyboard / Chipboard', caliper: 2.0 }
    ];

    const styles = new Map();

    function roundNum(val, decimals = 2) {
        const p = Math.pow(10, decimals);
        return Math.round((Number(val) + Number.EPSILON) * p) / p;
    }

    function clampNum(val, min, max) {
        const n = Number(val);
        if (!Number.isFinite(n)) return min;
        return Math.max(min, Math.min(max, n));
    }

    function toDisplayUnit(mmVal, unitId = 'mm', type = 'length') {
        const n = Number(mmVal);
        if (!Number.isFinite(n)) return 0;
        if (type !== 'length') return roundNum(n, 2);
        const u = UNITS[unitId] || UNITS.mm;
        return roundNum(n / u.factor, u.decimals);
    }

    function fromDisplayUnit(displayVal, unitId = 'mm', type = 'length') {
        const n = Number(displayVal);
        if (!Number.isFinite(n)) return 0;
        if (type !== 'length') return n;
        const u = UNITS[unitId] || UNITS.mm;
        return roundNum(n * u.factor, 3);
    }

    function formatLen(mmVal, unitId = 'mm') {
        const u = UNITS[unitId] || UNITS.mm;
        const v = roundNum(mmVal / u.factor, u.id === 'mm' ? 1 : 2);
        return `${v} ${u.label}`;
    }

    function getParamUnitSuffix(param, unitId = 'mm') {
        if (param.unit) return param.unit;
        if (param.type === 'length') return (UNITS[unitId] || UNITS.mm).label;
        if (param.type === 'percent') return '%';
        if (param.type === 'count') return '';
        if (param.type === 'angle') return '°';
        return '';
    }

    function findFittingSheets(patternW, patternH, margin = 10) {
        const reqW = patternW + margin * 2;
        const reqH = patternH + margin * 2;
        return SHEETS.map(s => {
            const portrait = reqW <= s.w && reqH <= s.h;
            const landscape = reqW <= s.h && reqH <= s.w;
            const fits = portrait || landscape;
            const sheetArea = s.w * s.h;
            const util = fits ? Math.min(100, Math.round((patternW * patternH) / sheetArea * 100)) : 0;
            return {
                ...s,
                fits,
                orientation: portrait ? 'portrait' : (landscape ? 'landscape' : 'none'),
                utilization: util
            };
        });
    }

    /**
     * Evaluate a cubic or quadratic Bezier curve or elliptical arc into polyline points.
     */
    function tessellateQuad(x0, y0, x1, y1, x2, y2, segments = 16) {
        const pts = [];
        for (let i = 1; i <= segments; i++) {
            const t = i / segments;
            const mt = 1 - t;
            const x = mt * mt * x0 + 2 * mt * t * x1 + t * t * x2;
            const y = mt * mt * y0 + 2 * mt * t * y1 + t * t * y2;
            pts.push([x, y]);
        }
        return pts;
    }

    function tessellateCubic(x0, y0, x1, y1, x2, y2, x3, y3, segments = 20) {
        const pts = [];
        for (let i = 1; i <= segments; i++) {
            const t = i / segments;
            const mt = 1 - t;
            const x = mt * mt * mt * x0 + 3 * mt * mt * t * x1 + 3 * mt * t * t * x2 + t * t * t * x3;
            const y = mt * mt * mt * y0 + 3 * mt * mt * t * y1 + 3 * mt * t * t * y2 + t * t * t * y3;
            pts.push([x, y]);
        }
        return pts;
    }

    /**
     * SVG Arc to center parameterization and tessellation
     */
    function tessellateArc(x1, y1, rx, ry, phiDeg, largeArc, sweep, x2, y2, segments = 24) {
        if ((x1 === x2 && y1 === y2) || rx === 0 || ry === 0) {
            return [[x2, y2]];
        }
        rx = Math.abs(rx);
        ry = Math.abs(ry);
        const phi = (phiDeg * Math.PI) / 180;
        const cosPhi = Math.cos(phi);
        const sinPhi = Math.sin(phi);

        const dx2 = (x1 - x2) / 2;
        const dy2 = (y1 - y2) / 2;
        const x1p = cosPhi * dx2 + sinPhi * dy2;
        const y1p = -sinPhi * dx2 + cosPhi * dy2;

        let rxSq = rx * rx;
        let rySq = ry * ry;
        const x1pSq = x1p * x1p;
        const y1pSq = y1p * y1p;

        const lambda = x1pSq / rxSq + y1pSq / rySq;
        if (lambda > 1) {
            const scale = Math.sqrt(lambda);
            rx *= scale;
            ry *= scale;
            rxSq = rx * rx;
            rySq = ry * ry;
        }

        const num = Math.max(0, rxSq * rySq - rxSq * y1pSq - rySq * x1pSq);
        const den = rxSq * y1pSq + rySq * x1pSq;
        const sign = largeArc === sweep ? -1 : 1;
        const coef = sign * Math.sqrt(den === 0 ? 0 : num / den);
        const cxp = coef * ((rx * y1p) / ry);
        const cyp = coef * (-(ry * x1p) / rx);

        const cx = cosPhi * cxp - sinPhi * cyp + (x1 + x2) / 2;
        const cy = sinPhi * cxp + cosPhi * cyp + (y1 + y2) / 2;

        function vecAngle(ux, uy, vx, vy) {
            const dot = ux * vx + uy * vy;
            const len = Math.hypot(ux, uy) * Math.hypot(vx, vy);
            let ang = Math.acos(clampNum(dot / (len || 1), -1, 1));
            if (ux * vy - uy * vx < 0) ang = -ang;
            return ang;
        }

        const vx1 = (x1p - cxp) / rx;
        const vy1 = (y1p - cyp) / ry;
        const vx2 = (-x1p - cxp) / rx;
        const vy2 = (-y1p - cyp) / ry;

        const theta1 = vecAngle(1, 0, vx1, vy1);
        let dTheta = vecAngle(vx1, vy1, vx2, vy2);
        if (!sweep && dTheta > 0) dTheta -= 2 * Math.PI;
        if (sweep && dTheta < 0) dTheta += 2 * Math.PI;

        const pts = [];
        const steps = Math.max(8, Math.ceil((Math.abs(dTheta) / (Math.PI / 2)) * (segments / 2)));
        for (let i = 1; i <= steps; i++) {
            const t = theta1 + (dTheta * i) / steps;
            const ct = Math.cos(t);
            const st = Math.sin(t);
            const x = cosPhi * rx * ct - sinPhi * ry * st + cx;
            const y = sinPhi * rx * ct + cosPhi * ry * st + cy;
            pts.push([x, y]);
        }
        return pts;
    }

    /**
     * Parse SVG path `d` string (supports M/m, L/l, H/h, V/v, Q/q, C/c, A/a, Z/z)
     * into an array of polylines: Array<Array<[number, number]>>
     */
    function parsePathToPolylines(d, curveSegments = 18) {
        if (!d || typeof d !== 'string') return [];
        const tokens = d.match(/[a-zA-Z]|[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?/g);
        if (!tokens) return [];

        const polylines = [];
        let current = null;
        let cx = 0, cy = 0;
        let sx = 0, sy = 0;
        let i = 0;
        let cmd = '';

        const readNum = () => parseFloat(tokens[i++]);
        const hasNum = () => i < tokens.length && !/^[a-zA-Z]$/.test(tokens[i]);

        while (i < tokens.length) {
            if (/^[a-zA-Z]$/.test(tokens[i])) {
                cmd = tokens[i++];
            }

            switch (cmd) {
                case 'M':
                case 'm': {
                    const isRel = cmd === 'm';
                    const x = readNum() + (isRel ? cx : 0);
                    const y = readNum() + (isRel ? cy : 0);
                    cx = sx = x;
                    cy = sy = y;
                    current = [[cx, cy]];
                    polylines.push(current);
                    cmd = isRel ? 'l' : 'L';
                    break;
                }
                case 'L':
                case 'l': {
                    const isRel = cmd === 'l';
                    const x = readNum() + (isRel ? cx : 0);
                    const y = readNum() + (isRel ? cy : 0);
                    if (!current) {
                        current = [[cx, cy]];
                        polylines.push(current);
                    }
                    cx = x;
                    cy = y;
                    current.push([cx, cy]);
                    break;
                }
                case 'H':
                case 'h': {
                    const isRel = cmd === 'h';
                    const x = readNum() + (isRel ? cx : 0);
                    if (!current) {
                        current = [[cx, cy]];
                        polylines.push(current);
                    }
                    cx = x;
                    current.push([cx, cy]);
                    break;
                }
                case 'V':
                case 'v': {
                    const isRel = cmd === 'v';
                    const y = readNum() + (isRel ? cy : 0);
                    if (!current) {
                        current = [[cx, cy]];
                        polylines.push(current);
                    }
                    cy = y;
                    current.push([cx, cy]);
                    break;
                }
                case 'Q':
                case 'q': {
                    const isRel = cmd === 'q';
                    const x1 = readNum() + (isRel ? cx : 0);
                    const y1 = readNum() + (isRel ? cy : 0);
                    const x2 = readNum() + (isRel ? cx : 0);
                    const y2 = readNum() + (isRel ? cy : 0);
                    if (!current) {
                        current = [[cx, cy]];
                        polylines.push(current);
                    }
                    const pts = tessellateQuad(cx, cy, x1, y1, x2, y2, curveSegments);
                    pts.forEach(p => current.push(p));
                    cx = x2;
                    cy = y2;
                    break;
                }
                case 'C':
                case 'c': {
                    const isRel = cmd === 'c';
                    const x1 = readNum() + (isRel ? cx : 0);
                    const y1 = readNum() + (isRel ? cy : 0);
                    const x2 = readNum() + (isRel ? cx : 0);
                    const y2 = readNum() + (isRel ? cy : 0);
                    const x3 = readNum() + (isRel ? cx : 0);
                    const y3 = readNum() + (isRel ? cy : 0);
                    if (!current) {
                        current = [[cx, cy]];
                        polylines.push(current);
                    }
                    const pts = tessellateCubic(cx, cy, x1, y1, x2, y2, x3, y3, curveSegments);
                    pts.forEach(p => current.push(p));
                    cx = x3;
                    cy = y3;
                    break;
                }
                case 'A':
                case 'a': {
                    const isRel = cmd === 'a';
                    const rx = readNum();
                    const ry = readNum();
                    const rot = readNum();
                    const largeArc = readNum();
                    const sweep = readNum();
                    const x2 = readNum() + (isRel ? cx : 0);
                    const y2 = readNum() + (isRel ? cy : 0);
                    if (!current) {
                        current = [[cx, cy]];
                        polylines.push(current);
                    }
                    const pts = tessellateArc(cx, cy, rx, ry, rot, largeArc, sweep, x2, y2, curveSegments);
                    pts.forEach(p => current.push(p));
                    cx = x2;
                    cy = y2;
                    break;
                }
                case 'Z':
                case 'z': {
                    if (current && (cx !== sx || cy !== sy)) {
                        current.push([sx, sy]);
                    }
                    cx = sx;
                    cy = sy;
                    if (!hasNum()) {
                        cmd = '';
                    }
                    break;
                }
                default:
                    // Skip unknown token safely
                    i++;
                    break;
            }
        }
        return polylines.filter(pl => pl.length >= 2);
    }

    /**
     * Format clean SVG numbers
     */
    function f(n) {
        return Number(n).toFixed(2).replace(/\.00$/, '');
    }

    /**
     * Draw an engineering dimension annotation with extension ticks and label
     */
    function renderDimension(dim, unitId) {
        const { x1, y1, x2, y2, label, valueMm, vertical = false } = dim;
        const text = label || formatLen(valueMm, unitId);
        const mx = (x1 + x2) / 2;
        const my = (y1 + y2) / 2;
        const tick = 3.5;

        let out = `<g class="dim-item">`;
        out += `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" class="dimension-line"/>`;
        if (vertical) {
            out += `<line x1="${f(x1 - tick)}" y1="${f(y1)}" x2="${f(x1 + tick)}" y2="${f(y1)}" class="dimension-line"/>`;
            out += `<line x1="${f(x2 - tick)}" y1="${f(y2)}" x2="${f(x2 + tick)}" y2="${f(y2)}" class="dimension-line"/>`;
            const tx = x1 + (dim.offset || 12);
            out += `<text x="${f(tx)}" y="${f(my)}" class="dimension-text" text-anchor="middle" dominant-baseline="middle" transform="rotate(${dim.rotate ?? 90},${f(tx)},${f(my)})">${text}</text>`;
        } else {
            out += `<line x1="${f(x1)}" y1="${f(y1 - tick)}" x2="${f(x1)}" y2="${f(y1 + tick)}" class="dimension-line"/>`;
            out += `<line x1="${f(x2)}" y1="${f(y2 - tick)}" x2="${f(x2)}" y2="${f(y2 + tick)}" class="dimension-line"/>`;
            const ty = y1 + (dim.offset || -8);
            out += `<text x="${f(mx)}" y="${f(ty)}" class="dimension-text" text-anchor="middle" dominant-baseline="middle">${text}</text>`;
        }
        out += `</g>`;
        return out;
    }

    /**
     * Compose a complete, layered, print-ready or screen-ready SVG from structured geometry.
     */
    function composeSVG(geom, opts = {}) {
        const {
            showGrid = true,
            showDimensions = true,
            showLabels = true,
            showBleed = false,
            showPanels = true,
            showArtwork = true,
            hideDielines = false,
            mockupLayers = [],
            sheetSide = 'outside',
            sheetOverlay = 'none',
            colorScheme = 'print',
            unit = 'mm',
            darkMode = false,
            forExport = false,
            transparentBg = false,
            bleedMm = 3
        } = opts;

        const scheme = COLOR_SCHEMES[colorScheme] || COLOR_SCHEMES.print;
        const pad = geom.padding ?? 48;
        const totalW = geom.patternW + pad * 2;
        const totalH = geom.patternH + pad * 2;
        const isInside = sheetSide === 'inside';
        const mirrorStart = isInside ? `<g transform="translate(${f(totalW)},0) scale(-1,1)">` : '';
        const mirrorEnd = isInside ? '</g>' : '';

        const cutColor = (darkMode && !forExport && scheme.cutDark) ? scheme.cutDark : scheme.cut;
        const foldColor = scheme.fold;
        const bleedColor = scheme.bleed;
        const perfColor = scheme.perf;
        const panelFill = (darkMode && !forExport) ? scheme.panelFillDark : scheme.panelFill;
        const labelColor = (darkMode && !forExport) ? scheme.labelDark : scheme.label;
        const dimColor = scheme.dim;
        const gridMinor = (darkMode && !forExport) ? scheme.gridDark : scheme.grid;
        const gridMajor = (darkMode && !forExport) ? scheme.gridMajorDark : scheme.gridMajor;
        const bgColor = (darkMode && !forExport) ? '#0b1120' : '#ffffff';

        // Dynamic font sizing proportional to pattern size so text stays readable on tiny & huge boxes
        const diag = Math.hypot(geom.patternW, geom.patternH);
        const baseFont = clampNum(diag / 52, 8, 16);
        const strokeCut = forExport ? 0.35 : clampNum(diag / 480, 1.0, 2.2);
        const strokeFold = forExport ? 0.25 : clampNum(diag / 650, 0.75, 1.5);

        const sizeAttrs = forExport
            ? `width="${f(totalW)}mm" height="${f(totalH)}mm" viewBox="0 0 ${f(totalW)} ${f(totalH)}"`
            : `width="${f(totalW)}" height="${f(totalH)}" viewBox="0 0 ${f(totalW)} ${f(totalH)}"`;

        let svg = `<svg id="box-svg" ${sizeAttrs} xmlns="http://www.w3.org/2000/svg">`;

        svg += `<style>
            .cut-line { stroke: ${cutColor}; stroke-width: ${f(strokeCut)}; fill: none; stroke-linecap: round; stroke-linejoin: round; }
            .fold-line { stroke: ${foldColor}; stroke-width: ${f(strokeFold)}; stroke-dasharray: ${f(strokeFold * 5)},${f(strokeFold * 3)}; fill: none; stroke-linecap: round; }
            .bleed-line { stroke: ${bleedColor}; stroke-width: ${f(strokeFold)}; stroke-dasharray: ${f(strokeFold * 2.5)},${f(strokeFold * 2.5)}; fill: none; }
            .perf-line { stroke: ${perfColor}; stroke-width: ${f(strokeFold * 1.1)}; stroke-dasharray: ${f(strokeFold * 2)},${f(strokeFold * 2)}; fill: none; }
            .panel-fill { fill: ${panelFill}; stroke: none; }
            .grid-minor { stroke: ${gridMinor}; stroke-width: 0.4; fill: none; }
            .grid-major { stroke: ${gridMajor}; stroke-width: 0.7; fill: none; }
            .sheet-guide { stroke: #94a3b8; stroke-width: 1; stroke-dasharray: 6,4; fill: rgba(148,163,184,0.06); }
            .dimension-line { stroke: ${dimColor}; stroke-width: ${f(Math.max(0.45, strokeFold * 0.65))}; fill: none; }
            .dimension-text { font: 600 ${f(baseFont * 0.92)}px 'JetBrains Mono', ui-monospace, monospace; fill: ${dimColor}; }
            .label-text { font: 600 ${f(baseFont)}px 'Plus Jakarta Sans', system-ui, sans-serif; fill: ${labelColor}; }
            .label-sub { font: 500 ${f(baseFont * 0.78)}px 'JetBrains Mono', ui-monospace, monospace; fill: ${dimColor}; }
        </style>`;

        if (!transparentBg) {
            svg += `<rect x="0" y="0" width="${f(totalW)}" height="${f(totalH)}" fill="${bgColor}"/>`;
        }

        // Layer 1: Engineering 10mm / 50mm Grid
        if (showGrid && !forExport) {
            svg += `<g id="layer-grid">`;
            const step = 10;
            for (let x = 0; x <= totalW; x += step) {
                const cls = x % 50 === 0 ? 'grid-major' : 'grid-minor';
                svg += `<line x1="${f(x)}" y1="0" x2="${f(x)}" y2="${f(totalH)}" class="${cls}"/>`;
            }
            for (let y = 0; y <= totalH; y += step) {
                const cls = y % 50 === 0 ? 'grid-major' : 'grid-minor';
                svg += `<line x1="0" y1="${f(y)}" x2="${f(totalW)}" y2="${f(y)}" class="${cls}"/>`;
            }
            svg += `</g>`;
        }

        // Layer 2: Standard Sheet Fit Overlay (A4, A3, Letter, etc.)
        if (sheetOverlay && sheetOverlay !== 'none' && !forExport) {
            const sheet = SHEETS.find(s => s.id === sheetOverlay);
            if (sheet) {
                const useLandscape = geom.patternW > geom.patternH;
                const sw = useLandscape ? Math.max(sheet.w, sheet.h) : Math.min(sheet.w, sheet.h);
                const sh = useLandscape ? Math.min(sheet.w, sheet.h) : Math.max(sheet.w, sheet.h);
                const sx = (totalW - sw) / 2;
                const sy = (totalH - sh) / 2;
                const fits = geom.patternW + 10 <= sw && geom.patternH + 10 <= sh;
                svg += `<g id="layer-sheet">`;
                svg += `<rect x="${f(sx)}" y="${f(sy)}" width="${f(sw)}" height="${f(sh)}" class="sheet-guide" style="stroke:${fits ? '#10b981' : '#f43f5e'}"/>`;
                svg += `<text x="${f(sx + 6)}" y="${f(sy + baseFont + 4)}" class="dimension-text" style="fill:${fits ? '#10b981' : '#f43f5e'}">${sheet.name} (${Math.round(sw)}×${Math.round(sh)}mm) — ${fits ? 'Fits' : 'Exceeds Sheet'}</text>`;
                svg += `</g>`;
            }
        }

        // Layer 3: Subtle Panel Fill (helps visualize board vs cutouts)
        if (showPanels && !forExport && Array.isArray(geom.panels) && geom.panels.length) {
            svg += `<g id="layer-panels">${mirrorStart}`;
            geom.panels.forEach(p => {
                svg += `<path d="${p}" class="panel-fill"/>`;
            });
            svg += `${mirrorEnd}</g>`;
        }

        // Layer 3.5: Layered Mockup Artwork (filtered by sheetSide: 'outside' | 'inside')
        if (showArtwork && global.BoxyMockup && Array.isArray(mockupLayers) && mockupLayers.length) {
            const art = global.BoxyMockup.buildArtworkSVGParts(geom, mockupLayers, { showBleed, bleedMm, sheetSide });
            if (art.defs) svg += art.defs;
            if (art.group) svg += art.group;
        }

        // Layer 4: Print Bleed Boundary (+bleedMm around pattern bounding box or custom bleed paths)
        if (showBleed && !hideDielines) {
            svg += `<g id="layer-bleed">${mirrorStart}`;
            if (Array.isArray(geom.bleeds) && geom.bleeds.length) {
                geom.bleeds.forEach(p => {
                    svg += `<path d="${p}" class="bleed-line"/>`;
                });
            } else {
                const bx = pad - bleedMm;
                const by = pad - bleedMm;
                const bw = geom.patternW + bleedMm * 2;
                const bh = geom.patternH + bleedMm * 2;
                svg += `<path d="M ${f(bx)} ${f(by)} L ${f(bx + bw)} ${f(by)} L ${f(bx + bw)} ${f(by + bh)} L ${f(bx)} ${f(by + bh)} Z" class="bleed-line"/>`;
            }
            svg += `${mirrorEnd}</g>`;
        }

        // Layer 5-7: Fold, Perforation, and Cut Lines (can be hidden for clean artwork proof PNG/PDF)
        if (!hideDielines) {
            svg += `<g id="layer-fold">${mirrorStart}`;
            (geom.folds || []).forEach(p => {
                svg += `<path d="${p}" class="fold-line"/>`;
            });
            svg += `${mirrorEnd}</g>`;

            if (Array.isArray(geom.perfs) && geom.perfs.length) {
                svg += `<g id="layer-perf">${mirrorStart}`;
                geom.perfs.forEach(p => {
                    svg += `<path d="${p}" class="perf-line"/>`;
                });
                svg += `${mirrorEnd}</g>`;
            }

            svg += `<g id="layer-cut">${mirrorStart}`;
            (geom.cuts || []).forEach(p => {
                svg += `<path d="${p}" class="cut-line"/>`;
            });
            svg += `${mirrorEnd}</g>`;
        }

        // Layer 8: Panel Labels (mirrored position on Inside view so text stays right-reading)
        if (showLabels && Array.isArray(geom.labels) && geom.labels.length) {
            svg += `<g id="layer-labels">`;
            geom.labels.forEach(lbl => {
                const lx = isInside ? (totalW - lbl.x) : lbl.x;
                const ly = lbl.y;
                const rotAng = lbl.rotate ? (isInside ? -lbl.rotate : lbl.rotate) : 0;
                const rot = rotAng ? ` transform="rotate(${rotAng},${f(lx)},${f(ly)})"` : '';
                if (lbl.sub) {
                    svg += `<text x="${f(lx)}" y="${f(ly - baseFont * 0.45)}" class="label-text" text-anchor="middle" dominant-baseline="middle"${rot}>${lbl.text}</text>`;
                    svg += `<text x="${f(lx)}" y="${f(ly + baseFont * 0.65)}" class="label-sub" text-anchor="middle" dominant-baseline="middle"${rot}>${lbl.sub}</text>`;
                } else {
                    svg += `<text x="${f(lx)}" y="${f(ly)}" class="label-text" text-anchor="middle" dominant-baseline="middle"${rot}>${lbl.text}</text>`;
                }
            });
            svg += `</g>`;
        }

        // Layer 9: Engineering Dimensions
        if (showDimensions) {
            svg += `<g id="layer-dimensions">`;
            // Overall width dimension (top)
            svg += renderDimension({
                x1: pad,
                y1: pad - 24,
                x2: pad + geom.patternW,
                y2: pad - 24,
                label: `Blank W: ${formatLen(geom.patternW, unit)}`,
                offset: -9
            }, unit);

            // Overall height dimension (right)
            svg += renderDimension({
                x1: pad + geom.patternW + 24,
                y1: pad,
                x2: pad + geom.patternW + 24,
                y2: pad + geom.patternH,
                label: `Blank H: ${formatLen(geom.patternH, unit)}`,
                vertical: true,
                offset: 12,
                rotate: 90
            }, unit);

            // Style-specific dimensions (mirrored cleanly on Inside view)
            (geom.dimensions || []).forEach(dim => {
                if (isInside) {
                    svg += renderDimension({
                        ...dim,
                        x1: totalW - dim.x1,
                        x2: totalW - dim.x2,
                        offset: dim.vertical ? -(dim.offset || 12) : dim.offset
                    }, unit);
                } else {
                    svg += renderDimension(dim, unit);
                }
            });
            svg += `</g>`;
        }

        svg += `</svg>`;
        return { svg, totalW, totalH };
    }

    const BoxyCore = {
        UNITS,
        SHEETS,
        COLOR_SCHEMES,
        MATERIAL_PRESETS,

        registerStyle(styleDef) {
            styles.set(styleDef.id, styleDef);
        },
        getStyle(id) {
            return styles.get(id) || Array.from(styles.values())[0];
        },
        getAllStyles() {
            return Array.from(styles.values());
        },

        f,
        roundNum,
        clampNum,
        toDisplayUnit,
        fromDisplayUnit,
        formatLen,
        getParamUnitSuffix,
        findFittingSheets,
        parsePathToPolylines,
        composeSVG
    };

    global.BoxyCore = BoxyCore;
})(window);
