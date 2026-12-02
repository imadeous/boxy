/**
 * FEFCO 0444 — Tall Hinged Wrap Box with Front End Closures
 * One-piece tall wraparound folder carton with deep vertical walls, interlocking front
 * end closure flaps, hinged top cover with full side skirts, and front tuck lock.
 */
(function (global) {
    'use strict';

    const core = global.BoxyCore;
    const f = core.f;

    core.registerStyle({
        id: 'fefco-0444',
        name: 'Tall Hinged Wrap Box',
        shortName: 'FEFCO 0444',
        category: 'E-Commerce',
        fefco: 'FEFCO 0444',
        accent: '#4f46e5',
        badges: ['Tall Wrap', 'Front Closures', 'No Glue'],
        description: 'Structured one-piece wrap folder (FEFCO 0444) engineered for tall products with deep walls, return dust flaps, full lid skirts, and front locking closure.',

        defaults: {
            length: 180,
            width: 120,
            height: 150,
            skirtDepth: 34,
            frontTuckDepth: 36,
            returnFlapPct: 45,
            tuckRadius: 10,
            caliper: 1.5
        },

        presets: [
            { name: 'Tall Bottle / Kit', values: { length: 140, width: 110, height: 190, skirtDepth: 30, frontTuckDepth: 34 } },
            { name: 'Standard Tall Wrap', values: { length: 180, width: 120, height: 150, skirtDepth: 34, frontTuckDepth: 36 } },
            { name: 'Retail Hardware', values: { length: 240, width: 150, height: 140, skirtDepth: 38, frontTuckDepth: 40 } }
        ],

        groups: [
            {
                id: 'dimensions',
                title: 'Box Dimensions',
                params: [
                    { key: 'length', label: 'Length (L)', type: 'length', min: 70, max: 400, step: 1 },
                    { key: 'width', label: 'Depth / Width (W)', type: 'length', min: 50, max: 280, step: 1 },
                    { key: 'height', label: 'Tall Height (H)', type: 'length', min: 60, max: 320, step: 1 },
                    { key: 'caliper', label: 'Board Thickness', type: 'length', min: 0.5, max: 4.0, step: 0.5 }
                ]
            },
            {
                id: 'closures',
                title: 'Lid Skirts & Front Closure',
                params: [
                    { key: 'skirtDepth', label: 'Lid Side Skirt Depth', type: 'length', min: 14, max: p => Math.min(80, Math.floor(p.height * 0.65)), step: 1 },
                    { key: 'frontTuckDepth', label: 'Front Closure Flap', type: 'length', min: 18, max: p => Math.min(90, Math.floor(p.height * 0.75)), step: 1 },
                    { key: 'returnFlapPct', label: 'Return Dust Flap', type: 'percent', min: 25, max: 85, step: 1, hint: '% of width W/2' },
                    { key: 'tuckRadius', label: 'Corner Radius', type: 'length', min: 0, max: p => Math.min(20, Math.floor(p.frontTuckDepth / 2)), step: 1 }
                ]
            }
        ],

        clamp(p) {
            p.length = core.clampNum(p.length, 70, 400);
            p.width = core.clampNum(p.width, 50, 280);
            p.height = core.clampNum(p.height, 60, 320);
            p.caliper = core.clampNum(p.caliper, 0.5, 4.0);
            p.skirtDepth = core.clampNum(p.skirtDepth, 14, Math.min(80, Math.floor(p.height * 0.65)));
            p.frontTuckDepth = core.clampNum(p.frontTuckDepth, 18, Math.min(90, Math.floor(p.height * 0.75)));
            p.returnFlapPct = core.clampNum(p.returnFlapPct, 25, 85);
            p.tuckRadius = core.clampNum(p.tuckRadius, 0, Math.min(20, Math.floor(p.frontTuckDepth / 2)));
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
            const skirt = p.skirtDepth;
            const tuck = p.frontTuckDepth;
            const r = p.tuckRadius;
            const retW = (p.returnFlapPct / 100) * (W / 2);
            const sideMax = Math.max(H, skirt, retW);

            const padding = 52;
            const patternW = L + 2 * sideMax;
            // Top to bottom: FrontTuck(tuck) + TopLid(W) + BackWall(H) + Base(W) + FrontWall(H)
            const patternH = tuck + W + H + W + H;

            const ox = padding + sideMax;
            const y0 = padding;           // Top of front lid tuck
            const y1 = y0 + tuck;         // Top of lid
            const y2 = y1 + W;            // Top of back wall
            const y3 = y2 + H;            // Top of base
            const y4 = y3 + W;            // Top of front wall
            const y5 = y4 + H;            // Bottom of front wall

            const cuts = [];
            const folds = [];
            const panels = [];

            // Center column panel fill
            panels.push(`M ${f(ox)} ${f(y1)} L ${f(ox + L)} ${f(y1)} L ${f(ox + L)} ${f(y5)} L ${f(ox)} ${f(y5)} Z`);

            // 1) FRONT LID TUCK FLAP (y0..y1) with locking tabs on left & right
            const lockNotch = Math.min(12, tuck * 0.35);
            const lidTuckPath =
                `M ${f(ox)} ${f(y1)} L ${f(ox)} ${f(y0 + r)} Q ${f(ox)} ${f(y0)} ${f(ox + r)} ${f(y0)}` +
                ` L ${f(ox + L - r)} ${f(y0)} Q ${f(ox + L)} ${f(y0)} ${f(ox + L)} ${f(y0 + r)} L ${f(ox + L)} ${f(y1)}`;
            cuts.push(lidTuckPath);
            panels.push(lidTuckPath + ' Z');
            folds.push(`M ${f(ox)} ${f(y1)} L ${f(ox + L)} ${f(y1)}`);

            // 2) TOP LID (y1..y2) + Left & Right Wrap Side Skirts
            const skR = Math.min(8, skirt * 0.35);
            const addSkirt = (bx, dir) => {
                const sp =
                    `M ${f(bx)} ${f(y1)} L ${f(bx + dir * (skirt - skR))} ${f(y1)}` +
                    ` Q ${f(bx + dir * skirt)} ${f(y1)} ${f(bx + dir * skirt)} ${f(y1 + skR)}` +
                    ` L ${f(bx + dir * skirt)} ${f(y2 - skR)}` +
                    ` Q ${f(bx + dir * skirt)} ${f(y2)} ${f(bx + dir * (skirt - skR))} ${f(y2)} L ${f(bx)} ${f(y2)}`;
                cuts.push(sp);
                panels.push(sp + ' Z');
                folds.push(`M ${f(bx)} ${f(y1)} L ${f(bx)} ${f(y2)}`);
            };
            addSkirt(ox, -1);
            addSkirt(ox + L, 1);
            folds.push(`M ${f(ox)} ${f(y2)} L ${f(ox + L)} ${f(y2)}`);

            // 3) BACK WALL (y2..y3) + Tall Return Dust Flaps
            const addReturnFlap = (bx, ty, by, dir) => {
                const taper = Math.min(14, H * 0.12);
                const rp = `M ${f(bx)} ${f(ty)} L ${f(bx + dir * retW)} ${f(ty + taper)} L ${f(bx + dir * retW)} ${f(by - taper)} L ${f(bx)} ${f(by)}`;
                cuts.push(rp);
                panels.push(rp + ' Z');
                folds.push(`M ${f(bx)} ${f(ty)} L ${f(bx)} ${f(by)}`);
            };
            addReturnFlap(ox, y2, y3, -1);
            addReturnFlap(ox + L, y2, y3, 1);
            folds.push(`M ${f(ox)} ${f(y3)} L ${f(ox + L)} ${f(y3)}`);

            // 4) BASE (y3..y4) + Tall Left & Right Side Walls (H wide, W tall) with lock notches
            const addSideWall = (bx, dir) => {
                const outerX = bx + dir * H;
                const sp = `M ${f(bx)} ${f(y3)} L ${f(outerX)} ${f(y3)} L ${f(outerX)} ${f(y4)} L ${f(bx)} ${f(y4)}`;
                cuts.push(sp);
                panels.push(sp + ' Z');
                folds.push(`M ${f(bx)} ${f(y3)} L ${f(bx)} ${f(y4)}`);
            };
            addSideWall(ox, -1);
            addSideWall(ox + L, 1);
            folds.push(`M ${f(ox)} ${f(y4)} L ${f(ox + L)} ${f(y4)}`);

            // 5) FRONT WALL (y4..y5) + Front End Closure Return Flaps + Thumb Notch
            addReturnFlap(ox, y4, y5, -1);
            addReturnFlap(ox + L, y4, y5, 1);
            const notchR = Math.min(12, L * 0.08);
            const cx = ox + L / 2;
            cuts.push(`M ${f(ox)} ${f(y5)} L ${f(cx - notchR)} ${f(y5)} A ${f(notchR)} ${f(notchR)} 0 0 1 ${f(cx + notchR)} ${f(y5)} L ${f(ox + L)} ${f(y5)}`);

            // Front closure friction slits along top corners of front wall
            cuts.push(`M ${f(ox + 12)} ${f(y5 - lockNotch)} L ${f(ox + 12)} ${f(y5)}`);
            cuts.push(`M ${f(ox + L - 12)} ${f(y5 - lockNotch)} L ${f(ox + L - 12)} ${f(y5)}`);

            const faces = [
                { id: 'front-wall', name: 'Front Wall', x: ox, y: y4, w: L, h: H },
                { id: 'back-wall', name: 'Back Wall', x: ox, y: y2, w: L, h: H },
                { id: 'top-lid', name: 'Top Lid', x: ox, y: y1, w: L, h: W },
                { id: 'base', name: 'Base', x: ox, y: y3, w: L, h: W },
                { id: 'left-side', name: 'Left Side Wall', x: ox - H, y: y3, w: H, h: W },
                { id: 'right-side', name: 'Right Side Wall', x: ox + L, y: y3, w: H, h: W }
            ];

            const labels = [
                { x: ox + L / 2, y: y0 + tuck / 2, text: 'CLOSURE FLAP' },
                { x: ox + L / 2, y: y1 + W / 2, text: 'TOP LID', sub: `${Math.round(L)}×${Math.round(W)}` },
                { x: ox + L / 2, y: y2 + H / 2, text: 'BACK WALL', sub: `${Math.round(L)}×${Math.round(H)}` },
                { x: ox + L / 2, y: y3 + W / 2, text: 'BASE', sub: `${Math.round(L)}×${Math.round(W)}` },
                { x: ox + L / 2, y: y4 + H / 2, text: 'FRONT WALL', sub: `${Math.round(L)}×${Math.round(H)}` },
                { x: ox - H / 2, y: y3 + W / 2, text: 'LEFT WALL', sub: `${Math.round(H)}×${Math.round(W)}`, rotate: -90 },
                { x: ox + L + H / 2, y: y3 + W / 2, text: 'RIGHT WALL', sub: `${Math.round(H)}×${Math.round(W)}`, rotate: 90 }
            ];

            const dimensions = [
                { x1: ox, y1: y0 - 10, x2: ox + L, y2: y0 - 10, valueMm: L, label: `L = ${Math.round(L)}mm`, offset: -8 },
                { x1: ox + L + H + 10, y1: y3, x2: ox + L + H + 10, y2: y4, valueMm: W, label: `W = ${Math.round(W)}mm`, vertical: true, offset: 11 },
                { x1: ox - H - 10, y1: y4, x2: ox - H - 10, y2: y5, valueMm: H, label: `H = ${Math.round(H)}mm`, vertical: true, offset: -11, rotate: -90 }
            ];

            return { patternW, patternH, padding, cuts, folds, panels, faces, labels, dimensions };
        },

        build3D(raw) {
            const p = this.clamp({ ...raw });
            const L = p.length, W = p.width, H = p.height;
            const skirt = p.skirtDepth, tuck = p.frontTuckDepth, r = p.tuckRadius;
            const retW = (p.returnFlapPct / 100) * (W / 2);
            const taper = Math.min(14, H * 0.12);
            const sideMax = Math.max(H, skirt, retW);
            const pad = 52;
            const ox = pad + sideMax;
            const y0 = pad, y1 = y0 + tuck, y2 = y1 + W, y3 = y2 + H, y4 = y3 + W, y5 = y4 + H;

            return {
                scaleRef: Math.max(L, W, H),
                root: {
                    hinge: [0, 0], axis: [1, 0], angle: 0,
                    poly: [[-L / 2, -W / 2], [L / 2, -W / 2], [L / 2, W / 2], [-L / 2, W / 2]],
                    uv: [[ox, y3], [ox + L, y3], [ox + L, y4], [ox, y4]],
                    role: 'base',
                    children: [
                        // Front Wall (+Y) + return flaps
                        {
                            hinge: [0, W / 2], axis: [1, 0], angle: 90, window: [0.0, 0.4],
                            poly: [[-L / 2, 0], [L / 2, 0], [L / 2, H], [-L / 2, H]],
                            uv: [[ox, y4], [ox + L, y4], [ox + L, y5], [ox, y5]],
                            role: 'wall',
                            children: [
                                { hinge: [-L / 2, 0], axis: [0, 1], angle: 90, window: [0.22, 0.55], poly: [[0, 0], [-retW, taper], [-retW, H - taper], [0, H]], role: 'flap' },
                                { hinge: [L / 2, 0], axis: [0, 1], angle: -90, window: [0.22, 0.55], poly: [[0, 0], [retW, taper], [retW, H - taper], [0, H]], role: 'flap' }
                            ]
                        },
                        // Back Wall (-Y) -> Hinged Top Lid + Side Skirts + Front Tuck Closure
                        {
                            hinge: [0, -W / 2], axis: [1, 0], angle: -90, window: [0.0, 0.4],
                            poly: [[-L / 2, 0], [L / 2, 0], [L / 2, -H], [-L / 2, -H]],
                            uv: [[ox, y3], [ox + L, y3], [ox + L, y2], [ox, y2]],
                            role: 'wall',
                            children: [
                                { hinge: [-L / 2, 0], axis: [0, 1], angle: 90, window: [0.22, 0.55], poly: [[0, 0], [-retW, -taper], [-retW, -(H - taper)], [0, -H]], role: 'flap' },
                                { hinge: [L / 2, 0], axis: [0, 1], angle: -90, window: [0.22, 0.55], poly: [[0, 0], [retW, -taper], [retW, -(H - taper)], [0, -H]], role: 'flap' },
                                {
                                    hinge: [0, -H], axis: [1, 0], angle: -90, window: [0.55, 0.88],
                                    poly: [[-L / 2, 0], [L / 2, 0], [L / 2, -W], [-L / 2, -W]],
                                    uv: [[ox, y2], [ox + L, y2], [ox + L, y1], [ox, y1]],
                                    role: 'lid',
                                    children: [
                                        { hinge: [-L / 2, 0], axis: [0, 1], angle: 91, window: [0.62, 0.92], poly: [[0, -2], [-skirt, -6], [-skirt, -W + 6], [0, -W + 2]], role: 'flap' },
                                        { hinge: [L / 2, 0], axis: [0, 1], angle: -91, window: [0.62, 0.92], poly: [[0, -2], [skirt, -6], [skirt, -W + 6], [0, -W + 2]], role: 'flap' },
                                        {
                                            hinge: [0, -W], axis: [1, 0], angle: -92, window: [0.74, 1.0],
                                            poly: [[-L / 2 + 2, 0], [L / 2 - 2, 0], [L / 2 - 2 - r * 0.5, -tuck], [-L / 2 + 2 + r * 0.5, -tuck]],
                                            role: 'flap', inset: 2.2
                                        }
                                    ]
                                }
                            ]
                        },
                        // Left & Right Tall Side Walls
                        {
                            hinge: [-L / 2, 0], axis: [0, 1], angle: 90, window: [0.35, 0.65],
                            poly: [[0, -W / 2], [-H, -W / 2], [-H, W / 2], [0, W / 2]],
                            uv: [[ox, y3], [ox - H, y3], [ox - H, y4], [ox, y4]],
                            role: 'wall'
                        },
                        {
                            hinge: [L / 2, 0], axis: [0, 1], angle: -90, window: [0.35, 0.65],
                            poly: [[0, -W / 2], [H, -W / 2], [H, W / 2], [0, W / 2]],
                            uv: [[ox + L, y3], [ox + L + H, y3], [ox + L + H, y4], [ox + L, y4]],
                            role: 'wall'
                        }
                    ]
                }
            };
        },

        thumbnailSVG: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="36" y="8" width="48" height="10" rx="2" fill="currentColor" fill-opacity="0.09" stroke="currentColor" stroke-width="1.3"/>
            <rect x="36" y="18" width="48" height="20" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.4"/>
            <rect x="26" y="18" width="10" height="20" rx="2" fill="currentColor" fill-opacity="0.07" stroke="currentColor" stroke-width="1.2"/>
            <rect x="84" y="18" width="10" height="20" rx="2" fill="currentColor" fill-opacity="0.07" stroke="currentColor" stroke-width="1.2"/>
            <rect x="36" y="38" width="48" height="24" fill="currentColor" fill-opacity="0.10" stroke="currentColor" stroke-width="1.4"/>
            <rect x="36" y="62" width="48" height="22" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.4"/>
            <rect x="36" y="84" width="48" height="24" fill="currentColor" fill-opacity="0.10" stroke="currentColor" stroke-width="1.4"/>
            <rect x="12" y="62" width="24" height="22" fill="currentColor" fill-opacity="0.11" stroke="currentColor" stroke-width="1.4"/>
            <rect x="84" y="62" width="24" height="22" fill="currentColor" fill-opacity="0.11" stroke="currentColor" stroke-width="1.4"/>
            <path d="M36 38 L24 42 L24 58 L36 62 M84 38 L96 42 L96 58 L84 62" stroke="currentColor" stroke-width="1.2"/>
            <path d="M36 84 L24 88 L24 104 L36 108 M84 84 L96 88 L96 104 L84 108" stroke="currentColor" stroke-width="1.2"/>
            <line x1="36" y1="18" x2="84" y2="18" stroke="#3b82f6" stroke-width="1.1" stroke-dasharray="3,2"/>
            <line x1="36" y1="38" x2="84" y2="38" stroke="#3b82f6" stroke-width="1.1" stroke-dasharray="3,2"/>
            <line x1="36" y1="62" x2="84" y2="62" stroke="#3b82f6" stroke-width="1.1" stroke-dasharray="3,2"/>
            <line x1="36" y1="84" x2="84" y2="84" stroke="#3b82f6" stroke-width="1.1" stroke-dasharray="3,2"/>
        </svg>`
    });
})(window);
