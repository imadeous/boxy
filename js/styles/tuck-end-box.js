/**
 * Style 3: Tuck End Box (Reverse Tuck End & Straight Tuck End — ECMA A20.20 / A21.20)
 * Industry-standard retail carton with glue tab, dust flaps, friction-lock tuck flaps, and thumb notch.
 */
(function (global) {
    'use strict';

    const core = global.BoxyCore;
    const f = core.f;

    core.registerStyle({
        id: 'tuck-end-box',
        name: 'Tuck End Box',
        shortName: 'Tuck End',
        category: 'Retail',
        fefco: 'ECMA A20.20',
        accent: '#0891b2',
        badges: ['Retail Carton', 'STE / RTE', 'Thumb Notch'],
        description: 'The industry-standard folding carton for cosmetics, pharma, and retail products. Supports both Reverse Tuck (RTE) and Straight Tuck (STE) layouts.',

        defaults: {
            length: 75,
            width: 55,
            height: 130,
            tuckStyle: 'reverse', // 'reverse' | 'straight'
            glueFlap: 14,
            tuckDepth: 18,
            tuckRadius: 8,
            dustFlapRatio: 65,
            thumbNotch: true,
            thumbRadius: 9,
            caliper: 0.5
        },

        presets: [
            { name: 'Lipstick / Serum', values: { length: 32, width: 32, height: 110, glueFlap: 10, tuckDepth: 14, tuckRadius: 6, thumbRadius: 6 } },
            { name: 'Playing Cards', values: { length: 65, width: 18, height: 92, glueFlap: 10, tuckDepth: 14, tuckRadius: 6, thumbRadius: 7 } },
            { name: 'Supplement Bottle', values: { length: 75, width: 75, height: 140, glueFlap: 15, tuckDepth: 20, tuckRadius: 8, thumbRadius: 10 } },
            { name: 'Software / Perfume', values: { length: 110, width: 55, height: 160, glueFlap: 16, tuckDepth: 20, tuckRadius: 9, thumbRadius: 10 } }
        ],

        groups: [
            {
                id: 'dimensions',
                title: 'Carton Dimensions',
                params: [
                    { key: 'length', label: 'Front Width (L)', type: 'length', min: 25, max: 300, step: 1, hint: 'Front face width' },
                    { key: 'width', label: 'Depth (W)', type: 'length', min: 15, max: 220, step: 1, hint: 'Side panel depth' },
                    { key: 'height', label: 'Height (H)', type: 'length', min: 35, max: 360, step: 1, hint: 'Standing carton height' },
                    { key: 'caliper', label: 'Board Thickness', type: 'length', min: 0.3, max: 2.5, step: 0.1 }
                ]
            },
            {
                id: 'closure',
                title: 'Closure & Flaps',
                params: [
                    {
                        key: 'tuckStyle', label: 'Closure Type', type: 'select',
                        options: [
                            { value: 'reverse', label: 'Reverse Tuck End (RTE)' },
                            { value: 'straight', label: 'Straight Tuck End (STE)' }
                        ]
                    },
                    { key: 'glueFlap', label: 'Glue Flap Width', type: 'length', min: 8, max: 32, step: 1 },
                    { key: 'tuckDepth', label: 'Tuck Tongue Depth', type: 'length', min: 10, max: 40, step: 1 },
                    { key: 'tuckRadius', label: 'Tuck Corner Radius', type: 'length', min: 0, max: p => Math.min(p.tuckDepth, p.length / 3), step: 1 },
                    { key: 'dustFlapRatio', label: 'Dust Flap Coverage', type: 'percent', min: 35, max: 90, step: 1, hint: '% of depth W' }
                ]
            },
            {
                id: 'details',
                title: 'Ergonomic Details',
                params: [
                    { key: 'thumbNotch', label: 'Include Thumb Cutout', type: 'toggle' },
                    { key: 'thumbRadius', label: 'Thumb Notch Radius', type: 'length', min: 4, max: p => Math.min(18, Math.floor(p.length / 4)), step: 1, visibleIf: p => p.thumbNotch }
                ]
            }
        ],

        clamp(p) {
            p.length = core.clampNum(p.length, 25, 300);
            p.width = core.clampNum(p.width, 15, 220);
            p.height = core.clampNum(p.height, 35, 360);
            p.caliper = core.clampNum(p.caliper, 0.3, 2.5);
            p.glueFlap = core.clampNum(p.glueFlap, 8, 32);
            p.tuckDepth = core.clampNum(p.tuckDepth, 10, 40);
            p.tuckRadius = core.clampNum(p.tuckRadius, 0, Math.min(p.tuckDepth, Math.floor(p.length / 3)));
            p.dustFlapRatio = core.clampNum(p.dustFlapRatio, 35, 90);
            p.thumbNotch = Boolean(p.thumbNotch);
            p.thumbRadius = core.clampNum(p.thumbRadius, 4, Math.min(18, Math.floor(p.length / 4)));
            p.tuckStyle = p.tuckStyle === 'straight' ? 'straight' : 'reverse';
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
            const L = p.length;
            const W = p.width;
            const H = p.height;
            const gW = p.glueFlap;
            const tuck = p.tuckDepth;
            const r = p.tuckRadius;
            const dustH = Math.min(W * (p.dustFlapRatio / 100), L * 0.48);
            const dustTaper = Math.min(8, W * 0.16);
            const glueBevel = Math.min(8, gW * 0.6);
            const notchR = p.thumbNotch ? p.thumbRadius : 0;

            const padding = 50;
            const patternW = gW + 2 * L + 2 * W;
            const patternH = (W + tuck) * 2 + H;

            const x0 = padding;                  // Left of glue flap
            const x1 = x0 + gW;                  // Left of Back (L)
            const x2 = x1 + L;                   // Left of Side 1 (W)
            const x3 = x2 + W;                   // Left of Front (L)
            const x4 = x3 + L;                   // Left of Side 2 (W)
            const x5 = x4 + W;                   // Right outer edge

            const yTop = padding + W + tuck;     // Top of body
            const yBot = yTop + H;               // Bottom of body

            const cuts = [];
            const folds = [];
            const panels = [];

            // Main body panel fill
            panels.push(`M ${f(x1)} ${f(yTop)} L ${f(x5)} ${f(yTop)} L ${f(x5)} ${f(yBot)} L ${f(x1)} ${f(yBot)} Z`);

            // Glue flap on left of Back panel
            const gluePath = `M ${f(x1)} ${f(yTop)} L ${f(x0)} ${f(yTop + glueBevel)} L ${f(x0)} ${f(yBot - glueBevel)} L ${f(x1)} ${f(yBot)}`;
            cuts.push(gluePath);
            panels.push(gluePath + ' Z');
            folds.push(`M ${f(x1)} ${f(yTop)} L ${f(x1)} ${f(yBot)}`);

            // Vertical panel folds & right outer edge
            folds.push(`M ${f(x2)} ${f(yTop)} L ${f(x2)} ${f(yBot)}`);
            folds.push(`M ${f(x3)} ${f(yTop)} L ${f(x3)} ${f(yBot)}`);
            folds.push(`M ${f(x4)} ${f(yTop)} L ${f(x4)} ${f(yBot)}`);
            cuts.push(`M ${f(x5)} ${f(yTop)} L ${f(x5)} ${f(yBot)}`);

            // Helper: draw lid + tuck tongue on a given L-wide panel (px..px+L) at top (dir=-1) or bottom (dir=+1)
            const addLidWithTuck = (px, baseY, dir) => {
                const lidY = baseY + dir * W;
                const tuckY = lidY + dir * tuck;
                const inset = Math.min(1.5, L * 0.02); // clearance slit
                folds.push(`M ${f(px)} ${f(baseY)} L ${f(px + L)} ${f(baseY)}`);
                folds.push(`M ${f(px + inset)} ${f(lidY)} L ${f(px + L - inset)} ${f(lidY)}`);

                const path =
                    `M ${f(px)} ${f(baseY)}` +
                    ` L ${f(px)} ${f(lidY)}` +
                    ` L ${f(px + inset)} ${f(lidY)}` +
                    ` L ${f(px + inset)} ${f(tuckY - dir * r)}` +
                    ` Q ${f(px + inset)} ${f(tuckY)} ${f(px + inset + r)} ${f(tuckY)}` +
                    ` L ${f(px + L - inset - r)} ${f(tuckY)}` +
                    ` Q ${f(px + L - inset)} ${f(tuckY)} ${f(px + L - inset)} ${f(tuckY - dir * r)}` +
                    ` L ${f(px + L - inset)} ${f(lidY)}` +
                    ` L ${f(px + L)} ${f(lidY)}` +
                    ` L ${f(px + L)} ${f(baseY)}`;
                cuts.push(path);
                panels.push(path + ' Z');
            };

            // Helper: draw opposing open edge (with optional thumb notch)
            const addOpenEdge = (px, baseY, dir) => {
                if (notchR > 0) {
                    const cx = px + L / 2;
                    // Semicircular thumb notch cutting INTO body panel
                    const sweep = dir === -1 ? 0 : 1;
                    cuts.push(`M ${f(px)} ${f(baseY)} L ${f(cx - notchR)} ${f(baseY)} A ${f(notchR)} ${f(notchR)} 0 0 ${sweep} ${f(cx + notchR)} ${f(baseY)} L ${f(px + L)} ${f(baseY)}`);
                } else {
                    cuts.push(`M ${f(px)} ${f(baseY)} L ${f(px + L)} ${f(baseY)}`);
                }
            };

            // Helper: draw dust flap on a W-wide side panel
            const addDust = (px, baseY, dir) => {
                const tipY = baseY + dir * dustH;
                const shY = baseY + dir * Math.min(6, dustH * 0.25);
                const gap = 1.0;
                folds.push(`M ${f(px)} ${f(baseY)} L ${f(px + W)} ${f(baseY)}`);
                const path =
                    `M ${f(px + gap)} ${f(baseY)}` +
                    ` L ${f(px + gap)} ${f(shY)}` +
                    ` L ${f(px + dustTaper)} ${f(tipY)}` +
                    ` L ${f(px + W - dustTaper)} ${f(tipY)}` +
                    ` L ${f(px + W - gap)} ${f(shY)}` +
                    ` L ${f(px + W - gap)} ${f(baseY)}`;
                cuts.push(path);
                panels.push(path + ' Z');
            };

            // Top flaps: lid always on Back (x1..x2), open edge on Front (x3..x4)
            addLidWithTuck(x1, yTop, -1);
            addOpenEdge(x3, yTop, -1);
            addDust(x2, yTop, -1);
            addDust(x4, yTop, -1);

            // Bottom flaps: RTE puts lid on Front (x3..x4); STE puts lid on Back (x1..x2)
            if (p.tuckStyle === 'reverse') {
                addOpenEdge(x1, yBot, 1);
                addLidWithTuck(x3, yBot, 1);
            } else {
                addLidWithTuck(x1, yBot, 1);
                addOpenEdge(x3, yBot, 1);
            }
            addDust(x2, yBot, 1);
            addDust(x4, yBot, 1);

            const labels = [
                { x: x0 + gW / 2, y: yTop + H / 2, text: 'glue', rotate: -90 },
                { x: x1 + L / 2, y: yTop + H / 2, text: 'BACK', sub: `${Math.round(L)}×${Math.round(H)}` },
                { x: x2 + W / 2, y: yTop + H / 2, text: 'SIDE', sub: `${Math.round(W)}×${Math.round(H)}`, rotate: -90 },
                { x: x3 + L / 2, y: yTop + H / 2, text: 'FRONT', sub: `${Math.round(L)}×${Math.round(H)}` },
                { x: x4 + W / 2, y: yTop + H / 2, text: 'SIDE', sub: `${Math.round(W)}×${Math.round(H)}`, rotate: -90 },
                { x: x1 + L / 2, y: yTop - W / 2, text: 'TOP LID', sub: `${Math.round(L)}×${Math.round(W)}` },
                {
                    x: (p.tuckStyle === 'reverse' ? x3 : x1) + L / 2,
                    y: yBot + W / 2,
                    text: 'BOTTOM',
                    sub: `${Math.round(L)}×${Math.round(W)}`
                }
            ];

            const dimensions = [
                { x1: x3, y1: yTop - 12, x2: x4, y2: yTop - 12, valueMm: L, label: `L = ${Math.round(L)}mm`, offset: -8 },
                { x1: x4, y1: yTop - dustH - 10, x2: x5, y2: yTop - dustH - 10, valueMm: W, label: `W = ${Math.round(W)}mm`, offset: -8 },
                { x1: x5 + 10, y1: yTop, x2: x5 + 10, y2: yBot, valueMm: H, label: `H = ${Math.round(H)}mm`, vertical: true, offset: 11 }
            ];

            const botX = p.tuckStyle === 'reverse' ? x3 : x1;
            const faces = [
                { id: 'front', name: 'Front Face', x: x3, y: yTop, w: L, h: H },
                { id: 'back', name: 'Back Face', x: x1, y: yTop, w: L, h: H },
                { id: 'side-1', name: 'Side Panel 1', x: x2, y: yTop, w: W, h: H },
                { id: 'side-2', name: 'Side Panel 2', x: x4, y: yTop, w: W, h: H },
                { id: 'top-lid', name: 'Top Lid', x: x1, y: yTop - W, w: L, h: W },
                { id: 'bottom-lid', name: 'Bottom Lid', x: botX, y: yBot, w: L, h: W }
            ];

            return { patternW, patternH, padding, cuts, folds, panels, faces, labels, dimensions };
        },

        build3D(raw) {
            const p = this.clamp({ ...raw });
            const L = p.length, W = p.width, H = p.height;
            const tuck = p.tuckDepth;
            const r = p.tuckRadius;
            const dustH = Math.min(W * (p.dustFlapRatio / 100), L * 0.48);
            const dustTaper = Math.min(8, W * 0.16);
            const glueBevel = Math.min(8, p.glueFlap * 0.6);

            const pad = 50;
            const x1 = pad + p.glueFlap, x2 = x1 + L, x3 = x2 + W, x4 = x3 + L, x5 = x4 + W;
            const yTop = pad + W + tuck, yBot = yTop + H;

            // Helper: lid + rounded tuck tongue attached to a panel whose local +Z points INWARD
            const makeLidNode = (hingeY, dir, winLid, winTuck, uvX) => ({
                hinge: [0, hingeY],
                axis: [1, 0],
                angle: dir * 90,
                window: winLid,
                poly: [[-L / 2, 0], [L / 2, 0], [L / 2, dir * W], [-L / 2, dir * W]],
                uv: dir < 0
                    ? [[uvX, yTop], [uvX + L, yTop], [uvX + L, yTop - W], [uvX, yTop - W]]
                    : [[uvX, yBot], [uvX + L, yBot], [uvX + L, yBot + W], [uvX, yBot + W]],
                role: 'lid',
                children: [
                    {
                        hinge: [0, dir * W],
                        axis: [1, 0],
                        angle: dir * 92,
                        window: winTuck,
                        poly: [
                            [-L / 2 + 1.5, 0],
                            [L / 2 - 1.5, 0],
                            [L / 2 - 1.5, dir * (tuck - r * 0.5)],
                            [L / 2 - 1.5 - r * 0.7, dir * tuck],
                            [-L / 2 + 1.5 + r * 0.7, dir * tuck],
                            [-L / 2 + 1.5, dir * (tuck - r * 0.5)]
                        ],
                        role: 'flap'
                    }
                ]
            });

            const makeDustFlaps = () => ([
                {
                    hinge: [W / 2, -H / 2], axis: [1, 0], angle: -90, window: [0.35, 0.65],
                    poly: [[-W / 2 + 1, 0], [W / 2 - 1, 0], [W / 2 - dustTaper, -dustH], [-W / 2 + dustTaper, -dustH]], role: 'flap'
                },
                {
                    hinge: [W / 2, H / 2], axis: [1, 0], angle: 90, window: [0.35, 0.65],
                    poly: [[-W / 2 + 1, 0], [W / 2 - 1, 0], [W / 2 - dustTaper, dustH], [-W / 2 + dustTaper, dustH]], role: 'flap'
                }
            ]);

            const backChildren = [
                makeLidNode(-H / 2, -1, [0.55, 0.85], [0.75, 1.0], x1),
                // Glue flap on left (-X) folds UP (+Z) by +90°
                {
                    hinge: [-L / 2, 0], axis: [0, 1], angle: 90, window: [0.1, 0.45],
                    poly: [[0, -H / 2], [-p.glueFlap, -H / 2 + glueBevel], [-p.glueFlap, H / 2 - glueBevel], [0, H / 2]],
                    role: 'flap'
                }
            ];

            const frontChildren = [];
            if (p.tuckStyle === 'reverse') {
                frontChildren.push(makeLidNode(H / 2, 1, [0.55, 0.85], [0.75, 1.0], x3));
            } else {
                backChildren.push(makeLidNode(H / 2, 1, [0.55, 0.85], [0.75, 1.0], x1));
            }

            // Right chain: Side1 -> Front -> Side2, each folds UP (+Z local) by -90° around [0, 1]
            backChildren.push({
                hinge: [L / 2, 0],
                axis: [0, 1],
                angle: -90,
                window: [0.0, 0.4],
                poly: [[0, -H / 2], [W, -H / 2], [W, H / 2], [0, H / 2]],
                uv: [[x2, yTop], [x3, yTop], [x3, yBot], [x2, yBot]],
                role: 'wall',
                children: [
                    ...makeDustFlaps(),
                    {
                        hinge: [W, 0],
                        axis: [0, 1],
                        angle: -90,
                        window: [0.05, 0.45],
                        poly: [[0, -H / 2], [L, -H / 2], [L, H / 2], [0, H / 2]],
                        uv: [[x3, yTop], [x4, yTop], [x4, yBot], [x3, yBot]],
                        role: 'base',
                        children: [
                            ...frontChildren.map(c => ({ ...c, hinge: [L / 2, c.hinge[1]] })),
                            {
                                hinge: [L, 0],
                                axis: [0, 1],
                                angle: -90,
                                window: [0.1, 0.5],
                                poly: [[0, -H / 2], [W, -H / 2], [W, H / 2], [0, H / 2]],
                                uv: [[x4, yTop], [x5, yTop], [x5, yBot], [x4, yBot]],
                                role: 'wall',
                                children: makeDustFlaps()
                            }
                        ]
                    }
                ]
            });

            return {
                scaleRef: Math.max(L, W, H),
                root: {
                    hinge: [0, 0],
                    axis: [1, 0],
                    angle: 0,
                    poly: [[-L / 2, -H / 2], [L / 2, -H / 2], [L / 2, H / 2], [-L / 2, H / 2]],
                    uv: [[x1, yTop], [x2, yTop], [x2, yBot], [x1, yBot]],
                    role: 'base',
                    children: backChildren
                }
            };
        },

        thumbnailSVG: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 42 L20 38 L20 82 L12 78 Z" fill="currentColor" fill-opacity="0.06" stroke="currentColor" stroke-width="1.3"/>
            <rect x="20" y="38" width="28" height="44" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.5"/>
            <rect x="48" y="38" width="18" height="44" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-width="1.5"/>
            <rect x="66" y="38" width="28" height="44" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.5"/>
            <rect x="94" y="38" width="18" height="44" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-width="1.5"/>
            <path d="M20 38 L20 16 Q20 10 26 10 L42 10 Q48 10 48 16 L48 38" fill="currentColor" fill-opacity="0.10" stroke="currentColor" stroke-width="1.4"/>
            <path d="M66 82 L66 104 Q66 110 72 110 L88 110 Q94 110 94 104 L94 82" fill="currentColor" fill-opacity="0.10" stroke="currentColor" stroke-width="1.4"/>
            <path d="M48 38 L52 24 L62 24 L66 38 M94 38 L98 24 L108 24 L112 38" stroke="currentColor" stroke-width="1.2"/>
            <path d="M48 82 L52 96 L62 96 L66 82 M94 82 L98 96 L108 96 L112 82" stroke="currentColor" stroke-width="1.2"/>
            <line x1="20" y1="22" x2="48" y2="22" stroke="#3b82f6" stroke-width="1.2" stroke-dasharray="3,2"/>
            <line x1="66" y1="98" x2="94" y2="98" stroke="#3b82f6" stroke-width="1.2" stroke-dasharray="3,2"/>
            <line x1="20" y1="38" x2="112" y2="38" stroke="#3b82f6" stroke-width="1.2" stroke-dasharray="3,2"/>
            <line x1="20" y1="82" x2="112" y2="82" stroke="#3b82f6" stroke-width="1.2" stroke-dasharray="3,2"/>
        </svg>`
    });
})(window);
