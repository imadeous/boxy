/**
 * Style 4: Mailer Box (FEFCO 0427 — Roll-End Front-Tuck E-Commerce Mailer)
 * Corrugated self-locking mailer with double-fold roll-over side walls,
 * dust wings, front tuck lid with locking cherry tabs, and thumb notch.
 */
(function (global) {
    'use strict';

    const core = global.BoxyCore;
    const f = core.f;

    core.registerStyle({
        id: 'mailer-box',
        name: 'Mailer Box',
        shortName: 'Mailer Box',
        category: 'E-Commerce',
        fefco: 'FEFCO 0427',
        accent: '#059669',
        badges: ['Self-Lock', 'Roll Side Walls', 'E-Commerce'],
        description: 'Heavy-duty FEFCO 0427 e-commerce mailer box with double-thickness roll-over side walls, front dust wings, and self-locking cherry tabs.',

        defaults: {
            length: 230,
            width: 170,
            height: 70,
            caliper: 1.5,
            dustWingPct: 48,
            earLength: 26,
            cherryTabWidth: 28,
            cherryTabDepth: 12,
            thumbNotch: true,
            thumbRadius: 12
        },

        presets: [
            { name: 'Subscription Mini', values: { length: 180, width: 130, height: 55, caliper: 1.5, earLength: 22 } },
            { name: 'A5 E-Commerce', values: { length: 230, width: 170, height: 70, caliper: 1.5, earLength: 26 } },
            { name: 'Apparel / Sneaker', values: { length: 320, width: 230, height: 105, caliper: 3.0, earLength: 34 } }
        ],

        groups: [
            {
                id: 'dimensions',
                title: 'Internal Dimensions',
                params: [
                    { key: 'length', label: 'Length (L)', type: 'length', min: 80, max: 450, step: 1 },
                    { key: 'width', label: 'Width (W)', type: 'length', min: 60, max: 350, step: 1 },
                    { key: 'height', label: 'Height (H)', type: 'length', min: 25, max: 180, step: 1 },
                    { key: 'caliper', label: 'Flute Thickness', type: 'length', min: 0.5, max: 4, step: 0.5, hint: 'E-flute ≈ 1.5mm, B-flute ≈ 3.0mm' }
                ]
            },
            {
                id: 'mailerFeatures',
                title: 'Locking & Wings',
                params: [
                    { key: 'dustWingPct', label: 'Dust Wing Reach', type: 'percent', min: 25, max: 80, step: 1, hint: '% of width W/2' },
                    { key: 'earLength', label: 'Lid Tuck Ear Length', type: 'length', min: 14, max: p => Math.min(55, Math.floor(p.height * 0.85)), step: 1 },
                    { key: 'cherryTabWidth', label: 'Front Lock Tab Width', type: 'length', min: 14, max: p => Math.floor(p.length * 0.25), step: 1 },
                    { key: 'cherryTabDepth', label: 'Front Lock Tab Depth', type: 'length', min: 6, max: 20, step: 1 },
                    { key: 'thumbNotch', label: 'Front Thumb Cutout', type: 'toggle' },
                    { key: 'thumbRadius', label: 'Thumb Cutout Radius', type: 'length', min: 6, max: 22, step: 1, visibleIf: p => p.thumbNotch }
                ]
            }
        ],

        clamp(p) {
            p.length = core.clampNum(p.length, 80, 450);
            p.width = core.clampNum(p.width, 60, 350);
            p.height = core.clampNum(p.height, 25, 180);
            p.caliper = core.clampNum(p.caliper, 0.5, 4);
            p.dustWingPct = core.clampNum(p.dustWingPct, 25, 80);
            p.earLength = core.clampNum(p.earLength, 14, Math.min(55, Math.floor(p.height * 0.85)));
            p.cherryTabWidth = core.clampNum(p.cherryTabWidth, 14, Math.floor(p.length * 0.25));
            p.cherryTabDepth = core.clampNum(p.cherryTabDepth, 6, 20);
            p.thumbNotch = Boolean(p.thumbNotch);
            p.thumbRadius = core.clampNum(p.thumbRadius, 6, Math.min(22, Math.floor(p.length / 6)));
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
            const t = p.caliper;
            const wing = (p.dustWingPct / 100) * (W / 2);
            const ear = p.earLength;
            const tabW = p.cherryTabWidth;
            const tabD = p.cherryTabDepth;
            const notchR = p.thumbNotch ? p.thumbRadius : 0;

            const rollGap = t * 2; // double crease gap for board thickness
            const sideSpan = Math.max(2 * H + rollGap + t * 2, wing + 4, ear + 4);
            const padding = 52;
            const patternW = L + 2 * sideSpan;
            // Top to bottom: CherryTab(tabD) + FrontLid(H) + LidTop(W) + BackWall(H) + Base(W) + FrontWall(H)
            const patternH = tabD + H + W + H + W + H;

            const ox = padding + sideSpan;
            const oy = padding + tabD;

            const y0 = oy;            // Top of front lid
            const y1 = y0 + H;        // Lid top start
            const y2 = y1 + W;        // Back wall start
            const y3 = y2 + H;        // Base start
            const y4 = y3 + W;        // Front wall start
            const y5 = y4 + H;        // Bottom of front wall

            const xL1 = ox - H;
            const xL1b = xL1 - rollGap;
            const xL2 = xL1b - (H - t);
            const xR1 = ox + L + H;
            const xR1b = xR1 + rollGap;
            const xR2 = xR1b + (H - t);

            const cuts = [];
            const folds = [];
            const panels = [];

            // Center column panel fill
            panels.push(`M ${f(ox)} ${f(y0)} L ${f(ox + L)} ${f(y0)} L ${f(ox + L)} ${f(y5)} L ${f(ox)} ${f(y5)} Z`);
            // Left & right roll walls fill
            panels.push(`M ${f(xL2)} ${f(y3)} L ${f(ox)} ${f(y3)} L ${f(ox)} ${f(y4)} L ${f(xL2)} ${f(y4)} Z`);
            panels.push(`M ${f(ox + L)} ${f(y3)} L ${f(xR2)} ${f(y3)} L ${f(xR2)} ${f(y4)} L ${f(ox + L)} ${f(y4)} Z`);

            // FRONT LID (y0..y1) with 2 Cherry Tabs along top edge y0 and side locking ears
            const tabInset = Math.max(12, L * 0.14);
            const leftTabStart = ox + tabInset;
            const leftTabEnd = leftTabStart + tabW;
            const rightTabEnd = ox + L - tabInset;
            const rightTabStart = rightTabEnd - tabW;
            const tr = Math.min(4, tabD * 0.45);

            // Top edge with two protruding cherry tabs
            cuts.push(
                `M ${f(ox)} ${f(y0)} L ${f(leftTabStart)} ${f(y0)}` +
                ` L ${f(leftTabStart)} ${f(y0 - tabD + tr)} Q ${f(leftTabStart)} ${f(y0 - tabD)} ${f(leftTabStart + tr)} ${f(y0 - tabD)}` +
                ` L ${f(leftTabEnd - tr)} ${f(y0 - tabD)} Q ${f(leftTabEnd)} ${f(y0 - tabD)} ${f(leftTabEnd)} ${f(y0 - tabD + tr)}` +
                ` L ${f(leftTabEnd)} ${f(y0)}` +
                ` L ${f(rightTabStart)} ${f(y0)}` +
                ` L ${f(rightTabStart)} ${f(y0 - tabD + tr)} Q ${f(rightTabStart)} ${f(y0 - tabD)} ${f(rightTabStart + tr)} ${f(y0 - tabD)}` +
                ` L ${f(rightTabEnd - tr)} ${f(y0 - tabD)} Q ${f(rightTabEnd)} ${f(y0 - tabD)} ${f(rightTabEnd)} ${f(y0 - tabD + tr)}` +
                ` L ${f(rightTabEnd)} ${f(y0)} L ${f(ox + L)} ${f(y0)}`
            );
            folds.push(`M ${f(leftTabStart)} ${f(y0)} L ${f(leftTabEnd)} ${f(y0)}`);
            folds.push(`M ${f(rightTabStart)} ${f(y0)} L ${f(rightTabEnd)} ${f(y0)}`);

            // Side ears on Front Lid (tuck into roll-over side channels)
            const earR = Math.min(8, ear * 0.4);
            const leftEar = `M ${f(ox)} ${f(y0 + 3)} L ${f(ox - ear + earR)} ${f(y0 + 3)} Q ${f(ox - ear)} ${f(y0 + 3)} ${f(ox - ear)} ${f(y0 + 3 + earR)} L ${f(ox - ear)} ${f(y1 - earR)} Q ${f(ox - ear)} ${f(y1)} ${f(ox - ear + earR)} ${f(y1)} L ${f(ox)} ${f(y1)}`;
            const rightEar = `M ${f(ox + L)} ${f(y0 + 3)} L ${f(ox + L + ear - earR)} ${f(y0 + 3)} Q ${f(ox + L + ear)} ${f(y0 + 3)} ${f(ox + L + ear)} ${f(y0 + 3 + earR)} L ${f(ox + L + ear)} ${f(y1 - earR)} Q ${f(ox + L + ear)} ${f(y1)} ${f(ox + L + ear - earR)} ${f(y1)} L ${f(ox + L)} ${f(y1)}`;
            cuts.push(`M ${f(ox)} ${f(y0)} L ${f(ox)} ${f(y0 + 3)}`);
            cuts.push(`M ${f(ox + L)} ${f(y0)} L ${f(ox + L)} ${f(y0 + 3)}`);
            cuts.push(leftEar);
            cuts.push(rightEar);
            panels.push(leftEar + ' Z');
            panels.push(rightEar + ' Z');
            folds.push(`M ${f(ox)} ${f(y0 + 3)} L ${f(ox)} ${f(y1)}`);
            folds.push(`M ${f(ox + L)} ${f(y0 + 3)} L ${f(ox + L)} ${f(y1)}`);

            // Horizontal crease y1 (Lid Front / Lid Top)
            folds.push(`M ${f(ox)} ${f(y1)} L ${f(ox + L)} ${f(y1)}`);

            // LID TOP (y1..y2)
            cuts.push(`M ${f(ox)} ${f(y1)} L ${f(ox)} ${f(y2)}`);
            cuts.push(`M ${f(ox + L)} ${f(y1)} L ${f(ox + L)} ${f(y2)}`);
            folds.push(`M ${f(ox)} ${f(y2)} L ${f(ox + L)} ${f(y2)}`);

            // BACK WALL (y2..y3) + Back Dust Wings
            const addWing = (bx, ty, by, dir) => {
                const taper = Math.min(10, H * 0.16);
                const pth = `M ${f(bx)} ${f(ty)} L ${f(bx + dir * wing)} ${f(ty + taper)} L ${f(bx + dir * wing)} ${f(by - taper)} L ${f(bx)} ${f(by)}`;
                cuts.push(pth);
                panels.push(pth + ' Z');
                folds.push(`M ${f(bx)} ${f(ty)} L ${f(bx)} ${f(by)}`);
            };
            addWing(ox, y2, y3, -1);
            addWing(ox + L, y2, y3, 1);
            folds.push(`M ${f(ox)} ${f(y3)} L ${f(ox + L)} ${f(y3)}`);

            // BASE (y3..y4) + DOUBLE ROLL-OVER SIDE WALLS + INTERLOCKING SLOTS
            const slotW = Math.max(2.5, t * 2);
            const slotL = Math.min(36, W * 0.24);
            const slot1Y = y3 + W * 0.24 - slotL / 2;
            const slot2Y = y3 + W * 0.76 - slotL / 2;
            const slots = [[slot1Y, slot1Y + slotL], [slot2Y, slot2Y + slotL]];

            // Base side folds broken cleanly by receiving slots
            const drawSlottedEdge = (x, isCut, tabDir) => {
                let last = y3;
                slots.forEach(([sy1, sy2]) => {
                    if (sy1 > last) {
                        (isCut ? cuts : folds).push(`M ${f(x)} ${f(last)} L ${f(x)} ${f(sy1)}`);
                    }
                    if (isCut) {
                        // Protruding lock tongue on inner roll wall
                        const td = slotW * 1.4;
                        cuts.push(`M ${f(x)} ${f(sy1)} L ${f(x + tabDir * td)} ${f(sy1 + 2)} L ${f(x + tabDir * td)} ${f(sy2 - 2)} L ${f(x)} ${f(sy2)}`);
                    } else {
                        // Receiving slot centered on base fold
                        cuts.push(`M ${f(x - slotW / 2)} ${f(sy1)} L ${f(x + slotW / 2)} ${f(sy1)} L ${f(x + slotW / 2)} ${f(sy2)} L ${f(x - slotW / 2)} ${f(sy2)} Z`);
                    }
                    last = sy2;
                });
                if (last < y4) {
                    (isCut ? cuts : folds).push(`M ${f(x)} ${f(last)} L ${f(x)} ${f(y4)}`);
                }
            };

            drawSlottedEdge(ox, false, 0);
            drawSlottedEdge(ox + L, false, 0);
            drawSlottedEdge(xL2, true, -1);
            drawSlottedEdge(xR2, true, 1);

            // Double fold creases for roll-over top rim (accounts for board thickness!)
            folds.push(`M ${f(xL1)} ${f(y3)} L ${f(xL1)} ${f(y4)}`);
            folds.push(`M ${f(xL1b)} ${f(y3)} L ${f(xL1b)} ${f(y4)}`);
            folds.push(`M ${f(xR1)} ${f(y3)} L ${f(xR1)} ${f(y4)}`);
            folds.push(`M ${f(xR1b)} ${f(y3)} L ${f(xR1b)} ${f(y4)}`);

            // Top & bottom cut edges of roll walls
            cuts.push(`M ${f(ox)} ${f(y3)} L ${f(xL2)} ${f(y3)}`);
            cuts.push(`M ${f(ox)} ${f(y4)} L ${f(xL2)} ${f(y4)}`);
            cuts.push(`M ${f(ox + L)} ${f(y3)} L ${f(xR2)} ${f(y3)}`);
            cuts.push(`M ${f(ox + L)} ${f(y4)} L ${f(xR2)} ${f(y4)}`);

            // Receiving slots along Base/Front Wall crease y4 for Cherry Tabs
            const cSlotH = Math.max(2.5, t * 2);
            folds.push(`M ${f(ox)} ${f(y4)} L ${f(leftTabStart)} ${f(y4)}`);
            folds.push(`M ${f(leftTabEnd)} ${f(y4)} L ${f(rightTabStart)} ${f(y4)}`);
            folds.push(`M ${f(rightTabEnd)} ${f(y4)} L ${f(ox + L)} ${f(y4)}`);
            cuts.push(`M ${f(leftTabStart)} ${f(y4 - cSlotH / 2)} L ${f(leftTabEnd)} ${f(y4 - cSlotH / 2)} L ${f(leftTabEnd)} ${f(y4 + cSlotH / 2)} L ${f(leftTabStart)} ${f(y4 + cSlotH / 2)} Z`);
            cuts.push(`M ${f(rightTabStart)} ${f(y4 - cSlotH / 2)} L ${f(rightTabEnd)} ${f(y4 - cSlotH / 2)} L ${f(rightTabEnd)} ${f(y4 + cSlotH / 2)} L ${f(rightTabStart)} ${f(y4 + cSlotH / 2)} Z`);

            // FRONT WALL (y4..y5) + Front Dust Wings + Optional Thumb Cutout
            addWing(ox, y4, y5, -1);
            addWing(ox + L, y4, y5, 1);

            if (notchR > 0) {
                const cx = ox + L / 2;
                cuts.push(`M ${f(ox)} ${f(y5)} L ${f(cx - notchR)} ${f(y5)} A ${f(notchR)} ${f(notchR)} 0 0 1 ${f(cx + notchR)} ${f(y5)} L ${f(ox + L)} ${f(y5)}`);
            } else {
                cuts.push(`M ${f(ox)} ${f(y5)} L ${f(ox + L)} ${f(y5)}`);
            }

            const labels = [
                { x: ox + L / 2, y: y0 + H / 2, text: 'FRONT LID', sub: `${Math.round(L)}×${Math.round(H)}` },
                { x: ox + L / 2, y: y1 + W / 2, text: 'TOP LID', sub: `${Math.round(L)}×${Math.round(W)}` },
                { x: ox + L / 2, y: y2 + H / 2, text: 'BACK WALL', sub: `${Math.round(L)}×${Math.round(H)}` },
                { x: ox + L / 2, y: y3 + W / 2, text: 'BASE', sub: `${Math.round(L)}×${Math.round(W)}` },
                { x: ox + L / 2, y: y4 + H / 2, text: 'FRONT WALL', sub: `${Math.round(L)}×${Math.round(H)}` },
                { x: ox - H / 2, y: y3 + W / 2, text: 'ROLL SIDE', rotate: -90 },
                { x: xL1b - H / 2, y: y3 + W / 2, text: 'INNER', rotate: -90 },
                { x: ox + L + H / 2, y: y3 + W / 2, text: 'ROLL SIDE', rotate: 90 },
                { x: xR1b + H / 2, y: y3 + W / 2, text: 'INNER', rotate: 90 }
            ];

            const dimensions = [
                { x1: ox, y1: y0 - tabD - 8, x2: ox + L, y2: y0 - tabD - 8, valueMm: L, label: `L = ${Math.round(L)}mm`, offset: -8 },
                { x1: xR2 + 12, y1: y3, x2: xR2 + 12, y2: y4, valueMm: W, label: `W = ${Math.round(W)}mm`, vertical: true, offset: 11 },
                { x1: xL2 - 12, y1: y4, x2: xL2 - 12, y2: y5, valueMm: H, label: `H = ${Math.round(H)}mm`, vertical: true, offset: -11, rotate: -90 }
            ];

            const faces = [
                { id: 'top-lid', name: 'Top Lid', x: ox, y: y1, w: L, h: W },
                { id: 'front-lid', name: 'Front Lid', x: ox, y: y0, w: L, h: H },
                { id: 'back-wall', name: 'Back Wall', x: ox, y: y2, w: L, h: H },
                { id: 'base', name: 'Base', x: ox, y: y3, w: L, h: W },
                { id: 'front-wall', name: 'Front Wall', x: ox, y: y4, w: L, h: H },
                { id: 'left-side', name: 'Left Side Wall', x: xL1, y: y3, w: H, h: W },
                { id: 'right-side', name: 'Right Side Wall', x: ox + L, y: y3, w: H, h: W }
            ];

            return { patternW, patternH, padding, cuts, folds, panels, faces, labels, dimensions };
        },

        build3D(raw) {
            const p = this.clamp({ ...raw });
            const L = p.length, W = p.width, H = p.height;
            const wing = (p.dustWingPct / 100) * (W / 2);
            const wingTaper = Math.min(10, H * 0.16);
            const ear = p.earLength;
            const tabW = p.cherryTabWidth;
            const tabD = p.cherryTabDepth;
            const tabInset = Math.max(12, L * 0.14);
            const leftTabCenter = -L / 2 + tabInset + tabW / 2;
            const rightTabCenter = L / 2 - tabInset - tabW / 2;

            const t = p.caliper;
            const rollGap = t * 2;
            const sideSpan = Math.max(2 * H + rollGap + t * 2, wing + 4, ear + 4);
            const pad = 52;
            const ox = pad + sideSpan;
            const y0 = pad + tabD, y1 = y0 + H, y2 = y1 + W, y3 = y2 + H, y4 = y3 + W, y5 = y4 + H;

            return {
                scaleRef: Math.max(L, W, H),
                root: {
                    hinge: [0, 0],
                    axis: [1, 0],
                    angle: 0,
                    poly: [[-L / 2, -W / 2], [L / 2, -W / 2], [L / 2, W / 2], [-L / 2, W / 2]],
                    uv: [[ox, y3], [ox + L, y3], [ox + L, y4], [ox, y4]],
                    role: 'base',
                    children: [
                        // Front wall (+Y) folds UP (+Z) + front dust wings
                        {
                            hinge: [0, W / 2], axis: [1, 0], angle: 90, window: [0.0, 0.35],
                            poly: [[-L / 2, 0], [L / 2, 0], [L / 2, H], [-L / 2, H]],
                            uv: [[ox, y4], [ox + L, y4], [ox + L, y5], [ox, y5]],
                            role: 'wall',
                            children: [
                                { hinge: [-L / 2, 0], axis: [0, 1], angle: 90, window: [0.2, 0.5], poly: [[0, 0], [-wing, wingTaper], [-wing, H - wingTaper], [0, H]], role: 'flap' },
                                { hinge: [L / 2, 0], axis: [0, 1], angle: -90, window: [0.2, 0.5], poly: [[0, 0], [wing, wingTaper], [wing, H - wingTaper], [0, H]], role: 'flap' }
                            ]
                        },
                        // Back wall (-Y) folds UP (+Z) -> Top Lid -> Front Lid + Tuck Ears + 2 Cherry Lock Tabs
                        {
                            hinge: [0, -W / 2], axis: [1, 0], angle: -90, window: [0.0, 0.35],
                            poly: [[-L / 2, 0], [L / 2, 0], [L / 2, -H], [-L / 2, -H]],
                            uv: [[ox, y3], [ox + L, y3], [ox + L, y2], [ox, y2]],
                            role: 'wall',
                            children: [
                                { hinge: [-L / 2, 0], axis: [0, 1], angle: 90, window: [0.2, 0.5], poly: [[0, 0], [-wing, -wingTaper], [-wing, -(H - wingTaper)], [0, -H]], role: 'flap' },
                                { hinge: [L / 2, 0], axis: [0, 1], angle: -90, window: [0.2, 0.5], poly: [[0, 0], [wing, -wingTaper], [wing, -(H - wingTaper)], [0, -H]], role: 'flap' },
                                {
                                    hinge: [0, -H], axis: [1, 0], angle: -90, window: [0.55, 0.88],
                                    poly: [[-L / 2, 0], [L / 2, 0], [L / 2, -W], [-L / 2, -W]],
                                    uv: [[ox, y2], [ox + L, y2], [ox + L, y1], [ox, y1]],
                                    role: 'lid',
                                    children: [
                                        {
                                            hinge: [0, -W], axis: [1, 0], angle: -90, window: [0.72, 1.0],
                                            poly: [[-L / 2, 0], [L / 2, 0], [L / 2, -H], [-L / 2, -H]],
                                            uv: [[ox, y1], [ox + L, y1], [ox + L, y0], [ox, y0]],
                                            role: 'lid',
                                            children: [
                                                // Front lid locking ears
                                                { hinge: [-L / 2, 0], axis: [0, 1], angle: 91, window: [0.76, 1.0], poly: [[0, -3], [-ear, -8], [-ear, -H + 6], [0, -H]], role: 'flap' },
                                                { hinge: [L / 2, 0], axis: [0, 1], angle: -91, window: [0.76, 1.0], poly: [[0, -3], [ear, -8], [ear, -H + 6], [0, -H]], role: 'flap' },
                                                // 2 Front Cherry Lock Tabs (fold 90° inward into base slots)
                                                {
                                                    hinge: [leftTabCenter, -H], axis: [1, 0], angle: -90, window: [0.82, 1.0],
                                                    poly: [[-tabW / 2, 0], [tabW / 2, 0], [tabW / 2 - 2, -tabD], [-tabW / 2 + 2, -tabD]],
                                                    role: 'flap', inset: 2.4
                                                },
                                                {
                                                    hinge: [rightTabCenter, -H], axis: [1, 0], angle: -90, window: [0.82, 1.0],
                                                    poly: [[-tabW / 2, 0], [tabW / 2, 0], [tabW / 2 - 2, -tabD], [-tabW / 2 + 2, -tabD]],
                                                    role: 'flap', inset: 2.4
                                                }
                                            ]
                                        }
                                    ]
                                }
                            ]
                        },
                        // Left roll-over wall (-X) folds UP (+Z) then rolls INWARD (local +Z flips outward after 180°, so inset is negative!)
                        {
                            hinge: [-L / 2, 0], axis: [0, 1], angle: 90, window: [0.3, 0.6],
                            poly: [[0, -W / 2], [-H, -W / 2], [-H, W / 2], [0, W / 2]],
                            uv: [[ox, y3], [ox - H, y3], [ox - H, y4], [ox, y4]],
                            role: 'wall',
                            children: [
                                {
                                    hinge: [-H, 0], axis: [0, 1], angle: 179, window: [0.45, 0.72],
                                    poly: [[-2, -W / 2 + 2], [-H * 0.96, -W / 2 + 2], [-H * 0.96, W / 2 - 2], [-2, W / 2 - 2]],
                                    role: 'inner', inset: -3.2
                                }
                            ]
                        },
                        // Right roll-over wall (+X) folds UP (+Z) then rolls INWARD
                        {
                            hinge: [L / 2, 0], axis: [0, 1], angle: -90, window: [0.3, 0.6],
                            poly: [[0, -W / 2], [H, -W / 2], [H, W / 2], [0, W / 2]],
                            uv: [[ox + L, y3], [ox + L + H, y3], [ox + L + H, y4], [ox + L, y4]],
                            role: 'wall',
                            children: [
                                {
                                    hinge: [H, 0], axis: [0, 1], angle: -179, window: [0.45, 0.72],
                                    poly: [[2, -W / 2 + 2], [H * 0.96, -W / 2 + 2], [H * 0.96, W / 2 - 2], [2, W / 2 - 2]],
                                    role: 'inner', inset: -3.2
                                }
                            ]
                        }
                    ]
                }
            };
        },

        thumbnailSVG: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="34" y="14" width="52" height="14" fill="currentColor" fill-opacity="0.10" stroke="currentColor" stroke-width="1.5"/>
            <path d="M42 14 L42 9 L52 9 L52 14 M68 14 L68 9 L78 9 L78 14" stroke="currentColor" stroke-width="1.4"/>
            <rect x="34" y="28" width="52" height="24" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.5"/>
            <rect x="34" y="52" width="52" height="14" fill="currentColor" fill-opacity="0.10" stroke="currentColor" stroke-width="1.5"/>
            <rect x="34" y="66" width="52" height="26" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.5"/>
            <rect x="34" y="92" width="52" height="14" fill="currentColor" fill-opacity="0.10" stroke="currentColor" stroke-width="1.5"/>
            <rect x="10" y="66" width="24" height="26" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-width="1.5"/>
            <rect x="86" y="66" width="24" height="26" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-width="1.5"/>
            <line x1="21" y1="66" x2="21" y2="92" stroke="#3b82f6" stroke-width="1.1" stroke-dasharray="3,2"/>
            <line x1="24" y1="66" x2="24" y2="92" stroke="#3b82f6" stroke-width="1.1" stroke-dasharray="3,2"/>
            <line x1="96" y1="66" x2="96" y2="92" stroke="#3b82f6" stroke-width="1.1" stroke-dasharray="3,2"/>
            <line x1="99" y1="66" x2="99" y2="92" stroke="#3b82f6" stroke-width="1.1" stroke-dasharray="3,2"/>
            <line x1="34" y1="28" x2="86" y2="28" stroke="#3b82f6" stroke-width="1.2" stroke-dasharray="3,2"/>
            <line x1="34" y1="52" x2="86" y2="52" stroke="#3b82f6" stroke-width="1.2" stroke-dasharray="3,2"/>
            <line x1="34" y1="66" x2="86" y2="66" stroke="#3b82f6" stroke-width="1.2" stroke-dasharray="3,2"/>
            <line x1="34" y1="92" x2="86" y2="92" stroke="#3b82f6" stroke-width="1.2" stroke-dasharray="3,2"/>
        </svg>`
    });
})(window);
