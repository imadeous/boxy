/**
 * Style 5: Pillow Box
 * Curved lenticular gift & jewelry box with smooth opposing Bezier arc closures,
 * glue tab, and ergonomic thumb notch.
 */
(function (global) {
    'use strict';

    const core = global.BoxyCore;
    const f = core.f;

    core.registerStyle({
        id: 'pillow-box',
        name: 'Pillow Box',
        shortName: 'Pillow Box',
        category: 'Gift & Specialty',
        fefco: 'Specialty Curved',
        accent: '#db2777',
        badges: ['Curved Arcs', 'Gift Ready', 'Minimal'],
        description: 'Elegant curved pillow packaging for jewelry, gift cards, apparel accessories, and favors. Uses precision symmetric arc creases.',

        defaults: {
            width: 90,
            length: 130,
            arcDepth: 22,
            glueFlap: 14,
            thumbNotch: true,
            thumbRadius: 9
        },

        presets: [
            { name: 'Gift Card', values: { width: 70, length: 105, arcDepth: 16, glueFlap: 12, thumbRadius: 7 } },
            { name: 'Jewelry Pouch', values: { width: 90, length: 130, arcDepth: 22, glueFlap: 14, thumbRadius: 9 } },
            { name: 'Scarf / Apparel', values: { width: 150, length: 220, arcDepth: 34, glueFlap: 18, thumbRadius: 12 } }
        ],

        groups: [
            {
                id: 'dimensions',
                title: 'Pillow Dimensions',
                params: [
                    { key: 'width', label: 'Flat Width (W)', type: 'length', min: 40, max: 220, step: 1, hint: 'Width of each curved face' },
                    { key: 'length', label: 'Body Length (L)', type: 'length', min: 55, max: 320, step: 1, hint: 'Tip-to-tip pillow length' },
                    { key: 'arcDepth', label: 'End Arc Depth', type: 'length', min: 8, max: p => Math.min(55, Math.floor(p.width * 0.45)), step: 1, hint: 'Controls pillow thickness/puffiness' }
                ]
            },
            {
                id: 'details',
                title: 'Tab & Thumb Notch',
                params: [
                    { key: 'glueFlap', label: 'Glue Flap Width', type: 'length', min: 8, max: 28, step: 1 },
                    { key: 'thumbNotch', label: 'Include Thumb Notch', type: 'toggle' },
                    { key: 'thumbRadius', label: 'Notch Radius', type: 'length', min: 4, max: p => Math.min(18, Math.floor(p.width / 5)), step: 1, visibleIf: p => p.thumbNotch }
                ]
            }
        ],

        clamp(p) {
            p.width = core.clampNum(p.width, 40, 220);
            p.length = core.clampNum(p.length, 55, 320);
            p.arcDepth = core.clampNum(p.arcDepth, 8, Math.min(55, Math.floor(p.width * 0.45), Math.floor(p.length * 0.35)));
            p.glueFlap = core.clampNum(p.glueFlap, 8, 28);
            p.thumbNotch = Boolean(p.thumbNotch);
            p.thumbRadius = core.clampNum(p.thumbRadius, 4, Math.min(18, Math.floor(p.width / 5)));
            return p;
        },

        metrics(p) {
            const g = this.generate(p);
            // Approximate elliptical cylinder volume
            const thickness = p.arcDepth * 1.35;
            const volL = (Math.PI * (p.width / 2) * (thickness / 2) * (p.length - p.arcDepth)) / 1e6;
            return {
                blankW: g.patternW,
                blankH: g.patternH,
                blankAreaM2: (g.patternW * g.patternH) / 1e6,
                volumeL: Math.max(0.01, volL),
                assembled: `${Math.round(p.width)} × ${Math.round(p.length)} × ~${Math.round(thickness)} mm`
            };
        },

        generate(raw) {
            const p = this.clamp({ ...raw });
            const W = p.width;
            const L = p.length;
            const A = p.arcDepth;
            const gW = p.glueFlap;
            const notchR = p.thumbNotch ? p.thumbRadius : 0;

            const padding = 50;
            const patternW = gW + 2 * W;
            const patternH = L + 2 * A;

            const x0 = padding;
            const x1 = x0 + gW;      // Left edge of Front Face
            const x2 = x1 + W;       // Center fold between Front & Back Face
            const x3 = x2 + W;       // Right edge of Back Face

            const yTop = padding + A; // Top corner line
            const yBot = yTop + L;    // Bottom corner line

            // Quadratic Bezier control offset so peak height equals A (peak of quad Bezier is at 0.5 * ctrlY)
            const ctrl = A * 2;
            const bevel = Math.min(12, gW * 0.8);

            const cuts = [];
            const folds = [];
            const panels = [];

            // Glue flap (left of x1)
            const gluePath = `M ${f(x1)} ${f(yTop)} L ${f(x0)} ${f(yTop + bevel)} L ${f(x0)} ${f(yBot - bevel)} L ${f(x1)} ${f(yBot)}`;
            cuts.push(gluePath);
            panels.push(gluePath + ' Z');

            // Main vertical folds & right cut edge
            folds.push(`M ${f(x1)} ${f(yTop)} L ${f(x1)} ${f(yBot)}`);
            folds.push(`M ${f(x2)} ${f(yTop)} L ${f(x2)} ${f(yBot)}`);
            cuts.push(`M ${f(x3)} ${f(yTop)} L ${f(x3)} ${f(yBot)}`);

            // Panel 1 (Front) top & bottom outer convex cut curves
            const p1MidX = x1 + W / 2;
            const p2MidX = x2 + W / 2;

            // Top convex cut curve on Panel 1 (with optional thumb notch at apex)
            if (notchR > 0) {
                // Split convex arc into left half -> semicircular thumb notch -> right half
                // Approximate point near apex
                const apexY = yTop - A;
                cuts.push(`M ${f(x1)} ${f(yTop)} Q ${f(x1 + W * 0.25)} ${f(yTop - A)} ${f(p1MidX - notchR)} ${f(apexY)}`);
                cuts.push(`M ${f(p1MidX - notchR)} ${f(apexY)} A ${f(notchR)} ${f(notchR)} 0 0 0 ${f(p1MidX + notchR)} ${f(apexY)}`);
                cuts.push(`M ${f(p1MidX + notchR)} ${f(apexY)} Q ${f(x2 - W * 0.25)} ${f(yTop - A)} ${f(x2)} ${f(yTop)}`);
            } else {
                cuts.push(`M ${f(x1)} ${f(yTop)} Q ${f(p1MidX)} ${f(yTop - ctrl)} ${f(x2)} ${f(yTop)}`);
            }
            // Panel 2 top convex cut curve
            cuts.push(`M ${f(x2)} ${f(yTop)} Q ${f(p2MidX)} ${f(yTop - ctrl)} ${f(x3)} ${f(yTop)}`);

            // Panel 1 & 2 bottom convex cut curves
            cuts.push(`M ${f(x1)} ${f(yBot)} Q ${f(p1MidX)} ${f(yBot + ctrl)} ${f(x2)} ${f(yBot)}`);
            cuts.push(`M ${f(x2)} ${f(yBot)} Q ${f(p2MidX)} ${f(yBot + ctrl)} ${f(x3)} ${f(yBot)}`);

            // Inner concave fold arcs (create the signature pillow crease!)
            folds.push(`M ${f(x1)} ${f(yTop)} Q ${f(p1MidX)} ${f(yTop + ctrl)} ${f(x2)} ${f(yTop)}`);
            folds.push(`M ${f(x2)} ${f(yTop)} Q ${f(p2MidX)} ${f(yTop + ctrl)} ${f(x3)} ${f(yTop)}`);
            folds.push(`M ${f(x1)} ${f(yBot)} Q ${f(p1MidX)} ${f(yBot - ctrl)} ${f(x2)} ${f(yBot)}`);
            folds.push(`M ${f(x2)} ${f(yBot)} Q ${f(p2MidX)} ${f(yBot - ctrl)} ${f(x3)} ${f(yBot)}`);

            // Silhouette fill for main body
            panels.push(
                `M ${f(x1)} ${f(yTop)}` +
                ` Q ${f(p1MidX)} ${f(yTop - ctrl)} ${f(x2)} ${f(yTop)}` +
                ` Q ${f(p2MidX)} ${f(yTop - ctrl)} ${f(x3)} ${f(yTop)}` +
                ` L ${f(x3)} ${f(yBot)}` +
                ` Q ${f(p2MidX)} ${f(yBot + ctrl)} ${f(x2)} ${f(yBot)}` +
                ` Q ${f(p1MidX)} ${f(yBot + ctrl)} ${f(x1)} ${f(yBot)} Z`
            );

            const labels = [
                { x: x0 + gW / 2, y: yTop + L / 2, text: 'glue', rotate: -90 },
                { x: p1MidX, y: yTop + L / 2, text: 'FRONT FACE', sub: `${Math.round(W)}×${Math.round(L)}` },
                { x: p2MidX, y: yTop + L / 2, text: 'BACK FACE', sub: `${Math.round(W)}×${Math.round(L)}` }
            ];

            const dimensions = [
                { x1: x1, y1: yTop - A - 10, x2: x2, y2: yTop - A - 10, valueMm: W, label: `W = ${Math.round(W)}mm`, offset: -8 },
                { x1: x3 + 12, y1: yTop, x2: x3 + 12, y2: yBot, valueMm: L, label: `L = ${Math.round(L)}mm`, vertical: true, offset: 11 }
            ];

            const faces = [
                { id: 'front', name: 'Front Face', x: x1, y: yTop, w: W, h: L },
                { id: 'back', name: 'Back Face', x: x2, y: yTop, w: W, h: L }
            ];

            return { patternW, patternH, padding, cuts, folds, panels, faces, labels, dimensions };
        },

        // Exact multi-strip 3D lenticular pillow with left glue flap and all 4 crescent end flaps
        build3D(raw) {
            const p = this.clamp({ ...raw });
            const W = p.width, L = p.length, A = p.arcDepth;
            const gW = p.glueFlap;
            const bevel = Math.min(12, gW * 0.8);
            const strips = 6;
            const sw = W / strips;
            const halfArcDeg = Math.min(34, Math.max(14, (A / W) * 105));
            const stepDeg = (halfArcDeg * 2) / (strips - 1);
            const seamFoldDeg = -(180 - halfArcDeg * 2);
            const flapH = Math.min(A * 0.48, W * 0.18);

            const pad = 50;
            const uvX1 = pad + gW, uvX2 = uvX1 + W;
            const uvYTop = pad + A, uvYBot = uvYTop + L;

            // Build top shell (Back Face, 6 strips) + its 2 crescent end flaps on the middle strip
            let topNode = null;
            for (let i = strips - 1; i >= 0; i--) {
                const frac = (i + 0.5) / strips;
                const arch = Math.sin(frac * Math.PI) * A * 0.32;
                const yT = -L / 2 - arch;
                const yB = L / 2 + arch;
                const u0 = uvX2 + i * sw, u1 = u0 + sw;
                const kids = topNode ? [topNode] : [];
                if (i === Math.floor(strips / 2)) {
                    // Back face top & bottom crescent flaps fold cleanly into the pillow mouth
                    kids.push({
                        hinge: [0, yT], axis: [1, 0], angle: -96, window: [0.70, 1.0],
                        poly: [[-W * 0.28, 0], [W * 0.28, 0], [W * 0.16, -flapH], [-W * 0.16, -flapH]], role: 'flap', inset: 2.0
                    });
                    kids.push({
                        hinge: [0, yB], axis: [1, 0], angle: 96, window: [0.70, 1.0],
                        poly: [[-W * 0.28, 0], [W * 0.28, 0], [W * 0.16, flapH], [-W * 0.16, flapH]], role: 'flap', inset: 2.0
                    });
                }
                const cur = {
                    hinge: [sw, 0],
                    axis: [0, 1],
                    angle: i === 0 ? seamFoldDeg : -stepDeg,
                    window: i === 0 ? [0.0, 0.72] : [0.22, 0.92],
                    poly: [[0, yT], [sw, yT], [sw, yB], [0, yB]],
                    uv: [[u0, uvYTop - arch], [u1, uvYTop - arch], [u1, uvYBot + arch], [u0, uvYBot + arch]],
                    role: 'lid',
                    inset: 0,
                    children: kids
                };
                topNode = cur;
            }

            // Build bottom shell (Front Face, 6 strips) + its 2 crescent end flaps on the middle strip
            let botNode = topNode;
            for (let i = strips - 1; i >= 0; i--) {
                const frac = (i + 0.5) / strips;
                const arch = Math.sin(frac * Math.PI) * A * 0.32;
                const yT = -L / 2 - arch;
                const yB = L / 2 + arch;
                const u0 = uvX1 + i * sw, u1 = u0 + sw;
                const kids = botNode ? [botNode] : [];
                if (i === Math.floor(strips / 2)) {
                    kids.push({
                        hinge: [0, yT], axis: [1, 0], angle: -96, window: [0.62, 0.94],
                        poly: [[-W * 0.28, 0], [W * 0.28, 0], [W * 0.16, -flapH], [-W * 0.16, -flapH]], role: 'flap', inset: 3.0
                    });
                    kids.push({
                        hinge: [0, yB], axis: [1, 0], angle: 96, window: [0.62, 0.94],
                        poly: [[-W * 0.28, 0], [W * 0.28, 0], [W * 0.16, flapH], [-W * 0.16, flapH]], role: 'flap', inset: 3.0
                    });
                }
                botNode = {
                    hinge: i === 0 ? [-W / 2, 0] : [sw, 0],
                    axis: [0, 1],
                    angle: i === 0 ? halfArcDeg : -stepDeg,
                    window: [0.22, 0.92],
                    poly: [[0, yT], [sw, yT], [sw, yB], [0, yB]],
                    uv: [[u0, uvYTop - arch], [u1, uvYTop - arch], [u1, uvYBot + arch], [u0, uvYBot + arch]],
                    role: 'base',
                    children: kids
                };
            }

            // Left glue flap attached to left seam (-W/2), folds inward behind the top shell
            const glueNode = {
                hinge: [-W / 2, 0],
                axis: [0, 1],
                angle: 180 - halfArcDeg,
                window: [0.15, 0.78],
                poly: [[0, -L / 2], [-gW, -L / 2 + bevel], [-gW, L / 2 - bevel], [0, L / 2]],
                role: 'flap',
                inset: -2.2
            };

            return {
                scaleRef: Math.max(W * 1.4, L),
                root: {
                    hinge: [0, 0],
                    axis: [1, 0],
                    angle: 0,
                    poly: [[-W / 2 - 0.5, -L / 2], [-W / 2 + 0.5, -L / 2], [-W / 2 + 0.5, L / 2], [-W / 2 - 0.5, L / 2]],
                    role: 'wall',
                    children: [glueNode, botNode]
                }
            };
        },

        thumbnailSVG: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 34 L20 28 L20 92 L12 86 Z" fill="currentColor" fill-opacity="0.06" stroke="currentColor" stroke-width="1.3"/>
            <path d="M20 28 Q42 8 64 28 Q86 8 108 28 L108 92 Q86 112 64 92 Q42 112 20 92 Z" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.5"/>
            <path d="M20 28 Q42 46 64 28 Q86 46 108 28" stroke="#3b82f6" stroke-width="1.3" stroke-dasharray="3,2"/>
            <path d="M20 92 Q42 74 64 92 Q86 74 108 92" stroke="#3b82f6" stroke-width="1.3" stroke-dasharray="3,2"/>
            <line x1="20" y1="28" x2="20" y2="92" stroke="#3b82f6" stroke-width="1.2" stroke-dasharray="3,2"/>
            <line x1="64" y1="28" x2="64" y2="92" stroke="#3b82f6" stroke-width="1.2" stroke-dasharray="3,2"/>
        </svg>`
    });
})(window);
