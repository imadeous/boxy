# Boxy — Parametric Packaging Dieline Studio

Interactive, mobile-friendly web studio for generating production-ready parametric packaging dielines with live 2D CAD visualization and interactive 3D folding previews.

## Key Features

- **14 Working Parametric Packaging Styles**:
  - **Triangular Prism Box** — No-glue 4-panel overlap triangular prism with side lock tab, receiving slots, and interlocking end caps
  - **Tuck End Box** (*ECMA A20.20*) — Industry-standard retail carton with Reverse Tuck (RTE) and Straight Tuck (STE) modes
  - **Mailer Box** (*FEFCO 0427*) — Heavy-duty e-commerce roll-end front-tuck mailer with board thickness allowance and cherry locks
  - **Pillow Box** — Curved gift & jewelry packaging with symmetric Bezier arcs and thumb notch
  - **Sleeve & Tray** — Two-piece luxury sliding drawer with automatic board thickness & slide clearance calculation
  - **Hexagon Box** — 6-sided specialty carton with a zero-gap 6-flap interlocking pinwheel base (or full hex tuck base)
  - **Hexagon Tear-Strip Box** — Sealed 6-sided glue-end carton with full-span inner support flaps, tapered dust flaps, and a perforated tear-zipper top lid
  - **Snap-Lock Bottom Box** (*FEFCO 0216*) — Slotted corrugated shipping box with RSC top flaps and 1-2-3 envelope snap-lock base
  - **Slotted Tuck-Both-Ends Box** (*FEFCO 0227*) — Mirrored slotted tuck carton with top & bottom tuck tongues, dust flaps, and thumb cutouts
  - **Tall Hinged Wrap Box** (*FEFCO 0444*) — One-piece die-cut hinged folder with tall walls, return dust flaps, and full lid skirts
  - **Cut-Corner Hinged Box** (*FEFCO 0462*) — 45° chamfered corner die-cut presentation box with diagonal facet walls and hinged lid
  - **Rolled-Front Presentation Box** (*FEFCO 0475*) — Die-cut folder with double-thickness rolled front wall locking into base slots and swept lid wings
  - **Octagonal Hinged Box** (*FEFCO 0476*) — True 8-sided regular octagon die-cut folder with radiating walls, angled corner lock tabs, and hinged lid
  - **Sloping Counter Display (CDU)** (*FEFCO 0485*) — Retail point-of-sale counter display tray with low rolled front lip, sloping sides, and fold-back header billboard
- **Layered Mockup & Artwork Studio**: Stack Full Offset designs (JPG/JPEG/PNG + base fill), On-Face graphics clipped to any panel, Shipping Labels, Textboxes, Color Blocks, and Packaging Stamps (including live phone-scannable QR codes), mapped live onto both 2D dielines and 3D folded previews, with **Export With Design** for PNG and PDF (1:1 and Tiled A4/Letter).
- **Paired Sliders & Number Inputs**: Every parametric control includes both a precision slider and a synchronized direct number input with live unit conversion (`mm`, `cm`, `in`).
- **Interactive 2D CAD Viewport**: Mouse-wheel zoom-to-cursor, drag pan, touch pinch-to-zoom, fit-to-screen, 10mm/50mm drafting grid, optional +3mm print bleed, sheet fit overlay (`A4`, `Letter`, `A3`, `SRA3`, `A2`, `B2`), and industry color schemes (*Print Standard*, *Studio Classic*, *Laser RGB*).
- **Interactive 3D Fold Preview**: Zero-dependency 3D renderer with mouse/touch orbit, animated `0% Flat → 100% Assembled` folding slider, split-screen desktop mode, and realistic board materials (*Kraft*, *Matte White*, *Matte Black*, *Sage*, *CAD Blueprint*).
- **Production-Grade Exports**:
  - **SVG**: Exact 1:1 mm layered vector (`#layer-cut`, `#layer-fold`, `#layer-bleed`, `#layer-labels`, `#layer-dimensions`)
  - **DXF**: AutoCAD-compatible millimeter DXF (`$INSUNITS = 4`) with `CUT`/`FOLD`/`BLEED` layers, dashed crease linetype, and smooth tessellated curves
  - **Vector PDF**: Crisp 100% vector PDF in either 1:1 single artboard mode OR **Tiled A4 / US Letter** multi-page print mode with registration crosshairs and a 50mm calibration scale bar
  - **PNG & JSON**: High-DPI (150/300 DPI) PNG proofs + JSON design export/import, shareable URLs, and local saved templates
- **Mobile-Friendly & Dark Mode**: Responsive bottom-sheet controls (with half-height canvas peek mode), touch gestures, and full dark studio mode.

## Project Structure

```
boxy/
├── index.html                  # Packaging style catalog & saved templates
├── studio.html                 # Unified responsive 2D/3D parametric studio
├── css/
│   └── boxy.css                # Studio styling, sliders, dot-grid backdrop
├── js/
│   ├── boxy-core.js            # Registry, units, sheet fit, SVG composer & path tessellator
│   ├── boxy-mockup.js          # Layered mockup studio (offset, on-face, shipping labels, QR, text)
│   ├── boxy-3d.js              # Interactive 3D fold preview renderer with textured UVs
│   ├── export.js               # 1:1 SVG, layered DXF, true vector & tiled PDF (with/without design), PNG, JSON
│   ├── studio.js               # Alpine.js studio state, pan/zoom, mobile sheet & sync
│   └── styles/                 # Modular parametric style generators (14 styles)
│       ├── triangular-prism.js
│       ├── tuck-end-box.js
│       ├── mailer-box.js
│       ├── pillow-box.js
│       ├── sleeve-tray.js
│       ├── hexagon-box.js
│       ├── hexagon-tear-strip.js
│       ├── fefco-0216.js
│       ├── fefco-0227.js
│       ├── fefco-0444.js
│       ├── fefco-0462.js
│       ├── fefco-0475.js
│       ├── fefco-0476.js
│       └── fefco-0485.js
└── styles/                     # Backward-compatible redirect links to Studio
```

## Usage

Open `index.html` directly in a browser or serve via XAMPP (`http://localhost/boxy/`). No build step required.
