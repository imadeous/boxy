/**
 * FEFCO 0475 — Rolled-Front Presentation Box with Swept Lid Ears
 * Self-locking one-piece folder featuring a double-thickness rolled front wall that locks
 * into base slots (no glue), side walls with dust ears, and an integrated hinged lid with
 * swept rounded side tuck wings.
 */
(function (global) {
    'use strict';

    const core = global.BoxyCore;
    const f = core.f;

    core.registerStyle({
        id: 'fefco-0475',
        name: 'Rolled-Front Presentation Box',
        shortName: 'FEFCO 0475',
        category: 'E-Commerce',
        fefco: 'FEFCO 0475',
        accent: '#0d9488',
        badges: ['Rolled Front Wall', 'Swept Lid Wings', 'No Glue'],
        description: 'Self-locking presentation folder (FEFCO 0475) with a double-thickness rolled front wall that locks into base slots and an integrated lid with swept tuck wings.',

        defaults: {
            length: 230,
            width: 165,
            height: 62,
            lidWingDepth: 34,
            frontTuckDepth: 26,
            dustEarPct: 50,
            lockTabWidth: 32,
            caliper: 1.5
        },

        presets: [
            { name: 'Electronics Kit', values: { length: 220, width: 155, height: 54, lidWingDepth: 30, frontTuckDepth: 24 } },
            { name: 'Subscription Box', values: { length: 260, width: 190, height: 74, lidWingDepth: 38, frontTuckDepth: 28 } },
            { name: 'Stationery Gift', values: { length: 210, width: 148, height: 42, lidWingDepth: 26, frontTuckDepth: 22 } }
        ],

        groups: [
            {
                id: 'dimensions',
                title: 'Internal Dimensions',
                params: [
                    { key: 'length', label: 'Length (L)', type: 'length', min: 90, max: 440, step: 1 },
                    { key: 'width', label: 'Width (W)', type: 'length', min: 70, max: 320, step: 1 },
                    { key: 'height', label: 'Height (H)', type: 'length', min: 25, max: 140, step: 1 },
                    { key: 'caliper', label: 'Board Thickness', type: 'length', min: 0.5, max: 4.0, step: 0.5 }
                ]
            },
            {
                id: 'features',
                title: 'Rolled Front & Lid Wings',
                params: [
                    { key: 'lidWingDepth', label: 'Swept Lid Wing Depth', type: 'length', min: 14, max: p => Math.min(75, p.height), step: 1 },
                    { key: 'frontTuckDepth', label: 'Front Lid Lip', type: 'length', min: 12, max: p => Math.min(60, Math.floor(p.height * 0.8)), step: 1 },
                    { key: 'dustEarPct', label: 'Corner Dust Ears', type: 'percent', min: 25, max: 85, step: 1, hint: '% of W/2' },
                    { key: 'lockTabWidth', label: 'Front Lock Tab Width', type: 'length', min: 16, max: p => Math.floor(p.length * 0.25), step: 1 }
                ]
            }
        ],

        clamp(p) {
            p.length = core.clampNum(p.length, 90, 440);
            p.width = core.clampNum(p.width, 70, 320);
            p.height = core.clampNum(p.height, 25, 140);
            p.caliper = core.clampNum(p.caliper, 0.5, 4.0);
            p.lidWingDepth = core.clampNum(p.lidWingDepth, 14, Math.min(75, p.height));
            p.frontTuckDepth = core.clampNum(p.frontTuckDepth, 12, Math.min(60, Math.floor(p.height * 0.8)));
            p.dustEarPct = core.clampNum(p.dustEarPct, 25, 85);
            p.lockTabWidth = core.clampNum(p.lockTabWidth, 16, Math.floor(p.length * 0.25));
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
            const t = p.caliper;
            const wing = p.lidWingDepth;
            const lip = p.frontTuckDepth;
            const dust = (p.dustEarPct / 100) * (W / 2);
            const tabW = p.lockTabWidth;
            const tabH = Math.max(4, t * 2.2);
            const rollGap = t * 2;
            const innerH = H - t;

            const sideExt = Math.max(H, wing, dust);
            const padding = 52;
            const patternW = L + 2 * sideExt;
            // Top to bottom: FrontLip(lip) + TopLid(W) + BackWall(H) + Base(W) + FrontOuter(H) + RollGap + FrontInner(innerH) + Tabs(tabH)
            const patternH = lip + W + H + W + H + rollGap + innerH + tabH;

            const ox = padding + sideExt;
            const y0 = padding;                  // Top of front lid lip
            const y1 = y0 + lip;                 // Top of lid
            const y2 = y1 + W;                   // Top of back wall
            const y3 = y2 + H;                   // Top of base
            const y4 = y3 + W;                   // Top of outer front wall
            const y5 = y4 + H;                   // First roll crease
            const y5b = y5 + rollGap;            // Second roll crease
            const y6 = y5b + innerH;             // Bottom of rolled inner front wall

            const cuts = [];
            const folds = [];
            const panels = [];

            // Center column panel fill
            panels.push(`M ${f(ox)} ${f(y1)} L ${f(ox + L)} ${f(y1)} L ${f(ox + L)} ${f(y6)} L ${f(ox)} ${f(y6)} Z`);

            // 1) FRONT LID LIP (y0..y1) with rounded corners
            const lr = Math.min(10, lip * 0.45);
            const lipPath = `M ${f(ox)} ${f(y1)} L ${f(ox)} ${f(y0 + lr)} Q ${f(ox)} ${f(y0)} ${f(ox + lr)} ${f(y0)} L ${f(ox + L - lr)} ${f(y0)} Q ${f(ox + L)} ${f(y0)} ${f(ox + L)} ${f(y0 + lr)} L ${f(ox + L)} ${f(y1)}`;
            cuts.push(lipPath);
            panels.push(lipPath + ' Z');
            folds.push(`M ${f(ox)} ${f(y1)} L ${f(ox + L)} ${f(y1)}`);

            // 2) TOP LID (y1..y2) + Swept Rounded Side Tuck Wings
            const addSweptWing = (bx, dir) => {
                const wp =
                    `M ${f(bx)} ${f(y1)} C ${f(bx + dir * wing * 0.85)} ${f(y1)}, ${f(bx + dir * wing)} ${f(y1 + W * 0.14)}, ${f(bx + dir * wing)} ${f(y1 + W * 0.35)}` +
                    ` L ${f(bx + dir * wing)} ${f(y2 - W * 0.22)}` +
                    ` Q ${f(bx + dir * wing)} ${f(y2)} ${f(bx + dir * wing * 0.2)} ${f(y2)} L ${f(bx)} ${f(y2)}`;
                cuts.push(wp);
                panels.push(wp + ' Z');
                folds.push(`M ${f(bx)} ${f(y1)} L ${f(bx)} ${f(y2)}`);
            };
            addSweptWing(ox, -1);
            addSweptWing(ox + L, 1);
            folds.push(`M ${f(ox)} ${f(y2)} L ${f(ox + L)} ${f(y2)}`);

            // 3) BACK WALL (y2..y3) + Back Corner Dust Ears
            const addEar = (bx, ty, by, dir) => {
                const tap = Math.min(10, H * 0.18);
                const ep = `M ${f(bx)} ${f(ty)} L ${f(bx + dir * dust)} ${f(ty + tap)} L ${f(bx + dir * dust)} ${f(by - tap)} L ${f(bx)} ${f(by)}`;
                cuts.push(ep);
                panels.push(ep + ' Z');
                folds.push(`M ${f(bx)} ${f(ty)} L ${f(bx)} ${f(by)}`);
            };
            addEar(ox, y2, y3, -1);
            addEar(ox + L, y2, y3, 1);
            folds.push(`M ${f(ox)} ${f(y3)} L ${f(ox + L)} ${f(y3)}`);

            // 4) BASE (y3..y4) + Left & Right Side Walls (H wide)
            const addBaseWall = (bx, dir) => {
                const sp = `M ${f(bx)} ${f(y3)} L ${f(bx + dir * H)} ${f(y3)} L ${f(bx + dir * H)} ${f(y4)} L ${f(bx)} ${f(y4)}`;
                cuts.push(sp);
                panels.push(sp + ' Z');
                folds.push(`M ${f(bx)} ${f(y3)} L ${f(bx)} ${f(y4)}`);
            };
            addBaseWall(ox, -1);
            addBaseWall(ox + L, 1);

            // Base/Front crease (y4) with 2 receiving lock slots for the rolled-front locking tabs!
            const tabInset = Math.max(16, L * 0.16);
            const t1x1 = ox + tabInset, t1x2 = t1x1 + tabW;
            const t2x2 = ox + L - tabInset, t2x1 = t2x2 - tabW;
            const slotH = Math.max(2.5, t * 2);

            folds.push(`M ${f(ox)} ${f(y4)} L ${f(t1x1)} ${f(y4)}`);
            folds.push(`M ${f(t1x2)} ${f(y4)} L ${f(t2x1)} ${f(y4)}`);
            folds.push(`M ${f(t2x2)} ${f(y4)} L ${f(ox + L)} ${f(y4)}`);
            cuts.push(`M ${f(t1x1)} ${f(y4 - slotH / 2)} L ${f(t1x2)} ${f(y4 - slotH / 2)} L ${f(t1x2)} ${f(y4 + slotH / 2)} L ${f(t1x1)} ${f(y4 + slotH / 2)} Z`);
            cuts.push(`M ${f(t2x1)} ${f(y4 - slotH / 2)} L ${f(t2x2)} ${f(y4 - slotH / 2)} L ${f(t2x2)} ${f(y4 + slotH / 2)} L ${f(t2x1)} ${f(y4 + slotH / 2)} Z`);

            // 5) ROLLED FRONT WALL: Outer Front (y4..y5) + Double Roll Crease (y5..y5b) + Inner Lock Wall (y5b..y6) + 2 Lock Tabs!
            addEar(ox, y4, y5, -1);
            addEar(ox + L, y4, y5, 1);
            folds.push(`M ${f(ox)} ${f(y5)} L ${f(ox + L)} ${f(y5)}`);
            folds.push(`M ${f(ox)} ${f(y5b)} L ${f(ox + L)} ${f(y5b)}`);
            cuts.push(`M ${f(ox)} ${f(y5)} L ${f(ox)} ${f(y6)}`);
            cuts.push(`M ${f(ox + L)} ${f(y5)} L ${f(ox + L)} ${f(y6)}`);

            // Bottom edge of inner front wall with 2 protruding lock tabs
            cuts.push(
                `M ${f(ox)} ${f(y6)} L ${f(t1x1)} ${f(y6)}` +
                ` L ${f(t1x1 + 2)} ${f(y6 + tabH)} L ${f(t1x2 - 2)} ${f(y6 + tabH)} L ${f(t1x2)} ${f(y6)}` +
                ` L ${f(t2x1)} ${f(y6)}` +
                ` L ${f(t2x1 + 2)} ${f(y6 + tabH)} L ${f(t2x2 - 2)} ${f(y6 + tabH)} L ${f(t2x2)} ${f(y6)}` +
                ` L ${f(ox + L)} ${f(y6)}`
            );

            const faces = [
                { id: 'top-lid', name: 'Top Lid', x: ox, y: y1, w: L, h: W },
                { id: 'front-wall', name: 'Rolled Front Wall', x: ox, y: y4, w: L, h: H },
                { id: 'back-wall', name: 'Back Wall', x: ox, y: y2, w: L, h: H },
                { id: 'base', name: 'Base', x: ox, y: y3, w: L, h: W },
                { id: 'left-side', name: 'Left Side Wall', x: ox - H, y: y3, w: H, h: W },
                { id: 'right-side', name: 'Right Side Wall', x: ox + L, y: y3, w: H, h: W }
            ];

            const labels = [
                { x: ox + L / 2, y: y0 + lip / 2, text: 'LID LIP' },
                { x: ox + L / 2, y: y1 + W / 2, text: 'TOP LID', sub: `${Math.round(L)}×${Math.round(W)}` },
                { x: ox + L / 2, y: y2 + H / 2, text: 'BACK WALL', sub: `${Math.round(L)}×${Math.round(H)}` },
                { x: ox + L / 2, y: y3 + W / 2, text: 'BASE', sub: `${Math.round(L)}×${Math.round(W)}` },
                { x: ox + L / 2, y: y4 + H / 2, text: 'FRONT OUTER', sub: `${Math.round(L)}×${Math.round(H)}` },
                { x: ox + L / 2, y: y5b + innerH / 2, text: 'ROLL-IN LOCK', sub: `${Math.round(L)}×${Math.round(innerH)}` },
                { x: ox - H / 2, y: y3 + W / 2, text: 'SIDE', rotate: -90 },
                { x: ox + L + H / 2, y: y3 + W / 2, text: 'SIDE', rotate: 90 }
            ];

            const dimensions = [
                { x1: ox, y1: y0 - 10, x2: ox + L, y2: y0 - 10, valueMm: L, label: `L = ${Math.round(L)}mm`, offset: -8 },
                { x1: ox + L + H + 10, y1: y3, x2: ox + L + H + 10, y2: y4, valueMm: W, label: `W = ${Math.round(W)}mm`, vertical: true, offset: 11 },
                { x1: ox - dust - 10, y1: y4, x2: ox - dust - 10, y2: y5, valueMm: H, label: `H = ${Math.round(H)}mm`, vertical: true, offset: -11, rotate: -90 }
            ];

            return { patternW, patternH, padding, cuts, folds, panels, faces, labels, dimensions };
        },

        build3D(raw) {
            const p = this.clamp({ ...raw });
            const L = p.length, W = p.width, H = p.height, t = p.caliper;
            const wing = p.lidWingDepth, lip = p.frontTuckDepth;
            const dust = (p.dustEarPct / 100) * (W / 2);
            const tap = Math.min(10, H * 0.18);
            const sideExt = Math.max(H, wing, dust);
            const pad = 52;
            const ox = pad + sideExt;
            const y0 = pad, y1 = y0 + lip, y2 = y1 + W, y3 = y2 + H, y4 = y3 + W, y5 = y4 + H;

            return {
                scaleRef: Math.max(L, W, H),
                root: {
                    hinge: [0, 0], axis: [1, 0], angle: 0,
                    poly: [[-L / 2, -W / 2], [L / 2, -W / 2], [L / 2, W / 2], [-L / 2, W / 2]],
                    uv: [[ox, y3], [ox + L, y3], [ox + L, y4], [ox, y4]],
                    role: 'base',
                    children: [
                        // Rolled Front Wall (+Y): Outer Front -> Rolls 179° inward!
                        {
                            hinge: [0, W / 2], axis: [1, 0], angle: 90, window: [0.0, 0.36],
                            poly: [[-L / 2, 0], [L / 2, 0], [L / 2, H], [-L / 2, H]],
                            uv: [[ox, y4], [ox + L, y4], [ox + L, y5], [ox, y5]],
                            role: 'wall',
                            children: [
                                { hinge: [-L / 2, 0], axis: [0, 1], angle: 90, window: [0.22, 0.52], poly: [[0, 0], [-dust, tap], [-dust, H - tap], [0, H]], role: 'flap' },
                                { hinge: [L / 2, 0], axis: [0, 1], angle: -90, window: [0.22, 0.52], poly: [[0, 0], [dust, tap], [dust, H - tap], [0, H]], role: 'flap' },
                                // Inner rolled front lock wall (after 179° around [1,0], local +Z flips outward, so negative inset!)
                                {
                                    hinge: [0, H], axis: [1, 0], angle: 179, window: [0.42, 0.72],
                                    poly: [[-L / 2 + 2, 2], [L / 2 - 2, 2], [L / 2 - 2, H * 0.95], [-L / 2 + 2, H * 0.95]],
                                    role: 'inner', inset: -3.2
                                }
                            ]
                        },
                        // Back Wall (-Y) -> Hinged Lid + Swept Wings + Front Lip
                        {
                            hinge: [0, -W / 2], axis: [1, 0], angle: -90, window: [0.0, 0.36],
                            poly: [[-L / 2, 0], [L / 2, 0], [L / 2, -H], [-L / 2, -H]],
                            uv: [[ox, y3], [ox + L, y3], [ox + L, y2], [ox, y2]],
                            role: 'wall',
                            children: [
                                { hinge: [-L / 2, 0], axis: [0, 1], angle: 90, window: [0.22, 0.52], poly: [[0, 0], [-dust, -tap], [-dust, -(H - tap)], [0, -H]], role: 'flap' },
                                { hinge: [L / 2, 0], axis: [0, 1], angle: -90, window: [0.22, 0.52], poly: [[0, 0], [dust, -tap], [dust, -(H - tap)], [0, -H]], role: 'flap' },
                                {
                                    hinge: [0, -H], axis: [1, 0], angle: -90, window: [0.58, 0.90],
                                    poly: [[-L / 2, 0], [L / 2, 0], [L / 2, -W], [-L / 2, -W]],
                                    uv: [[ox, y2], [ox + L, y2], [ox + L, y1], [ox, y1]],
                                    role: 'lid',
                                    children: [
                                        { hinge: [-L / 2, 0], axis: [0, 1], angle: 91, window: [0.64, 0.94], poly: [[0, -4], [-wing, -W * 0.25], [-wing, -W * 0.72], [0, -W + 2]], role: 'flap' },
                                        { hinge: [L / 2, 0], axis: [0, 1], angle: -91, window: [0.64, 0.94], poly: [[0, -4], [wing, -W * 0.25], [wing, -W * 0.72], [0, -W + 2]], role: 'flap' },
                                        {
                                            hinge: [0, -W], axis: [1, 0], angle: -92, window: [0.76, 1.0],
                                            poly: [[-L / 2 + 2, 0], [L / 2 - 2, 0], [L / 2 - 8, -lip], [-L / 2 + 8, -lip]],
                                            role: 'flap', inset: 2.2
                                        }
                                    ]
                                }
                            ]
                        },
                        // Left & Right Side Walls
                        {
                            hinge: [-L / 2, 0], axis: [0, 1], angle: 90, window: [0.34, 0.65],
                            poly: [[0, -W / 2], [-H, -W / 2], [-H, W / 2], [0, W / 2]],
                            uv: [[ox, y3], [ox - H, y3], [ox - H, y4], [ox, y4]],
                            role: 'wall'
                        },
                        {
                            hinge: [L / 2, 0], axis: [0, 1], angle: -90, window: [0.34, 0.65],
                            poly: [[0, -W / 2], [H, -W / 2], [H, W / 2], [0, W / 2]],
                            uv: [[ox + L, y3], [ox + L + H, y3], [ox + L + H, y4], [ox + L, y4]],
                            role: 'wall'
                        }
                    ]
                }
            };
        },

        thumbnailSVG: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="34" y="6" width="52" height="9" rx="2" fill="currentColor" fill-opacity="0.09" stroke="currentColor" stroke-width="1.3"/>
            <rect x="34" y="15" width="52" height="22" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.4"/>
            <path d="M34 15 Q20 17 20 26 Q20 35 34 37 M86 15 Q100 17 100 26 Q100 35 86 37" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-width="1.2"/>
            <rect x="34" y="37" width="52" height="14" fill="currentColor" fill-opacity="0.10" stroke="currentColor" stroke-width="1.4"/>
            <rect x="34" y="51" width="52" height="24" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.4"/>
            <rect x="18" y="51" width="16" height="24" fill="currentColor" fill-opacity="0.11" stroke="currentColor" stroke-width="1.3"/>
            <rect x="86" y="51" width="16" height="24" fill="currentColor" fill-opacity="0.11" stroke="currentColor" stroke-width="1.3"/>
            <rect x="34" y="75" width="52" height="15" fill="currentColor" fill-opacity="0.10" stroke="currentColor" stroke-width="1.4"/>
            <rect x="34" y="92" width="52" height="15" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-width="1.4"/>
            <path d="M44 107 L45 112 L55 112 L56 107 M64 107 L65 112 L75 112 L76 107" stroke="currentColor" stroke-width="1.3"/>
            <line x1="34" y1="90" x2="86" y2="90" stroke="#3b82f6" stroke-width="1.1" stroke-dasharray="3,2"/>
            <line x1="34" y1="92" x2="86" y2="92" stroke="#3b82f6" stroke-width="1.1" stroke-dasharray="3,2"/>
            <line x1="34" y1="51" x2="86" y2="51" stroke="#3b82f6" stroke-width="1.1" stroke-dasharray="3,2"/>
            <line x1="34" y1="75" x2="86" y2="75" stroke="#3b82f6" stroke-width="1.1" stroke-dasharray="3,2"/>
        </svg>`
    });
})(window);
