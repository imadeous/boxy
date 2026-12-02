/**
 * Boxy Layered Mockup & Artwork Engine
 * Supports stackable, reorderable packaging mockup layers:
 * - Full Offset Design (full-sheet JPG/JPEG/PNG or brand color fill, clipped to dieline)
 * - On-Face Design (JPG/JPEG/PNG graphic placed & clipped onto any named box face)
 * - Shipping Label Placement Mockup (4x6", 4x4", 100x70mm, 75x50mm thermal label + barcode)
 * - Textbox (multi-line typography with fonts, colors, badges, rotation)
 * - Packaging Stamps & Badges (Fragile, This Side Up, Keep Dry, Recyclable, EAN Barcode, QR)
 * - Brand Color Block / Accent Band
 */
(function (global) {
    'use strict';

    const LAYER_TYPES = [
        { id: 'full-offset', name: 'Full Offset Design', short: 'Full Offset', desc: 'Full-sheet artwork or brand fill across entire dieline' },
        { id: 'on-face', name: 'On-Face Design', short: 'On-Face', desc: 'Place JPG/PNG logo or graphic onto a specific box face' },
        { id: 'shipping-label', name: 'Shipping Label', short: 'Ship Label', desc: 'Standard 4×6" / 4×4" thermal shipping label mockup' },
        { id: 'textbox', name: 'Textbox', short: 'Textbox', desc: 'Custom headline, product name, or copy on any face' },
        { id: 'badge', name: 'Packaging Stamp', short: 'Stamp / Icon', desc: 'Fragile, This Side Up, Recycle, Barcode, or QR' },
        { id: 'color-band', name: 'Color Block / Band', short: 'Color Block', desc: 'Solid color panel or accent stripe for brand styling' }
    ];

    const SHIPPING_PRESETS = [
        { id: '4x6', name: '4×6" (102×152mm)', w: 102, h: 152 },
        { id: '4x4', name: '4×4" (102×102mm)', w: 102, h: 102 },
        { id: '100x70', name: '100×70 mm', w: 100, h: 70 },
        { id: '75x50', name: '75×50 mm (Compact)', w: 75, h: 50 }
    ];

    const BADGE_TYPES = [
        { id: 'fragile', name: 'Fragile (Glass)' },
        { id: 'this-side-up', name: 'This Side Up' },
        { id: 'keep-dry', name: 'Keep Dry' },
        { id: 'recycle', name: 'Recyclable' },
        { id: 'barcode', name: 'Retail Barcode' },
        { id: 'qr', name: 'QR Code' }
    ];

    const SHEET_SIDES = [
        { id: 'outside', name: 'Outside', short: 'OUT', desc: 'Exterior print side of the box' },
        { id: 'inside', name: 'Inside', short: 'IN', desc: 'Interior side (inner lid, tray, or display header)' },
        { id: 'both', name: 'Both Sides', short: 'BOTH', desc: 'Duplex print on outside & inside' }
    ];

    const FONT_FAMILIES = [
        { value: "'Plus Jakarta Sans', Arial, sans-serif", label: 'Sans (Modern)' },
        { value: "Georgia, 'Times New Roman', serif", label: 'Serif (Luxury)' },
        { value: "'JetBrains Mono', 'Courier New', monospace", label: 'Mono (Technical)' },
        { value: "Impact, 'Arial Black', sans-serif", label: 'Display (Bold)' }
    ];

    let _seq = 1;

    function escapeXml(str) {
        return String(str ?? '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function f(n) {
        return Number(n || 0).toFixed(2).replace(/\.00$/, '');
    }

    function layerMatchesSide(layer, side = 'outside') {
        if (!layer || !layer.visible) return false;
        const ls = layer.side || 'outside';
        if (side === 'all') return true;
        return ls === side || ls === 'both';
    }

    /**
     * Create a new mockup layer with sensible packaging defaults for the current box faces
     */
    function createLayer(type, faces = [], defaultSide = 'outside') {
        const defaultFaceId = (faces && faces.length) ? faces[0].id : 'sheet';
        const side = (defaultSide === 'inside' || defaultSide === 'both') ? defaultSide : 'outside';
        const id = 'lyr_' + Date.now().toString(36) + '_' + (_seq++);

        switch (type) {
            case 'full-offset':
                return {
                    id,
                    type: 'full-offset',
                    name: 'Full Offset Design',
                    visible: true,
                    side,
                    bgColor: '#f5efe6',
                    useBgColor: true,
                    imageDataUrl: '',
                    imageName: '',
                    imgW: 0,
                    imgH: 0,
                    fitMode: 'cover', // 'cover' | 'contain' | 'stretch'
                    scale: 100,
                    offsetX: 0,
                    offsetY: 0,
                    rotation: 0,
                    opacity: 100
                };

            case 'on-face':
                return {
                    id,
                    type: 'on-face',
                    name: 'On-Face Design',
                    visible: true,
                    side,
                    faceId: defaultFaceId,
                    clipToFace: true,
                    imageDataUrl: '',
                    imageName: '',
                    imgW: 0,
                    imgH: 0,
                    widthPct: 68,
                    offsetX: 0,
                    offsetY: 0,
                    rotation: 0,
                    opacity: 100
                };

            case 'shipping-label':
                return {
                    id,
                    type: 'shipping-label',
                    name: 'Shipping Label',
                    visible: true,
                    side,
                    faceId: defaultFaceId,
                    clipToFace: true,
                    sizePreset: '75x50',
                    labelW: 75,
                    labelH: 50,
                    carrier: 'PRIORITY EXPRESS',
                    fromText: 'BOXY STUDIO · 100 PACKAGING WAY',
                    toText: 'JANE DOE\n42 DESIGN BLVD, SUITE 8\nSAN FRANCISCO, CA 94107',
                    tracking: '9400 1118 9956 2048 7312 44',
                    scale: 100,
                    offsetX: 0,
                    offsetY: 0,
                    rotation: 0,
                    opacity: 100
                };

            case 'textbox':
                return {
                    id,
                    type: 'textbox',
                    name: 'Textbox',
                    visible: true,
                    side,
                    faceId: defaultFaceId,
                    clipToFace: true,
                    text: 'CRAFTED WITH CARE\nHANDMADE COLLECTION',
                    fontSize: 8,
                    fontFamily: FONT_FAMILIES[0].value,
                    fontWeight: '700',
                    color: '#0f172a',
                    bgEnabled: false,
                    bgColor: '#ffffff',
                    align: 'center',
                    offsetX: 0,
                    offsetY: 0,
                    rotation: 0,
                    opacity: 100
                };

            case 'badge':
                return {
                    id,
                    type: 'badge',
                    name: 'Packaging Stamp',
                    visible: true,
                    side,
                    faceId: defaultFaceId,
                    clipToFace: true,
                    badgeType: 'fragile',
                    size: 22,
                    color: '#1e293b',
                    sku: '8 901234 567892',
                    qrText: 'https://boxy.design',
                    qrBg: true,
                    offsetX: 0,
                    offsetY: 0,
                    rotation: 0,
                    opacity: 90
                };

            case 'color-band':
            default:
                return {
                    id,
                    type: 'color-band',
                    name: 'Color Block',
                    visible: true,
                    side,
                    faceId: defaultFaceId,
                    clipToFace: true,
                    color: '#4f46e5',
                    widthPct: 100,
                    heightPct: 35,
                    cornerRadius: 0,
                    offsetX: 0,
                    offsetY: 0,
                    rotation: 0,
                    opacity: 100
                };
        }
    }

    /**
     * Resolve the target coordinate box for a layer (either a named face or the entire blank).
     * When isInside is true, mirrors face x-coordinates to match the flipped back side of the sheet.
     */
    function resolveTargetBox(layer, geom, isInside = false) {
        const pad = geom.padding ?? 50;
        const totalW = geom.patternW + pad * 2;
        const faces = geom.faces || [];
        if (layer.faceId && layer.faceId !== 'sheet') {
            const match = faces.find(fc => fc.id === layer.faceId);
            if (match) {
                return {
                    ...match,
                    x: isInside ? (totalW - (match.x + match.w)) : match.x,
                    isFace: true
                };
            }
        }
        return {
            id: 'sheet',
            name: 'Full Blank',
            x: pad,
            y: pad,
            w: geom.patternW,
            h: geom.patternH,
            isFace: false
        };
    }

    /**
     * Render deterministic crisp Code-128 style vector barcode bars
     */
    function renderBarcodeSVG(x, y, w, h, seedStr, color = '#0f172a') {
        let out = '';
        const str = String(seedStr || 'BOXY2026');
        const bars = 46;
        const unitW = w / (bars * 1.45);
        let curX = x;
        for (let i = 0; i < bars; i++) {
            const ch = str.charCodeAt(i % str.length);
            const hash = ((ch * 31 + i * 17) % 7);
            const bw = (i === 0 || i === 1 || i === bars - 1 || i === bars - 2)
                ? unitW * 1.2
                : unitW * (hash < 2 ? 1.8 : hash < 5 ? 0.95 : 0.6);
            if (curX + bw <= x + w) {
                out += `<rect x="${f(curX)}" y="${f(y)}" width="${f(bw)}" height="${f(h)}" fill="${color}"/>`;
            }
            curX += bw + unitW * (hash % 2 === 0 ? 0.75 : 1.15);
            if (curX >= x + w) break;
        }
        return out;
    }

    /**
     * Render Shipping Label vector SVG centered at (0, 0) in local layer space
     */
    function renderShippingLabelSVG(layer) {
        const w = Math.max(25, Number(layer.labelW) || 75);
        const h = Math.max(20, Number(layer.labelH) || 50);
        const x0 = -w / 2;
        const y0 = -h / 2;
        const m = Math.min(w, h) * 0.045;
        const isTall = h >= w;
        const headerH = isTall ? h * 0.16 : h * 0.22;
        const barcodeH = isTall ? h * 0.22 : h * 0.24;
        const fsTitle = Math.max(2.6, Math.min(w, h) * 0.075);
        const fsBody = Math.max(2.0, Math.min(w, h) * 0.048);
        const fsTiny = Math.max(1.7, Math.min(w, h) * 0.036);

        let svg = '';
        // Paper label background + subtle drop border
        svg += `<rect x="${f(x0)}" y="${f(y0)}" width="${f(w)}" height="${f(h)}" rx="${f(m * 0.6)}" fill="#ffffff" stroke="#0f172a" stroke-width="${f(Math.max(0.35, m * 0.16))}"/>`;

        // Top Priority Header Bar
        svg += `<rect x="${f(x0)}" y="${f(y0)}" width="${f(w)}" height="${f(headerH)}" rx="${f(m * 0.5)}" fill="#0f172a"/>`;
        svg += `<rect x="${f(x0)}" y="${f(y0 + headerH * 0.5)}" width="${f(w)}" height="${f(headerH * 0.5)}" fill="#0f172a"/>`;
        svg += `<text x="${f(x0 + m * 1.2)}" y="${f(y0 + headerH * 0.62)}" fill="#ffffff" font-family="'Plus Jakarta Sans', Arial, sans-serif" font-weight="800" font-size="${f(fsTitle)}">${escapeXml(layer.carrier || 'PRIORITY')}</text>`;
        svg += `<rect x="${f(x0 + w - headerH * 0.9)}" y="${f(y0 + m * 0.55)}" width="${f(headerH * 0.72)}" height="${f(headerH - m * 1.1)}" rx="0.6" fill="#ffffff"/>`;
        svg += `<text x="${f(x0 + w - headerH * 0.54)}" y="${f(y0 + headerH * 0.63)}" fill="#0f172a" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-weight="800" font-size="${f(fsTitle * 0.9)}">P</text>`;

        // FROM strip
        const fromY = y0 + headerH + m * 1.25;
        svg += `<text x="${f(x0 + m)}" y="${f(fromY)}" fill="#64748b" font-family="'JetBrains Mono', monospace" font-weight="700" font-size="${f(fsTiny)}">FROM: ${escapeXml(layer.fromText || '')}</text>`;
        svg += `<line x1="${f(x0 + m)}" y1="${f(fromY + m * 0.55)}" x2="${f(x0 + w - m)}" y2="${f(fromY + m * 0.55)}" stroke="#cbd5e1" stroke-width="0.35"/>`;

        // SHIP TO block (multi-line)
        const toStartY = fromY + m * 1.45;
        svg += `<text x="${f(x0 + m)}" y="${f(toStartY)}" fill="#64748b" font-family="'Plus Jakarta Sans', Arial, sans-serif" font-weight="700" font-size="${f(fsTiny)}">SHIP TO:</text>`;
        const toLines = String(layer.toText || '').split('\n').slice(0, 4);
        toLines.forEach((line, idx) => {
            svg += `<text x="${f(x0 + m)}" y="${f(toStartY + (idx + 1) * (fsBody * 1.32))}" fill="#0f172a" font-family="'Plus Jakarta Sans', Arial, sans-serif" font-weight="${idx === 0 ? '800' : '600'}" font-size="${f(idx === 0 ? fsBody * 1.15 : fsBody)}">${escapeXml(line)}</text>`;
        });

        // Bottom Barcode Zone
        const barTopY = y0 + h - barcodeH - m * 1.75;
        svg += `<line x1="${f(x0)}" y1="${f(barTopY - m * 0.5)}" x2="${f(x0 + w)}" y2="${f(barTopY - m * 0.5)}" stroke="#0f172a" stroke-width="0.5"/>`;
        svg += renderBarcodeSVG(x0 + m * 1.2, barTopY, w - m * 2.4, barcodeH, layer.tracking || '9400111899', '#0f172a');
        svg += `<text x="0" y="${f(y0 + h - m * 0.55)}" fill="#0f172a" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-weight="700" font-size="${f(fsTiny * 1.05)}">${escapeXml(layer.tracking || '')}</text>`;

        return svg;
    }

    /**
     * Render Packaging Stamp / Badge vector SVG centered at (0, 0)
     */
    function renderBadgeSVG(layer) {
        const s = Math.max(8, Number(layer.size) || 22);
        const c = layer.color || '#1e293b';
        const half = s / 2;
        const sw = Math.max(0.45, s * 0.045);

        switch (layer.badgeType) {
            case 'fragile':
                return `<g stroke="${c}" fill="none" stroke-width="${f(sw)}" stroke-linecap="round" stroke-linejoin="round">
                    <rect x="${f(-half)}" y="${f(-half)}" width="${f(s)}" height="${f(s)}" rx="${f(s * 0.08)}"/>
                    <path d="M ${f(-s * 0.18)} ${f(-s * 0.34)} L ${f(s * 0.18)} ${f(-s * 0.34)} L ${f(s * 0.14)} ${f(-s * 0.02)} Q 0 ${f(s * 0.1)} ${f(-s * 0.14)} ${f(-s * 0.02)} Z"/>
                    <path d="M 0 ${f(-s * 0.34)} L ${f(-s * 0.04)} ${f(-s * 0.22)} L ${f(s * 0.05)} ${f(-s * 0.16)}"/>
                    <line x1="0" y1="${f(s * 0.06)}" x2="0" y2="${f(s * 0.24)}"/>
                    <line x1="${f(-s * 0.14)}" y1="${f(s * 0.24)}" x2="${f(s * 0.14)}" y2="${f(s * 0.24)}"/>
                    <text x="0" y="${f(s * 0.40)}" fill="${c}" stroke="none" text-anchor="middle" font-family="'Plus Jakarta Sans', Arial, sans-serif" font-weight="800" font-size="${f(s * 0.14)}">FRAGILE</text>
                </g>`;

            case 'this-side-up':
                return `<g stroke="${c}" fill="${c}" stroke-width="${f(sw)}" stroke-linecap="round" stroke-linejoin="round">
                    <rect x="${f(-half)}" y="${f(-half)}" width="${f(s)}" height="${f(s)}" rx="${f(s * 0.08)}" fill="none"/>
                    <line x1="${f(-s * 0.18)}" y1="${f(s * 0.18)}" x2="${f(-s * 0.18)}" y2="${f(-s * 0.22)}"/>
                    <polygon points="${f(-s * 0.18)},${f(-s * 0.34)} ${f(-s * 0.28)},${f(-s * 0.16)} ${f(-s * 0.08)},${f(-s * 0.16)}" stroke="none"/>
                    <line x1="${f(s * 0.18)}" y1="${f(s * 0.18)}" x2="${f(s * 0.18)}" y2="${f(-s * 0.22)}"/>
                    <polygon points="${f(s * 0.18)},${f(-s * 0.34)} ${f(s * 0.08)},${f(-s * 0.16)} ${f(s * 0.28)},${f(-s * 0.16)}" stroke="none"/>
                    <line x1="${f(-s * 0.34)}" y1="${f(s * 0.28)}" x2="${f(s * 0.34)}" y2="${f(s * 0.28)}" stroke-width="${f(sw * 1.4)}"/>
                </g>`;

            case 'keep-dry':
                return `<g stroke="${c}" fill="none" stroke-width="${f(sw)}" stroke-linecap="round" stroke-linejoin="round">
                    <rect x="${f(-half)}" y="${f(-half)}" width="${f(s)}" height="${f(s)}" rx="${f(s * 0.08)}"/>
                    <path d="M ${f(-s * 0.32)} ${f(s * 0.02)} A ${f(s * 0.32)} ${f(s * 0.26)} 0 0 1 ${f(s * 0.32)} ${f(s * 0.02)} Z"/>
                    <path d="M 0 ${f(s * 0.02)} L 0 ${f(s * 0.26)} A ${f(s * 0.07)} ${f(s * 0.07)} 0 0 1 ${f(-s * 0.14)} ${f(s * 0.26)}"/>
                    <line x1="${f(-s * 0.2)}" y1="${f(-s * 0.34)}" x2="${f(-s * 0.2)}" y2="${f(-s * 0.24)}"/>
                    <line x1="0" y1="${f(-s * 0.36)}" x2="0" y2="${f(-s * 0.26)}"/>
                    <line x1="${f(s * 0.2)}" y1="${f(-s * 0.34)}" x2="${f(s * 0.2)}" y2="${f(-s * 0.24)}"/>
                </g>`;

            case 'recycle':
                return `<g stroke="${c}" fill="none" stroke-width="${f(sw)}" stroke-linecap="round" stroke-linejoin="round">
                    <circle cx="0" cy="0" r="${f(half * 0.92)}"/>
                    <path d="M ${f(-s * 0.18)} ${f(-s * 0.14)} L 0 ${f(-s * 0.30)} L ${f(s * 0.18)} ${f(-s * 0.14)}"/>
                    <path d="M ${f(s * 0.24)} ${f(s * 0.02)} L ${f(s * 0.14)} ${f(s * 0.22)} L ${f(-s * 0.06)} ${f(s * 0.22)}"/>
                    <path d="M ${f(-s * 0.14)} ${f(s * 0.22)} L ${f(-s * 0.26)} ${f(s * 0.04)} L ${f(-s * 0.16)} ${f(-s * 0.12)}"/>
                    <text x="0" y="${f(s * 0.05)}" fill="${c}" stroke="none" text-anchor="middle" font-family="'Plus Jakarta Sans', Arial, sans-serif" font-weight="800" font-size="${f(s * 0.15)}">ECO</text>
                </g>`;

            case 'barcode': {
                const bw = s * 1.65;
                const bh = s * 0.85;
                return `<g>
                    <rect x="${f(-bw / 2)}" y="${f(-bh / 2)}" width="${f(bw)}" height="${f(bh)}" rx="1" fill="#ffffff" fill-opacity="0.92"/>
                    ${renderBarcodeSVG(-bw * 0.44, -bh * 0.38, bw * 0.88, bh * 0.56, layer.sku || '8901234567892', c)}
                    <text x="0" y="${f(bh * 0.38)}" fill="${c}" text-anchor="middle" font-family="'JetBrains Mono', monospace" font-weight="700" font-size="${f(bh * 0.19)}">${escapeXml(layer.sku || '8 901234 567892')}</text>
                </g>`;
            }

            case 'qr': {
                const payload = String(layer.qrText || '').trim() || 'https://boxy.design';
                const showBg = layer.qrBg !== false;
                let matrix = null;

                // Generate a real, phone-scannable ISO/IEC 18004 QR code via qrcode-generator
                if (typeof global.qrcode === 'function') {
                    try {
                        const qr = global.qrcode(0, 'M');
                        qr.addData(payload);
                        qr.make();
                        const count = qr.getModuleCount();
                        matrix = [];
                        for (let r = 0; r < count; r++) {
                            const row = [];
                            for (let col = 0; col < count; col++) {
                                row.push(qr.isDark(r, col));
                            }
                            matrix.push(row);
                        }
                    } catch (e) {
                        matrix = null;
                    }
                }

                // Deterministic text-seeded fallback if offline / running headless without CDN
                if (!matrix) {
                    const cells = 21;
                    let seed = 2166136261;
                    for (let i = 0; i < payload.length; i++) {
                        seed ^= payload.charCodeAt(i);
                        seed = Math.imul(seed, 16777619) >>> 0;
                    }
                    const isFinder = (r, col) =>
                        (r < 7 && col < 7) || (r < 7 && col >= cells - 7) || (r >= cells - 7 && col < 7);
                    matrix = [];
                    for (let r = 0; r < cells; r++) {
                        const row = [];
                        for (let col = 0; col < cells; col++) {
                            if (isFinder(r, col)) {
                                const lr = r >= cells - 7 ? r - (cells - 7) : r;
                                const lc = col >= cells - 7 ? col - (cells - 7) : col;
                                row.push(lr === 0 || lr === 6 || lc === 0 || lc === 6 || (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4));
                            } else {
                                seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
                                row.push((seed & 1) === 1);
                            }
                        }
                        matrix.push(row);
                    }
                }

                const count = matrix.length;
                const quiet = 2; // Quiet zone modules for reliable camera scanning
                const cs = s / (count + quiet * 2);
                const start = -half + quiet * cs;
                let rects = showBg
                    ? `<rect x="${f(-half)}" y="${f(-half)}" width="${f(s)}" height="${f(s)}" rx="${f(cs * 0.6)}" fill="#ffffff"/>`
                    : '';

                // Combine horizontal runs of dark modules for smaller, crisper SVG & faster PDF/3D rendering
                for (let r = 0; r < count; r++) {
                    const row = matrix[r];
                    let col = 0;
                    while (col < count) {
                        if (!row[col]) { col++; continue; }
                        const runStart = col;
                        while (col < count && row[col]) col++;
                        const runLen = col - runStart;
                        rects += `<rect x="${f(start + runStart * cs)}" y="${f(start + r * cs)}" width="${f(runLen * cs + 0.04)}" height="${f(cs + 0.04)}" fill="${c}"/>`;
                    }
                }
                return `<g>${rects}</g>`;
            }

            default:
                return '';
        }
    }

    /**
     * Render a single mockup layer to SVG markup
     */
    function renderSingleLayerSVG(layer, geom, bleedMm = 0, isInside = false) {
        if (!layer || !layer.visible) return '';
        const pad = geom.padding ?? 50;
        const opacity = Math.max(0, Math.min(1, (Number(layer.opacity ?? 100)) / 100));
        const rot = Number(layer.rotation) || 0;
        const ox = Number(layer.offsetX) || 0;
        const oy = Number(layer.offsetY) || 0;

        if (layer.type === 'full-offset') {
            const bx = pad - bleedMm;
            const by = pad - bleedMm;
            const bw = geom.patternW + bleedMm * 2;
            const bh = geom.patternH + bleedMm * 2;
            const cx = bx + bw / 2;
            const cy = by + bh / 2;
            const scale = Math.max(0.1, (Number(layer.scale) || 100) / 100);

            let inner = '';
            if (layer.useBgColor && layer.bgColor) {
                inner += `<rect x="${f(bx - 10)}" y="${f(by - 10)}" width="${f(bw + 20)}" height="${f(bh + 20)}" fill="${escapeXml(layer.bgColor)}"/>`;
            }
            if (layer.imageDataUrl) {
                const iw = bw * scale;
                const ih = bh * scale;
                const par = layer.fitMode === 'stretch'
                    ? 'none'
                    : (layer.fitMode === 'contain' ? 'xMidYMid meet' : 'xMidYMid slice');
                inner += `<g transform="translate(${f(cx + ox)},${f(cy + oy)}) rotate(${f(rot)})">
                    <image href="${layer.imageDataUrl}" x="${f(-iw / 2)}" y="${f(-ih / 2)}" width="${f(iw)}" height="${f(ih)}" preserveAspectRatio="${par}"/>
                </g>`;
            }
            const clipAttr = bleedMm > 0 ? '' : ' clip-path="url(#dieline-silhouette-clip)"';
            return `<g opacity="${f(opacity)}"${clipAttr}>${inner}</g>`;
        }

        const box = resolveTargetBox(layer, geom, isInside);
        const cx = box.x + box.w / 2 + ox;
        const cy = box.y + box.h / 2 + oy;
        const useFaceClip = layer.clipToFace && box.isFace;
        const clipAttr = useFaceClip
            ? ` clip-path="url(#face-clip-${box.id})"`
            : ' clip-path="url(#dieline-silhouette-clip)"';

        let content = '';

        if (layer.type === 'on-face') {
            const targetW = box.w * (Math.max(5, Number(layer.widthPct) || 65) / 100);
            const aspect = (layer.imgW && layer.imgH) ? (layer.imgH / layer.imgW) : 1;
            const targetH = targetW * aspect;

            if (layer.imageDataUrl) {
                content = `<image href="${layer.imageDataUrl}" x="${f(-targetW / 2)}" y="${f(-targetH / 2)}" width="${f(targetW)}" height="${f(targetH)}" preserveAspectRatio="xMidYMid meet"/>`;
            } else {
                // Clean placeholder frame until user uploads JPG/PNG
                content = `<g>
                    <rect x="${f(-targetW / 2)}" y="${f(-targetH / 2)}" width="${f(targetW)}" height="${f(targetH)}" rx="2" fill="rgba(79,70,229,0.08)" stroke="#6366f1" stroke-width="0.8" stroke-dasharray="3,2"/>
                    <text x="0" y="0" fill="#4f46e5" text-anchor="middle" dominant-baseline="middle" font-family="'Plus Jakarta Sans', sans-serif" font-weight="700" font-size="${f(Math.max(3.5, Math.min(targetW * 0.12, 9)))}">UPLOAD IMAGE</text>
                </g>`;
            }
        } else if (layer.type === 'shipping-label') {
            const sc = Math.max(0.2, (Number(layer.scale) || 100) / 100);
            content = `<g transform="scale(${f(sc)})">${renderShippingLabelSVG(layer)}</g>`;
        } else if (layer.type === 'textbox') {
            const fs = Math.max(2, Number(layer.fontSize) || 8);
            const lines = String(layer.text || '').split('\n');
            const lineH = fs * 1.28;
            const totalH = lines.length * lineH;
            const anchor = layer.align === 'left' ? 'start' : (layer.align === 'right' ? 'end' : 'middle');
            const longest = Math.max(4, ...lines.map(l => l.length));
            const estW = longest * fs * 0.62 + fs * 1.4;

            if (layer.bgEnabled) {
                const bgX = anchor === 'start' ? -fs * 0.6 : (anchor === 'end' ? -estW + fs * 0.6 : -estW / 2);
                content += `<rect x="${f(bgX)}" y="${f(-totalH / 2 - fs * 0.45)}" width="${f(estW)}" height="${f(totalH + fs * 0.9)}" rx="${f(fs * 0.35)}" fill="${escapeXml(layer.bgColor || '#ffffff')}"/>`;
            }
            lines.forEach((line, idx) => {
                const ly = -totalH / 2 + (idx + 0.5) * lineH;
                content += `<text x="0" y="${f(ly)}" fill="${escapeXml(layer.color || '#0f172a')}" text-anchor="${anchor}" dominant-baseline="middle" font-family="${escapeXml(layer.fontFamily || 'Arial, sans-serif')}" font-weight="${escapeXml(layer.fontWeight || '700')}" font-size="${f(fs)}">${escapeXml(line)}</text>`;
            });
        } else if (layer.type === 'badge') {
            content = renderBadgeSVG(layer);
        } else if (layer.type === 'color-band') {
            const rw = box.w * (Math.max(2, Number(layer.widthPct) || 100) / 100);
            const rh = box.h * (Math.max(2, Number(layer.heightPct) || 35) / 100);
            const cr = Math.max(0, Number(layer.cornerRadius) || 0);
            content = `<rect x="${f(-rw / 2)}" y="${f(-rh / 2)}" width="${f(rw)}" height="${f(rh)}" rx="${f(cr)}" fill="${escapeXml(layer.color || '#4f46e5')}"/>`;
        }

        return `<g opacity="${f(opacity)}"${clipAttr}><g transform="translate(${f(cx)},${f(cy)}) rotate(${f(rot)})">${content}</g></g>`;
    }

    /**
     * Build SVG <defs> clipPaths + <g id="layer-artwork"> for all visible mockup layers
     * matching the requested sheetSide ('outside' | 'inside').
     */
    function buildArtworkSVGParts(geom, layers = [], opts = {}) {
        const sheetSide = opts.sheetSide === 'inside' ? 'inside' : 'outside';
        const isInside = sheetSide === 'inside';
        const visible = (layers || []).filter(l => layerMatchesSide(l, sheetSide));
        if (!visible.length) return { defs: '', group: '' };

        const pad = geom.padding ?? 50;
        const totalW = geom.patternW + pad * 2;
        const bleedMm = opts.showBleed ? (opts.bleedMm || 3) : 0;
        const mirrorAttr = isInside ? ` transform="translate(${f(totalW)},0) scale(-1,1)"` : '';

        let defs = '<defs>';
        // Full dieline silhouette clipPath (horizontally mirrored when rendering the Inside of the sheet)
        defs += '<clipPath id="dieline-silhouette-clip">';
        if (Array.isArray(geom.panels) && geom.panels.length) {
            geom.panels.forEach(d => { defs += `<path d="${d}"${mirrorAttr}/>`; });
        } else {
            defs += `<rect x="${f(pad)}" y="${f(pad)}" width="${f(geom.patternW)}" height="${f(geom.patternH)}"${mirrorAttr}/>`;
        }
        defs += '</clipPath>';

        // Individual face clipPaths (horizontally mirrored for Inside sheet view)
        (geom.faces || []).forEach(fc => {
            defs += `<clipPath id="face-clip-${fc.id}">`;
            if (fc.clipPath) {
                defs += `<path d="${fc.clipPath}"${mirrorAttr}/>`;
            } else {
                const fx = isInside ? (totalW - (fc.x + fc.w)) : fc.x;
                defs += `<rect x="${f(fx)}" y="${f(fc.y)}" width="${f(fc.w)}" height="${f(fc.h)}"/>`;
            }
            defs += '</clipPath>';
        });
        defs += '</defs>';

        let group = `<g id="layer-artwork" data-side="${sheetSide}">`;
        visible.forEach(layer => {
            group += renderSingleLayerSVG(layer, geom, bleedMm, isInside);
        });
        group += '</g>';

        return { defs, group };
    }

    /**
     * Rasterize ONLY the layered mockup artwork for a given sheet side ('outside' | 'inside')
     * onto an offscreen HTML5 Canvas matching exact 2D dieline coordinates (totalW × totalH).
     * Used by BOTH Dual-Sided 3D Texture Mapping (Boxy3DRenderer) and Vector PDF Export With Design!
     */
    function rasterizeArtworkCanvas(geom, layers, opts = {}) {
        return new Promise((resolve, reject) => {
            const sheetSide = opts.sheetSide === 'inside' ? 'inside' : 'outside';
            const visible = (layers || []).filter(l => layerMatchesSide(l, sheetSide));
            if (!visible.length) {
                resolve(null);
                return;
            }
            const pad = geom.padding ?? 50;
            const totalW = geom.patternW + pad * 2;
            const totalH = geom.patternH + pad * 2;
            const pxPerMm = opts.pxPerMm || 3;
            let pxW = Math.round(totalW * pxPerMm);
            let pxH = Math.round(totalH * pxPerMm);
            const maxDim = opts.maxDim || 2048;
            if (pxW > maxDim || pxH > maxDim) {
                const ratio = maxDim / Math.max(pxW, pxH);
                pxW = Math.max(64, Math.round(pxW * ratio));
                pxH = Math.max(64, Math.round(pxH * ratio));
            }

            const { defs, group } = buildArtworkSVGParts(geom, visible, {
                showBleed: !!opts.showBleed,
                bleedMm: opts.bleedMm || 3,
                sheetSide
            });

            const baseBg = opts.baseFill
                ? `<rect x="0" y="0" width="${f(totalW)}" height="${f(totalH)}" fill="${escapeXml(opts.baseFill)}"/>`
                : '';

            const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${pxW}" height="${pxH}" viewBox="0 0 ${f(totalW)} ${f(totalH)}">${defs}${baseBg}${group}</svg>`;

            const canvas = document.createElement('canvas');
            canvas.width = pxW;
            canvas.height = pxH;
            const ctx = canvas.getContext('2d');
            const img = new Image();
            const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
            const url = URL.createObjectURL(blob);

            img.onload = () => {
                ctx.clearRect(0, 0, pxW, pxH);
                ctx.drawImage(img, 0, 0, pxW, pxH);
                URL.revokeObjectURL(url);
                resolve({ canvas, totalW, totalH, pxW, pxH, sheetSide });
            };
            img.onerror = (err) => {
                URL.revokeObjectURL(url);
                reject(err);
            };
            img.src = url;
        });
    }

    global.BoxyMockup = {
        LAYER_TYPES,
        SHEET_SIDES,
        SHIPPING_PRESETS,
        BADGE_TYPES,
        FONT_FAMILIES,
        layerMatchesSide,
        createLayer,
        resolveTargetBox,
        buildArtworkSVGParts,
        rasterizeArtworkCanvas
    };
})(window);
