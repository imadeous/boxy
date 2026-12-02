/**
 * FEFCO 0476 — Regular Octagonal Hinged Presentation Box
 * True 8-sided regular octagonal base with 8 radiating side walls (including corner lock tabs
 * along the 45° diagonals) and an integrated regular octagonal hinged lid with front tuck.
 */
(function (global) {
    'use strict';

    const core = global.BoxyCore;
    const f = core.f;

    core.registerStyle({
        id: 'fefco-0476',
        name: 'Octagonal Hinged Box',
        shortName: 'FEFCO 0476',
        category: 'Gift & Specialty',
        fefco: 'FEFCO 0476',
        accent: '#e11d48',
        badges: ['8-Sided Octagon', 'Hinged Lid', 'Luxury Gift'],
        description: 'Regular 8-sided octagonal display & gift box (FEFCO 0476) with 8 radiating perimeter walls, angled miter lock tabs, and a matching octagonal hinged lid.',

        defaults: {
            side: 56,
            height: 48,
            lidTuckDepth: 22,
            lockTabWidth: 16,
            caliper: 1.5
        },

        presets: [
            { name: 'Confectionery / Cake', values: { side: 68, height: 55, lidTuckDepth: 24, lockTabWidth: 18 } },
            { name: 'Cosmetic Gift Set', values: { side: 56, height: 48, lidTuckDepth: 22, lockTabWidth: 16 } },
            { name: 'Compact Watch / Jewel', values: { side: 42, height: 38, lidTuckDepth: 16, lockTabWidth: 12 } }
        ],

        groups: [
            {
                id: 'dimensions',
                title: 'Octagon Dimensions',
                params: [
                    { key: 'side', label: 'Octagon Side (S)', type: 'length', min: 25, max: 110, step: 1, hint: 'Flat-to-flat diameter ≈ 2.41 × S' },
                    { key: 'height', label: 'Wall Height (H)', type: 'length', min: 20, max: 110, step: 1 },
                    { key: 'caliper', label: 'Board Thickness', type: 'length', min: 0.5, max: 3.0, step: 0.5 }
                ]
            },
            {
                id: 'flaps',
                title: 'Closure & Lock Tabs',
                params: [
                    { key: 'lidTuckDepth', label: 'Front Lid Tuck', type: 'length', min: 10, max: p => Math.min(48, p.height), step: 1 },
                    { key: 'lockTabWidth', label: 'Corner Lock Tabs', type: 'length', min: 8, max: p => Math.min(28, Math.floor(p.side * 0.45)), step: 1 }
                ]
            }
        ],

        clamp(p) {
            p.side = core.clampNum(p.side, 25, 110);
            p.height = core.clampNum(p.height, 20, 110);
            p.caliper = core.clampNum(p.caliper, 0.5, 3.0);
            p.lidTuckDepth = core.clampNum(p.lidTuckDepth, 10, Math.min(48, p.height));
            p.lockTabWidth = core.clampNum(p.lockTabWidth, 8, Math.min(28, Math.floor(p.side * 0.45)));
            return p;
        },

        metrics(p) {
            const g = this.generate(p);
            const octArea = 2 * (1 + Math.SQRT2) * p.side * p.side;
            const diam = Math.round(p.side * (1 + Math.SQRT2));
            return {
                blankW: g.patternW,
                blankH: g.patternH,
                blankAreaM2: (g.patternW * g.patternH) / 1e6,
                volumeL: (octArea * p.height) / 1e6,
                assembled: `Ø ${diam} × H ${Math.round(p.height)} mm`
            };
        },

        generate(raw) {
            const p = this.clamp({ ...raw });
            const S = p.side, H = p.height;
            const tuck = p.lidTuckDepth;
            const tabW = p.lockTabWidth;
            const c = S / Math.SQRT2;
            const D = S + 2 * c; // Flat-to-flat octagon diameter (~2.414 S)
            const apo = D / 2;

            const padding = 52;
            const sidePad = H + tabW * 0.6;
            const patternW = D + 2 * sidePad;
            // Top to bottom: FrontLidTuck(tuck) + LidOctagon(D) + BackWall(H) + BaseOctagon(D) + FrontWall(H)
            const patternH = tuck + D + H + D + H;

            const cx = padding + patternW / 2;
            const lidCy = padding + tuck + apo;
            const baseCy = padding + tuck + D + H + apo;

            const cuts = [];
            const folds = [];
            const panels = [];

            // Regular octagon vertices clockwise starting from Top-Left edge vertex:
            // Edge 0 = Top (N), 1 = NE, 2 = E, 3 = SE, 4 = S (Front), 5 = SW, 6 = W, 7 = NW
            const getOctVerts = (ocx, ocy) => [
                [ocx - S / 2, ocy - apo],  // 0: N-left
                [ocx + S / 2, ocy - apo],  // 1: N-right
                [ocx + apo, ocy - S / 2],  // 2: E-top
                [ocx + apo, ocy + S / 2],  // 3: E-bottom
                [ocx + S / 2, ocy + apo],  // 4: S-right
                [ocx - S / 2, ocy + apo],  // 5: S-left
                [ocx - apo, ocy + S / 2],  // 6: W-bottom
                [ocx - apo, ocy - S / 2]   // 7: W-top
            ];

            const polyPath = (pts) => pts.map((pt, i) => `${i === 0 ? 'M' : 'L'} ${f(pt[0])} ${f(pt[1])}`).join(' ') + ' Z';

            const lidV = getOctVerts(cx, lidCy);
            const baseV = getOctVerts(cx, baseCy);

            panels.push(polyPath(lidV));
            panels.push(polyPath(baseV));

            // 1) OCTAGONAL LID (top):
            // Edge 0 (top, N): carries Front Tuck Closure Flap
            const r = Math.min(7, tuck * 0.4);
            const lidTuckPath =
                `M ${f(lidV[0][0])} ${f(lidV[0][1])} L ${f(lidV[0][0])} ${f(lidV[0][1] - tuck + r)}` +
                ` Q ${f(lidV[0][0])} ${f(lidV[0][1] - tuck)} ${f(lidV[0][0] + r)} ${f(lidV[0][1] - tuck)}` +
                ` L ${f(lidV[1][0] - r)} ${f(lidV[1][1] - tuck)}` +
                ` Q ${f(lidV[1][0])} ${f(lidV[1][1] - tuck)} ${f(lidV[1][0])} ${f(lidV[1][1] - tuck + r)}` +
                ` L ${f(lidV[1][0])} ${f(lidV[1][1])}`;
            cuts.push(lidTuckPath);
            panels.push(lidTuckPath + ' Z');
            folds.push(`M ${f(lidV[0][0])} ${f(lidV[0][1])} L ${f(lidV[1][0])} ${f(lidV[1][1])}`);

            // Lid edges 2 (E) & 6 (W): carry compact side lid tuck ears; edges 1, 3, 5, 7 are cut edges; edge 4 (S) is hinge to Back Wall!
            const earD = Math.min(tuck * 0.85, H * 0.65);
            [1, 3, 5, 7].forEach(i => {
                const a = lidV[i], b = lidV[(i + 1) % 8];
                cuts.push(`M ${f(a[0])} ${f(a[1])} L ${f(b[0])} ${f(b[1])}`);
            });
            // Right lid ear (edge 2) & left lid ear (edge 6)
            const addLidEar = (vA, vB, dir) => {
                const er = Math.min(5, earD * 0.35);
                const ep = `M ${f(vA[0])} ${f(vA[1])} L ${f(vA[0] + dir * (earD - er))} ${f(vA[1] + 2)} Q ${f(vA[0] + dir * earD)} ${f(vA[1] + 2)} ${f(vA[0] + dir * earD)} ${f(vA[1] + 2 + er)} L ${f(vB[0] + dir * earD)} ${f(vB[1] - 2 - er)} Q ${f(vB[0] + dir * earD)} ${f(vB[1] - 2)} ${f(vB[0] + dir * (earD - er))} ${f(vB[1] - 2)} L ${f(vB[0])} ${f(vB[1])}`;
                cuts.push(ep);
                panels.push(ep + ' Z');
                folds.push(`M ${f(vA[0])} ${f(vA[1])} L ${f(vB[0])} ${f(vB[1])}`);
            };
            addLidEar(lidV[2], lidV[3], 1);
            addLidEar(lidV[7], lidV[6], -1);
            // Lid hinge edge 4 (S)
            folds.push(`M ${f(lidV[5][0])} ${f(lidV[5][1])} L ${f(lidV[4][0])} ${f(lidV[4][1])}`);

            // 2) BACK WALL connecting Lid Edge 4 (lidV[5]..lidV[4]) to Base Edge 0 (baseV[0]..baseV[1])
            const bwPath = `M ${f(baseV[0][0])} ${f(baseV[0][1])} L ${f(baseV[1][0])} ${f(baseV[1][1])} L ${f(lidV[4][0])} ${f(lidV[4][1])} L ${f(lidV[5][0])} ${f(lidV[5][1])} Z`;
            panels.push(bwPath);
            cuts.push(`M ${f(baseV[0][0])} ${f(baseV[0][1])} L ${f(lidV[5][0])} ${f(lidV[5][1])}`);
            cuts.push(`M ${f(baseV[1][0])} ${f(baseV[1][1])} L ${f(lidV[4][0])} ${f(lidV[4][1])}`);
            folds.push(`M ${f(baseV[0][0])} ${f(baseV[0][1])} L ${f(baseV[1][0])} ${f(baseV[1][1])}`);

            // 3) 7 RADIATING PERIMETER WALLS AROUND BASE OCTAGON (Edges 1..7)
            // Alternating walls (even edges 2, 4, 6) carry corner lock tabs on both sides to lock into adjacent walls!
            for (let i = 1; i < 8; i++) {
                const a = baseV[i];
                const b = baseV[(i + 1) % 8];
                const ex = b[0] - a[0], ey = b[1] - a[1];
                const len = Math.hypot(ex, ey) || 1;
                const ux = ex / len, uy = ey / len;
                // Outward normal for clockwise octagon
                const nx = uy, ny = -ux;

                const aOut = [a[0] + nx * H, a[1] + ny * H];
                const bOut = [b[0] + nx * H, b[1] + ny * H];

                folds.push(`M ${f(a[0])} ${f(a[1])} L ${f(b[0])} ${f(b[1])}`);
                panels.push(polyPath([a, b, bOut, aOut]));

                const hasTabs = (i === 2 || i === 4 || i === 6);
                if (hasTabs) {
                    const tap = Math.min(6, H * 0.16);
                    // Tab off edge (a -> aOut) extending -u by tabW
                    const tA1 = [a[0] - ux * tabW + nx * tap, a[1] - uy * tabW + ny * tap];
                    const tA2 = [aOut[0] - ux * tabW - nx * tap, aOut[1] - uy * tabW - ny * tap];
                    // Tab off edge (b -> bOut) extending +u by tabW
                    const tB1 = [b[0] + ux * tabW + nx * tap, b[1] + uy * tabW + ny * tap];
                    const tB2 = [bOut[0] + ux * tabW - nx * tap, bOut[1] + uy * tabW - ny * tap];

                    folds.push(`M ${f(a[0])} ${f(a[1])} L ${f(aOut[0])} ${f(aOut[1])}`);
                    folds.push(`M ${f(b[0])} ${f(b[1])} L ${f(bOut[0])} ${f(bOut[1])}`);

                    const wallWithTabs = `M ${f(a[0])} ${f(a[1])} L ${f(tA1[0])} ${f(tA1[1])} L ${f(tA2[0])} ${f(tA2[1])} L ${f(aOut[0])} ${f(aOut[1])} L ${f(bOut[0])} ${f(bOut[1])} L ${f(tB2[0])} ${f(tB2[1])} L ${f(tB1[0])} ${f(tB1[1])} L ${f(b[0])} ${f(b[1])}`;
                    cuts.push(wallWithTabs);
                    panels.push(polyPath([a, tA1, tA2, aOut]));
                    panels.push(polyPath([b, bOut, tB2, tB1]));
                } else {
                    cuts.push(`M ${f(a[0])} ${f(a[1])} L ${f(aOut[0])} ${f(aOut[1])} L ${f(bOut[0])} ${f(bOut[1])} L ${f(b[0])} ${f(b[1])}`);
                }
            }

            const faces = [
                { id: 'top-lid', name: 'Octagon Top Lid', x: cx - apo, y: lidCy - apo, w: D, h: D, clipPath: polyPath(lidV) },
                { id: 'base', name: 'Octagon Base', x: cx - apo, y: baseCy - apo, w: D, h: D, clipPath: polyPath(baseV) },
                { id: 'front-wall', name: 'Front Wall', x: cx - S / 2, y: baseCy + apo, w: S, h: H },
                { id: 'back-wall', name: 'Back Wall', x: cx - S / 2, y: baseCy - apo - H, w: S, h: H },
                { id: 'left-wall', name: 'Left Wall', x: cx - apo - H, y: baseCy - S / 2, w: H, h: S },
                { id: 'right-wall', name: 'Right Wall', x: cx + apo, y: baseCy - S / 2, w: H, h: S }
            ];

            const labels = [
                { x: cx, y: lidCy, text: 'OCTAGON LID', sub: `Ø ${Math.round(D)} mm` },
                { x: cx, y: baseCy - apo - H / 2, text: 'BACK', sub: `${Math.round(S)}×${Math.round(H)}` },
                { x: cx, y: baseCy, text: 'OCTAGON BASE', sub: `Ø ${Math.round(D)} mm` },
                { x: cx, y: baseCy + apo + H / 2, text: 'FRONT', sub: `${Math.round(S)}×${Math.round(H)}` }
            ];

            const dimensions = [
                { x1: cx - apo, y1: padding - 10, x2: cx + apo, y2: padding - 10, valueMm: D, label: `Ø = ${Math.round(D)}mm`, offset: -8 },
                { x1: baseV[0][0], y1: baseCy + apo + H + 12, x2: baseV[1][0], y2: baseCy + apo + H + 12, valueMm: S, label: `S = ${Math.round(S)}mm`, offset: 12 }
            ];

            return { patternW, patternH, padding, cuts, folds, panels, faces, labels, dimensions };
        },

        build3D(raw) {
            const p = this.clamp({ ...raw });
            const S = p.side, H = p.height;
            const tuck = p.lidTuckDepth, tabW = p.lockTabWidth;
            const c = S / Math.SQRT2;
            const D = S + 2 * c;
            const apo = D / 2;
            const earD = Math.min(tuck * 0.85, H * 0.65);

            const pad = 52;
            const sidePad = H + tabW * 0.6;
            const patternW = D + 2 * sidePad;
            const cx = pad + patternW / 2;
            const lidCy = pad + tuck + apo;
            const baseCy = pad + tuck + D + H + apo;

            const octLocal = [
                [-S / 2, -apo], [S / 2, -apo], [apo, -S / 2], [apo, S / 2],
                [S / 2, apo], [-S / 2, apo], [-apo, S / 2], [-apo, -S / 2]
            ];
            const baseUV = octLocal.map(([vx, vy]) => [cx + vx, baseCy + vy]);

            // Lid polygon relative to its south hinge edge (y = 0, extending toward -Y to -D)
            const lidPoly = octLocal.map(([vx, vy]) => [vx, vy - apo]);
            const lidUV = octLocal.map(([vx, vy]) => [cx + vx, lidCy + vy]);

            const children = [];

            // Edge 0 (North / Back Wall): hinges into Regular Octagon Lid!
            children.push({
                hinge: [0, -apo], axis: [1, 0], angle: -90, window: [0.0, 0.4],
                poly: [[-S / 2, 0], [S / 2, 0], [S / 2, -H], [-S / 2, -H]],
                uv: [[cx - S / 2, baseCy - apo], [cx + S / 2, baseCy - apo], [cx + S / 2, baseCy - apo - H], [cx - S / 2, baseCy - apo - H]],
                role: 'wall',
                children: [
                    {
                        hinge: [0, -H], axis: [1, 0], angle: -90, window: [0.58, 0.90],
                        poly: lidPoly, uv: lidUV, role: 'lid',
                        children: [
                            // Front tuck tongue on lid's north edge (y = -D)
                            {
                                hinge: [0, -D], axis: [1, 0], angle: -92, window: [0.76, 1.0],
                                poly: [[-S / 2 + 2, 0], [S / 2 - 2, 0], [S / 2 - 5, -tuck], [-S / 2 + 5, -tuck]],
                                role: 'flap', inset: 2.2
                            },
                            // Left & right lid tuck ears
                            {
                                hinge: [-apo, -apo], axis: [0, 1], angle: 91, window: [0.64, 0.94],
                                poly: [[0, -S / 2 + 2], [-earD, -S / 2 + 5], [-earD, S / 2 - 5], [0, S / 2 - 2]],
                                role: 'flap'
                            },
                            {
                                hinge: [apo, -apo], axis: [0, 1], angle: -91, window: [0.64, 0.94],
                                poly: [[0, -S / 2 + 2], [earD, -S / 2 + 5], [earD, S / 2 - 5], [0, S / 2 - 2]],
                                role: 'flap'
                            }
                        ]
                    }
                ]
            });

            // Edges 1..7 radiating around the regular octagon base using exact edge axis [ux, uy]!
            for (let i = 1; i < 8; i++) {
                const a = octLocal[i];
                const b = octLocal[(i + 1) % 8];
                const ex = b[0] - a[0], ey = b[1] - a[1];
                const len = Math.hypot(ex, ey) || 1;
                const ux = ex / len, uy = ey / len;
                const nx = uy, ny = -ux; // Outward perpendicular from octagon edge
                // Cross product (u × n) = (ux*ny - uy*nx) = -1, so angle = -90° folds +n UP into +Z!
                const wallKids = [];
                if (i === 2 || i === 4 || i === 6) {
                    // Add angled corner lock tabs folding 45° inward along adjacent octagon edges
                    const tap = Math.min(6, H * 0.16);
                    // Right-side tab off vertex b (hinge = [ex, ey], axis = [nx, ny]): n × u = +Z (inward), so +45° folds +u inward!
                    wallKids.push({
                        hinge: [ex, ey], axis: [nx, ny], angle: 45, window: [0.28, 0.62],
                        poly: [[0, 0], [nx * H, ny * H], [nx * (H - tap) + ux * tabW, ny * (H - tap) + uy * tabW], [nx * tap + ux * tabW, ny * tap + uy * tabW]],
                        role: 'flap', inset: 2.2
                    });
                    // Left-side tab off vertex a (hinge = [0, 0], axis = [nx, ny]): -45° folds -u inward!
                    wallKids.push({
                        hinge: [0, 0], axis: [nx, ny], angle: -45, window: [0.28, 0.62],
                        poly: [[0, 0], [nx * tap - ux * tabW, ny * tap - uy * tabW], [nx * (H - tap) - ux * tabW, ny * (H - tap) - uy * tabW], [nx * H, ny * H]],
                        role: 'flap', inset: 2.2
                    });
                }

                const wallPoly = [[0, 0], [ex, ey], [ex + nx * H, ey + ny * H], [nx * H, ny * H]];
                const uvA = [cx + a[0], baseCy + a[1]];
                const uvB = [cx + b[0], baseCy + b[1]];
                const wallUV = [uvA, uvB, [uvB[0] + nx * H, uvB[1] + ny * H], [uvA[0] + nx * H, uvA[1] + ny * H]];

                children.push({
                    hinge: [a[0], a[1]],
                    axis: [ux, uy],
                    angle: -90,
                    window: [0.05 + (i % 2) * 0.1, 0.45 + (i % 2) * 0.1],
                    poly: wallPoly,
                    uv: wallUV,
                    role: 'wall',
                    children: wallKids
                });
            }

            return {
                scaleRef: Math.max(D * 1.15, H * 2),
                root: {
                    hinge: [0, 0], axis: [1, 0], angle: 0,
                    poly: octLocal, uv: baseUV, role: 'base',
                    children
                }
            };
        },

        thumbnailSVG: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="50" y="6" width="20" height="7" rx="1.5" fill="currentColor" fill-opacity="0.09" stroke="currentColor" stroke-width="1.2"/>
            <polygon points="50,13 70,13 82,25 82,41 70,53 50,53 38,41 38,25" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.4"/>
            <rect x="50" y="53" width="20" height="12" fill="currentColor" fill-opacity="0.10" stroke="currentColor" stroke-width="1.3"/>
            <polygon points="50,65 70,65 82,77 82,93 70,105 50,105 38,93 38,77" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.4"/>
            <!-- Radiating octagon walls -->
            <rect x="50" y="105" width="20" height="11" fill="currentColor" fill-opacity="0.11" stroke="currentColor" stroke-width="1.2"/>
            <rect x="26" y="77" width="12" height="16" fill="currentColor" fill-opacity="0.11" stroke="currentColor" stroke-width="1.2"/>
            <rect x="82" y="77" width="12" height="16" fill="currentColor" fill-opacity="0.11" stroke="currentColor" stroke-width="1.2"/>
            <polygon points="82,77 70,65 78,57 90,69" fill="currentColor" fill-opacity="0.09" stroke="currentColor" stroke-width="1.1"/>
            <polygon points="38,77 50,65 42,57 30,69" fill="currentColor" fill-opacity="0.09" stroke="currentColor" stroke-width="1.1"/>
            <polygon points="82,93 70,105 78,113 90,101" fill="currentColor" fill-opacity="0.09" stroke="currentColor" stroke-width="1.1"/>
            <polygon points="38,93 50,105 42,113 30,101" fill="currentColor" fill-opacity="0.09" stroke="currentColor" stroke-width="1.1"/>
            <line x1="50" y1="53" x2="70" y2="53" stroke="#3b82f6" stroke-width="1.1" stroke-dasharray="2.5,2"/>
            <line x1="50" y1="65" x2="70" y2="65" stroke="#3b82f6" stroke-width="1.1" stroke-dasharray="2.5,2"/>
        </svg>`
    });
})(window);
