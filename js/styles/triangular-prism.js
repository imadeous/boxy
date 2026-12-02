/**
 * Triangular Prism Box (4-Panel No-Glue Overlap Locking Prism)
 * Glue-free equilateral triangular prism with:
 * - 4 body panels: P1 (outer overlap wall with centered side lock tab + arched end flaps),
 *   P2 (left wall with inner triangular dust flaps), P3 (base with side & end lock slots,
 *   equilateral end caps + 60° inverted locking wings), and P4 (inner right wall with full
 *   equilateral end triangles).
 */
(function (global) {
    'use strict';

    const core = global.BoxyCore;
    const f = core.f;

    core.registerStyle({
        id: 'triangular-prism',
        name: 'Triangular Prism Box',
        shortName: 'Triangular Prism',
        category: 'Gift & Specialty',
        fefco: 'No-Glue Prism',
        accent: '#ea580c',
        badges: ['No Glue', 'Double-Wall Lock', 'Triangular'],
        description: 'Glue-free 4-panel overlap triangular prism box. The outer wall wraps over and locks into the base slot while interlocking triangular end caps seal both ends securely.',

        defaults: {
            side: 65,
            depth: 190,
            lockTabDepth: 16,
            lockTabLength: 52,
            slotWidth: 3.5,
            cornerRadius: 3
        },

        presets: [
            { name: 'Chocolate Bar', values: { side: 48, depth: 185, lockTabDepth: 14, lockTabLength: 48, slotWidth: 3 } },
            { name: 'Gift Prism', values: { side: 65, depth: 190, lockTabDepth: 16, lockTabLength: 52, slotWidth: 3.5 } },
            { name: 'Poster / Calendar', values: { side: 82, depth: 330, lockTabDepth: 20, lockTabLength: 80, slotWidth: 4 } }
        ],

        groups: [
            {
                id: 'dimensions',
                title: 'Prism Dimensions',
                params: [
                    { key: 'side', label: 'Triangle Side (S)', type: 'length', min: 35, max: 160, step: 1, hint: 'Equilateral cross-section edge (H ≈ 0.87 × S)' },
                    { key: 'depth', label: 'Box Length (D)', type: 'length', min: 70, max: 420, step: 1, hint: 'Overall prism tube length' }
                ]
            },
            {
                id: 'locks',
                title: 'Lock Tab & Slots',
                params: [
                    { key: 'lockTabDepth', label: 'Side Lock Tab Depth', type: 'length', min: 8, max: 30, step: 1, hint: 'Tab on left edge of P1' },
                    { key: 'lockTabLength', label: 'Side Lock Tab Length', type: 'length', min: 20, max: p => Math.max(24, Math.floor(p.depth * 0.6)), step: 1, hint: 'Matches receiving slot on P3/P4 crease' },
                    { key: 'slotWidth', label: 'Slot Width', type: 'length', min: 2, max: 7, step: 0.5, hint: 'Board thickness clearance for slots' },
                    { key: 'cornerRadius', label: 'Corner Fillet Radius', type: 'length', min: 0, max: 6, step: 0.5 }
                ]
            }
        ],

        clamp(p) {
            p.side = core.clampNum(p.side, 35, 160);
            p.depth = core.clampNum(p.depth, 70, 420);
            p.lockTabDepth = core.clampNum(p.lockTabDepth, 8, Math.min(30, p.side * 0.45));
            p.lockTabLength = core.clampNum(p.lockTabLength, 20, Math.max(24, Math.floor(p.depth * 0.6)));
            p.slotWidth = core.clampNum(p.slotWidth, 2, 7);
            p.cornerRadius = core.clampNum(p.cornerRadius, 0, Math.min(6, p.lockTabDepth * 0.4));
            return p;
        },

        metrics(p) {
            const g = this.generate(p);
            const triArea = (Math.sqrt(3) / 4) * p.side * p.side;
            const triH = Math.round((p.side * Math.sqrt(3)) / 2);
            return {
                blankW: g.patternW,
                blankH: g.patternH,
                blankAreaM2: (g.patternW * g.patternH) / 1e6,
                volumeL: (triArea * p.depth) / 1e6,
                assembled: `S ${Math.round(p.side)} × H ${triH} × D ${Math.round(p.depth)} mm`
            };
        },

        generate(raw) {
            const p = this.clamp({ ...raw });
            const S = p.side;
            const D = p.depth;
            const tabD = p.lockTabDepth;
            const tabL = p.lockTabLength;
            const slotW = p.slotWidth;
            const r = p.cornerRadius;

            const triH = (S * Math.sqrt(3)) / 2;
            const padding = 52;
            const patternW = tabD + 4 * S;
            const patternH = triH + D + triH;

            // X coordinates for the 4 equal-width panels (P1, P2, P3, P4)
            const x0 = padding + tabD;   // Left edge of P1 (outer overlap wall)
            const x1 = x0 + S;           // P1 / P2 fold
            const x2 = x1 + S;           // P2 / P3 fold
            const x3 = x2 + S;           // P3 / P4 fold (with centered receiving slot!)
            const x4 = x3 + S;           // Right outer edge of P4

            const yTop = padding + triH;
            const yBot = yTop + D;

            const cuts = [];
            const folds = [];
            const panels = [];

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
                    const cr = Math.min(rad, len1 * 0.32, len2 * 0.32);
                    const p1x = cur[0] + (v1x / len1) * cr, p1y = cur[1] + (v1y / len1) * cr;
                    const p2x = cur[0] + (v2x / len2) * cr, p2y = cur[1] + (v2y / len2) * cr;
                    d += ` L ${f(p1x)} ${f(p1y)} Q ${f(cur[0])} ${f(cur[1])} ${f(p2x)} ${f(p2y)}`;
                }
                const last = pts[pts.length - 1];
                d += ` L ${f(last[0])} ${f(last[1])}`;
                return d;
            };

            // Main 4 panels silhouette fill
            panels.push(`M ${f(x0)} ${f(yTop)} L ${f(x4)} ${f(yTop)} L ${f(x4)} ${f(yBot)} L ${f(x0)} ${f(yBot)} Z`);

            // ==========================================
            // LEFT EDGE OF P1 + CENTERED SIDE LOCK TAB
            // ==========================================
            const tabMidY = yTop + D / 2;
            const tabTopY = tabMidY - tabL / 2;
            const tabBotY = tabMidY + tabL / 2;
            const tabTaper = Math.min(4.5, tabL * 0.12);

            cuts.push(`M ${f(x0)} ${f(yTop)} L ${f(x0)} ${f(tabTopY)}`);
            cuts.push(`M ${f(x0)} ${f(tabBotY)} L ${f(x0)} ${f(yBot)}`);
            folds.push(`M ${f(x0)} ${f(tabTopY)} L ${f(x0)} ${f(tabBotY)}`);

            const sideTabPath = buildRoundedOpenPath([
                [x0, tabTopY],
                [x0 - tabD, tabTopY + tabTaper],
                [x0 - tabD, tabBotY - tabTaper],
                [x0, tabBotY]
            ], Math.min(r + 1, tabD * 0.35));
            cuts.push(sideTabPath);
            panels.push(sideTabPath + ' Z');

            // ==========================================
            // VERTICAL PANEL CREASES + P3/P4 RECEIVING SLOT + RIGHT EDGE
            // ==========================================
            folds.push(`M ${f(x1)} ${f(yTop)} L ${f(x1)} ${f(yBot)}`);
            folds.push(`M ${f(x2)} ${f(yTop)} L ${f(x2)} ${f(yBot)}`);

            // P3/P4 crease (x3) broken cleanly by the receiving slot for P1's side lock tab
            const slotL = tabL + 2;
            const sTopY = tabMidY - slotL / 2;
            const sBotY = tabMidY + slotL / 2;
            folds.push(`M ${f(x3)} ${f(yTop)} L ${f(x3)} ${f(sTopY)}`);
            folds.push(`M ${f(x3)} ${f(sBotY)} L ${f(x3)} ${f(yBot)}`);
            cuts.push(`M ${f(x3 - slotW / 2)} ${f(sTopY)} L ${f(x3 + slotW / 2)} ${f(sTopY)} L ${f(x3 + slotW / 2)} ${f(sBotY)} L ${f(x3 - slotW / 2)} ${f(sBotY)} Z`);

            // Right outer edge of P4
            cuts.push(`M ${f(x4)} ${f(yTop)} L ${f(x4)} ${f(yBot)}`);

            // ==========================================
            // SYMMETRIC TOP (dir = -1) & BOTTOM (dir = +1) END FLAPS
            // ==========================================
            const buildEndClosures = (baseY, dir) => {
                const endY = baseY + dir * triH;

                // 1) P1: Smooth arched tuck flap (convex Bezier ear clearing P2's 60° slope)
                const archH = triH * 0.56;
                const p1PeakX = x0 + S * 0.66;
                const p1PeakY = baseY + dir * archH;
                folds.push(`M ${f(x0)} ${f(baseY)} L ${f(x1)} ${f(baseY)}`);
                const p1ArchPath =
                    `M ${f(x0)} ${f(baseY)}` +
                    ` C ${f(x0 + S * 0.16)} ${f(baseY + dir * archH * 0.92)}, ${f(x0 + S * 0.48)} ${f(baseY + dir * archH * 1.12)}, ${f(p1PeakX)} ${f(p1PeakY)}` +
                    ` Q ${f(p1PeakX + S * 0.08)} ${f(p1PeakY - dir * 2)} ${f(x1)} ${f(baseY)}`;
                cuts.push(p1ArchPath);
                panels.push(p1ArchPath + ' Z');

                // 2) P2: Inner triangular dust flap (tucks cleanly behind P3's locking cap)
                // Left slope rises at ~48°, right slope follows 60° down to (x2, baseY) clearing P3's wing
                const p2H = triH * 0.64;
                const p2ApexX = x2 - p2H / Math.sqrt(3); // exact 60° right edge to (x2, baseY)
                const p2ApexY = baseY + dir * p2H;
                folds.push(`M ${f(x1)} ${f(baseY)} L ${f(x2)} ${f(baseY)}`);
                const p2TriPath = buildRoundedOpenPath([
                    [x1, baseY],
                    [p2ApexX, p2ApexY],
                    [x2, baseY]
                ], Math.min(r, 2.5));
                cuts.push(p2TriPath);
                panels.push(p2TriPath + ' Z');

                // 3) P3 (BASE): Equilateral Triangle + Left-Attached Inverted 60° Locking Wing + Horizontal End Slot
                const p3ApexX = x2 + S / 2;
                const p3ApexY = endY;
                const endSlotL = Math.min(S * 0.36, 26);
                const endSlotH = Math.min(slotW, 3.2);
                const esX1 = p3ApexX - endSlotL / 2;
                const esX2 = p3ApexX + endSlotL / 2;

                // Horizontal fold along P3 broken cleanly by the end-lock slot
                folds.push(`M ${f(x2)} ${f(baseY)} L ${f(esX1)} ${f(baseY)}`);
                folds.push(`M ${f(esX2)} ${f(baseY)} L ${f(x3)} ${f(baseY)}`);
                cuts.push(`M ${f(esX1)} ${f(baseY - endSlotH / 2)} L ${f(esX2)} ${f(baseY - endSlotH / 2)} L ${f(esX2)} ${f(baseY + endSlotH / 2)} L ${f(esX1)} ${f(baseY + endSlotH / 2)} Z`);

                // 60° fold crease along left slope of P3's equilateral triangle: (x2, baseY) -> (p3ApexX, p3ApexY)
                folds.push(`M ${f(x2)} ${f(baseY)} L ${f(p3ApexX)} ${f(p3ApexY)}`);

                // Outer cut profile of P3's combined equilateral triangle + left inverted wing:
                // Right edge: (x3, baseY) -> apex (p3ApexX, p3ApexY)
                // Flat top of inverted wing: (p3ApexX, p3ApexY) -> (x2 - S/2, p3ApexY)
                // Left 60° edge of inverted wing returning to (x2, baseY)
                const wingLeftX = x2 - S / 2;
                const p3CombinedPath = buildRoundedOpenPath([
                    [x2, baseY],
                    [wingLeftX, p3ApexY],
                    [p3ApexX, p3ApexY],
                    [x3, baseY]
                ], r);
                cuts.push(p3CombinedPath);
                panels.push(p3CombinedPath + ' Z');

                // 4) P4: Full Equilateral Triangle End Flap
                const p4ApexX = x3 + S / 2;
                const p4ApexY = endY;
                folds.push(`M ${f(x3)} ${f(baseY)} L ${f(x4)} ${f(baseY)}`);
                const p4TriPath = buildRoundedOpenPath([
                    [x3, baseY],
                    [p4ApexX, p4ApexY],
                    [x4, baseY]
                ], r);
                cuts.push(p4TriPath);
                panels.push(p4TriPath + ' Z');
            };

            buildEndClosures(yTop, -1);
            buildEndClosures(yBot, 1);

            const labels = [
                { x: x0 - tabD / 2, y: tabMidY, text: 'lock', rotate: -90 },
                { x: x0 + S / 2, y: yTop + D / 2, text: 'OUTER WALL', sub: `${Math.round(S)}×${Math.round(D)}` },
                { x: x1 + S / 2, y: yTop + D / 2, text: 'LEFT WALL', sub: `${Math.round(S)}×${Math.round(D)}` },
                { x: x2 + S / 2, y: yTop + D / 2, text: 'BASE', sub: `${Math.round(S)}×${Math.round(D)}` },
                { x: x3 + S / 2, y: yTop + D / 2, text: 'INNER WALL', sub: `${Math.round(S)}×${Math.round(D)}` },
                { x: x2 + S * 0.45, y: yTop - triH * 0.36, text: 'END CAP' },
                { x: x2 + S * 0.45, y: yBot + triH * 0.36, text: 'END CAP' },
                { x: x3 + S / 2, y: yTop - triH * 0.36, text: 'END TRI' },
                { x: x3 + S / 2, y: yBot + triH * 0.36, text: 'END TRI' }
            ];

            const dimensions = [
                { x1: x2, y1: yTop - triH - 12, x2: x3, y2: yTop - triH - 12, valueMm: S, label: `S = ${Math.round(S)}mm`, offset: -8 },
                { x1: x4 + 12, y1: yTop, x2: x4 + 12, y2: yBot, valueMm: D, label: `D = ${Math.round(D)}mm`, vertical: true, offset: 11 }
            ];

            const faces = [
                { id: 'outer-wall', name: 'Outer Wall (P1)', x: x0, y: yTop, w: S, h: D },
                { id: 'left-wall', name: 'Left Wall (P2)', x: x1, y: yTop, w: S, h: D },
                { id: 'base', name: 'Base (P3)', x: x2, y: yTop, w: S, h: D },
                { id: 'inner-wall', name: 'Inner Wall (P4)', x: x3, y: yTop, w: S, h: D },
                { id: 'top-end', name: 'Top End Cap', x: x2, y: yTop - triH, w: S, h: triH, clipPath: `M ${f(x2)} ${f(yTop)} L ${f(x2 + S / 2)} ${f(yTop - triH)} L ${f(x3)} ${f(yTop)} Z` },
                { id: 'bottom-end', name: 'Bottom End Cap', x: x2, y: yBot, w: S, h: triH, clipPath: `M ${f(x2)} ${f(yBot)} L ${f(x2 + S / 2)} ${f(yBot + triH)} L ${f(x3)} ${f(yBot)} Z` }
            ];

            return { patternW, patternH, padding, cuts, folds, panels, faces, labels, dimensions };
        },

        build3D(raw) {
            const p = this.clamp({ ...raw });
            const S = p.side, D = p.depth;
            const tabD = p.lockTabDepth;
            const tabL = p.lockTabLength;
            const tabTaper = Math.min(4.5, tabL * 0.12);
            const triH = (S * Math.sqrt(3)) / 2;
            const archH = triH * 0.56;
            const p2H = triH * 0.64;

            // Curved arch end flap polygon on P1 (approximated cleanly with 6 points)
            const makeP1ArchPoly = (dir) => [
                [0, 0],
                [-S * 0.16, dir * archH * 0.62],
                [-S * 0.34, dir * archH],
                [-S * 0.66, dir * archH * 0.92],
                [-S * 0.90, dir * archH * 0.48],
                [-S, 0]
            ];

            // Inverted locking wing attached to the LEFT 60° slope of P3's end triangle:
            // Triangle vertices relative to hinge [0, dir*D/2]: left=(-S/2, 0), right=(+S/2, 0), apex=(0, dir*triH)
            // Left 60° crease goes from left=(-S/2, 0) to apex=(0, dir*triH)
            const makeP3Wing = (dir) => {
                const dx = S / 2, dy = dir * triH;
                const len = Math.hypot(dx, dy);
                const ux = dx / len, uy = dy / len;
                // Wing vertices relative to hinge at left corner (-S/2, 0):
                // [0, 0] -> apex [S/2, dir*triH] -> far left wing corner [-S/2, dir*triH]
                // Check cross product: axis=(ux, uy, 0), wing-outward is toward (-S/2, dir*triH)
                // (ux, uy) × (-1, 0) = +uy = dir * sqrt(3)/2 -> angle = dir < 0 ? +179 : -179 folds wing INWARD (+Z local)!
                return {
                    hinge: [-S / 2, 0],
                    axis: [ux, uy],
                    angle: dir < 0 ? 179 : -179,
                    window: [0.74, 1.0],
                    poly: [[0, 0], [-S / 2, dir * triH], [S / 2, dir * triH]],
                    role: 'inner',
                    inset: -2.2
                };
            };

            const pad = 52;
            const x0 = pad + tabD, x1 = x0 + S, x2 = x1 + S, x3 = x2 + S, x4 = x3 + S;
            const yTop = pad + triH, yBot = yTop + D;

            return {
                scaleRef: Math.max(S * 1.6, D),
                root: {
                    // P3 = Base floor lying flat on XY
                    hinge: [0, 0],
                    axis: [1, 0],
                    angle: 0,
                    poly: [[-S / 2, -D / 2], [S / 2, -D / 2], [S / 2, D / 2], [-S / 2, D / 2]],
                    uv: [[x2, yTop], [x3, yTop], [x3, yBot], [x2, yBot]],
                    role: 'base',
                    children: [
                        // P3 Top & Bottom Equilateral Outer End Caps + their 60° Inverted Locking Wings
                        {
                            hinge: [0, -D / 2], axis: [1, 0], angle: -90, window: [0.64, 0.94],
                            poly: [[-S / 2, 0], [S / 2, 0], [0, -triH]],
                            uv: [[x2, yTop], [x3, yTop], [x2 + S / 2, yTop - triH]],
                            role: 'lid',
                            children: [makeP3Wing(-1)]
                        },
                        {
                            hinge: [0, D / 2], axis: [1, 0], angle: 90, window: [0.64, 0.94],
                            poly: [[-S / 2, 0], [S / 2, 0], [0, triH]],
                            uv: [[x2, yBot], [x3, yBot], [x2 + S / 2, yBot + triH]],
                            role: 'lid',
                            children: [makeP3Wing(1)]
                        },

                        // P4 = Inner Right Sloped Wall (folds UP -120° around [0, 1]) + Full Equilateral End Triangles
                        {
                            hinge: [S / 2, 0],
                            axis: [0, 1],
                            angle: -120,
                            window: [0.0, 0.42],
                            poly: [[0, -D / 2], [S, -D / 2], [S, D / 2], [0, D / 2]],
                            uv: [[x3, yTop], [x4, yTop], [x4, yBot], [x3, yBot]],
                            role: 'wall',
                            inset: 1.6,
                            children: [
                                {
                                    hinge: [S / 2, -D / 2], axis: [1, 0], angle: -90, window: [0.42, 0.74],
                                    poly: [[-S / 2, 0], [S / 2, 0], [0, -triH]], role: 'flap', inset: 2.0
                                },
                                {
                                    hinge: [S / 2, D / 2], axis: [1, 0], angle: 90, window: [0.42, 0.74],
                                    poly: [[-S / 2, 0], [S / 2, 0], [0, triH]], role: 'flap', inset: 2.0
                                }
                            ]
                        },

                        // P2 = Left Sloped Wall (folds UP +120° around [0, 1]) + Inner Dust Triangles -> P1 Outer Overlap Wall
                        {
                            hinge: [-S / 2, 0],
                            axis: [0, 1],
                            angle: 120,
                            window: [0.0, 0.42],
                            poly: [[0, -D / 2], [-S, -D / 2], [-S, D / 2], [0, D / 2]],
                            uv: [[x2, yTop], [x1, yTop], [x1, yBot], [x2, yBot]],
                            role: 'wall',
                            children: [
                                // P2 top & bottom inner triangular dust flaps
                                {
                                    hinge: [0, -D / 2], axis: [1, 0], angle: -90, window: [0.34, 0.66],
                                    poly: [[0, 0], [-S, 0], [-p2H / Math.sqrt(3), -p2H]], role: 'flap', inset: 2.8
                                },
                                {
                                    hinge: [0, D / 2], axis: [1, 0], angle: 90, window: [0.34, 0.66],
                                    poly: [[0, 0], [-S, 0], [-p2H / Math.sqrt(3), p2H]], role: 'flap', inset: 2.8
                                },

                                // P1 = Outer Overlap Wall wrapping cleanly OVER the outside of P4 (+120° around [0, 1])
                                {
                                    hinge: [-S, 0],
                                    axis: [0, 1],
                                    angle: 120,
                                    window: [0.30, 0.72],
                                    poly: [[0, -D / 2], [-S, -D / 2], [-S, D / 2], [0, D / 2]],
                                    uv: [[x1, yTop], [x0, yTop], [x0, yBot], [x1, yBot]],
                                    role: 'lid',
                                    inset: -0.6,
                                    children: [
                                        // Centered Side Lock Tab on far-left edge of P1 tucking straight into the P3/P4 slot!
                                        {
                                            hinge: [-S, 0], axis: [0, 1], angle: 120, window: [0.68, 1.0],
                                            poly: [[0, -tabL / 2], [-tabD, -tabL / 2 + tabTaper], [-tabD, tabL / 2 - tabTaper], [0, tabL / 2]],
                                            role: 'flap', inset: 2.2
                                        },
                                        // P1 top & bottom smooth arched end tuck flaps
                                        {
                                            hinge: [0, -D / 2], axis: [1, 0], angle: -90, window: [0.54, 0.86],
                                            poly: makeP1ArchPoly(-1), role: 'flap', inset: 2.6
                                        },
                                        {
                                            hinge: [0, D / 2], axis: [1, 0], angle: 90, window: [0.54, 0.86],
                                            poly: makeP1ArchPoly(1), role: 'flap', inset: 2.6
                                        }
                                    ]
                                }
                            ]
                        }
                    ]
                }
            };
        },

        thumbnailSVG: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <!-- Side Lock Tab on far left of P1 -->
            <path d="M18 52 L10 54 L10 66 L18 68" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-width="1.3"/>
            <!-- 4 Body Panels P1, P2, P3, P4 -->
            <rect x="18" y="36" width="22" height="48" fill="currentColor" fill-opacity="0.10" stroke="currentColor" stroke-width="1.4"/>
            <rect x="40" y="36" width="22" height="48" fill="currentColor" fill-opacity="0.13" stroke="currentColor" stroke-width="1.4"/>
            <rect x="62" y="36" width="22" height="48" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.4"/>
            <rect x="84" y="36" width="22" height="48" fill="currentColor" fill-opacity="0.11" stroke="currentColor" stroke-width="1.4"/>
            <!-- P1 Arched End Flaps -->
            <path d="M18 36 C22 22 33 22 40 36 M18 84 C22 98 33 98 40 84" fill="currentColor" fill-opacity="0.09" stroke="currentColor" stroke-width="1.3"/>
            <!-- P2 Inner Dust Triangles -->
            <path d="M40 36 L52 24 L62 36 M40 84 L52 96 L62 84" fill="currentColor" fill-opacity="0.09" stroke="currentColor" stroke-width="1.3"/>
            <!-- P3 Equilateral + Inverted Locking Wings -->
            <polygon points="62,36 51,16 73,16 84,36" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.4"/>
            <polygon points="62,84 51,104 73,104 84,84" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.4"/>
            <line x1="62" y1="36" x2="73" y2="16" stroke="#3b82f6" stroke-width="1.1" stroke-dasharray="2.5,2"/>
            <line x1="62" y1="84" x2="73" y2="104" stroke="#3b82f6" stroke-width="1.1" stroke-dasharray="2.5,2"/>
            <!-- P4 Full Equilateral Triangles -->
            <polygon points="84,36 95,16 106,36" fill="currentColor" fill-opacity="0.10" stroke="currentColor" stroke-width="1.4"/>
            <polygon points="84,84 95,104 106,84" fill="currentColor" fill-opacity="0.10" stroke="currentColor" stroke-width="1.4"/>
            <!-- Vertical & Horizontal Folds + Lock Slot -->
            <line x1="40" y1="36" x2="40" y2="84" stroke="#3b82f6" stroke-width="1.1" stroke-dasharray="3,2"/>
            <line x1="62" y1="36" x2="62" y2="84" stroke="#3b82f6" stroke-width="1.1" stroke-dasharray="3,2"/>
            <line x1="84" y1="36" x2="84" y2="84" stroke="#3b82f6" stroke-width="1.1" stroke-dasharray="3,2"/>
            <line x1="18" y1="36" x2="106" y2="36" stroke="#3b82f6" stroke-width="1.1" stroke-dasharray="3,2"/>
            <line x1="18" y1="84" x2="106" y2="84" stroke="#3b82f6" stroke-width="1.1" stroke-dasharray="3,2"/>
        </svg>`
    });
})(window);
