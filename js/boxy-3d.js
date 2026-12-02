/**
 * Boxy 3D Fold Preview Engine
 * Zero-dependency HTML5 Canvas 3D renderer for hierarchical parametric folding trees.
 * Features staggered fold animation (0% Flat -> 100% Assembled), physical inward board
 * clearance for tucked flaps, 3D plane-side occlusion sorting (so tucked flaps never
 * bleed through outer walls), touch & mouse orbit + zoom, lighting, and board finishes.
 */
(function (global) {
    'use strict';

    const MATERIALS = {
        kraft: {
            name: 'Kraft Board',
            outer: [204, 162, 114],
            inner: [176, 134, 88],
            edge: 'rgba(110, 72, 34, 0.55)',
            wireframe: false
        },
        white: {
            name: 'Matte White',
            outer: [246, 248, 252],
            inner: [222, 228, 238],
            edge: 'rgba(100, 116, 139, 0.45)',
            wireframe: false
        },
        charcoal: {
            name: 'Matte Black',
            outer: [52, 56, 66],
            inner: [78, 84, 98],
            edge: 'rgba(148, 163, 184, 0.45)',
            wireframe: false
        },
        sage: {
            name: 'Sage Carton',
            outer: [148, 188, 166],
            inner: [216, 232, 222],
            edge: 'rgba(52, 92, 72, 0.45)',
            wireframe: false
        },
        wireframe: {
            name: 'CAD Blueprint',
            outer: [59, 130, 246],
            inner: [99, 102, 241],
            edge: 'rgba(59, 130, 246, 0.92)',
            wireframe: true
        }
    };

    // Layer priority for coplanar tie-breaking (higher renders on top)
    const ROLE_PRIORITY = {
        inner: 0,
        flap: 1,
        base: 2,
        wall: 3,
        lid: 4
    };

    // Default physical inward offset along local +Z (mm) when folded
    const DEFAULT_ROLE_INSET = {
        inner: 3.4,
        flap: 2.2,
        base: 0.0,
        wall: 0.0,
        lid: -0.7
    };

    function matIdentity() {
        return [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
    }

    function matMul(a, b) {
        const out = new Array(16);
        for (let r = 0; r < 4; r++) {
            for (let c = 0; c < 4; c++) {
                out[c * 4 + r] =
                    a[0 * 4 + r] * b[c * 4 + 0] +
                    a[1 * 4 + r] * b[c * 4 + 1] +
                    a[2 * 4 + r] * b[c * 4 + 2] +
                    a[3 * 4 + r] * b[c * 4 + 3];
            }
        }
        return out;
    }

    function matTranslate(tx, ty, tz) {
        return [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, tx, ty, tz, 1];
    }

    function matRotateAxis(ax, ay, az, rad) {
        const len = Math.hypot(ax, ay, az) || 1;
        const x = ax / len, y = ay / len, z = az / len;
        const c = Math.cos(rad), s = Math.sin(rad), t = 1 - c;
        return [
            t * x * x + c, t * x * y + s * z, t * x * z - s * y, 0,
            t * x * y - s * z, t * y * y + c, t * y * z + s * x, 0,
            t * x * z + s * y, t * y * z - s * x, t * z * z + c, 0,
            0, 0, 0, 1
        ];
    }

    function transformPt(m, x, y, z) {
        return [
            m[0] * x + m[4] * y + m[8] * z + m[12],
            m[1] * x + m[5] * y + m[9] * z + m[13],
            m[2] * x + m[6] * y + m[10] * z + m[14]
        ];
    }

    function smoothStep(t) {
        const c = Math.max(0, Math.min(1, t));
        return c * c * (3 - 2 * c);
    }

    /**
     * Exact 3D Plane-Side Topological Sort (Painter's Algorithm without centroid inversion bugs).
     * Ensures interior tucked flaps & inner walls are strictly drawn BEHIND exterior walls
     * when viewed from outside, and cleanly visible when looking inside an open box.
     */
    function sortFacesByOcclusion(faces) {
        const n = faces.length;
        if (n <= 1) return faces;

        const eps = 0.15;
        const adj = Array.from({ length: n }, () => []);
        const indeg = new Int32Array(n);

        for (let i = 0; i < n; i++) {
            const a = faces[i];
            for (let j = i + 1; j < n; j++) {
                const b = faces[j];

                // Fast 2D screen bounding-box rejection
                if (a.maxSx < b.minSx || b.maxSx < a.minSx || a.maxSy < b.minSy || b.maxSy < a.minSy) {
                    continue;
                }

                // Test vertices of A against B's camera-facing plane
                let minA = Infinity, maxA = -Infinity;
                const bp = b.p0, bn = b.camNormal;
                for (let k = 0; k < a.pPts.length; k++) {
                    const p = a.pPts[k];
                    const d = (p.vx - bp[0]) * bn[0] + (p.vy - bp[1]) * bn[1] + (p.vz - bp[2]) * bn[2];
                    if (d < minA) minA = d;
                    if (d > maxA) maxA = d;
                }

                let order = 0; // -1 => A before B, +1 => B before A
                if (maxA <= eps && minA < -eps) {
                    order = -1; // All of A is strictly behind B's plane
                } else if (minA >= -eps && maxA > eps) {
                    order = 1;  // All of A is strictly in front of B's plane
                } else {
                    // Test vertices of B against A's camera-facing plane
                    let minB = Infinity, maxB = -Infinity;
                    const ap = a.p0, an = a.camNormal;
                    for (let k = 0; k < b.pPts.length; k++) {
                        const p = b.pPts[k];
                        const d = (p.vx - ap[0]) * an[0] + (p.vy - ap[1]) * an[1] + (p.vz - ap[2]) * an[2];
                        if (d < minB) minB = d;
                        if (d > maxB) maxB = d;
                    }

                    if (maxB <= eps && minB < -eps) {
                        order = 1;  // All of B is strictly behind A's plane
                    } else if (minB >= -eps && maxB > eps) {
                        order = -1; // All of B is strictly in front of A's plane
                    } else if (Math.abs(minA) <= eps && Math.abs(maxA) <= eps) {
                        // Coplanar faces: outer shell role beats inner flaps
                        if (a.priority !== b.priority) {
                            order = a.priority < b.priority ? -1 : 1;
                        }
                    }
                }

                if (order === -1) {
                    adj[i].push(j);
                    indeg[j]++;
                } else if (order === 1) {
                    adj[j].push(i);
                    indeg[i]++;
                }
            }
        }

        // Kahn's topological sort with farthest-depth priority & graceful cycle breaking
        const used = new Uint8Array(n);
        const result = [];

        for (let step = 0; step < n; step++) {
            let best = -1;
            let bestDepth = -Infinity;

            // Prefer ready nodes (indeg === 0) with largest average depth
            for (let i = 0; i < n; i++) {
                if (!used[i] && indeg[i] === 0 && faces[i].avgDepth > bestDepth) {
                    bestDepth = faces[i].avgDepth;
                    best = i;
                }
            }

            // Break any rare cyclic overlap by drawing interior flaps/inner walls before outer shell faces
            if (best === -1) {
                let bestPrio = Infinity;
                let bestIn = Infinity;
                for (let i = 0; i < n; i++) {
                    if (used[i]) continue;
                    const p = faces[i].priority;
                    if (p < bestPrio || (p === bestPrio && (indeg[i] < bestIn || (indeg[i] === bestIn && faces[i].avgDepth > bestDepth)))) {
                        bestPrio = p;
                        bestIn = indeg[i];
                        bestDepth = faces[i].avgDepth;
                        best = i;
                    }
                }
            }

            used[best] = 1;
            result.push(faces[best]);
            const outs = adj[best];
            for (let k = 0; k < outs.length; k++) {
                indeg[outs[k]]--;
            }
        }

        return result;
    }

    class Boxy3DRenderer {
        constructor(canvas) {
            this.canvas = canvas;
            this.ctx = canvas.getContext('2d');
            this.yaw = -0.62;
            this.pitch = 0.56;
            this.zoom = 1.0;
            this.foldT = 0.85;
            this.material = 'kraft';
            this.darkMode = false;
            this.model = null;
            this.artworkTex = { outside: null, inside: null };

            this._dragging = false;
            this._lastX = 0;
            this._lastY = 0;
            this._pinchDist = 0;
            this._bindEvents();
        }

        _bindEvents() {
            const c = this.canvas;
            c.style.touchAction = 'none';

            c.addEventListener('pointerdown', (e) => {
                if (e.pointerType === 'mouse' && e.button !== 0) return;
                this._dragging = true;
                this._lastX = e.clientX;
                this._lastY = e.clientY;
                c.setPointerCapture(e.pointerId);
            });

            c.addEventListener('pointermove', (e) => {
                if (!this._dragging) return;
                const dx = e.clientX - this._lastX;
                const dy = e.clientY - this._lastY;
                this._lastX = e.clientX;
                this._lastY = e.clientY;
                this.yaw += dx * 0.0085;
                this.pitch = Math.max(-1.45, Math.min(1.45, this.pitch + dy * 0.0085));
                this.render();
            });

            const endDrag = () => { this._dragging = false; };
            c.addEventListener('pointerup', endDrag);
            c.addEventListener('pointercancel', endDrag);

            c.addEventListener('wheel', (e) => {
                e.preventDefault();
                const factor = e.deltaY < 0 ? 1.08 : 0.92;
                this.zoom = Math.max(0.4, Math.min(2.6, this.zoom * factor));
                this.render();
            }, { passive: false });

            c.addEventListener('touchstart', (e) => {
                if (e.touches.length === 2) {
                    this._dragging = false;
                    this._pinchDist = Math.hypot(
                        e.touches[0].clientX - e.touches[1].clientX,
                        e.touches[0].clientY - e.touches[1].clientY
                    );
                }
            }, { passive: true });

            c.addEventListener('touchmove', (e) => {
                if (e.touches.length === 2) {
                    const dist = Math.hypot(
                        e.touches[0].clientX - e.touches[1].clientX,
                        e.touches[0].clientY - e.touches[1].clientY
                    );
                    if (this._pinchDist > 0) {
                        const scale = dist / this._pinchDist;
                        this.zoom = Math.max(0.4, Math.min(2.6, this.zoom * scale));
                        this.render();
                    }
                    this._pinchDist = dist;
                }
            }, { passive: true });
        }

        setModel(model) {
            this.model = model;
            this.render();
        }

        setFold(t) {
            this.foldT = Math.max(0, Math.min(1, Number(t)));
            this.render();
        }

        setMaterial(matId) {
            this.material = MATERIALS[matId] ? matId : 'kraft';
            this.render();
        }

        setDarkMode(isDark) {
            this.darkMode = !!isDark;
            this.render();
        }

        setArtworkTexture(tex) {
            if (!tex) {
                this.artworkTex = { outside: null, inside: null };
            } else if ('outside' in tex || 'inside' in tex) {
                this.artworkTex = {
                    outside: tex.outside || null,
                    inside: tex.inside || null
                };
            } else {
                // Backward compatibility: single texture object maps to exterior ('outside') side
                this.artworkTex = { outside: tex, inside: null };
            }
            this.render();
        }

        resetCamera() {
            this.yaw = -0.62;
            this.pitch = 0.56;
            this.zoom = 1.0;
            this.render();
        }

        _collectFaces(node, parentMat, faces) {
            const [hx, hy, hz = 0] = node.hinge || [0, 0, 0];
            const axis = Array.isArray(node.axis) ? node.axis : (node.axis === 'y' ? [0, 1] : [1, 0]);
            const win = node.window || [0, 1];
            const span = Math.max(0.001, win[1] - win[0]);
            const localT = smoothStep((this.foldT - win[0]) / span);
            const deg = (node.angle || 0) * localT;
            const rad = (deg * Math.PI) / 180;

            let m = matMul(parentMat, matTranslate(hx, hy, hz * localT));
            if (Math.abs(rad) > 1e-5) {
                m = matMul(m, matRotateAxis(axis[0], axis[1], 0, rad));
            }

            if (Array.isArray(node.poly) && node.poly.length >= 3) {
                const role = node.role || 'wall';
                // Physical inward board offset along local +Z so tucked flaps sit cleanly INSIDE outer walls
                const baseInset = node.inset !== undefined ? node.inset : (DEFAULT_ROLE_INSET[role] ?? 0);
                const zOff = baseInset * this.foldT;
                const pts = node.poly.map(([px, py]) => transformPt(m, px, py, zOff));
                // Local +Z points into the box interior on every style; -localZ is the true exterior sheet normal
                const outerN = [-m[8], -m[9], -m[10]];
                faces.push({
                    pts,
                    outerN,
                    uv: Array.isArray(node.uv) && node.uv.length === node.poly.length ? node.uv : null,
                    role,
                    priority: node.priority !== undefined ? node.priority : (ROLE_PRIORITY[role] ?? 2)
                });
            }

            if (Array.isArray(node.children)) {
                node.children.forEach(ch => this._collectFaces(ch, m, faces));
            }
        }

        _buildProjectedFaces(cssW, cssH) {
            if (!this.model || !this.model.root) return null;

            const rawFaces = [];
            this._collectFaces(this.model.root, matIdentity(), rawFaces);
            if (!rawFaces.length) return null;

            let minX = Infinity, maxX = -Infinity;
            let minY = Infinity, maxY = -Infinity;
            let minZ = Infinity, maxZ = -Infinity;
            rawFaces.forEach(face => {
                face.pts.forEach(([x, y, z]) => {
                    if (x < minX) minX = x; if (x > maxX) maxX = x;
                    if (y < minY) minY = y; if (y > maxY) maxY = y;
                    if (z < minZ) minZ = z; if (z > maxZ) maxZ = z;
                });
            });

            const cx = (minX + maxX) / 2;
            const cy = (minY + maxY) / 2;
            const cz = (minZ + maxZ) / 2;
            const maxSpan = Math.max(maxX - minX, maxY - minY, maxZ - minZ, this.model.scaleRef || 100);

            const cosY = Math.cos(this.yaw), sinY = Math.sin(this.yaw);
            const cosP = Math.cos(this.pitch), sinP = Math.sin(this.pitch);
            const fov = Math.min(cssW, cssH) * 0.76 * this.zoom;
            const camDist = maxSpan * 2.25;

            const project = (pt) => {
                const x0 = pt[0] - cx;
                const y0 = pt[1] - cy;
                const z0 = pt[2] - cz;

                const x1 = x0 * cosY - y0 * sinY;
                const y1 = x0 * sinY + y0 * cosY;
                const z1 = z0;

                const x2 = x1;
                const y2 = y1 * sinP - z1 * cosP;
                const z2 = y1 * cosP + z1 * sinP;

                const depth = camDist + z2;
                const persp = fov / Math.max(40, depth);
                return {
                    sx: cssW / 2 + x2 * persp,
                    sy: cssH / 2 + y2 * persp,
                    depth,
                    vx: x2,
                    vy: y2,
                    vz: z2
                };
            };

            const lightDir = [0.42, -0.58, -0.69];

            const projectedFaces = rawFaces.map(face => {
                const pPts = face.pts.map(project);
                let avgDepth = 0;
                let minSx = Infinity, maxSx = -Infinity, minSy = Infinity, maxSy = -Infinity;
                let sumX = 0, sumY = 0, sumZ = 0;

                for (let i = 0; i < pPts.length; i++) {
                    const p = pPts[i];
                    avgDepth += p.depth;
                    sumX += p.vx; sumY += p.vy; sumZ += p.vz;
                    if (p.sx < minSx) minSx = p.sx;
                    if (p.sx > maxSx) maxSx = p.sx;
                    if (p.sy < minSy) minSy = p.sy;
                    if (p.sy > maxSy) maxSy = p.sy;
                }
                const invN = 1 / pPts.length;
                avgDepth *= invN;
                const p0 = [sumX * invN, sumY * invN, sumZ * invN];

                // Compute view-space face normal
                const a = pPts[0], b = pPts[1], c = pPts[2];
                const ux = b.vx - a.vx, uy = b.vy - a.vy, uz = b.vz - a.vz;
                const vx = c.vx - a.vx, vy = c.vy - a.vy, vz = c.vz - a.vz;
                let nx = uy * vz - uz * vy;
                let ny = uz * vx - ux * vz;
                let nz = ux * vy - uy * vx;
                const nLen = Math.hypot(nx, ny, nz) || 1;
                nx /= nLen; ny /= nLen; nz /= nLen;

                // Orient normal toward the perspective camera at (0, 0, -camDist)
                const toCamX = -p0[0];
                const toCamY = -p0[1];
                const toCamZ = -camDist - p0[2];
                const dotCam = nx * toCamX + ny * toCamY + nz * toCamZ;
                if (dotCam <= 0) {
                    nx = -nx; ny = -ny; nz = -nz;
                }

                // True physical sheet side (Outside vs Inside) from transformed -localZ normal
                let isOutside = dotCam > 0;
                if (face.outerN) {
                    const ox1 = face.outerN[0] * cosY - face.outerN[1] * sinY;
                    const oy1 = face.outerN[0] * sinY + face.outerN[1] * cosY;
                    const oz1 = face.outerN[2];
                    const ox2 = ox1;
                    const oy2 = oy1 * sinP - oz1 * cosP;
                    const oz2 = oy1 * cosP + oz1 * sinP;
                    isOutside = (ox2 * toCamX + oy2 * toCamY + oz2 * toCamZ) > 0;
                }

                const ndotl = Math.max(0, nx * lightDir[0] + ny * lightDir[1] + nz * lightDir[2]);
                const shade = 0.62 + 0.38 * ndotl;

                return {
                    pPts,
                    uv: face.uv || null,
                    avgDepth,
                    p0,
                    camNormal: [nx, ny, nz],
                    minSx, maxSx, minSy, maxSy,
                    isFront: isOutside,
                    isOutside,
                    shade,
                    role: face.role,
                    priority: face.priority
                };
            });

            const sortedFaces = sortFacesByOcclusion(projectedFaces);

            return {
                sortedFaces,
                shadowCenter: project([cx, cy, minZ - 4]),
                shadowSpan: Math.max(maxX - minX, maxY - minY),
                fov
            };
        }

        render() {
            const canvas = this.canvas;
            const ctx = this.ctx;
            if (!canvas || !ctx) return;

            const rect = canvas.getBoundingClientRect();
            const cssW = Math.max(200, Math.floor(rect.width));
            const cssH = Math.max(200, Math.floor(rect.height));
            const dpr = Math.min(window.devicePixelRatio || 1, 2);

            if (canvas.width !== cssW * dpr || canvas.height !== cssH * dpr) {
                canvas.width = cssW * dpr;
                canvas.height = cssH * dpr;
            }

            ctx.save();
            ctx.scale(dpr, dpr);

            const grad = ctx.createRadialGradient(
                cssW * 0.5, cssH * 0.42, 20,
                cssW * 0.5, cssH * 0.5, Math.max(cssW, cssH) * 0.72
            );
            if (this.darkMode) {
                grad.addColorStop(0, '#1e293b');
                grad.addColorStop(1, '#0b1120');
            } else {
                grad.addColorStop(0, '#ffffff');
                grad.addColorStop(1, '#e2e8f0');
            }
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, cssW, cssH);

            const scene = this._buildProjectedFaces(cssW, cssH);
            if (!scene) {
                ctx.restore();
                return;
            }

            // Ground shadow ellipse
            const shadowRadX = (scene.shadowSpan * 0.48 * scene.fov) / Math.max(60, scene.shadowCenter.depth);
            const shadowRadY = shadowRadX * Math.max(0.22, Math.abs(Math.sin(this.pitch)) * 0.65);
            ctx.save();
            ctx.beginPath();
            ctx.ellipse(scene.shadowCenter.sx, scene.shadowCenter.sy + 14, Math.max(12, shadowRadX), Math.max(6, shadowRadY), 0, 0, Math.PI * 2);
            ctx.fillStyle = this.darkMode ? 'rgba(2, 6, 23, 0.42)' : 'rgba(15, 23, 42, 0.10)';
            ctx.fill();
            ctx.restore();

            const mat = MATERIALS[this.material] || MATERIALS.kraft;
            const texMap = this.artworkTex || { outside: null, inside: null };

            // Helper: draw one textured triangle using exact 2D affine mapping
            const drawTexturedTri = (imgCanvas, x0, y0, x1, y1, x2, y2, u0, v0, u1, v1, u2, v2) => {
                const du1 = u1 - u0, dv1 = v1 - v0;
                const du2 = u2 - u0, dv2 = v2 - v0;
                const det = du1 * dv2 - du2 * dv1;
                if (Math.abs(det) < 1e-4) return;
                const invDet = 1 / det;
                const a = ((x1 - x0) * dv2 - (x2 - x0) * dv1) * invDet;
                const c = (du1 * (x2 - x0) - du2 * (x1 - x0)) * invDet;
                const e = x0 - a * u0 - c * v0;
                const b = ((y1 - y0) * dv2 - (y2 - y0) * dv1) * invDet;
                const d = (du1 * (y2 - y0) - du2 * (y1 - y0)) * invDet;
                const f = y0 - b * u0 - d * v0;

                // Slight centroid expansion (0.4px) prevents subpixel anti-alias seams inside quads
                const cx = (x0 + x1 + x2) / 3;
                const cy = (y0 + y1 + y2) / 3;
                const pad = (x, y) => {
                    const dx = x - cx, dy = y - cy;
                    const l = Math.hypot(dx, dy) || 1;
                    return [x + (dx / l) * 0.4, y + (dy / l) * 0.4];
                };
                const [px0, py0] = pad(x0, y0);
                const [px1, py1] = pad(x1, y1);
                const [px2, py2] = pad(x2, y2);

                ctx.save();
                ctx.beginPath();
                ctx.moveTo(px0, py0);
                ctx.lineTo(px1, py1);
                ctx.lineTo(px2, py2);
                ctx.closePath();
                ctx.clip();
                ctx.transform(a, b, c, d, e, f);
                ctx.drawImage(imgCanvas, 0, 0);
                ctx.restore();
            };

            scene.sortedFaces.forEach(pf => {
                ctx.beginPath();
                pf.pPts.forEach((pt, idx) => {
                    if (idx === 0) ctx.moveTo(pt.sx, pt.sy);
                    else ctx.lineTo(pt.sx, pt.sy);
                });
                ctx.closePath();

                if (mat.wireframe) {
                    const base = pf.isOutside ? mat.outer : mat.inner;
                    ctx.fillStyle = `rgba(${base[0]}, ${base[1]}, ${base[2]}, ${pf.isOutside ? 0.14 : 0.08})`;
                    ctx.fill();
                    ctx.strokeStyle = mat.edge;
                    ctx.lineWidth = 1.25;
                    ctx.stroke();
                } else {
                    const baseRgb = pf.isOutside ? mat.outer : mat.inner;
                    const roleBoost = pf.role === 'lid' ? 1.03 : (pf.role === 'flap' ? 0.94 : 1.0);
                    const r = Math.min(255, Math.round(baseRgb[0] * pf.shade * roleBoost));
                    const g = Math.min(255, Math.round(baseRgb[1] * pf.shade * roleBoost));
                    const b = Math.min(255, Math.round(baseRgb[2] * pf.shade * roleBoost));
                    ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
                    ctx.fill();

                    // Map layered mockup artwork ONLY onto the matching sheet side (Outside vs Inside)
                    const activeTex = pf.isOutside ? texMap.outside : texMap.inside;
                    if (activeTex && activeTex.canvas && pf.uv && pf.pPts.length >= 3) {
                        const sxScale = activeTex.pxW / activeTex.totalW;
                        const syScale = activeTex.pxH / activeTex.totalH;
                        const mapU = pf.isOutside
                            ? (u => u * sxScale)
                            : (u => (activeTex.totalW - u) * sxScale);
                        const p0 = pf.pPts[0];
                        const uv0 = pf.uv[0];
                        for (let k = 1; k < pf.pPts.length - 1; k++) {
                            const p1 = pf.pPts[k], p2 = pf.pPts[k + 1];
                            const uv1 = pf.uv[k], uv2 = pf.uv[k + 1];
                            drawTexturedTri(
                                activeTex.canvas,
                                p0.sx, p0.sy, p1.sx, p1.sy, p2.sx, p2.sy,
                                mapU(uv0[0]), uv0[1] * syScale,
                                mapU(uv1[0]), uv1[1] * syScale,
                                mapU(uv2[0]), uv2[1] * syScale
                            );
                        }
                        // Subtle lighting shade overlay so printed artwork responds to 3D lighting
                        const shadowAlpha = Math.max(0, (1 - pf.shade) * 0.42);
                        if (shadowAlpha > 0.01) {
                            ctx.beginPath();
                            pf.pPts.forEach((pt, idx) => {
                                if (idx === 0) ctx.moveTo(pt.sx, pt.sy);
                                else ctx.lineTo(pt.sx, pt.sy);
                            });
                            ctx.closePath();
                            ctx.fillStyle = `rgba(15, 23, 42, ${shadowAlpha.toFixed(3)})`;
                            ctx.fill();
                        }
                    }

                    // Re-stroke crisp panel edge on top
                    ctx.beginPath();
                    pf.pPts.forEach((pt, idx) => {
                        if (idx === 0) ctx.moveTo(pt.sx, pt.sy);
                        else ctx.lineTo(pt.sx, pt.sy);
                    });
                    ctx.closePath();
                    ctx.strokeStyle = mat.edge;
                    ctx.lineWidth = 1.0;
                    ctx.lineJoin = 'round';
                    ctx.stroke();
                }
            });

            ctx.restore();
        }
    }

    global.Boxy3D = {
        MATERIALS,
        Boxy3DRenderer
    };
})(window);
