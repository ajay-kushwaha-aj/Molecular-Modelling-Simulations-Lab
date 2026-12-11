import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { MoleculeType } from '../../data/labData';
import type { Theme } from '../../context/ThemeContext';

interface MoleculeModelsProps {
  activeModel: MoleculeType;
  theme: Theme;
  hovered: boolean;
  scrollProgress: number;
  pointerOffset: { x: number; y: number };
}

interface Palette {
  primary: string;
  secondary: string;
  tertiary: string;
  bond: string;
  highlight: string;
}

function getPalette(theme: Theme): Palette {
  if (theme === 'dark') {
    return {
      primary: '#38BDF8',
      secondary: '#0284C7',
      tertiary: '#2DD4BF',
      bond: '#93B4CE',
      highlight: '#F0F9FF',
    };
  }
  return {
    primary: '#0C4A6E',
    secondary: '#0284C7',
    tertiary: '#0D9488',
    bond: '#47627A',
    highlight: '#FFFFFF',
  };
}

/**
 * 1. Authentic Silk Fibroin β-Sheet Nanocrystal + Riboflavin Cross-Linked Hydrogel Network
 *    (Stacked antiparallel pleated β-sheets bridged by planar riboflavin linkers & hydration sites)
 */
const SilkHydrogelModel: React.FC<{ palette: Palette; timeRef: React.MutableRefObject<number> }> = ({
  palette,
}) => {
  const networkRef = useRef<THREE.Group>(null);

  const { sheetNodes, hBonds, riboflavinSites, waterSites } = useMemo(() => {
    const nodes: Array<{ pos: [number, number, number]; sheetIdx: number }> = [];
    const bonds: Array<{ start: [number, number, number]; end: [number, number, number] }> = [];
    const flavins: Array<[number, number, number]> = [];
    const waters: Array<{ pos: [number, number, number]; phase: number }> = [];

    // 3 stacked antiparallel β-sheet planes
    const yLayers = [-0.85, 0, 0.85];
    const strandsPerSheet = 3;
    const residuesPerStrand = 5;

    yLayers.forEach((yBase, sheetIdx) => {
      const sheetGrid: Array<Array<[number, number, number]>> = [];

      for (let s = 0; s < strandsPerSheet; s++) {
        const z = (s - 1) * 0.72;
        const strandPts: Array<[number, number, number]> = [];

        for (let r = 0; r < residuesPerStrand; r++) {
          const x = (r - (residuesPerStrand - 1) / 2) * 0.68;
          // Pleated β-strand zigzag along Y
          const pleatY = yBase + ((r + s) % 2 === 0 ? 0.1 : -0.1);
          const pos: [number, number, number] = [x, pleatY, z];
          strandPts.push(pos);
          nodes.push({ pos, sheetIdx });

          // Covalent backbone bond along the β-strand
          if (r > 0) {
            bonds.push({ start: strandPts[r - 1], end: pos });
          }
        }

        // Inter-strand H-bonds forming the β-sheet
        if (s > 0) {
          for (let r = 0; r < residuesPerStrand; r += 2) {
            bonds.push({ start: sheetGrid[s - 1][r], end: strandPts[r] });
          }
        }
        sheetGrid.push(strandPts);
      }
    });

    // Planar Riboflavin cross-linkers bridging between β-sheet layers
    flavins.push([-0.9, 0.42, 0.36], [0.9, -0.42, -0.36], [0.0, 0.42, -0.55], [0.0, -0.42, 0.55]);

    // Hydration / trapped water cluster sites in hydrophilic hydrogel pores
    const waterCoords: Array<[number, number, number]> = [
      [-1.55, 0.3, 0.2],
      [1.55, -0.25, -0.2],
      [-0.5, 1.35, 0.4],
      [0.55, -1.35, -0.4],
      [0.2, 0.15, 1.35],
      [-0.25, -0.15, -1.35],
    ];
    waterCoords.forEach((pos, idx) => waters.push({ pos, phase: idx * 0.9 }));

    return { sheetNodes: nodes, hBonds: bonds, riboflavinSites: flavins, waterSites: waters };
  }, []);

  useFrame(({ clock }) => {
    if (!networkRef.current) return;
    const t = clock.getElapsedTime();
    networkRef.current.children.forEach((child) => {
      if (child.userData.waterPhase !== undefined) {
        child.position.y =
          child.userData.baseY + Math.sin(t * 1.8 + child.userData.waterPhase) * 0.06;
      }
    });
  });

  return (
    <group ref={networkRef} rotation={[0.28, 0.35, -0.12]}>
      {/* β-Sheet Peptide Backbone & H-Bond Mesh */}
      {hBonds.map((bond, idx) => {
        const start = new THREE.Vector3(...bond.start);
        const end = new THREE.Vector3(...bond.end);
        const mid = start.clone().add(end).multiplyScalar(0.5);
        const dir = end.clone().sub(start);
        const len = dir.length();
        const quat = new THREE.Quaternion().setFromUnitVectors(
          new THREE.Vector3(0, 1, 0),
          dir.normalize()
        );
        return (
          <mesh key={`bond-${idx}`} position={mid} quaternion={quat}>
            <cylinderGeometry args={[0.024, 0.024, len, 10]} />
            <meshStandardMaterial color={palette.bond} roughness={0.35} transparent opacity={0.75} />
          </mesh>
        );
      })}

      {/* β-Sheet Cα Residue Nodes */}
      {sheetNodes.map((node, idx) => (
        <mesh key={`res-${idx}`} position={node.pos}>
          <sphereGeometry args={[0.095, 18, 18]} />
          <meshStandardMaterial
            color={node.sheetIdx === 1 ? palette.secondary : palette.primary}
            roughness={0.25}
            metalness={0.2}
          />
        </mesh>
      ))}

      {/* Planar Riboflavin Cross-Linkers */}
      {riboflavinSites.map((pos, idx) => (
        <group key={`flav-${idx}`} position={pos} rotation={[Math.PI / 2, 0, idx * 0.6]}>
          <mesh>
            <cylinderGeometry args={[0.24, 0.24, 0.06, 6]} />
            <meshStandardMaterial color={palette.tertiary} roughness={0.22} metalness={0.25} />
          </mesh>
        </group>
      ))}

      {/* Trapped Hydration Water Clusters */}
      {waterSites.map((w, idx) => (
        <mesh
          key={`wat-${idx}`}
          position={w.pos}
          userData={{ baseY: w.pos[1], waterPhase: w.phase }}
        >
          <sphereGeometry args={[0.075, 16, 16]} />
          <meshStandardMaterial color={palette.secondary} roughness={0.18} metalness={0.1} />
        </mesh>
      ))}
    </group>
  );
};

/**
 * 2. Single-Walled Carbon Nanotube (SWCNT) cylinder with docked Cellulase enzyme cluster
 */
const CellulaseSwcntModel: React.FC<{ palette: Palette }> = ({ palette }) => {
  const enzymeRef = useRef<THREE.Group>(null);

  const { nanotubeNodes, enzymeNodes } = useMemo(() => {
    const nodes: Array<[number, number, number]> = [];
    const rings = 9;
    const perRing = 12;
    const radius = 0.78;
    const height = 3.4;

    for (let r = 0; r < rings; r++) {
      const y = (r / (rings - 1) - 0.5) * height;
      const offset = (r % 2) * (Math.PI / perRing);
      for (let i = 0; i < perRing; i++) {
        const angle = (i / perRing) * Math.PI * 2 + offset;
        nodes.push([Math.cos(angle) * radius, y, Math.sin(angle) * radius]);
      }
    }

    // Docked catalytic cellulase cluster on the side of the SWCNT
    const enzyme: Array<{ pos: [number, number, number]; size: number; isCatalytic: boolean }> = [];
    const clusterCount = 24;
    for (let i = 0; i < clusterCount; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / clusterCount);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const r = 0.55 + (i % 3) * 0.12;
      enzyme.push({
        pos: [
          1.28 + Math.sin(phi) * Math.cos(theta) * r * 0.85,
          0.15 + Math.cos(phi) * r,
          Math.sin(phi) * Math.sin(theta) * r * 0.85,
        ],
        size: i % 4 === 0 ? 0.16 : 0.12,
        isCatalytic: i % 3 === 0,
      });
    }

    return { nanotubeNodes: nodes, enzymeNodes: enzyme };
  }, []);

  useFrame(({ clock }) => {
    if (!enzymeRef.current) return;
    const t = clock.getElapsedTime();
    enzymeRef.current.position.y = Math.sin(t * 1.6) * 0.06;
  });

  return (
    <group rotation={[0.18, 0, -0.32]}>
      {/* SWCNT lattice wireframe cylinder */}
      <mesh>
        <cylinderGeometry args={[0.78, 0.78, 3.45, 16, 8, true]} />
        <meshStandardMaterial
          color={palette.primary}
          wireframe
          transparent
          opacity={0.45}
        />
      </mesh>

      {/* Carbon atoms */}
      {nanotubeNodes.map((pos, idx) => (
        <mesh key={`c-${idx}`} position={pos}>
          <sphereGeometry args={[0.055, 12, 12]} />
          <meshStandardMaterial color={palette.bond} roughness={0.35} metalness={0.35} />
        </mesh>
      ))}

      {/* Docked Cellulase Enzyme Cluster */}
      <group ref={enzymeRef}>
        {enzymeNodes.map((node, idx) => (
          <mesh key={`enz-${idx}`} position={node.pos}>
            <sphereGeometry args={[node.size, 18, 18]} />
            <meshStandardMaterial
              color={node.isCatalytic ? palette.tertiary : palette.secondary}
              roughness={0.25}
              metalness={0.15}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
};

/**
 * 3. Layered Hexagonal CaCO3 Biomineral Crystal Lattice
 */
const CaCo3CrystalModel: React.FC<{ palette: Palette }> = ({ palette }) => {
  const latticeRef = useRef<THREE.Group>(null);

  const { calciumSites, carbonateSites } = useMemo(() => {
    const ca: Array<[number, number, number]> = [];
    const co3: Array<[number, number, number]> = [];
    const layers = [-1.05, 0, 1.05];

    layers.forEach((y, layerIdx) => {
      const ringRadius = layerIdx === 1 ? 1.25 : 0.92;
      const sides = 6;
      // Center site
      ca.push([0, y, 0]);
      for (let i = 0; i < sides; i++) {
        const angle = (i / sides) * Math.PI * 2 + (layerIdx % 2) * (Math.PI / 6);
        ca.push([Math.cos(angle) * ringRadius, y, Math.sin(angle) * ringRadius]);

        const midAngle = angle + Math.PI / 6;
        co3.push([
          Math.cos(midAngle) * (ringRadius * 0.56),
          y + (layerIdx === 1 ? 0.16 : -0.16),
          Math.sin(midAngle) * (ringRadius * 0.56),
        ]);
      }
    });

    return { calciumSites: ca, carbonateSites: co3 };
  }, []);

  useFrame(({ clock }) => {
    if (!latticeRef.current) return;
    const t = clock.getElapsedTime();
    latticeRef.current.rotation.y = t * 0.12;
  });

  return (
    <group ref={latticeRef} rotation={[0.25, 0.2, 0.1]}>
      {/* Hexagonal crystal prism guides */}
      {[-1.05, 0, 1.05].map((y, idx) => (
        <mesh key={`plane-${idx}`} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <ringGeometry args={[idx === 1 ? 1.22 : 0.89, idx === 1 ? 1.26 : 0.93, 6]} />
          <meshStandardMaterial
            color={palette.bond}
            side={THREE.DoubleSide}
            transparent
            opacity={0.4}
          />
        </mesh>
      ))}

      {/* Ca2+ Ions */}
      {calciumSites.map((pos, idx) => (
        <mesh key={`ca-${idx}`} position={pos}>
          <sphereGeometry args={[0.145, 22, 22]} />
          <meshStandardMaterial color={palette.primary} roughness={0.2} metalness={0.28} />
        </mesh>
      ))}

      {/* Carbonate (CO3 2-) planar trigonal groups */}
      {carbonateSites.map((pos, idx) => (
        <group key={`co3-${idx}`} position={pos}>
          <mesh>
            <sphereGeometry args={[0.09, 16, 16]} />
            <meshStandardMaterial color={palette.secondary} roughness={0.28} metalness={0.2} />
          </mesh>
          {[0, 1, 2].map((oIdx) => {
            const a = (oIdx / 3) * Math.PI * 2;
            return (
              <mesh key={`o-${oIdx}`} position={[Math.cos(a) * 0.16, 0, Math.sin(a) * 0.16]}>
                <sphereGeometry args={[0.065, 14, 14]} />
                <meshStandardMaterial color={palette.tertiary} roughness={0.3} metalness={0.15} />
              </mesh>
            );
          })}
        </group>
      ))}
    </group>
  );
};

export const MoleculeModels: React.FC<MoleculeModelsProps> = ({
  activeModel,
  theme,
  hovered,
  scrollProgress,
  pointerOffset,
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const timeRef = useRef(0);
  const palette = useMemo(() => getPalette(theme), [theme]);

  useFrame((state, delta) => {
    if (!rootRef.current) return;
    timeRef.current += delta;

    // Continuous organic rotation + scroll-linked boost
    const baseSpeed = hovered ? 0.36 : 0.24;
    rootRef.current.rotation.y += delta * (baseSpeed + scrollProgress * 0.35);

    // Smooth pointer hover tilt
    const targetTiltX = hovered ? pointerOffset.y * 0.35 : 0.08;
    const targetTiltZ = hovered ? -pointerOffset.x * 0.25 : 0;
    rootRef.current.rotation.x = THREE.MathUtils.lerp(
      rootRef.current.rotation.x,
      targetTiltX,
      0.08
    );
    rootRef.current.rotation.z = THREE.MathUtils.lerp(
      rootRef.current.rotation.z,
      targetTiltZ,
      0.08
    );

    // Subtle hover scale-up
    const targetScale = hovered ? 1.07 : 1.0;
    const currentScale = rootRef.current.scale.x;
    const nextScale = THREE.MathUtils.lerp(currentScale, targetScale, 0.08);
    rootRef.current.scale.setScalar(nextScale);

    // Gentle camera zoom on scroll
    const targetZ = 5.4 - Math.min(scrollProgress, 1) * 0.75;
    state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, targetZ, 0.06);
  });

  return (
    <group ref={rootRef}>
      {activeModel === 'silk' && <SilkHydrogelModel palette={palette} timeRef={timeRef} />}
      {activeModel === 'cellulase' && <CellulaseSwcntModel palette={palette} />}
      {activeModel === 'caco3' && <CaCo3CrystalModel palette={palette} />}
    </group>
  );
};
