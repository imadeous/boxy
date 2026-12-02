/**
 * FEFCO 0216 — Slotted Shipping Box with 1-2-3 Snap-Lock (Envelope) Bottom
 * Features classic RSC meeting top flaps and a tape-free 4-flap interlocking snap-lock floor.
 */
(function (global) {
    'use strict';

    const core = global.BoxyCore;
    const f = core.f;

    core.registerStyle({
        id: 'fefco-0216',
        name: 'Snap-Lock Bottom Box',
        shortName: 'FEFCO 0216',
        category: 'E-Commerce',
        fefco: 'FEFCO 0216',
        accent: '#2563eb',
        badges: ['RSC Top', 'Snap-Lock Base', 'Shipping'],
        description: 'Slotted corrugated shipping carton (FEFCO 0216) combining standard RSC meeting top flaps with a fast, tape-free 1-2-3 interlocking snap-lock bottom.',

        defaults: {
            length: 220,
            width: 150,
            height: 140,
            glueFlap: 26,
            slotGap: 4,
            caliper: 3.0
        },

        presets: [
            { name: 'Small Parcel', values: { length: 180, width: 120, height: 110, glueFlap: 22, caliper: 1.5 } },
            { name: 'Standard Shipper', values: { length: 220, width: 150, height: 140, glueFlap: 26, caliper: 3.0 } },
            { name: 'Heavy Logistics', values: { length: 320, width: 240, height: 220, glueFlap: 32, caliper: 3.0 } }
        ],

        groups: [
            {
                id: 'dimensions',
                title: 'Internal Dimensions',
                params: [
                    { key: 'length', label: 'Length (L)', type: 'length', min: 80, max: 500, step: 1 },
                    { key: 'width', label: 'Width (W)', type: 'length', min: 60, max: 400, step: 1 },
                    { key: 'height', label: 'Height (H)', type: 'length', min: 50, max: 450, step: 1 },
                    { key: 'caliper', label: 'Board Thickness', type: 'length', min: 1.0, max: 5.0, step: 0.5 }
                ]
            },
            {
                id: 'joints',
                title: 'Joint & Slot Clearance',
                params: [
                    { key: 'glueFlap', label: 'Glue Joint Width', type: 'length', min: 16, max: 45, step: 1 },
                    { key: 'slotGap', label: 'Flap Slot Width', type: 'length', min: 2, max: 10, step: 0.5, hint: 'Clearance between top RSC flaps' }
                ]
            }
        ],

        clamp(p) {
            p.length = core.clampNum(p.length, 80, 500);
            p.width = core.clampNum(p.width, 60, 400);
            p.height = core.clampNum(p.height, 50, 450);
            p.caliper = core.clampNum(p.caliper, 1.0, 5.0);
            p.glueFlap = core.clampNum(p.glueFlap, 16, 45);
            p.slotGap = core.clampNum(p.slotGap, 2, 10);
            return p;
        },

        metrics(p) {
            const g = this.generate(p);
            return {
                blankW: g.patternW,
                blankH: g.patternH,
                blankAreaM2: (g.patternW * g.patternH) / 1e6,
                volumeL: (p.length * p.width * p.height) / 1e6,
                assembled: `${Math.round(p.length)} × ${Math.round(p.width)} × ${Math.round(p.height)} mm`
            };
        },

        generate(raw) {
            const p = this.clamp({ ...raw });
            const L = p.length, W = p.width, H = p.height;
            const gW = p.glueFlap;
            const gap = p.slotGap / 2;
            const topFlapH = W / 2;
            // Snap-lock bottom heights
            const botMajorH = W * 0.64; // Locking tongue flap on Front (panel 3)
            const botMinorH = W * 0.56; // Side hook flaps (panels 2 & 4)
            const botBaseH = W * 0.54;  // First notched receiving flap on Back (panel 1)
            const bevel = Math.min(12, gW * 0.45);

            const padding = 52;
            const patternW = gW + 2 * L + 2 * W;
            const patternH = topFlapH + H + botMajorH;

            const x0 = padding;
            const x1 = x0 + gW;     // Back (L)
            const x2 = x1 + L;      // Side 1 (W)
            const x3 = x2 + W;      // Front (L)
            const x4 = x3 + L;      // Side 2 (W)
            const x5 = x4 + W;

            const yTop = padding + topFlapH;
            const yBot = yTop + H;

            const cuts = [];
            const folds = [];
            const panels = [];

            // Main body
            panels.push(`M ${f(x1)} ${f(yTop)} L ${f(x5)} ${f(yTop)} L ${f(x5)} ${f(yBot)} L ${f(x1)} ${f(yBot)} Z`);

            // Glue joint (left)
            const gluePath = `M ${f(x1)} ${f(yTop)} L ${f(x0)} ${f(yTop + bevel)} L ${f(x0)} ${f(yBot - bevel)} L ${f(x1)} ${f(yBot)}`;
            cuts.push(gluePath);
            panels.push(gluePath + ' Z');

            // Vertical folds + right edge
            folds.push(`M ${f(x1)} ${f(yTop)} L ${f(x1)} ${f(yBot)}`);
            folds.push(`M ${f(x2)} ${f(yTop)} L ${f(x2)} ${f(yBot)}`);
            folds.push(`M ${f(x3)} ${f(yTop)} L ${f(x3)} ${f(yBot)}`);
            folds.push(`M ${f(x4)} ${f(yTop)} L ${f(x4)} ${f(yBot)}`);
            cuts.push(`M ${f(x5)} ${f(yTop)} L ${f(x5)} ${f(yBot)}`);

            // TOP: Classic RSC 4 Meeting Flaps (height = W/2 with slot gap)
            const topPanels = [
                [x1, x2],
                [x2, x3],
                [x3, x4],
                [x4, x5]
            ];
            topPanels.forEach(([px1, px2], idx) => {
                const lx = idx === 0 ? px1 : px1 + gap;
                const rx = idx === 3 ? px2 : px2 - gap;
                folds.push(`M ${f(px1)} ${f(yTop)} L ${f(px2)} ${f(yTop)}`);
                const fp = `M ${f(lx)} ${f(yTop)} L ${f(lx)} ${f(yTop - topFlapH)} L ${f(rx)} ${f(yTop - topFlapH)} L ${f(rx)} ${f(yTop)}`;
                cuts.push(fp);
                panels.push(fp + ' Z');
            });

            // BOTTOM: Authentic 1-2-3 Snap-Lock / Envelope Base
            // 1) Panel 1 (Back, x1..x2): Receiving stepped lock flap with center notch
            folds.push(`M ${f(x1)} ${f(yBot)} L ${f(x2)} ${f(yBot)}`);
            const nInset = L * 0.22;
            const nDepth = botBaseH * 0.28;
            const b1 = `M ${f(x1)} ${f(yBot)} L ${f(x1 + 6)} ${f(yBot + botBaseH)} L ${f(x1 + nInset)} ${f(yBot + botBaseH)} L ${f(x1 + nInset + 6)} ${f(yBot + botBaseH - nDepth)} L ${f(x2 - nInset - 6)} ${f(yBot + botBaseH - nDepth)} L ${f(x2 - nInset)} ${f(yBot + botBaseH)} L ${f(x2 - 6)} ${f(yBot + botBaseH)} L ${f(x2 - gap)} ${f(yBot)}`;
            cuts.push(b1);
            panels.push(b1 + ' Z');

            // 2 & 4) Side Panels (x2..x3 & x4..x5): Interlocking angled hook flaps
            const addSideHook = (px1, px2, mirror) => {
                folds.push(`M ${f(px1)} ${f(yBot)} L ${f(px2)} ${f(yBot)}`);
                const mid = (px1 + px2) / 2;
                const shY = yBot + botMinorH * 0.52;
                const tipY = yBot + botMinorH;
                let bp;
                if (!mirror) {
                    bp = `M ${f(px1 + gap)} ${f(yBot)} L ${f(px1 + gap)} ${f(tipY)} L ${f(mid + W * 0.08)} ${f(tipY)} L ${f(mid - W * 0.06)} ${f(shY)} L ${f(px2 - gap)} ${f(shY)} L ${f(px2 - gap)} ${f(yBot)}`;
                } else {
                    bp = `M ${f(px1 + gap)} ${f(yBot)} L ${f(px1 + gap)} ${f(shY)} L ${f(mid + W * 0.06)} ${f(shY)} L ${f(mid - W * 0.08)} ${f(tipY)} L ${f(px2)} ${f(tipY)} L ${f(px2)} ${f(yBot)}`;
                }
                cuts.push(bp);
                panels.push(bp + ' Z');
            };
            addSideHook(x2, x3, false);
            addSideHook(x4, x5, true);

            // 3) Panel 3 (Front, x3..x4): Tapered snap-in locking tongue flap
            folds.push(`M ${f(x3)} ${f(yBot)} L ${f(x4)} ${f(yBot)}`);
            const tSide = L * 0.16;
            const b3 = `M ${f(x3 + gap)} ${f(yBot)} L ${f(x3 + gap)} ${f(yBot + botMajorH * 0.56)} L ${f(x3 + tSide)} ${f(yBot + botMajorH)} L ${f(x4 - tSide)} ${f(yBot + botMajorH)} L ${f(x4 - gap)} ${f(yBot + botMajorH * 0.56)} L ${f(x4 - gap)} ${f(yBot)}`;
            cuts.push(b3);
            panels.push(b3 + ' Z');

            const faces = [
                { id: 'front', name: 'Front Face', x: x3, y: yTop, w: L, h: H },
                { id: 'back', name: 'Back Face', x: x1, y: yTop, w: L, h: H },
                { id: 'side-1', name: 'Side Panel 1', x: x2, y: yTop, w: W, h: H },
                { id: 'side-2', name: 'Side Panel 2', x: x4, y: yTop, w: W, h: H },
                { id: 'top-front', name: 'Top Flap (Front)', x: x3, y: yTop - topFlapH, w: L, h: topFlapH },
                { id: 'top-back', name: 'Top Flap (Back)', x: x1, y: yTop - topFlapH, w: L, h: topFlapH }
            ];

            const labels = [
                { x: x0 + gW / 2, y: yTop + H / 2, text: 'glue', rotate: -90 },
                { x: x1 + L / 2, y: yTop + H / 2, text: 'BACK', sub: `${Math.round(L)}×${Math.round(H)}` },
                { x: x2 + W / 2, y: yTop + H / 2, text: 'SIDE 1', sub: `${Math.round(W)}×${Math.round(H)}`, rotate: -90 },
                { x: x3 + L / 2, y: yTop + H / 2, text: 'FRONT', sub: `${Math.round(L)}×${Math.round(H)}` },
                { x: x4 + W / 2, y: yTop + H / 2, text: 'SIDE 2', sub: `${Math.round(W)}×${Math.round(H)}`, rotate: -90 },
                { x: x1 + L / 2, y: yTop - topFlapH / 2, text: 'TOP FLAP' },
                { x: x3 + L / 2, y: yTop - topFlapH / 2, text: 'TOP FLAP' },
                { x: x1 + L / 2, y: yBot + botBaseH * 0.45, text: 'LOCK 1' },
                { x: x2 + W / 2, y: yBot + botMinorH * 0.45, text: 'HOOK' },
                { x: x3 + L / 2, y: yBot + botMajorH * 0.48, text: 'SNAP LOCK' },
                { x: x4 + W / 2, y: yBot + botMinorH * 0.45, text: 'HOOK' }
            ];

            const dimensions = [
                { x1: x3, y1: yTop - topFlapH - 10, x2: x4, y2: yTop - topFlapH - 10, valueMm: L, label: `L = ${Math.round(L)}mm`, offset: -8 },
                { x1: x4, y1: yTop - topFlapH - 10, x2: x5, y2: yTop - topFlapH - 10, valueMm: W, label: `W = ${Math.round(W)}mm`, offset: -8 },
                { x1: x5 + 10, y1: yTop, x2: x5 + 10, y2: yBot, valueMm: H, label: `H = ${Math.round(H)}mm`, vertical: true, offset: 11 }
            ];

            return { patternW, patternH, padding, cuts, folds, panels, faces, labels, dimensions };
        },

        build3D(raw) {
            const p = this.clamp({ ...raw });
            const L = p.length, W = p.width, H = p.height;
            const gW = p.glueFlap;
            const bevel = Math.min(12, gW * 0.45);
            const topFlapH = W / 2;
            const botMajorH = W * 0.64;
            const botMinorH = W * 0.56;
            const botBaseH = W * 0.54;
            const pad = 52;
            const x1 = pad + gW, x2 = x1 + L, x3 = x2 + W, x4 = x3 + L, x5 = x4 + W;
            const yTop = pad + topFlapH, yBot = yTop + H;

            return {
                scaleRef: Math.max(L, W, H),
                root: {
                    // Back panel (x1..x2)
                    hinge: [0, 0],
                    axis: [1, 0],
                    angle: 0,
                    poly: [[-L / 2, -H / 2], [L / 2, -H / 2], [L / 2, H / 2], [-L / 2, H / 2]],
                    uv: [[x1, yTop], [x2, yTop], [x2, yBot], [x1, yBot]],
                    role: 'base',
                    children: [
                        // Glue flap on left (-X)
                        {
                            hinge: [-L / 2, 0], axis: [0, 1], angle: 90, window: [0.1, 0.45],
                            poly: [[0, -H / 2 + 2], [-gW, -H / 2 + bevel], [-gW, H / 2 - bevel], [0, H / 2 - 2]],
                            role: 'flap', inset: 2.2
                        },
                        // Back Top RSC outer flap
                        {
                            hinge: [0, -H / 2], axis: [1, 0], angle: -90, window: [0.62, 0.96],
                            poly: [[-L / 2, 0], [L / 2, 0], [L / 2, -topFlapH], [-L / 2, -topFlapH]],
                            uv: [[x1, yTop], [x2, yTop], [x2, yTop - topFlapH], [x1, yTop - topFlapH]],
                            role: 'lid'
                        },
                        // Back Bottom Snap-Lock 1 flap
                        {
                            hinge: [0, H / 2], axis: [1, 0], angle: 90, window: [0.42, 0.72],
                            poly: [[-L / 2, 0], [L / 2, 0], [L / 2 - 6, botBaseH], [-L / 2 + 6, botBaseH]],
                            role: 'flap', inset: 2.0
                        },
                        // Right chain: Side 1 -> Front -> Side 2
                        {
                            hinge: [L / 2, 0], axis: [0, 1], angle: -90, window: [0.0, 0.4],
                            poly: [[0, -H / 2], [W, -H / 2], [W, H / 2], [0, H / 2]],
                            uv: [[x2, yTop], [x3, yTop], [x3, yBot], [x2, yBot]],
                            role: 'wall',
                            children: [
                                // Side 1 Top RSC inner flap
                                {
                                    hinge: [W / 2, -H / 2], axis: [1, 0], angle: -90, window: [0.42, 0.72],
                                    poly: [[-W / 2 + 1, 0], [W / 2 - 1, 0], [W / 2 - 1, -topFlapH], [-W / 2 + 1, -topFlapH]],
                                    role: 'flap', inset: 2.0
                                },
                                // Side 1 Bottom hook flap
                                {
                                    hinge: [W / 2, H / 2], axis: [1, 0], angle: 90, window: [0.52, 0.82],
                                    poly: [[-W / 2 + 1, 0], [W / 2 - 1, 0], [W / 2 - 1, botMinorH * 0.55], [0, botMinorH], [-W / 2 + 1, botMinorH]],
                                    role: 'flap', inset: 1.2
                                },
                                // Front panel
                                {
                                    hinge: [W, 0], axis: [0, 1], angle: -90, window: [0.05, 0.45],
                                    poly: [[0, -H / 2], [L, -H / 2], [L, H / 2], [0, H / 2]],
                                    uv: [[x3, yTop], [x4, yTop], [x4, yBot], [x3, yBot]],
                                    role: 'base',
                                    children: [
                                        // Front Top RSC outer flap
                                        {
                                            hinge: [L / 2, -H / 2], axis: [1, 0], angle: -90, window: [0.64, 0.98],
                                            poly: [[-L / 2, 0], [L / 2, 0], [L / 2, -topFlapH], [-L / 2, -topFlapH]],
                                            uv: [[x3, yTop], [x4, yTop], [x4, yTop - topFlapH], [x3, yTop - topFlapH]],
                                            role: 'lid'
                                        },
                                        // Front Bottom Snap-Lock tongue (outermost locked bottom flap)
                                        {
                                            hinge: [L / 2, H / 2], axis: [1, 0], angle: 90, window: [0.68, 1.0],
                                            poly: [[-L / 2 + 1, 0], [L / 2 - 1, 0], [L / 2 - 1, botMajorH * 0.56], [L / 2 - L * 0.16, botMajorH], [-L / 2 + L * 0.16, botMajorH], [-L / 2 + 1, botMajorH * 0.56]],
                                            role: 'lid'
                                        },
                                        // Side 2 panel
                                        {
                                            hinge: [L, 0], axis: [0, 1], angle: -90, window: [0.1, 0.5],
                                            poly: [[0, -H / 2], [W, -H / 2], [W, H / 2], [0, H / 2]],
                                            uv: [[x4, yTop], [x5, yTop], [x5, yBot], [x4, yBot]],
                                            role: 'wall',
                                            children: [
                                                {
                                                    hinge: [W / 2, -H / 2], axis: [1, 0], angle: -90, window: [0.42, 0.72],
                                                    poly: [[-W / 2 + 1, 0], [W / 2 - 1, 0], [W / 2 - 1, -topFlapH], [-W / 2 + 1, -topFlapH]],
                                                    role: 'flap', inset: 2.0
                                                },
                                                {
                                                    hinge: [W / 2, H / 2], axis: [1, 0], angle: 90, window: [0.52, 0.82],
                                                    poly: [[-W / 2 + 1, 0], [W / 2 - 1, 0], [W / 2 - 1, botMinorH], [0, botMinorH], [-W / 2 + 1, botMinorH * 0.55]],
                                                    role: 'flap', inset: 1.2
                                                }
                                            ]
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
            <path d="M10 42 L18 38 L18 82 L10 78 Z" fill="currentColor" fill-opacity="0.06" stroke="currentColor" stroke-width="1.2"/>
            <rect x="18" y="38" width="28" height="44" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.4"/>
            <rect x="46" y="38" width="20" height="44" fill="currentColor" fill-opacity="0.09" stroke="currentColor" stroke-width="1.4"/>
            <rect x="66" y="38" width="28" height="44" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.4"/>
            <rect x="94" y="38" width="20" height="44" fill="currentColor" fill-opacity="0.09" stroke="currentColor" stroke-width="1.4"/>
            <!-- RSC Top Flaps -->
            <rect x="18" y="20" width="27" height="18" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-width="1.3"/>
            <rect x="47" y="20" width="18" height="18" fill="currentColor" fill-opacity="0.06" stroke="currentColor" stroke-width="1.3"/>
            <rect x="67" y="20" width="26" height="18" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-width="1.3"/>
            <rect x="95" y="20" width="19" height="18" fill="currentColor" fill-opacity="0.06" stroke="currentColor" stroke-width="1.3"/>
            <!-- 1-2-3 Snap-Lock Bottom -->
            <path d="M18 82 L20 100 L26 100 L28 95 L36 95 L38 100 L44 100 L45 82" fill="currentColor" fill-opacity="0.10" stroke="currentColor" stroke-width="1.3"/>
            <path d="M47 82 L47 101 L57 101 L55 92 L65 92 L65 82" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-width="1.3"/>
            <path d="M67 82 L67 94 L72 104 L88 104 L93 94 L93 82" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.3"/>
            <path d="M95 82 L95 92 L105 92 L103 101 L114 101 L114 82" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-width="1.3"/>
            <line x1="18" y1="38" x2="114" y2="38" stroke="#3b82f6" stroke-width="1.1" stroke-dasharray="3,2"/>
            <line x1="18" y1="82" x2="114" y2="82" stroke="#3b82f6" stroke-width="1.1" stroke-dasharray="3,2"/>
        </svg>`
    });
})(window);
