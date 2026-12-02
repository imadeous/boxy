/**
 * Style 6: Sleeve & Tray (Two-Piece Matchbox / Sliding Drawer Packaging)
 * Generates BOTH the inner double-wall drawer tray AND the outer sliding sleeve
 * with precision caliper clearance and ergonomic thumb pull cutout.
 */
(function (global) {
    'use strict';

    const core = global.BoxyCore;
    const f = core.f;

    core.registerStyle({
        id: 'sleeve-tray',
        name: 'Sleeve & Tray',
        shortName: 'Sleeve & Tray',
        category: 'Retail',
        fefco: 'Two-Piece Drawer',
        accent: '#7c3aed',
        badges: ['Two Piece', 'Sliding Drawer', 'Premium'],
        description: 'Luxury two-piece matchbox/drawer packaging. Automatically calculates board clearance between the inner tray and outer sliding sleeve.',

        defaults: {
            length: 140,
            width: 90,
            height: 36,
            caliper: 1.0,
            clearance: 1.5,
            glueFlap: 16,
            thumbNotch: true,
            thumbRadius: 11,
            doubleWallTray: true
        },

        presets: [
            { name: 'Watch / Jewelry', values: { length: 100, width: 85, height: 32, caliper: 1.2, clearance: 1.5, thumbRadius: 9 } },
            { name: 'Macaron / Truffle', values: { length: 170, width: 95, height: 42, caliper: 0.6, clearance: 1.2, thumbRadius: 11 } },
            { name: 'Tech Gadget', values: { length: 180, width: 120, height: 48, caliper: 1.5, clearance: 2.0, thumbRadius: 12 } }
        ],

        groups: [
            {
                id: 'dimensions',
                title: 'Inner Tray Dimensions',
                params: [
                    { key: 'length', label: 'Tray Length (L)', type: 'length', min: 50, max: 320, step: 1, hint: 'Sliding axis length' },
                    { key: 'width', label: 'Tray Width (W)', type: 'length', min: 40, max: 240, step: 1 },
                    { key: 'height', label: 'Tray Height (H)', type: 'length', min: 18, max: 110, step: 1 }
                ]
            },
            {
                id: 'fit',
                title: 'Sleeve Fit & Details',
                params: [
                    { key: 'caliper', label: 'Board Thickness', type: 'length', min: 0.3, max: 3.0, step: 0.1 },
                    { key: 'clearance', label: 'Slide Clearance', type: 'length', min: 0.5, max: 4.0, step: 0.25, hint: 'Extra allowance so tray slides smoothly' },
                    { key: 'glueFlap', label: 'Sleeve Glue Flap', type: 'length', min: 10, max: 30, step: 1 },
                    { key: 'doubleWallTray', label: 'Double-Wall Tray Sides', type: 'toggle' },
                    { key: 'thumbNotch', label: 'Sleeve Thumb Pull', type: 'toggle' },
                    { key: 'thumbRadius', label: 'Thumb Pull Radius', type: 'length', min: 5, max: p => Math.min(20, Math.floor(p.width / 4)), step: 1, visibleIf: p => p.thumbNotch }
                ]
            }
        ],

        clamp(p) {
            p.length = core.clampNum(p.length, 50, 320);
            p.width = core.clampNum(p.width, 40, 240);
            p.height = core.clampNum(p.height, 18, 110);
            p.caliper = core.clampNum(p.caliper, 0.3, 3.0);
            p.clearance = core.clampNum(p.clearance, 0.5, 4.0);
            p.glueFlap = core.clampNum(p.glueFlap, 10, 30);
            p.doubleWallTray = Boolean(p.doubleWallTray);
            p.thumbNotch = Boolean(p.thumbNotch);
            p.thumbRadius = core.clampNum(p.thumbRadius, 5, Math.min(20, Math.floor(p.width / 4)));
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
            const cl = p.clearance;
            const gW = p.glueFlap;
            const dbl = p.doubleWallTray;
            const notchR = p.thumbNotch ? p.thumbRadius : 0;

            // Sleeve dimensions wrap around tray (account for single or double tray walls)
            const wallMult = dbl ? 4 : 2;
            const sW = W + wallMult * t + cl;
            const sH = H + 2 * t + cl;
            const sL = L + 2 * t + 1;

            const traySideExt = dbl ? 2 * H : H;
            const trayW = L + 2 * H;
            const trayH = W + 2 * traySideExt;

            const sleeveW = sL;
            const sleeveH = gW + 2 * sW + 2 * sH;

            const gapBetween = 28;
            const padding = 52;
            const patternW = Math.max(trayW, sleeveW);
            const patternH = trayH + gapBetween + sleeveH;

            const cuts = [];
            const folds = [];
            const panels = [];
            const labels = [];

            // ==========================================
            // PART A: INNER TRAY (centered horizontally at top)
            // ==========================================
            const trayLeft = padding + (patternW - trayW) / 2;
            const tx = trayLeft + H;             // Base left
            const ty = padding + traySideExt;    // Base top

            // Base + end walls + side walls panel fills
            panels.push(`M ${f(tx - H)} ${f(ty)} L ${f(tx + L + H)} ${f(ty)} L ${f(tx + L + H)} ${f(ty + W)} L ${f(tx - H)} ${f(ty + W)} Z`);
            panels.push(`M ${f(tx)} ${f(ty - traySideExt)} L ${f(tx + L)} ${f(ty - traySideExt)} L ${f(tx + L)} ${f(ty + W + traySideExt)} L ${f(tx)} ${f(ty + W + traySideExt)} Z`);

            // Base rectangle folds
            folds.push(`M ${f(tx)} ${f(ty)} L ${f(tx + L)} ${f(ty)}`);
            folds.push(`M ${f(tx)} ${f(ty + W)} L ${f(tx + L)} ${f(ty + W)}`);
            folds.push(`M ${f(tx)} ${f(ty)} L ${f(tx)} ${f(ty + W)}`);
            folds.push(`M ${f(tx + L)} ${f(ty)} L ${f(tx + L)} ${f(ty + W)}`);

            // Left & right end walls (H wide) + corner glue flaps
            const cornerFlap = Math.min(H * 0.85, W * 0.4);
            const addEndWall = (bx, dir) => {
                const oxEnd = bx + dir * H;
                cuts.push(`M ${f(bx)} ${f(ty)} L ${f(oxEnd)} ${f(ty)} L ${f(oxEnd)} ${f(ty + W)} L ${f(bx)} ${f(ty + W)}`);
                // Corner gusset flaps (top & bottom of end wall)
                const fTop = `M ${f(bx)} ${f(ty)} L ${f(bx + dir * 2)} ${f(ty - cornerFlap)} L ${f(oxEnd - dir * 3)} ${f(ty - cornerFlap)} L ${f(oxEnd)} ${f(ty)}`;
                const fBot = `M ${f(bx)} ${f(ty + W)} L ${f(bx + dir * 2)} ${f(ty + W + cornerFlap)} L ${f(oxEnd - dir * 3)} ${f(ty + W + cornerFlap)} L ${f(oxEnd)} ${f(ty + W)}`;
                cuts.push(fTop);
                cuts.push(fBot);
                panels.push(fTop + ' Z');
                panels.push(fBot + ' Z');
                folds.push(`M ${f(bx)} ${f(ty)} L ${f(oxEnd)} ${f(ty)}`);
                folds.push(`M ${f(bx)} ${f(ty + W)} L ${f(oxEnd)} ${f(ty + W)}`);
            };
            addEndWall(tx, -1);
            addEndWall(tx + L, 1);

            // Top & bottom side walls (single or double wall roll-in)
            const addSideWall = (by, dir) => {
                const y1 = by + dir * H;
                const y2 = by + dir * traySideExt;
                cuts.push(`M ${f(tx)} ${f(by)} L ${f(tx)} ${f(y2)} L ${f(tx + L)} ${f(y2)} L ${f(tx + L)} ${f(by)}`);
                if (dbl) {
                    folds.push(`M ${f(tx)} ${f(y1)} L ${f(tx + L)} ${f(y1)}`);
                }
            };
            addSideWall(ty, -1);
            addSideWall(ty + W, 1);

            labels.push(
                { x: tx + L / 2, y: ty + W / 2, text: 'INNER TRAY', sub: `${Math.round(L)}×${Math.round(W)}×${Math.round(H)}` },
                { x: tx - H / 2, y: ty + W / 2, text: 'END', rotate: -90 },
                { x: tx + L + H / 2, y: ty + W / 2, text: 'END', rotate: 90 }
            );

            // ==========================================
            // PART B: OUTER SLIDING SLEEVE (below tray)
            // ==========================================
            const sx = padding + (patternW - sleeveW) / 2;
            const sy0 = padding + trayH + gapBetween; // Top of glue flap
            const sy1 = sy0 + gW;                     // Top of Side 1 (sH)
            const sy2 = sy1 + sH;                     // Top of Sleeve Top (sW)
            const sy3 = sy2 + sW;                     // Top of Side 2 (sH)
            const sy4 = sy3 + sH;                     // Top of Sleeve Bottom (sW)
            const sy5 = sy4 + sW;                     // Bottom edge

            const gBevel = Math.min(8, gW * 0.5);
            // Panel fill for sleeve
            panels.push(`M ${f(sx + gBevel)} ${f(sy0)} L ${f(sx + sL - gBevel)} ${f(sy0)} L ${f(sx + sL)} ${f(sy1)} L ${f(sx + sL)} ${f(sy5)} L ${f(sx)} ${f(sy5)} L ${f(sx)} ${f(sy1)} Z`);

            // Glue flap cut + fold
            cuts.push(`M ${f(sx)} ${f(sy1)} L ${f(sx + gBevel)} ${f(sy0)} L ${f(sx + sL - gBevel)} ${f(sy0)} L ${f(sx + sL)} ${f(sy1)}`);
            folds.push(`M ${f(sx)} ${f(sy1)} L ${f(sx + sL)} ${f(sy1)}`);
            folds.push(`M ${f(sx)} ${f(sy2)} L ${f(sx + sL)} ${f(sy2)}`);
            folds.push(`M ${f(sx)} ${f(sy3)} L ${f(sx + sL)} ${f(sy3)}`);
            folds.push(`M ${f(sx)} ${f(sy4)} L ${f(sx + sL)} ${f(sy4)}`);
            cuts.push(`M ${f(sx)} ${f(sy5)} L ${f(sx + sL)} ${f(sy5)}`);

            // Left edge of sleeve (straight cut)
            cuts.push(`M ${f(sx)} ${f(sy1)} L ${f(sx)} ${f(sy5)}`);

            // Right edge of sleeve (with optional thumb pull notches on Sleeve Top & Bottom)
            if (notchR > 0) {
                const cyTop = sy2 + sW / 2;
                const cyBot = sy4 + sW / 2;
                cuts.push(
                    `M ${f(sx + sL)} ${f(sy1)} L ${f(sx + sL)} ${f(cyTop - notchR)}` +
                    ` A ${f(notchR)} ${f(notchR)} 0 0 0 ${f(sx + sL)} ${f(cyTop + notchR)}` +
                    ` L ${f(sx + sL)} ${f(cyBot - notchR)}` +
                    ` A ${f(notchR)} ${f(notchR)} 0 0 0 ${f(sx + sL)} ${f(cyBot + notchR)}` +
                    ` L ${f(sx + sL)} ${f(sy5)}`
                );
            } else {
                cuts.push(`M ${f(sx + sL)} ${f(sy1)} L ${f(sx + sL)} ${f(sy5)}`);
            }

            labels.push(
                { x: sx + sL / 2, y: sy0 + gW / 2, text: 'glue' },
                { x: sx + sL / 2, y: sy1 + sH / 2, text: 'SLEEVE SIDE', sub: `${Math.round(sL)}×${Math.round(sH)}` },
                { x: sx + sL / 2, y: sy2 + sW / 2, text: 'SLEEVE TOP', sub: `${Math.round(sL)}×${Math.round(sW)}` },
                { x: sx + sL / 2, y: sy3 + sH / 2, text: 'SLEEVE SIDE', sub: `${Math.round(sL)}×${Math.round(sH)}` },
                { x: sx + sL / 2, y: sy4 + sW / 2, text: 'SLEEVE BASE', sub: `${Math.round(sL)}×${Math.round(sW)}` }
            );

            const dimensions = [
                { x1: tx, y1: padding - 10, x2: tx + L, y2: padding - 10, valueMm: L, label: `Tray L = ${Math.round(L)}mm`, offset: -8 },
                { x1: sx - 12, y1: sy2, x2: sx - 12, y2: sy3, valueMm: sW, label: `Sleeve W = ${sW.toFixed(1)}mm`, vertical: true, offset: -11, rotate: -90 }
            ];

            const faces = [
                { id: 'sleeve-top', name: 'Sleeve Top', x: sx, y: sy2, w: sL, h: sW },
                { id: 'sleeve-base', name: 'Sleeve Bottom', x: sx, y: sy4, w: sL, h: sW },
                { id: 'sleeve-side-1', name: 'Sleeve Side 1', x: sx, y: sy1, w: sL, h: sH },
                { id: 'sleeve-side-2', name: 'Sleeve Side 2', x: sx, y: sy3, w: sL, h: sH },
                { id: 'tray-base', name: 'Inner Tray Base', x: tx, y: ty, w: L, h: W },
                { id: 'tray-end-left', name: 'Tray Left End', x: tx - H, y: ty, w: H, h: W },
                { id: 'tray-end-right', name: 'Tray Right End', x: tx + L, y: ty, w: H, h: W }
            ];

            return { patternW, patternH, padding, cuts, folds, panels, faces, labels, dimensions };
        },

        build3D(raw) {
            const p = this.clamp({ ...raw });
            const L = p.length, W = p.width, H = p.height;
            const gW = p.glueFlap;
            const gBevel = Math.min(8, gW * 0.5);
            const cornerFlap = Math.min(H * 0.85, W * 0.4);
            const sW = W + (p.doubleWallTray ? 4 : 2) * p.caliper + p.clearance;
            const sH = H + 2 * p.caliper + p.clearance;
            const sL = L + 2 * p.caliper + 1;
            const slideOffset = L * 0.32;

            const traySideExt = p.doubleWallTray ? 2 * H : H;
            const trayW = L + 2 * H;
            const trayH = W + 2 * traySideExt;
            const gapBetween = 28;
            const pad = 52;
            const patternW = Math.max(trayW, sL);
            const tx = pad + (patternW - trayW) / 2 + H;
            const ty = pad + traySideExt;
            const sx = pad + (patternW - sL) / 2;
            const sy1 = pad + trayH + gapBetween + gW;
            const sy2 = sy1 + sH, sy3 = sy2 + sW, sy4 = sy3 + sH, sy5 = sy4 + sW;

            // Corner gusset flaps attached to top & bottom edges of left/right tray end walls
            const makeEndWall = (dir) => ({
                hinge: [dir * L / 2, 0],
                axis: [0, 1],
                angle: -dir * 90,
                window: [0.0, 0.42],
                poly: [[0, -W / 2], [dir * H, -W / 2], [dir * H, W / 2], [0, W / 2]],
                uv: dir < 0
                    ? [[tx, ty], [tx - H, ty], [tx - H, ty + W], [tx, ty + W]]
                    : [[tx + L, ty], [tx + L + H, ty], [tx + L + H, ty + W], [tx + L, ty + W]],
                role: 'wall',
                children: [
                    {
                        hinge: [0, -W / 2], axis: [1, 0], angle: -90, window: [0.22, 0.55],
                        poly: [[0, 0], [dir * H, 0], [dir * (H - 3), -cornerFlap], [dir * 2, -cornerFlap]],
                        role: 'flap', inset: 2.0
                    },
                    {
                        hinge: [0, W / 2], axis: [1, 0], angle: 90, window: [0.22, 0.55],
                        poly: [[0, 0], [dir * H, 0], [dir * (H - 3), cornerFlap], [dir * 2, cornerFlap]],
                        role: 'flap', inset: 2.0
                    }
                ]
            });

            // Top & bottom tray side walls (with optional double-wall roll-in panels when doubleWallTray is enabled!)
            const makeSideWall = (dir) => {
                const kids = [];
                if (p.doubleWallTray) {
                    kids.push({
                        hinge: [0, dir * H],
                        axis: [1, 0],
                        angle: dir * 179,
                        window: [0.42, 0.72],
                        poly: [[-L / 2 + 2, dir * 2], [L / 2 - 2, dir * 2], [L / 2 - 2, dir * (H * 0.96)], [-L / 2 + 2, dir * (H * 0.96)]],
                        role: 'inner',
                        inset: -3.0
                    });
                }
                return {
                    hinge: [0, dir * W / 2],
                    axis: [1, 0],
                    angle: dir * 90,
                    window: [0.28, 0.58],
                    poly: [[-L / 2, 0], [L / 2, 0], [L / 2, dir * H], [-L / 2, dir * H]],
                    uv: dir < 0
                        ? [[tx, ty], [tx + L, ty], [tx + L, ty - H], [tx, ty - H]]
                        : [[tx, ty + W], [tx + L, ty + W], [tx + L, ty + W + H], [tx, ty + W + H]],
                    role: 'wall',
                    children: kids
                };
            };

            return {
                scaleRef: Math.max(L * 1.4, W, H),
                root: {
                    // Inner Tray Base
                    hinge: [-slideOffset * 0.5, 0],
                    axis: [1, 0],
                    angle: 0,
                    poly: [[-L / 2, -W / 2], [L / 2, -W / 2], [L / 2, W / 2], [-L / 2, W / 2]],
                    uv: [[tx, ty], [tx + L, ty], [tx + L, ty + W], [tx, ty + W]],
                    role: 'base',
                    children: [
                        makeEndWall(-1),
                        makeEndWall(1),
                        makeSideWall(-1),
                        makeSideWall(1),
                        // Outer Sleeve wrapping cleanly around the inner tray (+ sleeve glue flap!)
                        {
                            hinge: [slideOffset, 0, -1.5],
                            axis: [1, 0],
                            angle: 0,
                            window: [0.4, 1.0],
                            poly: [[-sL / 2, -sW / 2], [sL / 2, -sW / 2], [sL / 2, sW / 2], [-sL / 2, sW / 2]],
                            uv: [[sx, sy4], [sx + sL, sy4], [sx + sL, sy5], [sx, sy5]],
                            role: 'lid',
                            inset: 0,
                            children: [
                                {
                                    hinge: [0, -sW / 2], axis: [1, 0], angle: -90, window: [0.35, 0.72],
                                    poly: [[-sL / 2, 0], [sL / 2, 0], [sL / 2, -sH], [-sL / 2, -sH]],
                                    uv: [[sx, sy4], [sx + sL, sy4], [sx + sL, sy3], [sx, sy3]],
                                    role: 'lid', inset: 0,
                                    children: [
                                        {
                                            hinge: [0, -sH], axis: [1, 0], angle: -90, window: [0.6, 0.92],
                                            poly: [[-sL / 2, 0], [sL / 2, 0], [sL / 2, -sW], [-sL / 2, -sW]],
                                            uv: [[sx, sy3], [sx + sL, sy3], [sx + sL, sy2], [sx, sy2]],
                                            role: 'lid', inset: 0,
                                            children: [
                                                {
                                                    hinge: [0, -sW], axis: [1, 0], angle: -90, window: [0.70, 0.98],
                                                    poly: [[-sL / 2, 0], [sL / 2, 0], [sL / 2, -sH], [-sL / 2, -sH]],
                                                    uv: [[sx, sy2], [sx + sL, sy2], [sx + sL, sy1], [sx, sy1]],
                                                    role: 'lid', inset: 0,
                                                    children: [
                                                        // Sleeve glue flap folds cleanly inside Sleeve Base
                                                        {
                                                            hinge: [0, -sH], axis: [1, 0], angle: -90, window: [0.76, 1.0],
                                                            poly: [[-sL / 2, 0], [sL / 2, 0], [sL / 2 - gBevel, -gW], [-sL / 2 + gBevel, -gW]],
                                                            role: 'flap', inset: 1.5
                                                        }
                                                    ]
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
            <rect x="28" y="14" width="64" height="34" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.5"/>
            <rect x="16" y="22" width="12" height="18" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-width="1.3"/>
            <rect x="92" y="22" width="12" height="18" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-width="1.3"/>
            <line x1="28" y1="22" x2="92" y2="22" stroke="#3b82f6" stroke-width="1.2" stroke-dasharray="3,2"/>
            <line x1="28" y1="40" x2="92" y2="40" stroke="#3b82f6" stroke-width="1.2" stroke-dasharray="3,2"/>
            <rect x="22" y="58" width="76" height="50" fill="currentColor" fill-opacity="0.10" stroke="currentColor" stroke-width="1.5"/>
            <line x1="22" y1="68" x2="98" y2="68" stroke="#3b82f6" stroke-width="1.2" stroke-dasharray="3,2"/>
            <line x1="22" y1="84" x2="98" y2="84" stroke="#3b82f6" stroke-width="1.2" stroke-dasharray="3,2"/>
            <line x1="22" y1="94" x2="98" y2="94" stroke="#3b82f6" stroke-width="1.2" stroke-dasharray="3,2"/>
            <path d="M98 72 A4 4 0 0 0 98 80" stroke="currentColor" stroke-width="1.4"/>
        </svg>`
    });
})(window);
