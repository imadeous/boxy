/**
 * Style 7: Hexagonal Box
 * 6-sided specialty box for candles, cosmetics, jars, and gourmet gifts.
 * Features 6 vertical side faces, glue flap, regular hexagonal tuck lid with top dust flaps,
 * and a zero-hole 6-flap interlocking pinwheel base (or optional solid hex tuck base).
 */
(function (global) {
    'use strict';

    const core = global.BoxyCore;
    const f = core.f;

    core.registerStyle({
        id: 'hexagon-box',
        name: 'Hexagon Box',
        shortName: 'Hexagon Box',
        category: 'Gift & Specialty',
        fefco: 'Hexagonal Carton',
        accent: '#ea580c',
        badges: ['6-Sided', 'Pinwheel Lock Base', 'Tuck Lid'],
        description: 'Eye-catching 6-sided regular hexagonal carton with a hexagonal tuck lid and a zero-gap 6-flap interlocking pinwheel base.',

        defaults: {
            side: 45,
            height: 115,
            baseStyle: 'pinwheel', // 'pinwheel' | 'tuck'
            glueFlap: 14,
            tuckDepth: 16,
            tuckRadius: 6,
            dustRatio: 55
        },

        presets: [
            { name: 'Candle Jar', values: { side: 48, height: 105, baseStyle: 'pinwheel', glueFlap: 14, tuckDepth: 16, tuckRadius: 6 } },
            { name: 'Perfume / Serum', values: { side: 34, height: 145, baseStyle: 'pinwheel', glueFlap: 12, tuckDepth: 14, tuckRadius: 5 } },
            { name: 'Gourmet Honey', values: { side: 56, height: 130, baseStyle: 'pinwheel', glueFlap: 16, tuckDepth: 18, tuckRadius: 7 } }
        ],

        groups: [
            {
                id: 'dimensions',
                title: 'Hexagon Dimensions',
                params: [
                    { key: 'side', label: 'Side Width (S)', type: 'length', min: 20, max: 110, step: 1, hint: 'Flat-to-flat diameter ≈ 1.73 × S' },
                    { key: 'height', label: 'Height (H)', type: 'length', min: 40, max: 320, step: 1 }
                ]
            },
            {
                id: 'flaps',
                title: 'Base & Lid Closures',
                params: [
                    {
                        key: 'baseStyle', label: 'Base Style', type: 'select',
                        options: [
                            { value: 'pinwheel', label: '6-Flap Pinwheel Lock (Zero Gap)' },
                            { value: 'tuck', label: 'Full Hexagon Tuck Base' }
                        ]
                    },
                    { key: 'glueFlap', label: 'Glue Seam Width', type: 'length', min: 8, max: 28, step: 1 },
                    { key: 'tuckDepth', label: 'Lid Tuck Depth', type: 'length', min: 10, max: 32, step: 1 },
                    { key: 'tuckRadius', label: 'Tuck Corner Radius', type: 'length', min: 0, max: p => Math.min(p.tuckDepth, Math.floor(p.side / 3)), step: 1 },
                    { key: 'dustRatio', label: 'Dust Flap Reach', type: 'percent', min: 30, max: 85, step: 1 }
                ]
            }
        ],

        clamp(p) {
            p.side = core.clampNum(p.side, 20, 110);
            p.height = core.clampNum(p.height, 40, 320);
            p.baseStyle = p.baseStyle === 'tuck' ? 'tuck' : 'pinwheel';
            p.glueFlap = core.clampNum(p.glueFlap, 8, 28);
            p.tuckDepth = core.clampNum(p.tuckDepth, 10, 32);
            p.tuckRadius = core.clampNum(p.tuckRadius, 0, Math.min(p.tuckDepth, Math.floor(p.side / 3)));
            p.dustRatio = core.clampNum(p.dustRatio, 30, 85);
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
            const tuck = p.tuckDepth;
            const r = p.tuckRadius;
            const apo = (S * Math.sqrt(3)) / 2;   // Center-to-edge apothem (~0.866 S)
            const hexH = S * Math.sqrt(3);        // Flat-to-flat diameter (~1.732 S)
            const dustH = Math.min(hexH * 0.45 * (p.dustRatio / 100), S * 0.8);

            // Clipped 30°-60°-90° pinwheel base flap: reaches past center (1.08 × apothem)
            // with 100% coverage (zero center hole) and ~40% S clearance from opposite walls!
            const pinwheelH = apo * 1.08;
            const pinwheelCrownW = S * 0.56;
            const bottomExt = p.baseStyle === 'pinwheel' ? pinwheelH : (hexH + tuck);

            const padding = 52;
            const patternW = gW + 6 * S;
            const patternH = (hexH + tuck) + H + bottomExt;

            const x0 = padding;
            const xBase = x0 + gW;
            const yTop = padding + hexH + tuck;
            const yBot = yTop + H;

            const cuts = [];
            const folds = [];
            const panels = [];

            // Main 6 side panels fill
            panels.push(`M ${f(xBase)} ${f(yTop)} L ${f(xBase + 6 * S)} ${f(yTop)} L ${f(xBase + 6 * S)} ${f(yBot)} L ${f(xBase)} ${f(yBot)} Z`);

            // Glue flap
            const bevel = Math.min(8, gW * 0.6);
            const gluePath = `M ${f(xBase)} ${f(yTop)} L ${f(x0)} ${f(yTop + bevel)} L ${f(x0)} ${f(yBot - bevel)} L ${f(xBase)} ${f(yBot)}`;
            cuts.push(gluePath);
            panels.push(gluePath + ' Z');

            // 6 vertical folds + right edge cut
            for (let i = 0; i < 6; i++) {
                const xi = xBase + i * S;
                folds.push(`M ${f(xi)} ${f(yTop)} L ${f(xi)} ${f(yBot)}`);
            }
            cuts.push(`M ${f(xBase + 6 * S)} ${f(yTop)} L ${f(xBase + 6 * S)} ${f(yBot)}`);

            // Helper: regular hexagonal tuck lid at top (dir = -1) or bottom (dir = +1)
            const drawHexLid = (panelIdx, baseY, dir) => {
                const bx1 = xBase + panelIdx * S;
                const bx2 = bx1 + S;
                const half = S / 2;
                const midY = baseY + dir * (hexH / 2);
                const farY = baseY + dir * hexH;
                const tuckY = farY + dir * tuck;

                const vL = [bx1 - half, midY];
                const vFL = [bx1, farY];
                const vFR = [bx2, farY];
                const vR = [bx2 + half, midY];

                folds.push(`M ${f(bx1)} ${f(baseY)} L ${f(bx2)} ${f(baseY)}`);
                folds.push(`M ${f(vFL[0])} ${f(vFL[1])} L ${f(vFR[0])} ${f(vFR[1])}`);

                const path =
                    `M ${f(bx1)} ${f(baseY)}` +
                    ` L ${f(vL[0])} ${f(vL[1])}` +
                    ` L ${f(vFL[0])} ${f(vFL[1])}` +
                    ` L ${f(vFL[0] + 1)} ${f(tuckY - dir * r)}` +
                    ` Q ${f(vFL[0] + 1)} ${f(tuckY)} ${f(vFL[0] + 1 + r)} ${f(tuckY)}` +
                    ` L ${f(vFR[0] - 1 - r)} ${f(tuckY)}` +
                    ` Q ${f(vFR[0] - 1)} ${f(tuckY)} ${f(vFR[0] - 1)} ${f(tuckY - dir * r)}` +
                    ` L ${f(vFR[0])} ${f(vFR[1])}` +
                    ` L ${f(vR[0])} ${f(vR[1])}` +
                    ` L ${f(bx2)} ${f(baseY)}`;
                cuts.push(path);
                panels.push(path + ' Z');
            };

            const drawDustFlap = (panelIdx, baseY, dir) => {
                const bx1 = xBase + panelIdx * S;
                const bx2 = bx1 + S;
                const inset = Math.min(8, S * 0.2);
                folds.push(`M ${f(bx1)} ${f(baseY)} L ${f(bx2)} ${f(baseY)}`);
                const path = `M ${f(bx1 + 1)} ${f(baseY)} L ${f(bx1 + inset)} ${f(baseY + dir * dustH)} L ${f(bx2 - inset)} ${f(baseY + dir * dustH)} L ${f(bx2 - 1)} ${f(baseY)}`;
                cuts.push(path);
                panels.push(path + ' Z');
            };

            // TOP CLOSURE: Regular hexagonal tuck lid on Panel 2 (idx 1) + dust flaps on 4 & 6 (idx 3, 5)
            drawHexLid(1, yTop, -1);
            [0, 2, 4].forEach(i => {
                cuts.push(`M ${f(xBase + i * S)} ${f(yTop)} L ${f(xBase + (i + 1) * S)} ${f(yTop)}`);
            });
            [3, 5].forEach(i => drawDustFlap(i, yTop, -1));

            const labels = [
                { x: x0 + gW / 2, y: yTop + H / 2, text: 'glue', rotate: -90 },
                { x: xBase + 1.5 * S, y: yTop - hexH / 2, text: 'HEX LID' }
            ];
            for (let i = 0; i < 6; i++) {
                labels.push({
                    x: xBase + (i + 0.5) * S,
                    y: yTop + H / 2,
                    text: `F${i + 1}`,
                    sub: `${Math.round(S)}×${Math.round(H)}`
                });
            }

            // BOTTOM CLOSURE
            if (p.baseStyle === 'pinwheel') {
                // 6 interlocking clipped 30°-60°-90° pinwheel flaps — 100% coverage, zero center hole
                for (let i = 0; i < 6; i++) {
                    const bx1 = xBase + i * S;
                    const bx2 = bx1 + S;
                    folds.push(`M ${f(bx1)} ${f(yBot)} L ${f(bx2)} ${f(yBot)}`);
                    const flapPath = `M ${f(bx1)} ${f(yBot)} L ${f(bx1)} ${f(yBot + pinwheelH)} L ${f(bx1 + pinwheelCrownW)} ${f(yBot + pinwheelH)} L ${f(bx2)} ${f(yBot)}`;
                    cuts.push(flapPath);
                    panels.push(flapPath + ' Z');
                    labels.push({
                        x: bx1 + S * 0.38,
                        y: yBot + pinwheelH * 0.45,
                        text: `B${i + 1}`
                    });
                }
            } else {
                // Full Hexagon Tuck Base on Panel 5 (idx 4) + dust flaps on 1 & 3 (idx 0, 2)
                drawHexLid(4, yBot, 1);
                [1, 3, 5].forEach(i => {
                    cuts.push(`M ${f(xBase + i * S)} ${f(yBot)} L ${f(xBase + (i + 1) * S)} ${f(yBot)}`);
                });
                [0, 2].forEach(i => drawDustFlap(i, yBot, 1));
                labels.push({ x: xBase + 4.5 * S, y: yBot + hexH / 2, text: 'HEX BASE' });
            }

            const dimensions = [
                { x1: xBase, y1: yTop - 12, x2: xBase + S, y2: yTop - 12, valueMm: S, label: `S = ${Math.round(S)}mm`, offset: -8 },
                { x1: xBase + 6 * S + 12, y1: yTop, x2: xBase + 6 * S + 12, y2: yBot, valueMm: H, label: `H = ${Math.round(H)}mm`, vertical: true, offset: 11 }
            ];
            if (p.baseStyle === 'pinwheel') {
                dimensions.push({
                    x1: xBase - 12, y1: yBot, x2: xBase - 12, y2: yBot + pinwheelH,
                    valueMm: pinwheelH, label: `Base = ${pinwheelH.toFixed(1)}mm`, vertical: true, offset: -11, rotate: -90
                });
            }

            const faces = [
                { id: 'f1', name: 'Face 1 (F1)', x: xBase, y: yTop, w: S, h: H },
                { id: 'f2', name: 'Face 2 (F2)', x: xBase + S, y: yTop, w: S, h: H },
                { id: 'f3', name: 'Face 3 (F3)', x: xBase + 2 * S, y: yTop, w: S, h: H },
                { id: 'f4', name: 'Face 4 (F4)', x: xBase + 3 * S, y: yTop, w: S, h: H },
                { id: 'f5', name: 'Face 5 (F5)', x: xBase + 4 * S, y: yTop, w: S, h: H },
                { id: 'f6', name: 'Face 6 (F6)', x: xBase + 5 * S, y: yTop, w: S, h: H },
                {
                    id: 'top-lid', name: 'Top Hex Lid', x: xBase + 0.5 * S, y: yTop - hexH, w: 2 * S, h: hexH,
                    clipPath: `M ${f(xBase + S)} ${f(yTop)} L ${f(xBase + 0.5 * S)} ${f(yTop - hexH / 2)} L ${f(xBase + S)} ${f(yTop - hexH)} L ${f(xBase + 2 * S)} ${f(yTop - hexH)} L ${f(xBase + 2.5 * S)} ${f(yTop - hexH / 2)} L ${f(xBase + 2 * S)} ${f(yTop)} Z`
                }
            ];

            return { patternW, patternH, padding, cuts, folds, panels, faces, labels, dimensions };
        },

        build3D(raw) {
            const p = this.clamp({ ...raw });
            const S = p.side, H = p.height;
            const gW = p.glueFlap;
            const tuck = p.tuckDepth;
            const r = p.tuckRadius;
            const bevel = Math.min(8, gW * 0.6);
            const apo = (S * Math.sqrt(3)) / 2;
            const hexH = S * Math.sqrt(3);
            const dustH = Math.min(hexH * 0.45 * (p.dustRatio / 100), S * 0.8);
            const dustInset = Math.min(8, S * 0.2);
            const pinwheelH = apo * 1.08;
            const pinwheelCrownW = S * 0.56;

            const pad = 52;
            const uvXBase = pad + gW;
            const uvYTop = pad + hexH + tuck;
            const uvYBot = uvYTop + H;

            // Regular hexagon lid WITH its far-edge tuck tongue child!
            const makeHexLidNode = (hingeX, dir, winLid, winTuck, panelIdx) => {
                const bx1 = uvXBase + panelIdx * S;
                const bx2 = bx1 + S;
                const bY = dir < 0 ? uvYTop : uvYBot;
                return {
                    hinge: [hingeX, dir * H / 2],
                    axis: [1, 0],
                    angle: dir * 90,
                    window: winLid,
                    poly: [
                        [-S / 2, 0],
                        [-S, dir * hexH / 2],
                        [-S / 2, dir * hexH],
                        [S / 2, dir * hexH],
                        [S, dir * hexH / 2],
                        [S / 2, 0]
                    ],
                    uv: [
                        [bx1, bY],
                        [bx1 - S / 2, bY + dir * hexH / 2],
                        [bx1, bY + dir * hexH],
                        [bx2, bY + dir * hexH],
                        [bx2 + S / 2, bY + dir * hexH / 2],
                        [bx2, bY]
                    ],
                    role: 'lid',
                    children: [
                        {
                            hinge: [0, dir * hexH],
                            axis: [1, 0],
                            angle: dir * 92,
                            window: winTuck,
                            poly: [
                                [-S / 2 + 1, 0],
                                [S / 2 - 1, 0],
                                [S / 2 - 1, dir * (tuck - r * 0.5)],
                                [S / 2 - 1 - r * 0.6, dir * tuck],
                                [-S / 2 + 1 + r * 0.6, dir * tuck],
                                [-S / 2 + 1, dir * (tuck - r * 0.5)]
                            ],
                            role: 'flap',
                            inset: 2.2
                        }
                    ]
                };
            };

            // Dust flap helper on a panel centered at localCenterX
            const makeDustNode = (localCenterX, dir) => ({
                hinge: [localCenterX, dir * H / 2],
                axis: [1, 0],
                angle: dir * 90,
                window: [0.35, 0.65],
                poly: [[-S / 2 + 1, 0], [S / 2 - 1, 0], [S / 2 - dustInset, dir * dustH], [-S / 2 + dustInset, dir * dustH]],
                role: 'flap',
                inset: 2.6
            });

            // Zero-hole interlocking pinwheel base flap (clipped 30°-60°-90°)
            const makePinwheelFlap = (xOrigin, orderIdx) => ({
                hinge: [xOrigin, H / 2],
                axis: [1, 0],
                angle: 90,
                window: [0.46 + orderIdx * 0.06, 0.72 + orderIdx * 0.05],
                poly: [[0, 0], [S, 0], [pinwheelCrownW, pinwheelH], [0, pinwheelH]],
                role: orderIdx === 5 ? 'lid' : 'flap',
                inset: (5 - orderIdx) * 0.45
            });

            // Panel mapping to match 2D F1..F6 (indices 0..5):
            // Root = F2 (idx 1, carries Top Hex Lid)
            // Left chain: i=0 -> F1 (idx 0, carries Left Glue Flap + optional Bottom Dust Flap)
            // Right chain: i=0 -> F3 (idx 2, optional Bottom Dust), i=1 -> F4 (idx 3, Top Dust),
            //              i=2 -> F5 (idx 4, optional Bottom Hex Base), i=3 -> F6 (idx 5, Top Dust)
            const makeLeftF1 = () => {
                const kids = [
                    // Left Glue Flap on F1's left edge (-S)
                    {
                        hinge: [-S, 0], axis: [0, 1], angle: 60, window: [0.15, 0.52],
                        poly: [[0, -H / 2 + 4], [-gW, -H / 2 + bevel + 4], [-gW, H / 2 - bevel - 4], [0, H / 2 - 4]],
                        role: 'flap', inset: 2.2
                    }
                ];
                if (p.baseStyle === 'pinwheel') {
                    kids.push(makePinwheelFlap(-S, 0));
                } else {
                    kids.push(makeDustNode(-S / 2, 1));
                }
                return {
                    hinge: [-S / 2, 0],
                    axis: [0, 1],
                    angle: 60,
                    window: [0.0, 0.44],
                    poly: [[0, -H / 2], [-S, -H / 2], [-S, H / 2], [0, H / 2]],
                    uv: [[uvXBase + S, uvYTop], [uvXBase, uvYTop], [uvXBase, uvYBot], [uvXBase + S, uvYBot]],
                    role: 'wall',
                    children: kids
                };
            };

            const makeRightChain = () => {
                let child = null;
                // i=3 (F6, idx 5) down to i=0 (F3, idx 2)
                for (let i = 3; i >= 0; i--) {
                    const panelIdx = i + 2; // 2=F3, 3=F4, 4=F5, 5=F6
                    const kids = child ? [child] : [];

                    // Top dust flaps on F4 (idx 3) and F6 (idx 5)
                    if (panelIdx === 3 || panelIdx === 5) {
                        kids.push(makeDustNode(S / 2, -1));
                    }

                    // Bottom closures
                    if (p.baseStyle === 'pinwheel') {
                        kids.push(makePinwheelFlap(0, panelIdx));
                    } else {
                        if (panelIdx === 2) kids.push(makeDustNode(S / 2, 1)); // Bottom dust on F3
                        if (panelIdx === 4) kids.push(makeHexLidNode(S / 2, 1, [0.58, 0.90], [0.76, 1.0], 4)); // Bottom hex base on F5
                    }

                    const ux1 = uvXBase + panelIdx * S;
                    child = {
                        hinge: i === 0 ? [S / 2, 0] : [S, 0],
                        axis: [0, 1],
                        angle: -60,
                        window: [0.04 * i, 0.44 + 0.04 * i],
                        poly: [[0, -H / 2], [S, -H / 2], [S, H / 2], [0, H / 2]],
                        uv: [[ux1, uvYTop], [ux1 + S, uvYTop], [ux1 + S, uvYBot], [ux1, uvYBot]],
                        role: i % 2 === 0 ? 'wall' : 'base',
                        children: kids
                    };
                }
                return child;
            };

            const rootChildren = [
                // Top Hex Lid + Tuck Tongue on F2 (root)
                makeHexLidNode(0, -1, [0.58, 0.90], [0.76, 1.0], 1),
                makeLeftF1(),
                makeRightChain()
            ];
            if (p.baseStyle === 'pinwheel') {
                rootChildren.push(makePinwheelFlap(-S / 2, 1));
            }

            return {
                scaleRef: Math.max(S * 2.4, H),
                root: {
                    hinge: [0, 0],
                    axis: [1, 0],
                    angle: 0,
                    poly: [[-S / 2, -H / 2], [S / 2, -H / 2], [S / 2, H / 2], [-S / 2, H / 2]],
                    uv: [[uvXBase + S, uvYTop], [uvXBase + 2 * S, uvYTop], [uvXBase + 2 * S, uvYBot], [uvXBase + S, uvYBot]],
                    role: 'base',
                    children: rootChildren
                }
            };
        },

        thumbnailSVG: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="16" y="42" width="15" height="36" fill="currentColor" fill-opacity="0.10" stroke="currentColor" stroke-width="1.3"/>
            <rect x="31" y="42" width="15" height="36" fill="currentColor" fill-opacity="0.15" stroke="currentColor" stroke-width="1.3"/>
            <rect x="46" y="42" width="15" height="36" fill="currentColor" fill-opacity="0.10" stroke="currentColor" stroke-width="1.3"/>
            <rect x="61" y="42" width="15" height="36" fill="currentColor" fill-opacity="0.15" stroke="currentColor" stroke-width="1.3"/>
            <rect x="76" y="42" width="15" height="36" fill="currentColor" fill-opacity="0.10" stroke="currentColor" stroke-width="1.3"/>
            <rect x="91" y="42" width="15" height="36" fill="currentColor" fill-opacity="0.15" stroke="currentColor" stroke-width="1.3"/>
            <polygon points="31,42 23,29 31,16 46,16 54,29 46,42" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.4"/>
            <polygon points="16,78 16,92 24,92 31,78" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.3"/>
            <polygon points="31,78 31,92 39,92 46,78" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.3"/>
            <polygon points="46,78 46,92 54,92 61,78" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.3"/>
            <polygon points="61,78 61,92 69,92 76,78" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.3"/>
            <polygon points="76,78 76,92 84,92 91,78" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.3"/>
            <polygon points="91,78 91,92 99,92 106,78" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.3"/>
            <line x1="31" y1="42" x2="46" y2="42" stroke="#3b82f6" stroke-width="1.3" stroke-dasharray="2.5,2"/>
            <line x1="16" y1="78" x2="106" y2="78" stroke="#3b82f6" stroke-width="1.3" stroke-dasharray="2.5,2"/>
        </svg>`
    });
})(window);
