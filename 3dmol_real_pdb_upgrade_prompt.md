# Master Prompt: Upgrade MMS Lab 3D Viewer to Real RCSB PDB Structures using `3dmol` (For Antigravity IDE)

> **Verified Real PDB IDs Mapped to Dr. Moumita Saharay's Research:**
> 1. **`3LR2`** — *Spider Silk Protein (Major Ampullate Spidroin 1, N-terminal domain, 1.70 Å X-Ray Structure)* → **Silk Fibroin / Spider Silk Hydrogel**
> 2. **`1L2A`** — *Cellobiohydrolase CelS from Clostridium thermocellum with bound cellohexaose/cellobiose* → **Cellulase–Nanomaterial / Biofuel Production**
> 3. **`1GZ2`** — *Ovocleidin-17 (OC-17), Avian Eggshell Matrix Protein* → **Calcium Carbonate ($\text{CaCO}_3$) Biomineralization**
>
> **How to Use:** Open your MMS Lab React project in Antigravity IDE and paste everything inside the **"COPY THIS PROMPT"** block below.

---

## COPY THIS PROMPT

```text
Act as a Senior React, TypeScript & Molecular Visualization Engineer. Your task is to replace the illustrative 3D molecular models in our existing **Molecular Modelling & Simulations Lab (MMS Lab)** React + Vite + TypeScript + Tailwind CSS website with **100% REAL X-Ray Crystal Protein Structures** fetched live from the **RCSB Protein Data Bank** using the **`3dmol`** library.

### CRITICAL ENGINEERING RULES
1. **Use Real Verified PDB IDs Only:**
   - **Silk Hydrogel Pillar:** `pdbId: "3LR2"` — *Major Ampullate Spidroin 1 (Spider Silk Protein, 1.70 Å)*
   - **Biofuels / Cellulase Pillar:** `pdbId: "1L2A"` — *Cellobiohydrolase CelS in Complex with Cellulose Substrate*
   - **Biomineralization Pillar:** `pdbId: "1GZ2"` — *Ovocleidin-17 (Avian Eggshell CaCO3 Biomineralization Protein)*
2. **CSP Security Compatibility:** If `public/_headers` exists in our repo, update its `Content-Security-Policy` `connect-src` directive to include `https://files.rcsb.org` (i.e., `connect-src 'self' https://files.rcsb.org;`) so live `.pdb` downloads are never blocked in production on Cloudflare Pages.
3. **Modern Fetch + AbortController (No jQuery):** Fetch the `.pdb` file directly via native `fetch(\`https://files.rcsb.org/download/\${pdbId}.pdb\`, { signal })` and load it into 3Dmol using `viewer.addModel(pdbText, 'pdb')`. Never rely on `$3Dmol.download` which can fail in strict Vite/ESM builds.
4. **Zero TypeScript Errors & Clean Memory Cleanup:** Provide a TypeScript declaration file for `3dmol`, handle component unmount/resize cleanly, and preserve our existing Light (`#E8F6FF` / `#FFFFFF`) & Dark (`#06131F` / `#0C2134`) theme system.

---

### EXECUTE STRICTLY PHASE-BY-PHASE (PHASES 1 TO 4)

#### PHASE 1: Install `3dmol` & Add TypeScript Types
1. Install the `3dmol` package:
   ```bash
   npm install 3dmol
   ```
2. Create `src/types/3dmol.d.ts` so `npx tsc --noEmit` compiles cleanly with zero type errors:
   ```ts
   declare module '3dmol' {
     export interface GLViewer {
       addModel(data: string, format: string): unknown;
       setBackgroundColor(color: string | number, alpha?: number): void;
       setStyle(sel: Record<string, unknown>, style: Record<string, unknown>): void;
       addStyle(sel: Record<string, unknown>, style: Record<string, unknown>): void;
       addSurface(type: unknown, style: Record<string, unknown>, sel?: Record<string, unknown>): void;
       removeAllSurfaces(): void;
       removeAllModels(): void;
       zoomTo(): void;
       zoom(factor: number, animationDuration?: number): void;
       spin(axis?: string | boolean, speed?: number): void;
       render(): void;
       resize(): void;
       clear(): void;
     }
     export const SurfaceType: {
       VDW: number;
       MS: number;
       SAS: number;
       SES: number;
     };
     export function createViewer(
       element: HTMLElement,
       config?: Record<string, unknown>
     ): GLViewer;
   }
   ```

#### PHASE 2: Build Reusable `<RealPdbViewer />` Component (`src/components/three/RealPdbViewer.tsx`)
Create `src/components/three/RealPdbViewer.tsx` that:
1. Accepts props:
   ```ts
   interface RealPdbViewerProps {
     pdbId: string;
     styleMode?: 'cartoon' | 'stick' | 'surface';
     isSpinning?: boolean;
     theme?: 'light' | 'dark';
     className?: string;
   }
   ```
2. Uses a `useRef<HTMLDivElement>(null)` container (`position: relative; width: 100%; height: 100%;`) and a `useRef<GLViewer | null>(null)` for the 3Dmol viewer instance.
3. On mount and whenever `pdbId` changes:
   - Shows a subtle loading spinner overlay (`Fetching PDB {pdbId} from RCSB...`).
   - Fetches `https://files.rcsb.org/download/${pdbId}.pdb` using `AbortController` (also cache fetched PDB strings in an in-memory `Map<string, string>` so switching back and forth between the 3 tabs is instant with zero re-fetching!).
   - Clears previous models/surfaces, adds the new PDB model via `viewer.addModel(pdbText, 'pdb')`, applies scientific styling, calls `viewer.zoomTo()`, `viewer.zoom(0.92)`, and `viewer.render()`.
   - Handles fetch errors gracefully with a clean retry button.
4. **Scientific Styling Rules (Theme-Aware):**
   - Background: transparent (`viewer.setBackgroundColor(theme === 'dark' ? '#0C2134' : '#FFFFFF', 0)`) so our subtle scientific dot-grid backdrop shines through!
   - **Cartoon mode (Default):**
     - Protein chains: `{ cartoon: { color: 'spectrum' } }` (or clean dual-tone oceanic/teal palette: Chain A `#0284C7` / `#38BDF8`, Chain B `#0D9488` / `#2DD4BF` for crisp brand harmony; fallback `'spectrum'` for multi-chain).
     - Bound ligands / heteroatoms (excluding water `HOH`): `{ hetflag: true, resn: ['HOH'], invert: false }` -> hide water (`HOH`), and render real ligands/substrates (like cellulose in `1L2A`) in `{ stick: { colorscheme: 'orangeCarbon', radius: 0.22 }, sphere: { scale: 0.28 } }` so active-site interactions stand out clearly!
   - **Stick mode:** All-atom sticks (`radius: 0.14`) with `Jmol` / `cyanCarbon` color scheme.
   - **Surface mode:** Semi-transparent molecular solvent-accessible surface (`$3Dmol.SurfaceType.SES`, `opacity: 0.65`, `color: theme === 'dark' ? '#38BDF8' : '#0C4A6E'`) layered over the cartoon backbone.
5. **Interactivity:**
   - Supports continuous gentle auto-rotation via `viewer.spin('y', isSpinning ? 0.35 : 0)`.
   - Native 3Dmol mouse drag-to-rotate, scroll-to-zoom, and touch-to-orbit.
   - Uses `ResizeObserver` on the container element to call `viewer.resize()` automatically when viewport size changes.

#### PHASE 3: Upgrade Hero Molecular Stage (`MolecularStage.tsx`)
Update our Hero 3D container component so it replaces the illustrative models with `<RealPdbViewer />` and displays:
1. **Top-Left Scientific HUD Pill:** Green status dot + Active Model Title (e.g., `Spider Silk Protein (MaSp1)`) + clickable RCSB PDB badge (`PDB: 3LR2 ↗` linking to `https://www.rcsb.org/structure/3LR2` with `target="_blank" rel="noopener noreferrer"`).
2. **Top-Right Compact Controls:**
   - Style switcher pills: `Cartoon` | `Surface` | `Stick`
   - Play/Pause Spin toggle button (`Pause` / `Play` icon from `lucide-react`)
3. **Bottom Panel (Clean Label & 3 Pillar Switcher Buttons):**
   - Eyebrow label: `REAL RCSB PDB CRYSTAL STRUCTURES` (replaces `ILLUSTRATIVE SCIENTIFIC MODELS`)
   - 3 pill buttons matching our research pillars:
     1. `Silk Fibroin / Spider Silk (3LR2)`
     2. `Cellulase CelS Complex (1L2A)`
     3. `CaCO₃ Eggshell OC-17 (1GZ2)`
   - Below the buttons, show a single concise 1-line scientific caption for the active PDB structure (e.g., *"X-ray structure (1.70 Å) of Major Ampullate Spidroin 1 controlling spider silk self-assembly."*).
4. Ensure the `"View 3D →"` buttons inside `ResearchPillars.tsx` still switch the active PDB model (`3LR2`, `1L2A`, `1GZ2`) and smoothly scroll to the Hero viewer.

#### PHASE 4: Security Header Update & Verification Gate
1. Update `public/_headers` (if present) so `connect-src` allows `https://files.rcsb.org`.
2. Run `npx tsc --noEmit` and fix any TypeScript errors.
3. Run `npm run build` and verify a clean production bundle.
4. Confirm that all 3 real PDB structures (`3LR2`, `1L2A`, `1GZ2`) load smoothly in the browser, respond to mouse drag/zoom, switch cleanly between `Cartoon`, `Surface`, and `Stick`, and look crisp in both Light (`#E8F6FF`) and Dark (`#06131F`) modes.

Begin with Phase 1 now and execute cleanly through Phase 4.
```