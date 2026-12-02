/**
 * Style 8: Hexagon Tear-Strip / Glue-End Box
 * 6-sided hexagonal carton featuring:
 * - Full regular hexagonal top lid (with perforated tear-zipper strip) & solid hex base on F3
 * - Full-span rectangular inner sealing/support flaps (S × √3·S) on opposite panel F6
 * - Tapered 60° trapezoidal dust flaps on F1, F2, F4, F5
 * - Right-side glue tab on F6
 */
(function (global) {
    'use strict';

    const core = global.BoxyCore;
    const f = core.f;

    core.registerStyle({
        id: 'hexagon-tear-strip',
        name: 'Hexagon Tear-Strip Box',
        shortName: 'Hex Tear-Strip',
        category: 'Gift & Specialty',
        fefco: 'Hex Glue-End',
        accent: '#f97316',
        badges: ['6-Sided', 'Tear Strip', 'Glue-End'],
        description: 'Sealed 6-sided hexagonal carton with full-span inner support flaps, tapered dust flaps, and an easy-open perforated tear-zipper across the top lid.',

        defaults: {
            side: 45,
            height: 135,
            glueFlap: 14,
            dustHeight: 22,
            cornerRadius: 2.5,
            tearStrip: true,
            tearStripWidth: 10
        },

        presets: [
            { name: 'Snack / Tea Tube', values: { side: 42, height: 140, glueFlap: 14, dustHeight: 20, tearStrip: true, tearStripWidth: 10 } },
            { name: 'Bottle / Beverage', values: { side: 50, height: 210, glueFlap: 16, dustHeight: 26, tearStrip: true, tearStripWidth: 12 } },
            { name: 'Cosmetic Tall', values: { side: 32, height: 125, glueFlap: 11, dustHeight: 16, tearStrip: true, tearStripWidth: 8 } }
        ],

        groups: [
            {
                id: 'dimensions',
                title: 'Hexagon Dimensions',
                params: [
                    { key: 'side', label: 'Side Width (S)', type: 'length', min: 20, max: 110, step: 1, hint: 'Flat-to-flat diameter = √3 × S' },
                    { key: 'height', label: 'Height (H)', type: 'length', min: 45, max: 340, step: 1 }
                ]
            },
            {
                id: 'flaps',
                title: 'Sealing & Dust Flaps',
                params: [
                    { key: 'dustHeight', label: 'Dust Flap Height', type: 'length', min: 10, max: p => Math.floor(p.side * 0.72), step: 1, hint: 'Trapezoid flaps on F1, F2, F4, F5' },
                    { key: 'glueFlap', label: 'Glue Seam Width', type: 'length', min: 8, max: 28, step: 1, hint: 'Right-side glue tab on F6' },
                    { key: 'cornerRadius', label: 'Outer Corner Radius', type: 'length', min: 0, max: 6, step: 0.5 }
                ]
            },
            {
                id: 'tear',
                title: 'Easy-Open Tear Strip',
                params: [
                    { key: 'tearStrip', label: 'Enable Top Tear-Zipper', type: 'toggle', hint: 'Perforated tear strip across top hex lid' },
                    { key: 'tearStripWidth', label: 'Tear Strip Width', type: 'length', min: 5, max: p => Math.min(20, Math.floor(p.side * 0.4)), step: 1, visibleIf: p => p.tearStrip }
                ]
            }
        ],

        clamp(p) {
            p.side = core.clampNum(p.side, 20, 110);
            p.height = core.clampNum(p.height, 45, 340);
            p.dustHeight = core.clampNum(p.dustHeight, 10, Math.max(10, Math.floor(p.side * 0.72)));
            p.glueFlap = core.clampNum(p.glueFlap, 8, 28);
            p.cornerRadius = core.clampNum(p.cornerRadius, 0, Math.min(6, p.side * 0.15));
            p.tearStrip = Boolean(p.tearStrip);
            p.tearStripWidth = core.clampNum(p.tearStripWidth, 5, Math.min(20, Math.max(5, Math.floor(p.side * 0.4))));
            return p;
        },

        metrics(p) {
            const g = this.generate(p);
            const hexArea = (3 * Math.sqrt(3) / 2) * p.side * p.side;
            const flatToFlat = Math.round(p.side * Math.sqrt(3));
            return {
                blankW: g.patternW,
                blankH: g.patternH,
                blankAreaM2: (g.patternW * g.patternH) / 1e6,
                volumeL: (hexArea * p.height) / 1e6,
                assembled: `Ø ${flatToFlat} × H ${Math.round(p.height)} mm`
            };
        },

        generate(raw) {
            const p = this.clamp({ ...raw });
            const S = p.side;
            const H = p.height;
            const gW = p.glueFlap;
            const dustH = p.dustHeight;
            const r = p.cornerRadius;
            const hexH = S * Math.sqrt(3); // Flat-to-flat diameter of regular hexagon

            const padding = 52;
            const patternW = 6 * S + gW;
            const patternH = hexH + H + hexH;

            const xBase = padding;
            const yTop = padding + hexH;
            const yBot = yTop + H;

            const cuts = [];
            const folds = [];
            const perfs = [];
            const panels = [];

            // Helper: rounded polygon path from list of points (open from pts[0] to pts[n-1], rounding interior corners)
            const buildRoundedOpenPath = (pts, rad) => {
                if (!rad || rad <= 0.1 || pts.length < 3) {
                    return pts.map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${f(pt[0])} ${f(pt[1])}`).join(' ');
                }
                let d = `M ${f(pts[0][0])} ${f(pts[0][1])}`;
                for (let i = 1; i < pts.length - 1; i++) {
                    const prev = pts[i - 1], cur = pts[i], next = pts[i + 1];
                    const v1x = prev[0] - cur[0], v1y = prev[1] - cur[1];
                    const v2x = next[0] - cur[0], v2y = next[1] - cur[1];
                    const len1 = Math.hypot(v1x, v1y) || 1;
                    const len2 = Math.hypot(v2x, v2y) || 1;
                    const cr = Math.min(rad, len1 * 0.35, len2 * 0.35);
                    const p1x = cur[0] + (v1x / len1) * cr, p1y = cur[1] + (v1y / len1) * cr;
                    const p2x = cur[0] + (v2x / len2) * cr, p2y = cur[1] + (v2y / len2) * cr;
                    d += ` L ${f(p1x)} ${f(p1y)} Q ${f(cur[0])} ${f(cur[1])} ${f(p2x)} ${f(p2y)}`;
                }
                const last = pts[pts.length - 1];
                d += ` L ${f(last[0])} ${f(last[1])}`;
                return d;
            };

            // Main 6 side panels fill
            panels.push(`M ${f(xBase)} ${f(yTop)} L ${f(xBase + 6 * S)} ${f(yTop)} L ${f(xBase + 6 * S)} ${f(yBot)} L ${f(xBase)} ${f(yBot)} Z`);

            // Left outer edge (cut) & 5 internal vertical panel creases
            cuts.push(`M ${f(xBase)} ${f(yTop)} L ${f(xBase)} ${f(yBot)}`);
            for (let i = 1; i <= 5; i++) {
                const xi = xBase + i * S;
                folds.push(`M ${f(xi)} ${f(yTop)} L ${f(xi)} ${f(yBot)}`);
            }

            // Right glue flap on F6 (xBase + 6*S)
            const xRight = xBase + 6 * S;
            const gBevel = Math.min(8, gW * 0.65);
            folds.push(`M ${f(xRight)} ${f(yTop)} L ${f(xRight)} ${f(yBot)}`);
            const gluePath = buildRoundedOpenPath([
                [xRight, yTop],
                [xRight + gW, yTop + gBevel],
                [xRight + gW, yBot - gBevel],
                [xRight, yBot]
            ], Math.min(4, gW * 0.35));
            cuts.push(gluePath);
            panels.push(gluePath + ' Z');

            // 1) TRAPEZOIDAL DUST FLAPS on F1, F2, F4, F5 (indices 0, 1, 3, 4) — top & bottom
            // Tapered at 60° so adjacent flaps clear each other both flat and folded
            const dustInset = Math.min(dustH / Math.sqrt(3), S * 0.36);
            const addDustFlap = (panelIdx, baseY, dir) => {
                const bx1 = xBase + panelIdx * S;
                const bx2 = bx1 + S;
                const tipY = baseY + dir * dustH;
                folds.push(`M ${f(bx1)} ${f(baseY)} L ${f(bx2)} ${f(baseY)}`);
                const path = buildRoundedOpenPath([
                    [bx1, baseY],
                    [bx1 + dustInset, tipY],
                    [bx2 - dustInset, tipY],
                    [bx2, baseY]
                ], Math.min(r, 2.5));
                cuts.push(path);
                panels.push(path + ' Z');
            };
            [0, 1, 3, 4].forEach(idx => {
                addDustFlap(idx, yTop, -1);
                addDustFlap(idx, yBot, 1);
            });

            // 2) FULL REGULAR HEXAGON LID (Top) & BASE (Bottom) on F3 (index 2)
            const addHexCap = (panelIdx, baseY, dir, withTear) => {
                const bx1 = xBase + panelIdx * S;
                const bx2 = bx1 + S;
                const half = S / 2;
                const midY = baseY + dir * (hexH / 2);
                const farY = baseY + dir * hexH;

                folds.push(`M ${f(bx1)} ${f(baseY)} L ${f(bx2)} ${f(baseY)}`);
                const pts = [
                    [bx1, baseY],
                    [bx1 - half, midY],
                    [bx1, farY],
                    [bx2, farY],
                    [bx2 + half, midY],
                    [bx2, baseY]
                ];
                const hexPath = buildRoundedOpenPath(pts, r);
                cuts.push(hexPath);
                panels.push(hexPath + ' Z');

                // Perforated Zipper Tear-Strip across the widest middle span of the top hexagon
                if (withTear && p.tearStrip) {
                    const sw = p.tearStripWidth;
                    const yA = midY - sw / 2;
                    const yB = midY + sw / 2;
                    // Inset from hexagon's 60° side vertices based on vertical offset sw/2
                    const dx = (sw / 2) / Math.sqrt(3);
                    const xL = bx1 - half + dx + 1.5;
                    const xR = bx2 + half - dx - 1.5;

                    // Draw classic packaging zipper perforation ticks along both strip boundaries
                    const pitch = Math.max(4, Math.min(7, S / 8));
                    const toothH = Math.min(2.2, sw * 0.24);
                    const drawZipLine = (yLine, toothDir) => {
                        let d = '';
                        for (let x = xL; x < xR - pitch * 0.5; x += pitch) {
                            const xNext = Math.min(xR, x + pitch * 0.65);
                            d += `M ${f(x)} ${f(yLine)} Q ${f((x + xNext) / 2)} ${f(yLine + toothDir * toothH)} ${f(xNext)} ${f(yLine)} `;
                        }
                        if (d) perfs.push(d.trim());
                    };
                    drawZipLine(yA, -1);
                    drawZipLine(yB, 1);

                    // Small start pull tab slit on the left side of the tear strip
                    const pullX = xL - 1.2;
                    cuts.push(`M ${f(pullX)} ${f(yA)} L ${f(pullX + 3.5)} ${f(yA)}`);
                    cuts.push(`M ${f(pullX)} ${f(yB)} L ${f(pullX + 3.5)} ${f(yB)}`);
                }
            };
            addHexCap(2, yTop, -1, true);
            addHexCap(2, yBot, 1, false);

            // 3) FULL-SPAN RECTANGULAR INNER SUPPORT FLAPS on F6 (index 5) — Top & Bottom
            // Length = hexH (√3 × S) so when folded 90°, it reaches cleanly from F6 across to F3
            const addSpanFlap = (panelIdx, baseY, dir) => {
                const bx1 = xBase + panelIdx * S;
                const bx2 = bx1 + S;
                const farY = baseY + dir * hexH;
                folds.push(`M ${f(bx1)} ${f(baseY)} L ${f(bx2)} ${f(baseY)}`);
                const path = buildRoundedOpenPath([
                    [bx1, baseY],
                    [bx1, farY],
                    [bx2, farY],
                    [bx2, baseY]
                ], r);
                cuts.push(path);
                panels.push(path + ' Z');
            };
            addSpanFlap(5, yTop, -1);
            addSpanFlap(5, yBot, 1);

            const labels = [
                { x: xRight + gW / 2, y: yTop + H / 2, text: 'glue', rotate: 90 },
                { x: xBase + 2.5 * S, y: yTop - hexH * (p.tearStrip ? 0.72 : 0.5), text: 'HEX LID' },
                { x: xBase + 2.5 * S, y: yBot + hexH / 2, text: 'HEX BASE' },
                { x: xBase + 5.5 * S, y: yTop - hexH / 2, text: 'INNER CAP', sub: `${Math.round(S)}×${Math.round(hexH)}`, rotate: -90 },
                { x: xBase + 5.5 * S, y: yBot + hexH / 2, text: 'INNER CAP', sub: `${Math.round(S)}×${Math.round(hexH)}`, rotate: -90 }
            ];
            for (let i = 0; i < 6; i++) {
                labels.push({
                    x: xBase + (i + 0.5) * S,
                    y: yTop + H / 2,
                    text: `F${i + 1}`,
                    sub: `${Math.round(S)}×${Math.round(H)}`
                });
            }

            const dimensions = [
                { x1: xBase, y1: yTop - dustH - 12, x2: xBase + S, y2: yTop - dustH - 12, valueMm: S, label: `S = ${Math.round(S)}mm`, offset: -8 },
                { x1: xBase - 12, y1: yTop, x2: xBase - 12, y2: yBot, valueMm: H, label: `H = ${Math.round(H)}mm`, vertical: true, offset: -11, rotate: -90 },
                { x1: xRight + gW + 10, y1: yTop - hexH, x2: xRight + gW + 10, y2: yTop, valueMm: hexH, label: `Ø = ${Math.round(hexH)}mm`, vertical: true, offset: 11 }
            ];

            const faces = [
                { id: 'f1', name: 'Face 1 (F1)', x: xBase, y: yTop, w: S, h: H },
                { id: 'f2', name: 'Face 2 (F2)', x: xBase + S, y: yTop, w: S, h: H },
                { id: 'f3', name: 'Face 3 (F3)', x: xBase + 2 * S, y: yTop, w: S, h: H },
                { id: 'f4', name: 'Face 4 (F4)', x: xBase + 3 * S, y: yTop, w: S, h: H },
                { id: 'f5', name: 'Face 5 (F5)', x: xBase + 4 * S, y: yTop, w: S, h: H },
                { id: 'f6', name: 'Face 6 (F6)', x: xBase + 5 * S, y: yTop, w: S, h: H },
                {
                    id: 'top-lid', name: 'Top Hex Lid', x: xBase + 1.5 * S, y: yTop - hexH, w: 2 * S, h: hexH,
                    clipPath: `M ${f(xBase + 2 * S)} ${f(yTop)} L ${f(xBase + 1.5 * S)} ${f(yTop - hexH / 2)} L ${f(xBase + 2 * S)} ${f(yTop - hexH)} L ${f(xBase + 3 * S)} ${f(yTop - hexH)} L ${f(xBase + 3.5 * S)} ${f(yTop - hexH / 2)} L ${f(xBase + 3 * S)} ${f(yTop)} Z`
                },
                {
                    id: 'bottom-base', name: 'Bottom Hex Base', x: xBase + 1.5 * S, y: yBot, w: 2 * S, h: hexH,
                    clipPath: `M ${f(xBase + 2 * S)} ${f(yBot)} L ${f(xBase + 1.5 * S)} ${f(yBot + hexH / 2)} L ${f(xBase + 2 * S)} ${f(yBot + hexH)} L ${f(xBase + 3 * S)} ${f(yBot + hexH)} L ${f(xBase + 3.5 * S)} ${f(yBot + hexH / 2)} L ${f(xBase + 3 * S)} ${f(yBot)} Z`
                }
            ];

            return { patternW, patternH, padding, cuts, folds, perfs, panels, faces, labels, dimensions };
        },

        build3D(raw) {
            const p = this.clamp({ ...raw });
            const S = p.side, H = p.height;
            const hexH = S * Math.sqrt(3);
            const dustH = p.dustHeight;
            const dustInset = Math.min(dustH / Math.sqrt(3), S * 0.36);

            const makeHexPoly = (dir) => [
                [-S / 2, 0],
                [-S, dir * hexH / 2],
                [-S / 2, dir * hexH],
                [S / 2, dir * hexH],
                [S, dir * hexH / 2],
                [S / 2, 0]
            ];

            const makeDustNodes = (localCenterX) => ([
                {
                    hinge: [localCenterX, -H / 2], axis: [1, 0], angle: -90, window: [0.32, 0.62],
                    poly: [[-S / 2 + 1, 0], [S / 2 - 1, 0], [S / 2 - dustInset, -dustH], [-S / 2 + dustInset, -dustH]],
                    role: 'flap', inset: 3.2
                },
                {
                    hinge: [localCenterX, H / 2], axis: [1, 0], angle: 90, window: [0.32, 0.62],
                    poly: [[-S / 2 + 1, 0], [S / 2 - 1, 0], [S / 2 - dustInset, dustH], [-S / 2 + dustInset, dustH]],
                    role: 'flap', inset: 3.2
                }
            ]);

            const pad = 52;
            const uvYTop = pad + hexH, uvYBot = uvYTop + H;
            const makeHexUV = (dir) => {
                const bx1 = pad + 2 * S, bx2 = pad + 3 * S;
                const bY = dir < 0 ? uvYTop : uvYBot;
                return [
                    [bx1, bY],
                    [bx1 - S / 2, bY + dir * hexH / 2],
                    [bx1, bY + dir * hexH],
                    [bx2, bY + dir * hexH],
                    [bx2 + S / 2, bY + dir * hexH / 2],
                    [bx2, bY]
                ];
            };

            // Left chain: F2 (i=0) -> F1 (i=1), each bends +60° around [0, 1]
            let leftChain = null;
            for (let i = 1; i >= 0; i--) {
                const kids = [...makeDustNodes(-S / 2)];
                if (leftChain) kids.push(leftChain);
                const panelIdx = 1 - i; // 1=F2, 0=F1
                const ux1 = pad + panelIdx * S;
                leftChain = {
                    hinge: i === 0 ? [-S / 2, 0] : [-S, 0],
                    axis: [0, 1],
                    angle: 60,
                    window: [0.04 * i, 0.42 + 0.04 * i],
                    poly: [[0, -H / 2], [-S, -H / 2], [-S, H / 2], [0, H / 2]],
                    uv: [[ux1 + S, uvYTop], [ux1, uvYTop], [ux1, uvYBot], [ux1 + S, uvYBot]],
                    role: i % 2 === 0 ? 'wall' : 'base',
                    children: kids
                };
            }

            // Right chain: F4 (i=0) -> F5 (i=1) -> F6 (i=2, opposite F3 with tall span flaps + glue tab!)
            let rightChain = null;
            for (let i = 2; i >= 0; i--) {
                const kids = [];
                if (i < 2) {
                    kids.push(...makeDustNodes(S / 2));
                } else {
                    // F6: tall inner support flaps (S × hexH) + glue seam tab
                    kids.push({
                        hinge: [S / 2, -H / 2], axis: [1, 0], angle: -90, window: [0.48, 0.78],
                        poly: [[-S / 2 + 1, 0], [S / 2 - 1, 0], [S / 2 - 1, -hexH + 2], [-S / 2 + 1, -hexH + 2]],
                        role: 'flap', inset: 1.8
                    });
                    kids.push({
                        hinge: [S / 2, H / 2], axis: [1, 0], angle: 90, window: [0.48, 0.78],
                        poly: [[-S / 2 + 1, 0], [S / 2 - 1, 0], [S / 2 - 1, hexH - 2], [-S / 2 + 1, hexH - 2]],
                        role: 'flap', inset: 1.8
                    });
                    kids.push({
                        hinge: [S, 0], axis: [0, 1], angle: -60, window: [0.2, 0.55],
                        poly: [[0, -H / 2 + 5], [p.glueFlap, -H / 2 + 10], [p.glueFlap, H / 2 - 10], [0, H / 2 - 5]],
                        role: 'flap', inset: 2.2
                    });
                }
                if (rightChain) kids.push(rightChain);

                const panelIdx = 3 + i; // 3=F4, 4=F5, 5=F6
                const ux1 = pad + panelIdx * S;
                rightChain = {
                    hinge: i === 0 ? [S / 2, 0] : [S, 0],
                    axis: [0, 1],
                    angle: -60,
                    window: [0.04 * i, 0.42 + 0.04 * i],
                    poly: [[0, -H / 2], [S, -H / 2], [S, H / 2], [0, H / 2]],
                    uv: [[ux1, uvYTop], [ux1 + S, uvYTop], [ux1 + S, uvYBot], [ux1, uvYBot]],
                    role: i % 2 === 0 ? 'wall' : 'base',
                    children: kids
                };
            }

            return {
                scaleRef: Math.max(S * 2.4, H),
                root: {
                    // F3 (3rd panel) lies at origin with outer Top Hex Lid & Bottom Hex Base
                    hinge: [0, 0],
                    axis: [1, 0],
                    angle: 0,
                    poly: [[-S / 2, -H / 2], [S / 2, -H / 2], [S / 2, H / 2], [-S / 2, H / 2]],
                    uv: [[pad + 2 * S, uvYTop], [pad + 3 * S, uvYTop], [pad + 3 * S, uvYBot], [pad + 2 * S, uvYBot]],
                    role: 'base',
                    children: [
                        {
                            hinge: [0, -H / 2], axis: [1, 0], angle: -90, window: [0.68, 1.0],
                            poly: makeHexPoly(-1), uv: makeHexUV(-1), role: 'lid'
                        },
                        {
                            hinge: [0, H / 2], axis: [1, 0], angle: 90, window: [0.68, 1.0],
                            poly: makeHexPoly(1), uv: makeHexUV(1), role: 'lid'
                        },
                        leftChain,
                        rightChain
                    ]
                }
            };
        },

        thumbnailSVG: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <!-- 6 vertical faces -->
            <rect x="12" y="42" width="15" height="36" fill="currentColor" fill-opacity="0.09" stroke="currentColor" stroke-width="1.3"/>
            <rect x="27" y="42" width="15" height="36" fill="currentColor" fill-opacity="0.13" stroke="currentColor" stroke-width="1.3"/>
            <rect x="42" y="42" width="15" height="36" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.3"/>
            <rect x="57" y="42" width="15" height="36" fill="currentColor" fill-opacity="0.13" stroke="currentColor" stroke-width="1.3"/>
            <rect x="72" y="42" width="15" height="36" fill="currentColor" fill-opacity="0.09" stroke="currentColor" stroke-width="1.3"/>
            <rect x="87" y="42" width="15" height="36" fill="currentColor" fill-opacity="0.15" stroke="currentColor" stroke-width="1.3"/>
            <!-- Right glue flap -->
            <path d="M102 42 L108 46 L108 74 L102 78" fill="currentColor" fill-opacity="0.07" stroke="currentColor" stroke-width="1.2"/>
            <!-- Dust flaps on F1, F2, F4, F5 -->
            <path d="M12 42 L16 34 L23 34 L27 42 M27 42 L31 34 L38 34 L42 42 M57 42 L61 34 L68 34 L72 42 M72 42 L76 34 L83 34 L87 42" stroke="currentColor" stroke-width="1.2"/>
            <path d="M12 78 L16 86 L23 86 L27 78 M27 78 L31 86 L38 86 L42 78 M57 78 L61 86 L68 86 L72 78 M72 78 L76 86 L83 86 L87 78" stroke="currentColor" stroke-width="1.2"/>
            <!-- Top & Bottom Hex Caps on F3 -->
            <polygon points="42,42 35,29 42,16 57,16 64,29 57,42" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.4"/>
            <line x1="37" y1="27.5" x2="62" y2="27.5" stroke="#d97706" stroke-width="1.1" stroke-dasharray="2,1.5"/>
            <line x1="37" y1="30.5" x2="62" y2="30.5" stroke="#d97706" stroke-width="1.1" stroke-dasharray="2,1.5"/>
            <polygon points="42,78 35,91 42,104 57,104 64,91 57,78" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.4"/>
            <!-- Top & Bottom Tall Inner Caps on F6 -->
            <rect x="87" y="16" width="15" height="26" rx="1.5" fill="currentColor" fill-opacity="0.10" stroke="currentColor" stroke-width="1.3"/>
            <rect x="87" y="78" width="15" height="26" rx="1.5" fill="currentColor" fill-opacity="0.10" stroke="currentColor" stroke-width="1.3"/>
            <!-- Horizontal folds -->
            <line x1="12" y1="42" x2="102" y2="42" stroke="#3b82f6" stroke-width="1.1" stroke-dasharray="3,2"/>
            <line x1="12" y1="78" x2="102" y2="78" stroke="#3b82f6" stroke-width="1.1" stroke-dasharray="3,2"/>
        </svg>`
    });
})(window);
