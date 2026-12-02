/**
 * FEFCO 0485 — Sloping Counter Display Unit (CDU) with Fold-Back Header
 * Retail point-of-sale display tray with low front lip, tall back wall, diagonally sloping
 * side walls, double-wall front lock lip, and an extended fold-back billboard header panel.
 */
(function (global) {
    'use strict';

    const core = global.BoxyCore;
    const f = core.f;

    core.registerStyle({
        id: 'fefco-0485',
        name: 'Sloping Counter Display (CDU)',
        shortName: 'FEFCO 0485',
        category: 'Retail',
        fefco: 'FEFCO 0485',
        accent: '#ca8a04',
        badges: ['POS Display', 'Sloped Sides', 'Billboard Header'],
        description: 'Point-of-sale counter display tray (FEFCO 0485) with diagonally sloping side walls, low front lip for product visibility, and a fold-back promotional header.',

        defaults: {
            length: 210,
            width: 150,
            backHeight: 130,
            frontHeight: 48,
            headerHeight: 95,
            headerStyle: 'arched', // 'arched' | 'square'
            dustFlapPct: 45,
            caliper: 1.5
        },

        presets: [
            { name: 'Checkout Impulse Tray', values: { length: 180, width: 130, backHeight: 110, frontHeight: 42, headerHeight: 85 } },
            { name: 'Standard Retail CDU', values: { length: 210, width: 150, backHeight: 130, frontHeight: 48, headerHeight: 95 } },
            { name: 'Cosmetic Counter', values: { length: 260, width: 170, backHeight: 145, frontHeight: 55, headerHeight: 110 } }
        ],

        groups: [
            {
                id: 'dimensions',
                title: 'Display Tray Dimensions',
                params: [
                    { key: 'length', label: 'Tray Width (L)', type: 'length', min: 90, max: 420, step: 1 },
                    { key: 'width', label: 'Tray Depth (W)', type: 'length', min: 70, max: 300, step: 1 },
                    { key: 'backHeight', label: 'Back Wall Height', type: 'length', min: 55, max: 240, step: 1 },
                    { key: 'frontHeight', label: 'Front Lip Height', type: 'length', min: 20, max: p => Math.max(22, p.backHeight - 15), step: 1, hint: 'Lower front exposes products' }
                ]
            },
            {
                id: 'header',
                title: 'Fold-Back Header & Flaps',
                params: [
                    { key: 'headerHeight', label: 'Header Billboard Height', type: 'length', min: 35, max: 200, step: 1 },
                    {
                        key: 'headerStyle', label: 'Header Profile', type: 'select',
                        options: [
                            { value: 'arched', label: 'Curved / Arched Header' },
                            { value: 'square', label: 'Clean Rectangular Header' }
                        ]
                    },
                    { key: 'dustFlapPct', label: 'Corner Gusset Flaps', type: 'percent', min: 25, max: 75, step: 1 },
                    { key: 'caliper', label: 'Board Thickness', type: 'length', min: 0.5, max: 4.0, step: 0.5 }
                ]
            }
        ],

        clamp(p) {
            p.length = core.clampNum(p.length, 90, 420);
            p.width = core.clampNum(p.width, 70, 300);
            p.backHeight = core.clampNum(p.backHeight, 55, 240);
            p.frontHeight = core.clampNum(p.frontHeight, 20, Math.max(22, p.backHeight - 15));
            p.headerHeight = core.clampNum(p.headerHeight, 35, 200);
            p.headerStyle = p.headerStyle === 'square' ? 'square' : 'arched';
            p.dustFlapPct = core.clampNum(p.dustFlapPct, 25, 75);
            p.caliper = core.clampNum(p.caliper, 0.5, 4.0);
            return p;
        },

        metrics(p) {
            const g = this.generate(p);
            const avgH = (p.backHeight + p.frontHeight) / 2;
            return {
                blankW: g.patternW,
                blankH: g.patternH,
                blankAreaM2: (g.patternW * g.patternH) / 1e6,
                volumeL: (p.length * p.width * avgH) / 1e6,
                assembled: `${Math.round(p.length)} × ${Math.round(p.width)} × ${Math.round(p.backHeight + p.headerHeight)} mm`
            };
        },

        generate(raw) {
            const p = this.clamp({ ...raw });
            const L = p.length, W = p.width;
            const Hb = p.backHeight, Hf = p.frontHeight;
            const Hh = p.headerHeight;
            const dust = (p.dustFlapPct / 100) * (W / 2);
            const t = p.caliper;
            const rollGap = t * 2;
            const frontInnerH = Hf - t;

            const sideExt = Math.max(Hb, dust);
            const padding = 52;
            const patternW = L + 2 * sideExt;
            // Top to bottom: Header(Hh) + BackWall(Hb) + Base(W) + FrontOuter(Hf) + RollGap + FrontInner(frontInnerH)
            const patternH = Hh + Hb + W + Hf + rollGap + frontInnerH;

            const ox = padding + sideExt;
            const y0 = padding;                  // Top of billboard header
            const y1 = y0 + Hh;                  // Header / Back wall fold
            const y2 = y1 + Hb;                  // Back wall / Base fold
            const y3 = y2 + W;                   // Base / Front lip fold
            const y4 = y3 + Hf;                  // Front outer / roll crease
            const y4b = y4 + rollGap;            // Second roll crease
            const y5 = y4b + frontInnerH;        // Bottom of front roll-in lock

            const cuts = [];
            const folds = [];
            const panels = [];

            // Center column panel fill (BackWall + Base + FrontLip)
            panels.push(`M ${f(ox)} ${f(y1)} L ${f(ox + L)} ${f(y1)} L ${f(ox + L)} ${f(y5)} L ${f(ox)} ${f(y5)} Z`);

            // 1) BILLBOARD HEADER PANEL (y0..y1) — arched or rectangular
            if (p.headerStyle === 'arched') {
                const shY = y0 + Hh * 0.34;
                const hp = `M ${f(ox)} ${f(y1)} L ${f(ox)} ${f(shY)} Q ${f(ox + L / 2)} ${f(y0 - Hh * 0.22)} ${f(ox + L)} ${f(shY)} L ${f(ox + L)} ${f(y1)}`;
                cuts.push(hp);
                panels.push(hp + ' Z');
            } else {
                const hr = Math.min(10, Hh * 0.2);
                const hp = `M ${f(ox)} ${f(y1)} L ${f(ox)} ${f(y0 + hr)} Q ${f(ox)} ${f(y0)} ${f(ox + hr)} ${f(y0)} L ${f(ox + L - hr)} ${f(y0)} Q ${f(ox + L)} ${f(y0)} ${f(ox + L)} ${f(y0 + hr)} L ${f(ox + L)} ${f(y1)}`;
                cuts.push(hp);
                panels.push(hp + ' Z');
            }
            folds.push(`M ${f(ox)} ${f(y1)} L ${f(ox + L)} ${f(y1)}`);

            // 2) BACK WALL (y1..y2) + Back Corner Dust Flaps
            const addCornerFlap = (bx, ty, by, dir) => {
                const hSpan = by - ty;
                const tap = Math.min(10, hSpan * 0.2);
                const fp = `M ${f(bx)} ${f(ty)} L ${f(bx + dir * dust)} ${f(ty + tap)} L ${f(bx + dir * dust)} ${f(by - tap)} L ${f(bx)} ${f(by)}`;
                cuts.push(fp);
                panels.push(fp + ' Z');
                folds.push(`M ${f(bx)} ${f(ty)} L ${f(bx)} ${f(by)}`);
            };
            addCornerFlap(ox, y1, y2, -1);
            addCornerFlap(ox + L, y1, y2, 1);
            folds.push(`M ${f(ox)} ${f(y2)} L ${f(ox + L)} ${f(y2)}`);

            // 3) BASE (y2..y3) + SLOPING LEFT & RIGHT DISPLAY SIDE WALLS!
            // At y2 (back), wall extends outward by Hb; at y3 (front), wall extends outward by Hf!
            const addSlopedSide = (bx, dir) => {
                const backOutX = bx + dir * Hb;
                const frontOutX = bx + dir * Hf;
                const stepY = y2 + W * 0.16; // short flat shoulder at top back before diagonal slope
                const sp = `M ${f(bx)} ${f(y2)} L ${f(backOutX)} ${f(y2)} L ${f(backOutX)} ${f(stepY)} L ${f(frontOutX)} ${f(y3)} L ${f(bx)} ${f(y3)}`;
                cuts.push(sp);
                panels.push(sp + ' Z');
                folds.push(`M ${f(bx)} ${f(y2)} L ${f(bx)} ${f(y3)}`);
            };
            addSlopedSide(ox, -1);
            addSlopedSide(ox + L, 1);

            // Base / Front crease (y3) with 2 lock slots for the rolled front lip
            const tabW = Math.min(34, L * 0.18);
            const tabIn = Math.max(14, L * 0.15);
            const t1x1 = ox + tabIn, t1x2 = t1x1 + tabW;
            const t2x2 = ox + L - tabIn, t2x1 = t2x2 - tabW;
            const slotH = Math.max(2.5, t * 2);
            folds.push(`M ${f(ox)} ${f(y3)} L ${f(t1x1)} ${f(y3)}`);
            folds.push(`M ${f(t1x2)} ${f(y3)} L ${f(t2x1)} ${f(y3)}`);
            folds.push(`M ${f(t2x2)} ${f(y3)} L ${f(ox + L)} ${f(y3)}`);
            cuts.push(`M ${f(t1x1)} ${f(y3 - slotH / 2)} L ${f(t1x2)} ${f(y3 - slotH / 2)} L ${f(t1x2)} ${f(y3 + slotH / 2)} L ${f(t1x1)} ${f(y3 + slotH / 2)} Z`);
            cuts.push(`M ${f(t2x1)} ${f(y3 - slotH / 2)} L ${f(t2x2)} ${f(y3 - slotH / 2)} L ${f(t2x2)} ${f(y3 + slotH / 2)} L ${f(t2x1)} ${f(y3 + slotH / 2)} Z`);

            // 4) FRONT LIP (y3..y4) + Front Corner Flaps + Rolled Inner Front Lock (y4b..y5)
            addCornerFlap(ox, y3, y4, -1);
            addCornerFlap(ox + L, y3, y4, 1);
            folds.push(`M ${f(ox)} ${f(y4)} L ${f(ox + L)} ${f(y4)}`);
            folds.push(`M ${f(ox)} ${f(y4b)} L ${f(ox + L)} ${f(y4b)}`);
            cuts.push(`M ${f(ox)} ${f(y4)} L ${f(ox)} ${f(y5)}`);
            cuts.push(`M ${f(ox + L)} ${f(y4)} L ${f(ox + L)} ${f(y5)}`);
            const tabD = Math.max(4, t * 2);
            cuts.push(
                `M ${f(ox)} ${f(y5)} L ${f(t1x1)} ${f(y5)} L ${f(t1x1 + 2)} ${f(y5 + tabD)} L ${f(t1x2 - 2)} ${f(y5 + tabD)} L ${f(t1x2)} ${f(y5)}` +
                ` L ${f(t2x1)} ${f(y5)} L ${f(t2x1 + 2)} ${f(y5 + tabD)} L ${f(t2x2 - 2)} ${f(y5 + tabD)} L ${f(t2x2)} ${f(y5)} L ${f(ox + L)} ${f(y5)}`
            );

            const faces = [
                { id: 'header', name: 'Header Billboard', x: ox, y: y0, w: L, h: Hh },
                { id: 'front-lip', name: 'Front Lip', x: ox, y: y3, w: L, h: Hf },
                { id: 'back-wall', name: 'Back Wall', x: ox, y: y1, w: L, h: Hb },
                { id: 'base', name: 'Tray Base', x: ox, y: y2, w: L, h: W },
                { id: 'left-side', name: 'Left Sloped Side', x: ox - Hb, y: y2, w: Hb, h: W },
                { id: 'right-side', name: 'Right Sloped Side', x: ox + L, y: y2, w: Hb, h: W }
            ];

            const labels = [
                { x: ox + L / 2, y: y0 + Hh * 0.56, text: 'HEADER BILLBOARD', sub: `${Math.round(L)}×${Math.round(Hh)}` },
                { x: ox + L / 2, y: y1 + Hb / 2, text: 'BACK WALL', sub: `${Math.round(L)}×${Math.round(Hb)}` },
                { x: ox + L / 2, y: y2 + W / 2, text: 'TRAY BASE', sub: `${Math.round(L)}×${Math.round(W)}` },
                { x: ox + L / 2, y: y3 + Hf / 2, text: 'FRONT LIP', sub: `${Math.round(L)}×${Math.round(Hf)}` },
                { x: ox - (Hb + Hf) / 4, y: y2 + W / 2, text: 'SLOPED SIDE', rotate: -90 },
                { x: ox + L + (Hb + Hf) / 4, y: y2 + W / 2, text: 'SLOPED SIDE', rotate: 90 }
            ];

            const dimensions = [
                { x1: ox, y1: y0 - 10, x2: ox + L, y2: y0 - 10, valueMm: L, label: `L = ${Math.round(L)}mm`, offset: -8 },
                { x1: ox + L + Hb + 10, y1: y2, x2: ox + L + Hb + 10, y2: y3, valueMm: W, label: `W = ${Math.round(W)}mm`, vertical: true, offset: 11 },
                { x1: ox - dust - 10, y1: y1, x2: ox - dust - 10, y2: y2, valueMm: Hb, label: `Hb = ${Math.round(Hb)}mm`, vertical: true, offset: -11, rotate: -90 },
                { x1: ox - dust - 10, y1: y3, x2: ox - dust - 10, y2: y4, valueMm: Hf, label: `Hf = ${Math.round(Hf)}mm`, vertical: true, offset: -11, rotate: -90 }
            ];

            return { patternW, patternH, padding, cuts, folds, panels, faces, labels, dimensions };
        },

        build3D(raw) {
            const p = this.clamp({ ...raw });
            const L = p.length, W = p.width;
            const Hb = p.backHeight, Hf = p.frontHeight, Hh = p.headerHeight;
            const dust = (p.dustFlapPct / 100) * (W / 2);
            const sideExt = Math.max(Hb, dust);
            const pad = 52;
            const ox = pad + sideExt;
            const y0 = pad, y1 = y0 + Hh, y2 = y1 + Hb, y3 = y2 + W, y4 = y3 + Hf;

            const headerPoly = p.headerStyle === 'arched'
                ? [[-L / 2, 0], [L / 2, 0], [L / 2, -Hh * 0.66], [L * 0.25, -Hh * 0.94], [0, -Hh], [-L * 0.25, -Hh * 0.94], [-L / 2, -Hh * 0.66]]
                : [[-L / 2, 0], [L / 2, 0], [L / 2, -Hh], [-L / 2, -Hh]];
            const headerUV = headerPoly.map(([px, py]) => [ox + L / 2 + px, y1 + py]);

            const stepW = -W / 2 + W * 0.16;

            return {
                scaleRef: Math.max(L, W, Hb + Hh * 0.8),
                root: {
                    hinge: [0, 0], axis: [1, 0], angle: 0,
                    poly: [[-L / 2, -W / 2], [L / 2, -W / 2], [L / 2, W / 2], [-L / 2, W / 2]],
                    uv: [[ox, y2], [ox + L, y2], [ox + L, y3], [ox, y3]],
                    role: 'base',
                    children: [
                        // Low Front Lip (+Y) + Roll-in inner front lock
                        {
                            hinge: [0, W / 2], axis: [1, 0], angle: 90, window: [0.0, 0.38],
                            poly: [[-L / 2, 0], [L / 2, 0], [L / 2, Hf], [-L / 2, Hf]],
                            uv: [[ox, y3], [ox + L, y3], [ox + L, y4], [ox, y4]],
                            role: 'wall',
                            children: [
                                { hinge: [-L / 2, 0], axis: [0, 1], angle: 90, window: [0.22, 0.52], poly: [[0, 0], [-dust, 6], [-dust, Hf - 6], [0, Hf]], role: 'flap' },
                                { hinge: [L / 2, 0], axis: [0, 1], angle: -90, window: [0.22, 0.52], poly: [[0, 0], [dust, 6], [dust, Hf - 6], [0, Hf]], role: 'flap' },
                                {
                                    hinge: [0, Hf], axis: [1, 0], angle: 179, window: [0.46, 0.78],
                                    poly: [[-L / 2 + 2, 2], [L / 2 - 2, 2], [L / 2 - 2, Hf * 0.94], [-L / 2 + 2, Hf * 0.94]],
                                    role: 'inner', inset: -3.2
                                }
                            ]
                        },
                        // Tall Back Wall (-Y) -> Upright Display Header Billboard (gentle 8° retail tilt back!)
                        {
                            hinge: [0, -W / 2], axis: [1, 0], angle: -90, window: [0.0, 0.38],
                            poly: [[-L / 2, 0], [L / 2, 0], [L / 2, -Hb], [-L / 2, -Hb]],
                            uv: [[ox, y2], [ox + L, y2], [ox + L, y1], [ox, y1]],
                            role: 'wall',
                            children: [
                                { hinge: [-L / 2, 0], axis: [0, 1], angle: 90, window: [0.22, 0.52], poly: [[0, 0], [-dust, -8], [-dust, -(Hb - 8)], [0, -Hb]], role: 'flap' },
                                { hinge: [L / 2, 0], axis: [0, 1], angle: -90, window: [0.22, 0.52], poly: [[0, 0], [dust, -8], [dust, -(Hb - 8)], [0, -Hb]], role: 'flap' },
                                {
                                    hinge: [0, -Hb], axis: [1, 0], angle: 8, window: [0.6, 1.0],
                                    poly: headerPoly, uv: headerUV, role: 'lid', inset: 0
                                }
                            ]
                        },
                        // Diagonally Sloping Left & Right Display Side Walls
                        {
                            hinge: [-L / 2, 0], axis: [0, 1], angle: 90, window: [0.32, 0.68],
                            poly: [[0, -W / 2], [-Hb, -W / 2], [-Hb, stepW], [-Hf, W / 2], [0, W / 2]],
                            uv: [[ox, y2], [ox - Hb, y2], [ox - Hb, y2 + W * 0.16], [ox - Hf, y3], [ox, y3]],
                            role: 'wall'
                        },
                        {
                            hinge: [L / 2, 0], axis: [0, 1], angle: -90, window: [0.32, 0.68],
                            poly: [[0, -W / 2], [Hb, -W / 2], [Hb, stepW], [Hf, W / 2], [0, W / 2]],
                            uv: [[ox + L, y2], [ox + L + Hb, y2], [ox + L + Hb, y2 + W * 0.16], [ox + L + Hf, y3], [ox + L, y3]],
                            role: 'wall'
                        }
                    ]
                }
            };
        },

        thumbnailSVG: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <!-- Arched Header Billboard -->
            <path d="M36 30 L36 17 Q60 4 84 17 L84 30 Z" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.4"/>
            <!-- Back Wall -->
            <rect x="36" y="30" width="48" height="24" fill="currentColor" fill-opacity="0.11" stroke="currentColor" stroke-width="1.4"/>
            <!-- Tray Base -->
            <rect x="36" y="54" width="48" height="30" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.4"/>
            <!-- Sloping Left & Right Side Walls -->
            <polygon points="36,54 14,54 14,62 24,84 36,84" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.4"/>
            <polygon points="84,54 106,54 106,62 96,84 84,84" fill="currentColor" fill-opacity="0.12" stroke="currentColor" stroke-width="1.4"/>
            <!-- Low Front Lip + Roll-in -->
            <rect x="36" y="84" width="48" height="12" fill="currentColor" fill-opacity="0.10" stroke="currentColor" stroke-width="1.3"/>
            <rect x="36" y="98" width="48" height="11" fill="currentColor" fill-opacity="0.07" stroke="currentColor" stroke-width="1.3"/>
            <line x1="36" y1="30" x2="84" y2="30" stroke="#3b82f6" stroke-width="1.1" stroke-dasharray="3,2"/>
            <line x1="36" y1="54" x2="84" y2="54" stroke="#3b82f6" stroke-width="1.1" stroke-dasharray="3,2"/>
            <line x1="36" y1="84" x2="84" y2="84" stroke="#3b82f6" stroke-width="1.1" stroke-dasharray="3,2"/>
        </svg>`
    });
})(window);
