/**
 * Boxy Studio Controller (Alpine.js)
 * Manages parametric state, bidirectional slider + number input sync,
 * layered mockup artwork (Full Offset, On-Face JPG/PNG, Shipping Labels, Textboxes, Stamps),
 * 2D pan/zoom/pinch CAD viewport, 3D textured fold preview, URL sharing, saved designs, and exports.
 */
(function (global) {
    'use strict';

    const STORAGE_SAVED = 'boxy_saved_designs_v2';
    const STORAGE_THEME = 'boxy_theme_v2';
    const STORAGE_UNIT = 'boxy_unit_v2';

    global.boxyStudio = function boxyStudio() {
        return {
            styles: [],
            activeStyleId: 'triangular-prism',
            params: {},
            unit: 'mm',
            darkMode: false,

            // View & Layout
            viewMode: '2d', // '2d' | '3d' | 'split'
            sidebarTab: 'params', // 'params' | 'mockup'
            sidebarOpen: true,
            mobileSheetOpen: false,
            mobileSheetExpanded: false,
            openGroups: {},

            // 2D Display Settings
            display: {
                showGrid: true,
                showDimensions: true,
                showLabels: true,
                showBleed: false,
                showPanels: true,
                showArtwork: true,
                sheetSide: 'outside', // 'outside' | 'inside'
                sheetOverlay: 'none',
                colorScheme: 'print'
            },

            // Layered Mockup & Artwork State (bottom-to-top z-order)
            mockupLayers: [],
            selectedLayerId: null,
            _texTimer: null,
            _texJobId: 0,

            // 2D Interactive Pan & Zoom Viewport
            vp: {
                scale: 1,
                x: 0,
                y: 0,
                dragging: false,
                startX: 0,
                startY: 0,
                pinchDist: 0
            },

            // 3D Fold Preview State
            foldPct: 82,
            foldPlaying: false,
            foldDir: 1,
            material3D: 'kraft',
            renderer3D: null,
            _rafId: null,

            // Modals, Saved Designs & Toast
            exportModalOpen: false,
            savedModalOpen: false,
            exportOpts: {
                includeDesign: true,
                sheetSide: 'outside', // 'outside' | 'inside' | 'both'
                hideDielines: false,
                includeLabels: false,
                includeDimensions: false,
                includeBleed: true,
                bleedMm: 3,
                transparentBg: true,
                pdfMode: 'single',
                dpi: 300
            },
            savedDesigns: [],
            saveName: '',
            toastMsg: '',
            _toastTimer: null,

            // Computed cache
            _lastGeom: null,
            svgMarkup: '',
            svgTotalW: 400,
            svgTotalH: 400,

            init() {
                this.styles = global.BoxyCore.getAllStyles();

                const savedTheme = localStorage.getItem(STORAGE_THEME);
                if (savedTheme === 'dark') {
                    this.darkMode = true;
                    document.documentElement.classList.add('dark');
                }
                const savedUnit = localStorage.getItem(STORAGE_UNIT);
                if (savedUnit && global.BoxyCore.UNITS[savedUnit]) {
                    this.unit = savedUnit;
                }

                this.loadSavedDesigns();

                const urlParams = new URLSearchParams(window.location.search);
                const reqStyle = urlParams.get('style');
                const reqState = urlParams.get('state');

                if (reqStyle && this.styles.some(s => s.id === reqStyle)) {
                    this.activeStyleId = reqStyle;
                }

                this.loadStyle(this.activeStyleId, false);

                if (reqState) {
                    try {
                        const decoded = JSON.parse(decodeURIComponent(atob(reqState)));
                        if (decoded && typeof decoded === 'object') {
                            if (decoded.u && global.BoxyCore.UNITS[decoded.u]) {
                                this.unit = decoded.u;
                            }
                            if (decoded.p && typeof decoded.p === 'object') {
                                this.params = this.currentStyle.clamp({ ...this.params, ...decoded.p });
                            }
                        }
                    } catch (e) {
                        console.warn('Could not decode shared URL state:', e);
                    }
                }

                this.rebuildGeometry();

                this.$nextTick(() => {
                    this.fitView();
                    this.init3D();
                });

                window.addEventListener('resize', () => {
                    if (window.innerWidth < 1024 && this.viewMode === 'split') {
                        this.viewMode = '2d';
                    }
                    if (this.renderer3D) this.renderer3D.render();
                });
            },

            get currentStyle() {
                return global.BoxyCore.getStyle(this.activeStyleId);
            },

            get metrics() {
                return this.currentStyle.metrics(this.params);
            },

            get sheetMatches() {
                const m = this.metrics;
                return global.BoxyCore.findFittingSheets(m.blankW, m.blankH);
            },

            get bestSheet() {
                return this.sheetMatches.find(s => s.fits) || null;
            },

            get availableFaces() {
                return (this._lastGeom && Array.isArray(this._lastGeom.faces)) ? this._lastGeom.faces : [];
            },

            get selectedLayer() {
                if (!this.selectedLayerId) return null;
                return this.mockupLayers.find(l => l.id === this.selectedLayerId) || null;
            },

            get hasVisibleMockup() {
                return this.mockupLayers.some(l => l && l.visible);
            },

            get mockupLayerTypes() {
                return global.BoxyMockup ? global.BoxyMockup.LAYER_TYPES : [];
            },

            get sheetSideOptions() {
                return global.BoxyMockup ? global.BoxyMockup.SHEET_SIDES : [];
            },

            get sideCounts() {
                let outside = 0, inside = 0;
                for (const l of this.mockupLayers) {
                    if (!l || !l.visible) continue;
                    const s = l.side || 'outside';
                    if (s === 'outside' || s === 'both') outside++;
                    if (s === 'inside' || s === 'both') inside++;
                }
                return { outside, inside };
            },

            get shippingPresets() {
                return global.BoxyMockup ? global.BoxyMockup.SHIPPING_PRESETS : [];
            },

            get badgeTypes() {
                return global.BoxyMockup ? global.BoxyMockup.BADGE_TYPES : [];
            },

            get fontFamilies() {
                return global.BoxyMockup ? global.BoxyMockup.FONT_FAMILIES : [];
            },

            loadStyle(styleId, refit = true) {
                this.activeStyleId = styleId;
                const st = this.currentStyle;
                this.params = st.clamp({ ...st.defaults });

                const open = {};
                st.groups.forEach((g, idx) => { open[g.id] = idx < 3; });
                this.openGroups = open;

                const url = new URL(window.location.href);
                url.searchParams.set('style', styleId);
                url.searchParams.delete('state');
                window.history.replaceState({}, '', url.toString());

                document.title = `${st.name} — Boxy Parametric Dieline Studio`;
                this.rebuildGeometry();

                // Re-bind any face-targeted layers whose old faceId doesn't exist on the new style
                const faces = this.availableFaces;
                if (faces.length && this.mockupLayers.length) {
                    this.mockupLayers.forEach(l => {
                        if (l.faceId && l.faceId !== 'sheet' && !faces.some(fc => fc.id === l.faceId)) {
                            l.faceId = faces[0].id;
                        }
                    });
                    this.rebuildGeometry();
                }

                if (refit) {
                    this.$nextTick(() => this.fitView());
                }
            },

            applyPreset(preset) {
                this.params = this.currentStyle.clamp({ ...this.params, ...preset.values });
                this.rebuildGeometry();
                this.showToast(`Applied "${preset.name}" preset`);
            },

            resetDefaults() {
                this.params = this.currentStyle.clamp({ ...this.currentStyle.defaults });
                this.rebuildGeometry();
                this.fitView();
                this.showToast('Reset to default dimensions');
            },

            setUnit(u) {
                if (!global.BoxyCore.UNITS[u]) return;
                this.unit = u;
                localStorage.setItem(STORAGE_UNIT, u);
                this.rebuildGeometry();
            },

            toggleDarkMode() {
                this.darkMode = !this.darkMode;
                document.documentElement.classList.toggle('dark', this.darkMode);
                localStorage.setItem(STORAGE_THEME, this.darkMode ? 'dark' : 'light');
                this.rebuildGeometry();
                if (this.renderer3D) this.renderer3D.setDarkMode(this.darkMode);
            },

            setViewMode(mode) {
                if (mode === 'split' && window.innerWidth < 1024) {
                    mode = '3d';
                }
                this.viewMode = mode;
                this.$nextTick(() => {
                    if (mode === '2d' || mode === 'split') {
                        this.fitView();
                    }
                    if (mode === '3d' || mode === 'split') {
                        this.init3D();
                        this.update3DModel();
                        this.schedule3DArtworkSync();
                    }
                });
            },

            // ==========================================
            // LAYERED MOCKUP & ARTWORK ACTIONS
            // ==========================================
            addMockupLayer(type) {
                if (!global.BoxyMockup) return;
                const activeSide = this.display.sheetSide === 'inside' ? 'inside' : 'outside';
                const layer = global.BoxyMockup.createLayer(type, this.availableFaces, activeSide);
                if (type === 'full-offset') {
                    // Place full-offset background at the bottom of the stack by default
                    this.mockupLayers.unshift(layer);
                } else {
                    this.mockupLayers.push(layer);
                }
                this.selectedLayerId = layer.id;
                this.display.showArtwork = true;
                this.exportOpts.includeDesign = true;
                this.onMockupChange();
                this.showToast(`Added ${layer.name} (${activeSide === 'inside' ? 'Inside' : 'Outside'})`);
            },

            selectLayer(id) {
                this.selectedLayerId = id;
                const lyr = this.mockupLayers.find(x => x.id === id);
                if (lyr) {
                    const s = lyr.side || 'outside';
                    if ((s === 'outside' || s === 'inside') && this.display.sheetSide !== s) {
                        this.display.sheetSide = s;
                        this.rebuildGeometry();
                    }
                }
            },

            setLayerSide(layer, side) {
                if (!layer) return;
                layer.side = side;
                if (side === 'outside' || side === 'inside') {
                    this.display.sheetSide = side;
                }
                this.onMockupChange();
            },

            set2DSheetSide(side) {
                const next = side === 'inside' ? 'inside' : 'outside';
                if (this.display.sheetSide === next) return;
                this.display.sheetSide = next;
                if (this.exportOpts.sheetSide !== 'both') {
                    this.exportOpts.sheetSide = next;
                }
                this.rebuildGeometry();
            },

            getLayerSideShort(layer) {
                const s = (layer && layer.side) || 'outside';
                return s === 'inside' ? 'IN' : (s === 'both' ? 'BOTH' : 'OUT');
            },

            toggleLayerVisibility(id) {
                const l = this.mockupLayers.find(x => x.id === id);
                if (!l) return;
                l.visible = !l.visible;
                this.onMockupChange();
            },

            moveLayer(id, dir) {
                // dir = +1 moves toward top of stack (higher z-index), -1 moves toward bottom
                const idx = this.mockupLayers.findIndex(x => x.id === id);
                if (idx < 0) return;
                const target = idx + dir;
                if (target < 0 || target >= this.mockupLayers.length) return;
                const arr = [...this.mockupLayers];
                const [item] = arr.splice(idx, 1);
                arr.splice(target, 0, item);
                this.mockupLayers = arr;
                this.onMockupChange();
            },

            duplicateLayer(id) {
                const orig = this.mockupLayers.find(x => x.id === id);
                if (!orig) return;
                const copy = JSON.parse(JSON.stringify(orig));
                copy.id = 'lyr_' + Date.now().toString(36) + '_' + Math.floor(Math.random() * 999);
                copy.name = orig.name + ' Copy';
                copy.offsetX = (Number(orig.offsetX) || 0) + 6;
                copy.offsetY = (Number(orig.offsetY) || 0) + 6;
                this.mockupLayers.push(copy);
                this.selectedLayerId = copy.id;
                this.onMockupChange();
            },

            deleteLayer(id) {
                const idx = this.mockupLayers.findIndex(x => x.id === id);
                if (idx < 0) return;
                this.mockupLayers.splice(idx, 1);
                if (this.selectedLayerId === id) {
                    this.selectedLayerId = this.mockupLayers.length ? this.mockupLayers[this.mockupLayers.length - 1].id : null;
                }
                this.onMockupChange();
            },

            clearAllMockups() {
                this.mockupLayers = [];
                this.selectedLayerId = null;
                this.onMockupChange();
                this.showToast('Cleared all mockup layers');
            },

            onLayerImageUpload(event, layer) {
                const file = event.target.files && event.target.files[0];
                if (!file || !layer) return;
                const valid = /\.(jpe?g|png)$/i.test(file.name) || ['image/jpeg', 'image/png'].includes(file.type);
                if (!valid) {
                    this.showToast('Please upload a JPG, JPEG, or PNG image');
                    event.target.value = '';
                    return;
                }
                const reader = new FileReader();
                reader.onload = () => {
                    const dataUrl = reader.result;
                    const probe = new Image();
                    probe.onload = () => {
                        layer.imageDataUrl = dataUrl;
                        layer.imageName = file.name;
                        layer.imgW = probe.naturalWidth || 100;
                        layer.imgH = probe.naturalHeight || 100;
                        this.onMockupChange();
                        this.showToast(`Loaded "${file.name}"`);
                    };
                    probe.src = dataUrl;
                };
                reader.readAsDataURL(file);
                event.target.value = '';
            },

            clearLayerImage(layer) {
                if (!layer) return;
                layer.imageDataUrl = '';
                layer.imageName = '';
                layer.imgW = 0;
                layer.imgH = 0;
                this.onMockupChange();
            },

            applyShippingPreset(layer, preset) {
                if (!layer || !preset) return;
                layer.sizePreset = preset.id;
                layer.labelW = preset.w;
                layer.labelH = preset.h;
                this.onMockupChange();
            },

            getLayerFaceLabel(layer) {
                if (!layer) return '';
                if (layer.type === 'full-offset') return 'Full Sheet';
                if (!layer.faceId || layer.faceId === 'sheet') return 'Free (Blank)';
                const fc = this.availableFaces.find(f => f.id === layer.faceId);
                return fc ? fc.name : layer.faceId;
            },

            onMockupChange() {
                this.rebuildGeometry();
            },

            schedule3DArtworkSync() {
                if (this._texTimer) clearTimeout(this._texTimer);
                if (!this.renderer3D) return;
                if (!this.display.showArtwork || !this.hasVisibleMockup || !global.BoxyMockup || !this._lastGeom) {
                    this.renderer3D.setArtworkTexture(null);
                    return;
                }
                const jobId = ++this._texJobId;
                this._texTimer = setTimeout(() => {
                    const geom = this._lastGeom;
                    const common = { pxPerMm: 2.5, maxDim: 1600, showBleed: false };
                    Promise.all([
                        global.BoxyMockup.rasterizeArtworkCanvas(geom, this.mockupLayers, { ...common, sheetSide: 'outside' }),
                        global.BoxyMockup.rasterizeArtworkCanvas(geom, this.mockupLayers, { ...common, sheetSide: 'inside' })
                    ]).then(([outside, inside]) => {
                        if (jobId === this._texJobId && this.renderer3D) {
                            this.renderer3D.setArtworkTexture({ outside, inside });
                        }
                    }).catch(() => {});
                }, 90);
            },

            // ==========================================
            // PARAMETER HELPERS (Bidirectional Slider + Number Input Sync)
            // ==========================================
            resolveBound(bound) {
                return typeof bound === 'function' ? bound(this.params) : bound;
            },

            isParamVisible(param) {
                if (!param.visibleIf) return true;
                return Boolean(param.visibleIf(this.params));
            },

            getDisplayValue(param) {
                const raw = this.params[param.key];
                return global.BoxyCore.toDisplayUnit(raw, this.unit, param.type);
            },

            getDisplayMin(param) {
                const minMm = this.resolveBound(param.min);
                return global.BoxyCore.toDisplayUnit(minMm, this.unit, param.type);
            },

            getDisplayMax(param) {
                const maxMm = this.resolveBound(param.max);
                return global.BoxyCore.toDisplayUnit(maxMm, this.unit, param.type);
            },

            getDisplayStep(param) {
                if (param.type === 'length') {
                    if (this.unit === 'cm') return Math.max(0.05, global.BoxyCore.roundNum((param.step || 1) / 10, 2));
                    if (this.unit === 'in') return 0.05;
                }
                return param.step || 1;
            },

            getUnitSuffix(param) {
                return global.BoxyCore.getParamUnitSuffix(param, this.unit);
            },

            getSliderPct(param) {
                const min = this.getDisplayMin(param);
                const max = this.getDisplayMax(param);
                const val = this.getDisplayValue(param);
                if (max <= min) return 0;
                return Math.max(0, Math.min(100, ((val - min) / (max - min)) * 100));
            },

            onSliderInput(param, rawDisplayVal) {
                const num = parseFloat(rawDisplayVal);
                if (!Number.isFinite(num)) return;
                const mmVal = global.BoxyCore.fromDisplayUnit(num, this.unit, param.type);
                this.params[param.key] = mmVal;
                this.params = this.currentStyle.clamp({ ...this.params });
                this.rebuildGeometry();
            },

            onNumberInput(param, rawStr) {
                if (rawStr === '' || rawStr === '-' || rawStr === '.') return;
                const num = parseFloat(rawStr);
                if (!Number.isFinite(num)) return;
                const minMm = this.resolveBound(param.min);
                const maxMm = this.resolveBound(param.max);
                const mmVal = global.BoxyCore.fromDisplayUnit(num, this.unit, param.type);
                if (mmVal >= minMm && mmVal <= maxMm) {
                    this.params[param.key] = mmVal;
                    this.params = this.currentStyle.clamp({ ...this.params });
                    this.rebuildGeometry();
                }
            },

            onNumberCommit(param, el) {
                const num = parseFloat(el.value);
                if (Number.isFinite(num)) {
                    const mmVal = global.BoxyCore.fromDisplayUnit(num, this.unit, param.type);
                    this.params[param.key] = mmVal;
                    this.params = this.currentStyle.clamp({ ...this.params });
                    this.rebuildGeometry();
                }
                el.value = this.getDisplayValue(param);
            },

            onToggleChange(param, checked) {
                this.params[param.key] = Boolean(checked);
                this.params = this.currentStyle.clamp({ ...this.params });
                this.rebuildGeometry();
            },

            onSelectChange(param, val) {
                this.params[param.key] = val;
                this.params = this.currentStyle.clamp({ ...this.params });
                this.rebuildGeometry();
            },

            // ==========================================
            // GEOMETRY & 3D SYNC
            // ==========================================
            rebuildGeometry() {
                const geom = this.currentStyle.generate(this.params);
                this._lastGeom = geom;
                const composed = global.BoxyCore.composeSVG(geom, {
                    ...this.display,
                    mockupLayers: this.mockupLayers,
                    unit: this.unit,
                    darkMode: this.darkMode,
                    forExport: false
                });
                this.svgMarkup = composed.svg;
                this.svgTotalW = composed.totalW;
                this.svgTotalH = composed.totalH;

                if (this.renderer3D) {
                    this.update3DModel();
                    this.schedule3DArtworkSync();
                }
            },

            init3D() {
                const canvas = this.$refs.canvas3d;
                if (!canvas || !global.Boxy3D) return;
                if (!this.renderer3D || this.renderer3D.canvas !== canvas) {
                    this.renderer3D = new global.Boxy3D.Boxy3DRenderer(canvas);
                }
                this.renderer3D.setDarkMode(this.darkMode);
                this.renderer3D.setMaterial(this.material3D);
                this.renderer3D.setFold(this.foldPct / 100);
                this.update3DModel();
                this.schedule3DArtworkSync();
            },

            update3DModel() {
                if (!this.renderer3D) return;
                const model = this.currentStyle.build3D(this.params);
                this.renderer3D.setModel(model);
            },

            onFoldInput(val) {
                this.foldPct = global.BoxyCore.clampNum(val, 0, 100);
                if (this.renderer3D) this.renderer3D.setFold(this.foldPct / 100);
            },

            setMaterial3D(matId) {
                this.material3D = matId;
                if (this.renderer3D) this.renderer3D.setMaterial(matId);
            },

            toggleFoldPlay() {
                this.foldPlaying = !this.foldPlaying;
                if (!this.foldPlaying) {
                    if (this._rafId) cancelAnimationFrame(this._rafId);
                    this._rafId = null;
                    return;
                }
                if (this.foldPct >= 99) this.foldDir = -1;
                if (this.foldPct <= 1) this.foldDir = 1;

                let lastTs = performance.now();
                const tick = (now) => {
                    if (!this.foldPlaying) return;
                    const dt = Math.min(0.05, (now - lastTs) / 1000);
                    lastTs = now;
                    this.foldPct += this.foldDir * dt * 36;
                    if (this.foldPct >= 100) {
                        this.foldPct = 100;
                        this.foldDir = -1;
                    } else if (this.foldPct <= 0) {
                        this.foldPct = 0;
                        this.foldDir = 1;
                    }
                    if (this.renderer3D) this.renderer3D.setFold(this.foldPct / 100);
                    this._rafId = requestAnimationFrame(tick);
                };
                this._rafId = requestAnimationFrame(tick);
            },

            reset3DCamera() {
                if (this.renderer3D) this.renderer3D.resetCamera();
            },

            // ==========================================
            // 2D INTERACTIVE PAN & ZOOM VIEWPORT
            // ==========================================
            fitView() {
                const el = this.$refs.viewport2d;
                if (!el) return;
                const rect = el.getBoundingClientRect();
                if (rect.width < 20 || rect.height < 20) return;
                const pad = window.innerWidth < 640 ? 28 : 56;
                const scaleX = (rect.width - pad * 2) / this.svgTotalW;
                const scaleY = (rect.height - pad * 2) / this.svgTotalH;
                const scale = global.BoxyCore.clampNum(Math.min(scaleX, scaleY), 0.15, 3.0);
                this.vp.scale = global.BoxyCore.roundNum(scale, 3);
                this.vp.x = (rect.width - this.svgTotalW * this.vp.scale) / 2;
                this.vp.y = (rect.height - this.svgTotalH * this.vp.scale) / 2;
            },

            zoomBy(factor, cx = null, cy = null) {
                const el = this.$refs.viewport2d;
                if (!el) return;
                const rect = el.getBoundingClientRect();
                const ox = cx !== null ? cx - rect.left : rect.width / 2;
                const oy = cy !== null ? cy - rect.top : rect.height / 2;
                const oldScale = this.vp.scale;
                const newScale = global.BoxyCore.clampNum(oldScale * factor, 0.12, 6.0);
                const ratio = newScale / oldScale;
                this.vp.x = ox - (ox - this.vp.x) * ratio;
                this.vp.y = oy - (oy - this.vp.y) * ratio;
                this.vp.scale = global.BoxyCore.roundNum(newScale, 3);
            },

            onWheel2D(e) {
                const factor = e.deltaY < 0 ? 1.12 : 0.89;
                this.zoomBy(factor, e.clientX, e.clientY);
            },

            onPointerDown2D(e) {
                if (e.pointerType === 'mouse' && e.button !== 0) return;
                if (e.target.closest('button, input, select')) return;
                this.vp.dragging = true;
                this.vp.startX = e.clientX - this.vp.x;
                this.vp.startY = e.clientY - this.vp.y;
                e.currentTarget.setPointerCapture(e.pointerId);
            },

            onPointerMove2D(e) {
                if (!this.vp.dragging) return;
                this.vp.x = e.clientX - this.vp.startX;
                this.vp.y = e.clientY - this.vp.startY;
            },

            onPointerUp2D() {
                this.vp.dragging = false;
            },

            onTouchStart2D(e) {
                if (e.touches.length === 2) {
                    this.vp.dragging = false;
                    this.vp.pinchDist = Math.hypot(
                        e.touches[0].clientX - e.touches[1].clientX,
                        e.touches[0].clientY - e.touches[1].clientY
                    );
                }
            },

            onTouchMove2D(e) {
                if (e.touches.length === 2) {
                    const dist = Math.hypot(
                        e.touches[0].clientX - e.touches[1].clientX,
                        e.touches[0].clientY - e.touches[1].clientY
                    );
                    if (this.vp.pinchDist > 0) {
                        const midX = (e.touches[0].clientX + e.touches[1].clientX) / 2;
                        const midY = (e.touches[0].clientY + e.touches[1].clientY) / 2;
                        this.zoomBy(dist / this.vp.pinchDist, midX, midY);
                    }
                    this.vp.pinchDist = dist;
                }
            },

            // ==========================================
            // EXPORTS, SHARING & SAVED DESIGNS
            // ==========================================
            getExportFilename(ext) {
                const st = this.currentStyle;
                const m = this.metrics;
                const withDesign = this.exportOpts.includeDesign && this.hasVisibleMockup && ext !== 'dxf';
                const side = this.exportOpts.sheetSide || 'outside';
                const sideTag = withDesign
                    ? (side === 'inside' ? '-inside' : (side === 'both' && ext === 'pdf' ? '-duplex' : '-outside'))
                    : '';
                const tag = withDesign ? `-mockup${sideTag}` : '';
                return `boxy-${st.id}-${Math.round(m.blankW)}x${Math.round(m.blankH)}mm${tag}.${ext}`;
            },

            async runExport(format) {
                const geom = this._lastGeom || this.currentStyle.generate(this.params);
                const withArt = this.exportOpts.includeDesign && this.hasVisibleMockup;
                const reqSide = withArt ? (this.exportOpts.sheetSide || 'outside') : 'outside';
                const opts = {
                    ...this.exportOpts,
                    includeDesign: withArt,
                    sheetSide: format === 'pdf' ? reqSide : (reqSide === 'inside' ? 'inside' : 'outside'),
                    mockupLayers: withArt ? this.mockupLayers : [],
                    colorScheme: this.display.colorScheme,
                    unit: this.unit
                };

                if (format === 'svg') {
                    global.BoxyExport.exportSVG(geom, opts, this.getExportFilename('svg'));
                    this.showToast(withArt ? `Exported 1:1 SVG (${opts.sheetSide === 'inside' ? 'Inside Mirrored' : 'Outside'})` : 'Exported 1:1 mm Vector SVG');
                } else if (format === 'dxf') {
                    global.BoxyExport.exportDXF(geom, opts, this.getExportFilename('dxf'));
                    this.showToast('Exported Layered CAD DXF (mm)');
                } else if (format === 'pdf') {
                    const suffix = opts.pdfMode === 'single' ? 'pdf' : `${opts.pdfMode}.pdf`;
                    this.showToast('Generating PDF...');
                    await global.BoxyExport.exportPDF(geom, opts, this.getExportFilename(suffix));
                    const sideDesc = opts.sheetSide === 'both' ? 'Outside + Inside Duplex' : (opts.sheetSide === 'inside' ? 'Inside Mirrored' : 'Outside');
                    this.showToast(withArt ? `Exported PDF (${sideDesc})` : (opts.pdfMode === 'single' ? 'Exported 1:1 Vector PDF' : 'Exported Tiled Printable PDF'));
                } else if (format === 'png') {
                    global.BoxyExport.exportPNG(geom, opts, this.getExportFilename('png'));
                    this.showToast(withArt ? `Exported ${opts.dpi} DPI PNG (${opts.sheetSide === 'inside' ? 'Inside Mirrored' : 'Outside'})` : `Exported ${opts.dpi} DPI PNG`);
                } else if (format === 'json') {
                    global.BoxyExport.exportJSON(this.activeStyleId, this.params, this.unit, this.getExportFilename('json'), this.mockupLayers);
                    this.showToast('Exported JSON Design Spec');
                }
            },

            importJSON(e) {
                const file = e.target.files && e.target.files[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = () => {
                    try {
                        const data = JSON.parse(reader.result);
                        if (!data.styleId || !data.params) throw new Error('Invalid spec');
                        if (!this.styles.some(s => s.id === data.styleId)) throw new Error('Unknown style');
                        this.activeStyleId = data.styleId;
                        if (data.unit && global.BoxyCore.UNITS[data.unit]) this.unit = data.unit;
                        this.params = this.currentStyle.clamp({ ...this.currentStyle.defaults, ...data.params });
                        if (Array.isArray(data.mockupLayers)) {
                            this.mockupLayers = data.mockupLayers.map(l => ({ ...l, side: l.side || 'outside' }));
                            this.selectedLayerId = this.mockupLayers.length ? this.mockupLayers[this.mockupLayers.length - 1].id : null;
                        }
                        this.rebuildGeometry();
                        this.fitView();
                        this.exportModalOpen = false;
                        this.showToast(`Loaded ${this.currentStyle.name} spec`);
                    } catch (err) {
                        this.showToast('Invalid Boxy JSON file');
                    }
                    e.target.value = '';
                };
                reader.readAsText(file);
            },

            copyShareLink() {
                const payload = { u: this.unit, p: this.params };
                const encoded = btoa(encodeURIComponent(JSON.stringify(payload)));
                const url = new URL(window.location.href);
                url.searchParams.set('style', this.activeStyleId);
                url.searchParams.set('state', encoded);
                const shareStr = url.toString();

                if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(shareStr).then(() => {
                        this.showToast('Shareable design link copied!');
                    }).catch(() => {
                        window.prompt('Copy share link:', shareStr);
                    });
                } else {
                    window.prompt('Copy share link:', shareStr);
                }
            },

            loadSavedDesigns() {
                try {
                    const raw = localStorage.getItem(STORAGE_SAVED);
                    this.savedDesigns = raw ? JSON.parse(raw) : [];
                } catch {
                    this.savedDesigns = [];
                }
            },

            saveCurrentDesign() {
                const name = (this.saveName || '').trim() || `${this.currentStyle.shortName} (${Math.round(this.metrics.blankW)}×${Math.round(this.metrics.blankH)}mm)`;
                const entry = {
                    id: Date.now().toString(36),
                    name,
                    styleId: this.activeStyleId,
                    styleName: this.currentStyle.name,
                    unit: this.unit,
                    params: { ...this.params },
                    savedAt: new Date().toLocaleDateString()
                };
                this.savedDesigns.unshift(entry);
                this.savedDesigns = this.savedDesigns.slice(0, 24);
                localStorage.setItem(STORAGE_SAVED, JSON.stringify(this.savedDesigns));
                this.saveName = '';
                this.showToast(`Saved "${name}"`);
            },

            openSavedDesign(entry) {
                this.loadStyle(entry.styleId, false);
                if (entry.unit && global.BoxyCore.UNITS[entry.unit]) this.unit = entry.unit;
                this.params = this.currentStyle.clamp({ ...this.params, ...entry.params });
                this.rebuildGeometry();
                this.$nextTick(() => this.fitView());
                this.savedModalOpen = false;
                this.showToast(`Loaded "${entry.name}"`);
            },

            deleteSavedDesign(id) {
                this.savedDesigns = this.savedDesigns.filter(d => d.id !== id);
                localStorage.setItem(STORAGE_SAVED, JSON.stringify(this.savedDesigns));
            },

            formatMetricLen(mmVal) {
                return global.BoxyCore.formatLen(mmVal, this.unit);
            },

            showToast(msg) {
                this.toastMsg = msg;
                if (this._toastTimer) clearTimeout(this._toastTimer);
                this._toastTimer = setTimeout(() => { this.toastMsg = ''; }, 2600);
            }
        };
    };
})(window);
