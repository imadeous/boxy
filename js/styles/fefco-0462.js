/**
 * FEFCO 0462 — Cut-Corner (Chamfered) Hinged Presentation Box
 * One-piece luxury PR & gift mailer with 45° chamfered corners, diagonal corner facet walls,
 * and an integrated matching chamfered hinged lid with tuck skirts.
 */
(function (global) {
    'use strict';

    const core = global.BoxyCore;
    const f = core.f;

    core.registerStyle({
        id: 'fefco-0462',
        name: 'Cut-Corner Hinged Box',
        shortName: 'FEFCO 0462',
        category: 'Gift & Specialty',
        fefco: 'FEFCO 0462',
        accent: '#9333ea',
        badges: ['Cut Corners', 'PR / Gift Box', 'No Glue'],
        description: 'Distinctive chamfered presentation box (FEFCO 0462) with 45° cut corners, angled facet side walls, and a matching hinged cut-corner lid.',

        defaults: {
            length: 220,
            width: 170,
            height: 60,
            chamfer: 28,
            tuckDepth: 26,
            skirtDepth: 22,
            caliper: 1.5
        },

        presets: [
            { name: 'PR / Influencer Kit', values: { length: 240, width: 180, height: 65, chamfer: 32, tuckDepth: 28, skirtDepth: 24 } },
            { name: 'Luxury Confectionery', values: { length: 190, width: 150, height: 48, chamfer: 26, tuckDepth: 22, skirtDepth: 20 } },
            { name: 'Compact Jewel Box', values: { length: 140, width: 120, height: 42, chamfer: 22, tuckDepth: 18, skirtDepth: 16 } }
        ],

        groups: [
            {
                id: 'dimensions',
                title: 'Box Dimensions',
                params: [
                    { key: 'length', label: 'Overall Length (L)', type: 'length', min: 90, max: 400, step: 1 },
                    { key: 'width', label: 'Overall Width (W)', type: 'length', min: 80, max: 320, step: 1 },
                    { key: 'height', label: 'Wall Height (H)', type: 'length', min: 25, max: 140, step: 1 },
                    { key: 'chamfer', label: '45° Corner Chamfer (C)', type: 'length', min: 10, max: p => Math.floor(Math.min(p.length, p.width) * 0.34), step: 1, hint: 'Size of each 45° cut corner' }
                ]
            },
            {
                id: 'lid',
                title: 'Lid Flaps & Caliper',
                params: [
                    { key: 'tuckDepth', label: 'Front Lid Tuck', type: 'length', min: 12, max: p => Math.min(60, p.height), step: 1 },
                    { key: 'skirtDepth', label: 'Lid Side Skirts', type: 'length', min: 10, max: p => Math.min(50, p.height), step: 1 },
                    { key: 'caliper', label: 'Board Thickness', type: 'length', min: 0.5, max: 3.5, step: 0.5 }
                ]
            }
        ],

        clamp(p) {
            p.length = core.clampNum(p.length, 90, 400);
            p.width = core.clampNum(p.width, 80, 320);
            p.height = core.clampNum(p.height, 25, 140);
            p.chamfer = core.clampNum(p.chamfer, 10, Math.floor(Math.min(p.length, p.width) * 0.34));
            p.tuckDepth = core.clampNum(p.tuckDepth, 12, Math.min(60, p.height));
            p.skirtDepth = core.clampNum(p.skirtDepth, 10, Math.min(50, p.height));
            p.caliper = core.clampNum(p.caliper, 0.5, 3.5);
            return p;
        },

        metrics(p) {
            const g = this.generate(p);
            const baseArea = p.length * p.width - 2 * p.chamfer * p.chamfer;
            return {
                blankW: g.patternW,
                blankH: g.patternH,
                blankAreaM2: (g.patternW * g.patternH) / 1e6,
                volumeL: (baseArea * p.height) / 1e6,
                assembled: `${Math.round(p.length)} × ${Math.round(p.width)} × ${Math.round(p.height)} mm (C=${Math.round(p.chamfer)})`
            };
        },

        generate(raw) {
            const p = this.clamp({ ...raw });
            const L = p.length, W = p.width, H = p.height;
            const C = p.chamfer;
            const diagW = C * Math.SQRT2; // Exact width of each 45° corner facet wall!
            const flatL = L - 2 * C;
            const flatW = W - 2 * C;
            const tuck = p.tuckDepth;
            const skirt = p.skirtDepth;
            const dustLen = Math.min(flatW * 0.42, diagW * 0.9);

            const sideExt = Math.max(H, skirt, diagW + 10);
            const padding = 52;
            const patternW = L + 2 * sideExt;
            const patternH = tuck + W + H + W + H;

            const xL = padding + sideExt;        // Left outer edge of chamfered L×W box
            const xR = xL + L;                   // Right outer edge
            const xCL = xL + C;                  // Left inner chamfer vertex
            const xCR = xR - C;                  // Right inner chamfer vertex

            const y0 = padding;                  // Top of front lid tuck
            const y1 = y0 + tuck;                // Top of lid
            const y2 = y1 + W;                   // Bottom of lid / top of back wall
            const y3 = y2 + H;                   // Top of base
            const y4 = y3 + W;                   // Bottom of base / top of front wall
            const y5 = y4 + H;                   // Bottom of front wall

            const cuts = [];
            const folds = [];
            const panels = [];

            // Helper: 8-sided chamfered octagon path for L×W box from topY to botY
            const chamferRectPath = (topY, botY) =>
                `M ${f(xCL)} ${f(topY)} L ${f(xCR)} ${f(topY)} L ${f(xR)} ${f(topY + C)} L ${f(xR)} ${f(botY - C)} L ${f(xCR)} ${f(botY)} L ${f(xCL)} ${f(botY)} L ${f(xL)} ${f(botY - C)} L ${f(xL)} ${f(topY + C)} Z`;

            // 1) LID FRONT TUCK FLAP (y0..y1, width = flatL)
            const r = Math.min(8, tuck * 0.35);
            const tuckPath =
                `M ${f(xCL)} ${f(y1)} L ${f(xCL)} ${f(y0 + r)} Q ${f(xCL)} ${f(y0)} ${f(xCL + r)} ${f(y0)}` +
                ` L ${f(xCR - r)} ${f(y0)} Q ${f(xCR)} ${f(y0)} ${f(xCR)} ${f(y0 + r)} L ${f(xCR)} ${f(y1)}`;
            cuts.push(tuckPath);
            panels.push(tuckPath + ' Z');
            folds.push(`M ${f(xCL)} ${f(y1)} L ${f(xCR)} ${f(y1)}`);

            // 2) CHAMFERED TOP LID (y1..y2) + Left & Right Side Skirts
            panels.push(chamferRectPath(y1, y2));
            // 4 chamfer edges on lid (cut)
            cuts.push(`M ${f(xCL)} ${f(y1)} L ${f(xL)} ${f(y1 + C)}`);
            cuts.push(`M ${f(xCR)} ${f(y1)} L ${f(xR)} ${f(y1 + C)}`);
            cuts.push(`M ${f(xL)} ${f(y2 - C)} L ${f(xCL)} ${f(y2)}`);
            cuts.push(`M ${f(xR)} ${f(y2 - C)} L ${f(xCR)} ${f(y2)}`);
            // Lid side skirts on straight vertical edges (y1+C .. y2-C)
            const skR = Math.min(6, skirt * 0.3);
            const addLidSkirt = (bx, dir) => {
                const sp =
                    `M ${f(bx)} ${f(y1 + C)} L ${f(bx + dir * (skirt - skR))} ${f(y1 + C)}` +
                    ` Q ${f(bx + dir * skirt)} ${f(y1 + C)} ${f(bx + dir * skirt)} ${f(y1 + C + skR)}` +
                    ` L ${f(bx + dir * skirt)} ${f(y2 - C - skR)}` +
                    ` Q ${f(bx + dir * skirt)} ${f(y2 - C)} ${f(bx + dir * (skirt - skR))} ${f(y2 - C)} L ${f(bx)} ${f(y2 - C)}`;
                cuts.push(sp);
                panels.push(sp + ' Z');
                folds.push(`M ${f(bx)} ${f(y1 + C)} L ${f(bx)} ${f(y2 - C)}`);
            };
            addLidSkirt(xL, -1);
            addLidSkirt(xR, 1);
            folds.push(`M ${f(xCL)} ${f(y2)} L ${f(xCR)} ${f(y2)}`);

            // 3) BACK WALL (y2..y3, width = flatL) + Two 45° Corner Facet Walls (width = diagW) + Corner Tabs
            const addWallWithFacets = (ty, by, isBottom) => {
                panels.push(`M ${f(xCL)} ${f(ty)} L ${f(xCR)} ${f(ty)} L ${f(xCR)} ${f(by)} L ${f(xCL)} ${f(by)} Z`);
                folds.push(`M ${f(xCL)} ${f(ty)} L ${f(xCL)} ${f(by)}`);
                folds.push(`M ${f(xCR)} ${f(ty)} L ${f(xCR)} ${f(by)}`);

                // Left & right 45° diagonal corner facet walls + short locking dust tab
                const addFacet = (bx, dir) => {
                    const fx = bx + dir * diagW;
                    const tx = fx + dir * dustLen;
                    const tap = Math.min(8, H * 0.16);
                    folds.push(`M ${f(fx)} ${f(ty)} L ${f(fx)} ${f(by)}`);
                    const fp = `M ${f(bx)} ${f(ty)} L ${f(fx)} ${f(ty)} L ${f(tx)} ${f(ty + tap)} L ${f(tx)} ${f(by - tap)} L ${f(fx)} ${f(by)} L ${f(bx)} ${f(by)}`;
                    cuts.push(fp);
                    panels.push(fp + ' Z');
                };
                addFacet(xCL, -1);
                addFacet(xCR, 1);
                if (isBottom) {
                    cuts.push(`M ${f(xCL)} ${f(by)} L ${f(xCR)} ${f(by)}`);
                }
            };
            addWallWithFacets(y2, y3, false);
            folds.push(`M ${f(xCL)} ${f(y3)} L ${f(xCR)} ${f(y3)}`);

            // 4) CHAMFERED BASE (y3..y4) + Left & Right Side Walls (height H, length flatW)
            panels.push(chamferRectPath(y3, y4));
            // 4 diagonal chamfer edges on base are cut edges (meet the 45° facet walls from front & back!)
            cuts.push(`M ${f(xCL)} ${f(y3)} L ${f(xL)} ${f(y3 + C)}`);
            cuts.push(`M ${f(xCR)} ${f(y3)} L ${f(xR)} ${f(y3 + C)}`);
            cuts.push(`M ${f(xL)} ${f(y4 - C)} L ${f(xCL)} ${f(y4)}`);
            cuts.push(`M ${f(xR)} ${f(y4 - C)} L ${f(xCR)} ${f(y4)}`);

            const addBaseSide = (bx, dir) => {
                const ox = bx + dir * H;
                const sp = `M ${f(bx)} ${f(y3 + C)} L ${f(ox)} ${f(y3 + C)} L ${f(ox)} ${f(y4 - C)} L ${f(bx)} ${f(y4 - C)}`;
                cuts.push(sp);
                panels.push(sp + ' Z');
                folds.push(`M ${f(bx)} ${f(y3 + C)} L ${f(bx)} ${f(y4 - C)}`);
            };
            addBaseSide(xL, -1);
            addBaseSide(xR, 1);
            folds.push(`M ${f(xCL)} ${f(y4)} L ${f(xCR)} ${f(y4)}`);

            // 5) FRONT WALL (y4..y5) + Two 45° Corner Facet Walls
            addWallWithFacets(y4, y5, true);

            const faces = [
                { id: 'top-lid', name: 'Chamfered Top Lid', x: xL, y: y1, w: L, h: W, clipPath: chamferRectPath(y1, y2) },
                { id: 'base', name: 'Chamfered Base', x: xL, y: y3, w: L, h: W, clipPath: chamferRectPath(y3, y4) },
                { id: 'front-wall', name: 'Front Wall', x: xCL, y: y4, w: flatL, h: H },
                { id: 'back-wall', name: 'Back Wall', x: xCL, y: y2, w: flatL, h: H },
                { id: 'left-side', name: 'Left Side Wall', x: xL - H, y: y3 + C, w: H, h: flatW },
                { id: 'right-side', name: 'Right Side Wall', x: xR, y: y3 + C, w: H, h: flatW }
            ];

            const labels = [
                { x: xL + L / 2, y: y1 + W / 2, text: 'CUT-CORNER LID', sub: `${Math.round(L)}×${Math.round(W)}` },
                { x: xL + L / 2, y: y2 + H / 2, text: 'BACK WALL', sub: `${Math.round(flatL)}×${Math.round(H)}` },
                { x: xL + L / 2, y: y3 + W / 2, text: 'BASE', sub: `${Math.round(L)}×${Math.round(W)}` },
                { x: xL + L / 2, y: y4 + H / 2, text: 'FRONT WALL', sub: `${Math.round(flatL)}×${Math.round(H)}` },
                { x: xL - H / 2, y: y3 + W / 2, text: 'SIDE', rotate: -90 },
                { x: xR + H / 2, y: y3 + W / 2, text: 'SIDE', rotate: 90 }
            ];

            const dimensions = [
                { x1: xL, y1: y0 - 10, x2: xR, y2: y0 - 10, valueMm: L, label: `L = ${Math.round(L)}mm`, offset: -8 },
                { x1: xR + H + 12, y1: y3, x2: xR + H + 12, y2: y4, valueMm: W, label: `W = ${Math.round(W)}mm`, vertical: true, offset: 11 },
                { x1: xCL - diagW - dustLen - 10, y1: y4, x2: xCL - diagW - dustLen - 10, y2: y5, valueMm: H, label: `H = ${Math.round(H)}mm`, vertical: true, offset: -11, rotate: -90 }
            ];

            return { patternW, patternH, padding, cuts, folds, panels, faces, labels, dimensions };
        },

        build3D(raw) {
            const p = this.clamp({ ...raw });
            const L = p.length, W = p.width, H = p.height, C = p.chamfer;
            const diagW = C * Math.SQRT2;
            const flatL = L - 2 * C;
            const flatW = W - 2 * C;
            const tuck = p.tuckDepth, skirt = p.skirtDepth;
            const dustLen = Math.min(flatW * 0.42, diagW * 0.9);
            const tap = Math.min(8, H * 0.16);

            const sideExt = Math.max(H, skirt, diagW + 10);
            const pad = 52;
            const xL = pad + sideExt, xR = xL + L, xCL = xL + C, xCR = xR - C;
            const y0 = pad, y1 = y0 + tuck, y2 = y1 + W, y3 = y2 + H, y4 = y3 + W, y5 = y4 + H;

            // 8-vertex chamfered base polygon centered on origin
            const basePoly = [
                [-L / 2 + C, -W / 2], [L / 2 - C, -W / 2],
                [L / 2, -W / 2 + C], [L / 2, W / 2 - C],
                [L / 2 - C, W / 2], [-L / 2 + C, W / 2],
                [-L / 2, W / 2 - C], [-L / 2, -W / 2 + C]
            ];
            const baseUV = [
                [xCL, y3], [xCR, y3], [xR, y3 + C], [xR, y4 - C],
                [xCR, y4], [xCL, y4], [xL, y4 - C], [xL, y3 + C]
            ];
            // 8-vertex chamfered lid polygon hinged at y = 0 (extending toward -Y from 0 to -W)
            const lidPoly = [
                [-L / 2 + C, 0], [L / 2 - C, 0],
                [L / 2, -C], [L / 2, -W + C],
                [L / 2 - C, -W], [-L / 2 + C, -W],
                [-L / 2, -W + C], [-L / 2, -C]
            ];
            const lidUV = [
                [xCL, y2], [xCR, y2], [xR, y2 - C], [xR, y1 + C],
                [xCR, y1], [xCL, y1], [xL, y1 + C], [xL, y2 - C]
            ];

            const makeFacetChain = (dir, ySign) => ({
                hinge: [dir * flatL / 2, 0],
                axis: [0, 1],
                angle: -dir * 45,
                window: [0.18, 0.48],
                poly: [[0, 0], [dir * diagW, 0], [dir * diagW, ySign * H], [0, ySign * H]],
                role: 'wall',
                children: [
                    {
                        hinge: [dir * diagW, 0], axis: [0, 1], angle: -dir * 45, window: [0.3, 0.62],
                        poly: [[0, 0], [dir * dustLen, ySign * tap], [dir * dustLen, ySign * (H - tap)], [0, ySign * H]],
                        role: 'flap', inset: 2.2
                    }
                ]
            });

            return {
                scaleRef: Math.max(L, W, H),
                root: {
                    hinge: [0, 0], axis: [1, 0], angle: 0,
                    poly: basePoly, uv: baseUV, role: 'base',
                    children: [
                        // Front Wall (+Y) + 45° front corner facets
                        {
                            hinge: [0, W / 2], axis: [1, 0], angle: 90, window: [0.0, 0.36],
                            poly: [[-flatL / 2, 0], [flatL / 2, 0], [flatL / 2, H], [-flatL / 2, H]],
                            uv: [[xCL, y4], [xCR, y4], [xCR, y5], [xCL, y5]],
                            role: 'wall',
                            children: [makeFacetChain(-1, 1), makeFacetChain(1, 1)]
                        },
                        // Back Wall (-Y) + 45° back corner facets -> Chamfered Top Lid
                        {
                            hinge: [0, -W / 2], axis: [1, 0], angle: -90, window: [0.0, 0.36],
                            poly: [[-flatL / 2, 0], [flatL / 2, 0], [flatL / 2, -H], [-flatL / 2, -H]],
                            uv: [[xCL, y3], [xCR, y3], [xCR, y2], [xCL, y2]],
                            role: 'wall',
                            children: [
                                makeFacetChain(-1, -1),
                                makeFacetChain(1, -1),
                                {
                                    hinge: [0, -H], axis: [1, 0], angle: -90, window: [0.58, 0.90],
                                    poly: lidPoly, uv: lidUV, role: 'lid',
                                    children: [
                                        { hinge: [-L / 2, 0], axis: [0, 1], angle: 91, window: [0.64, 0.94], poly: [[0, -C], [-skirt, -C - 4], [-skirt, -W + C + 4], [0, -W + C]], role: 'flap' },
                                        { hinge: [L / 2, 0], axis: [0, 1], angle: -91, window: [0.64, 0.94], poly: [[0, -C], [skirt, -C - 4], [skirt, -W + C + 4], [0, -W + C]], role: 'flap' },
                                        {
                                            hinge: [0, -W], axis: [1, 0], angle: -92, window: [0.76, 1.0],
                                            poly: [[-flatL / 2 + 2, 0], [flatL / 2 - 2, 0], [flatL / 2 - 6, -tuck], [-flatL / 2 + 6, -tuck]],
                                            role: 'flap', inset: 2.2
                                        }
                                    ]
                                }
                            ]
                        },
                        // Left & Right Side Walls
                        {
                            hinge: [-L / 2, 0], axis: [0, 1], angle: 90, window: [0.34, 0.65],
                            poly: [[0, -flatW / 2], [-H, -flatW / 2], [-H, flatW / 2], [0, flatW / 2]],
                            uv: [[xL, y3 + C], [xL - H, y3 + C], [xL - H, y4 - C], [xL, y4 - C]],
                            role: 'wall'
                        },
                        {
                            hinge: [L / 2, 0], axis: [0, 1], angle: -90, window: [0.34, 0.65],
                            poly: [[0, -flatW / 2], [H, -flatW / 2], [H, flatW / 2], [0, flatW / 2]],
                            uv: [[xR, y3 + C], [xR + H, y3 + C], [xR + H, y4 - C], [xR, y4 - C]],
                            role: 'wall'
                        }
                    ]
                }
            };
        },

        thumbnailSVG: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="42" y="8" width="36" height="9" rx="2" fill="currentColor" fill-opacity="0.09" stroke="currentColor" stroke-width="1.3"/>
            <polygon points="42,17 78,17 88,27 88,39 78,49 42,49 32,39 32,27" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="1.4"/>
            <rect x="42" y="49" width="36" height="14" fill="currentColor" fill-opacity="0.10" stroke="currentColor" stroke-width="1.3"/>
            <polygon points="42,63 78,63 88,73 88,87 78,97 42,97 32,87 32,73" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="1.4"/>
            <rect x="42" y="97" width="36" height="14" fill="currentColor" fill-opacity="0.10" stroke="currentColor" stroke-width="1.3"/>
            <rect x="18" y="73" width="14" height="14" fill="currentColor" fill-opacity="0.11" stroke="currentColor" stroke-width="1.3"/>
            <rect x="88" y="73" width="14" height="14" fill="currentColor" fill-opacity="0.11" stroke="currentColor" stroke-width="1.3"/>
            <rect x="26" y="49" width="16" height="14" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-width="1.2"/>
            <rect x="78" y="49" width="16" height="14" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-width="1.2"/>
            <rect x="26" y="97" width="16" height="14" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-width="1.2"/>
            <rect x="78" y="97" width="16" height="14" fill="currentColor" fill-opacity="0.08" stroke="currentColor" stroke-width="1.2"/>
            <line x1="42" y1="49" x2="78" y2="49" stroke="#3b82f6" stroke-width="1.1" stroke-dasharray="3,2"/>
            <line x1="42" y1="63" x2="78" y2="63" stroke="#3b82f6" stroke-width="1.1" stroke-dasharray="3,2"/>
            <line x1="42" y1="97" x2="78" y2="97" stroke="#3b82f6" stroke-width="1.1" stroke-dasharray="3,2"/>
        </svg>`
    });
})(window);
