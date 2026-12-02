/**
 * FEFCO 0227 — Slotted Archive / Re-Closable Tuck-Top & Tuck-Bottom Box
 * Symmetrical top and bottom slotted tuck-in covers with notched dust flaps,
 * side friction-lock slits, and thumb cutouts — no tape needed for opening/re-closing.
 */
(function (global) {
    'use strict';

    const core = global.BoxyCore;
    const f = core.f;

    core.registerStyle({
        id: 'fefco-0227',
        name: 'Slotted Tuck-Both-Ends Box',
        shortName: 'FEFCO 0227',
        category: 'Retail',
        fefco: 'FEFCO 0227',
        accent: '#0284c7',
        badges: ['Tuck Top & Base', 'Slit Locks', 'Re-Closable'],
        description: 'Slotted carton (FEFCO 0227) with mirrored top and bottom tuck-in lids, notched locking dust flaps, and friction slits for repeated opening and storage.',

        defaults: {
            length: 190,
            width: 110,
            height: 150,
            glueFlap: 22,
            tuckDepth: 26,
            tuckRadius: 10,
            dustFlapPct: 58,
            thumbNotch: true,
            caliper: 1.5
        },

        presets: [
            { name: 'Archive / File Box', values: { length: 240, width: 110, height: 310, glueFlap: 25, tuckDepth: 30, dustFlapPct: 55 } },
            { name: 'Retail Product', values: { length: 190, width: 110, height: 150, glueFlap: 22, tuckDepth: 26, dustFlapPct: 58 } },
            { name: 'Parts Storage', values: { length: 150, width: 90, height: 120, glueFlap: 18, tuckDepth: 22, dustFlapPct: 60 } }
        ],

        groups: [
            {
                id: 'dimensions',
                title: 'Box Dimensions',
                params: [
                    { key: 'length', label: 'Length (L)', type: 'length', min: 70, max: 420, step: 1 },
                    { key: 'width', label: 'Width (W)', type: 'length', min: 45, max: 280, step: 1 },
                    { key: 'height', label: 'Height (H)', type: 'length', min: 60, max: 420, step: 1 },
                    { key: 'caliper', label: 'Board Thickness', type: 'length', min: 0.5, max: 4.0, step: 0.5 }
                ]
            },
            {
                id: 'closures',
                title: 'Slotted Tuck Closures',
                params: [
                    { key: 'glueFlap', label: 'Glue Seam Width', type: 'length', min: 14, max: 38, step: 1 },
                    { key: 'tuckDepth', label: 'Tuck Tongue Depth', type: 'length', min: 14, max: 50, step: 1 },
                    { key: 'tuckRadius', label: 'Tuck Corner Radius', type: 'length', min: 0, max: p => Math.min(p.tuckDepth, Math.floor(p.length / 4)), step: 1 },
                    { key: 'dustFlapPct', label: 'Dust Flap Coverage', type: 'percent', min: 40, max: 85, step: 1 },
                    { key: 'thumbNotch', label: 'Thumb Cutouts', type: 'toggle' }
                ]
            }
        ],

        clamp(p) {
            p.length = core.clampNum(p.length, 70, 420);
            p.width = core.clampNum(p.width, 45, 280);
            p.height = core.clampNum(p.height, 60, 420);
            p.caliper = core.clampNum(p.caliper, 0.5, 4.0);
            p.glueFlap = core.clampNum(p.glueFlap, 14, 38);
            p.tuckDepth = core.clampNum(p.tuckDepth, 14, 50);
            p.tuckRadius = core.clampNum(p.tuckRadius, 0, Math.min(p.tuckDepth, Math.floor(p.length / 4)));
            p.dustFlapPct = core.clampNum(p.dustFlapPct, 40, 85);
            p.thumbNotch = Boolean(p.thumbNotch);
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
            const tuck = p.tuckDepth;
            const r = p.tuckRadius;
            const dustH = Math.min(W * (p.dustFlapPct / 100), L * 0.48);
            const bevel = Math.min(10, gW * 0.5);
            const notchR = p.thumbNotch ? Math.min(12, L * 0.1) : 0;

            const padding = 52;
            const patternW = gW + 2 * L + 2 * W;
            const patternH = 2 * (W + tuck) + H;

            const x0 = padding;
            const x1 = x0 + gW;
            const x2 = x1 + L;
            const x3 = x2 + W;
            const x4 = x3 + L;
            const x5 = x4 + W;

            const yTop = padding + W + tuck;
            const yBot = yTop + H;

            const cuts = [];
            const folds = [];
            const panels = [];

            panels.push(`M ${f(x1)} ${f(yTop)} L ${f(x5)} ${f(yTop)} L ${f(x5)} ${f(yBot)} L ${f(x1)} ${f(yBot)} Z`);

            const gluePath = `M ${f(x1)} ${f(yTop)} L ${f(x0)} ${f(yTop + bevel)} L ${f(x0)} ${f(yBot - bevel)} L ${f(x1)} ${f(yBot)}`;
            cuts.push(gluePath);
            panels.push(gluePath + ' Z');

            [x1, x2, x3, x4].forEach(x => folds.push(`M ${f(x)} ${f(yTop)} L ${f(x)} ${f(yBot)}`));
            cuts.push(`M ${f(x5)} ${f(yTop)} L ${f(x5)} ${f(yBot)}`);

            // Slotted tuck lid with friction-lock side notches (both top & bottom on Back panel x1..x2)
            const addSlottedTuckLid = (baseY, dir) => {
                const lidY = baseY + dir * W;
                const tuckY = lidY + dir * tuck;
                const slitW = Math.min(8, L * 0.08);
                const neck = 2;

                folds.push(`M ${f(x1)} ${f(baseY)} L ${f(x2)} ${f(baseY)}`);
                folds.push(`M ${f(x1 + slitW)} ${f(lidY)} L ${f(x2 - slitW)} ${f(lidY)}`);
                // Friction lock slits at both shoulders of the tuck fold
                cuts.push(`M ${f(x1)} ${f(lidY)} L ${f(x1 + slitW)} ${f(lidY)}`);
                cuts.push(`M ${f(x2)} ${f(lidY)} L ${f(x2 - slitW)} ${f(lidY)}`);

                const path =
                    `M ${f(x1)} ${f(baseY)} L ${f(x1)} ${f(lidY)}` +
                    ` L ${f(x1 + neck)} ${f(lidY)} L ${f(x1 + neck)} ${f(tuckY - dir * r)}` +
                    ` Q ${f(x1 + neck)} ${f(tuckY)} ${f(x1 + neck + r)} ${f(tuckY)}` +
                    ` L ${f(x2 - neck - r)} ${f(tuckY)}` +
                    ` Q ${f(x2 - neck)} ${f(tuckY)} ${f(x2 - neck)} ${f(tuckY - dir * r)}` +
                    ` L ${f(x2 - neck)} ${f(lidY)} L ${f(x2)} ${f(lidY)} L ${f(x2)} ${f(baseY)}`;
                cuts.push(path);
                panels.push(path + ' Z');
            };

            // Notched locking dust flaps on Side 1 (x2..x3) and Side 2 (x4..x5)
            const addSlottedDust = (px, baseY, dir) => {
                const tipY = baseY + dir * dustH;
                const stepY = baseY + dir * Math.min(10, dustH * 0.25);
                const tap = Math.min(12, W * 0.16);
                folds.push(`M ${f(px)} ${f(baseY)} L ${f(px + W)} ${f(baseY)}`);
                const dp =
                    `M ${f(px + 2)} ${f(baseY)} L ${f(px + 2)} ${f(stepY)}` +
                    ` L ${f(px + tap)} ${f(tipY)} L ${f(px + W - tap)} ${f(tipY)}` +
                    ` L ${f(px + W - 2)} ${f(stepY)} L ${f(px + W - 2)} ${f(baseY)}`;
                cuts.push(dp);
                panels.push(dp + ' Z');
            };

            // Front panel open edge with optional thumb notch & corner friction ears
            const addFrontOpenEdge = (baseY, dir) => {
                if (notchR > 0) {
                    const cx = x3 + L / 2;
                    const sweep = dir === -1 ? 0 : 1;
                    cuts.push(`M ${f(x3)} ${f(baseY)} L ${f(cx - notchR)} ${f(baseY)} A ${f(notchR)} ${f(notchR)} 0 0 ${sweep} ${f(cx + notchR)} ${f(baseY)} L ${f(x4)} ${f(baseY)}`);
                } else {
                    cuts.push(`M ${f(x3)} ${f(baseY)} L ${f(x4)} ${f(baseY)}`);
                }
            };

            // Mirrored Top & Bottom closures
            addSlottedTuckLid(yTop, -1);
            addSlottedTuckLid(yBot, 1);
            addFrontOpenEdge(yTop, -1);
            addFrontOpenEdge(yBot, 1);
            addSlottedDust(x2, yTop, -1);
            addSlottedDust(x4, yTop, -1);
            addSlottedDust(x2, yBot, 1);
            addSlottedDust(x4, yBot, 1);

            const faces = [
                { id: 'front', name: 'Front Face', x: x3, y: yTop, w: L, h: H },
                { id: 'back', name: 'Back Face', x: x1, y: yTop, w: L, h: H },
                { id: 'side-1', name: 'Side Panel 1', x: x2, y: yTop, w: W, h: H },
                { id: 'side-2', name: 'Side Panel 2', x: x4, y: yTop, w: W, h: H },
                { id: 'top-lid', name: 'Top Tuck Lid', x: x1, y: yTop - W, w: L, h: W },
                { id: 'bottom-lid', name: 'Bottom Tuck Base', x: x1, y: yBot, w: L, h: W }
            ];

            const labels = [
                { x: x0 + gW / 2, y: yTop + H / 2, text: 'glue', rotate: -90 },
                { x: x1 + L / 2, y: yTop + H / 2, text: 'BACK', sub: `${Math.round(L)}×${Math.round(H)}` },
                { x: x2 + W / 2, y: yTop + H / 2, text: 'SIDE 1', sub: `${Math.round(W)}×${Math.round(H)}`, rotate: -90 },
                { x: x3 + L / 2, y: yTop + H / 2, text: 'FRONT', sub: `${Math.round(L)}×${Math.round(H)}` },
                { x: x4 + W / 2, y: yTop + H / 2, text: 'SIDE 2', sub: `${Math.round(W)}×${Math.round(H)}`, rotate: -90 },
                { x: x1 + L / 2, y: yTop - W / 2, text: 'TOP TUCK', sub: `${Math.round(L)}×${Math.round(W)}` },
                { x: x1 + L / 2, y: yBot + W / 2, text: 'BASE TUCK', sub: `${Math.round(L)}×${Math.round(W)}` }
            ];

            const dimensions = [
                { x1: x3, y1: yTop - 12, x2: x4, y2: yTop - 12, valueMm: L, label: `L = ${Math.round(L)}mm`, offset: -8 },
                { x1: x4, y1: yTop - dustH - 10, x2: x5, y2: yTop - dustH - 10, valueMm: W, label: `W = ${Math.round(W)}mm`, offset: -8 },
                { x1: x5 + 10, y1: yTop, x2: x5 + 10, y2: yBot, valueMm: H, label: `H = ${Math.round(H)}mm`, vertical: true, offset: 11 }
            ];

            return { patternW, patternH, padding, cuts, folds, panels, faces, labels, dimensions };
        },

        build3D(raw) {
            const p = this.clamp({ ...raw });
            const L = p.length, W = p.width, H = p.height;
            const gW = p.glueFlap, tuck = p.tuckDepth, r = p.tuckRadius;
            const dustH = Math.min(W * (p.dustFlapPct / 100), L * 0.48);
            const tap = Math.min(12, W * 0.16);
            const bevel = Math.min(10, gW * 0.5);

            const pad = 52;
            const x1 = pad + gW, x2 = x1 + L, x3 = x2 + W, x4 = x3 + L, x5 = x4 + W;
            const yTop = pad + W + tuck, yBot = yTop + H;

            const makeLid = (dir) => ({
                hinge: [0, dir * H / 2],
                axis: [1, 0],
                angle: dir * 90,
                window: [0.56, 0.86],
                poly: [[-L / 2, 0], [L / 2, 0], [L / 2, dir * W], [-L / 2, dir * W]],
                uv: dir < 0
                    ? [[x1, yTop], [x2, yTop], [x2, yTop - W], [x1, yTop - W]]
                    : [[x1, yBot], [x2, yBot], [x2, yBot + W], [x1, yBot + W]],
                role: 'lid',
                children: [
                    {
                        hinge: [0, dir * W], axis: [1, 0], angle: dir * 92, window: [0.76, 1.0],
                        poly: [
                            [-L / 2 + 2, 0], [L / 2 - 2, 0],
                            [L / 2 - 2, dir * (tuck - r * 0.5)], [L / 2 - 2 - r * 0.6, dir * tuck],
                            [-L / 2 + 2 + r * 0.6, dir * tuck], [-L / 2 + 2, dir * (tuck - r * 0.5)]
                        ],
                        role: 'flap', inset: 2.2
                    }
                ]
            });

            const makeDusts = () => ([
                {
                    hinge: [W / 2, -H / 2], axis: [1, 0], angle: -90, window: [0.34, 0.64],
                    poly: [[-W / 2 + 2, 0], [W / 2 - 2, 0], [W / 2 - tap, -dustH], [-W / 2 + tap, -dustH]], role: 'flap'
                },
                {
                    hinge: [W / 2, H / 2], axis: [1, 0], angle: 90, window: [0.34, 0.64],
                    poly: [[-W / 2 + 2, 0], [W / 2 - 2, 0], [W / 2 - tap, dustH], [-W / 2 + tap, dustH]], role: 'flap'
                }
            ]);

            return {
                scaleRef: Math.max(L, W, H),
                root: {
                    hinge: [0, 0], axis: [1, 0], angle: 0,
                    poly: [[-L / 2, -H / 2], [L / 2, -H / 2], [L / 2, H / 2], [-L / 2, H / 2]],
                    uv: [[x1, yTop], [x2, yTop], [x2, yBot], [x1, yBot]],
                    role: 'base',
                    children: [
                        makeLid(-1),
                        makeLid(1),
                        {
                            hinge: [-L / 2, 0], axis: [0, 1], angle: 90, window: [0.1, 0.45],
                            poly: [[0, -H / 2], [-gW, -H / 2 + bevel], [-gW, H / 2 - bevel], [0, H / 2]],
                            role: 'flap'
                        },
                        {
                            hinge: [L / 2, 0], axis: [0, 1], angle: -90, window: [0.0, 0.4],
                            poly: [[0, -H / 2], [W, -H / 2], [W, H / 2], [0, H / 2]],
                            uv: [[x2, yTop], [x3, yTop], [x3, yBot], [x2, yBot]],
                            role: 'wall',
                            children: [
                                ...makeDusts(),
                                {
                                    hinge: [W, 0], axis: [0, 1], angle: -90, window: [0.05, 0.45],
                                    poly: [[0, -H / 2], [L, -H / 2], [L, H / 2], [0, H / 2]],
                                    uv: [[x3, yTop], [x4, yTop], [x4, yBot], [x3, yBot]],
                                    role: 'base',
                                    children: [
                                        {
                                            hinge: [L, 0], axis: [0, 1], angle: -90, window: [0.1, 0.5],
                                            poly: [[0, -H / 2], [W, -H / 2], [W, H / 2], [0, H / 2]],
                                            uv: [[x4, yTop], [x5, yTop], [x5, yBot], [x4, yBot]],
                                            role: 'wall',
                                            children: makeDusts()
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
            <path d="M12 42 L20 38 L20 82 L12 78 Z" fill="currentColor" fill-opacity="0.06" stroke="currentColor" stroke-width="1.2"/>
            <rect x="20" y="38" width="28" height="44" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.4"/>
            <rect x="48" y="38" width="18" height="44" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-width="1.4"/>
            <rect x="66" y="38" width="28" height="44" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.4"/>
            <rect x="94" y="38" width="18" height="44" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-width="1.4"/>
            <!-- Mirrored Top & Bottom Slotted Tuck Lids on Back -->
            <path d="M20 38 L20 16 Q20 10 26 10 L42 10 Q48 10 48 16 L48 38" fill="currentColor" fill-opacity="0.11" stroke="currentColor" stroke-width="1.3"/>
            <path d="M20 82 L20 104 Q20 110 26 110 L42 110 Q48 110 48 104 L48 82" fill="currentColor" fill-opacity="0.11" stroke="currentColor" stroke-width="1.3"/>
            <path d="M48 38 L52 24 L62 24 L66 38 M94 38 L98 24 L108 24 L112 38" stroke="currentColor" stroke-width="1.2"/>
            <path d="M48 82 L52 96 L62 96 L66 82 M94 82 L98 96 L108 96 L112 82" stroke="currentColor" stroke-width="1.2"/>
            <line x1="20" y1="22" x2="48" y2="22" stroke="#3b82f6" stroke-width="1.1" stroke-dasharray="3,2"/>
            <line x1="20" y1="98" x2="48" y2="98" stroke="#3b82f6" stroke-width="1.1" stroke-dasharray="3,2"/>
            <line x1="20" y1="38" x2="112" y2="38" stroke="#3b82f6" stroke-width="1.1" stroke-dasharray="3,2"/>
            <line x1="20" y1="82" x2="112" y2="82" stroke="#3b82f6" stroke-width="1.1" stroke-dasharray="3,2"/>
        </svg>`
    });
})(window);
