import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { playerRuntime, shouldSkipPerfFrame } from '../../store/playerRuntime';
import { GameSettings, TimeOfDay } from '../../types/game';
import { getProceduralTextures } from './proceduralTextures';

interface SouthMelatiHydroponicPondProps {
  timeOfDay: TimeOfDay;
  settings: GameSettings;
}

const FISH_SPECS = [
  { color: '#f97316', phase: 0.0, rx: 0.72, rz: 0.42, speed: 1.15 },
  { color: '#fb923c', phase: 1.2, rx: 0.58, rz: 0.36, speed: 1.35 },
  { color: '#ef4444', phase: 2.4, rx: 0.66, rz: 0.44, speed: 1.05 },
  { color: '#facc15', phase: 3.5, rx: 0.52, rz: 0.32, speed: 1.42 },
  { color: '#e2e8f0', phase: 4.7, rx: 0.64, rz: 0.38, speed: 1.22 },
  { color: '#fb7185', phase: 5.6, rx: 0.48, rz: 0.3, speed: 1.3 },
];

/**
 * Menghidupkan halaman hijau bersama di Selatan Perumahan Melati ([27.5, 0, 81.5]) di belakang rumah warga RT 04:
 * - Jalan setapak batu melalui lorong hijau antara rumah warga Jl. Melati menuju kebun belakang
 * - Kolam Batu Ikan Nila Merah & Mas Koki RT 04 dengan 6 ikan berenang hidup & pancuran aerator bambu
 * - Rak Hidroponik Pipa Paralon 3 Tingkat (Pakcoy & Selada Segar PKK) berlampu tumbuh hangat
 * - Pergola & Bangku Kayu Teduh menghadap kolam ikan warga
 */
export const SouthMelatiHydroponicPond: React.FC<SouthMelatiHydroponicPondProps> = ({
  timeOfDay,
  settings,
}) => {
  const textures = useMemo(() => getProceduralTextures(), []);
  const fishGroupRef = useRef<THREE.Group>(null);
  const rippleRef = useRef<THREE.Mesh>(null);
  const isWarmLit = timeOfDay === 'sunset' || timeOfDay === 'rain_dusk' || timeOfDay === 'night';

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    if (playerRuntime.melatiFishFeedTimer > 0) {
      playerRuntime.melatiFishFeedTimer = Math.max(0, playerRuntime.melatiFishFeedTimer - dt);
    }
    if (shouldSkipPerfFrame(27.5, 81.5, 50)) return;

    const t = clock.getElapsedTime();
    const feeding = playerRuntime.melatiFishFeedTimer > 0;

    if (fishGroupRef.current) {
      fishGroupRef.current.children.forEach((fish, idx) => {
        const spec = FISH_SPECS[idx];
        if (!spec) return;
        const spd = spec.speed * (feeding ? 2.15 : 1.0);
        const radScale = feeding ? 0.52 : 1.0;
        const a = t * spd + spec.phase;
        const nx = Math.cos(a) * spec.rx * radScale;
        const nz = Math.sin(a * 1.4) * spec.rz * radScale;
        const dx = -Math.sin(a) * spec.rx * spd;
        const dz = Math.cos(a * 1.4) * 1.4 * spec.rz * spd;
        fish.position.set(nx, 0.31, nz);
        fish.rotation.y = Math.atan2(dx, dz);
      });
    }

    if (rippleRef.current) {
      const s = (feeding ? 1.25 : 0.85) + Math.sin(t * (feeding ? 7.5 : 3.2)) * 0.16;
      rippleRef.current.scale.set(s, 1, s);
    }
  });

  return (
    <group>
      {/* Batu Pijakan Lorong Hijau Antara Rumah Warga (x = 23.1, z = 66.5..79.5) menuju Kolam Selatan */}
      {[66.5, 69.0, 71.5, 74.0, 76.5, 78.8].map((sz, idx) => (
        <mesh
          key={`smh-step-${idx}`}
          position={[23.1 + (idx % 2) * 0.16, 0.018, sz]}
          receiveShadow
        >
          <cylinderGeometry args={[0.42, 0.46, 0.04, 8]} />
          <meshStandardMaterial map={textures.paving} color="#94a3b8" roughness={0.9} />
        </mesh>
      ))}
      {[24.4, 25.8].map((sx, idx) => (
        <mesh key={`smh-turn-${idx}`} position={[sx, 0.018, 80.1]} receiveShadow>
          <cylinderGeometry args={[0.42, 0.46, 0.04, 8]} />
          <meshStandardMaterial map={textures.paving} color="#94a3b8" roughness={0.9} />
        </mesh>
      ))}

      <group position={[27.5, 0, 81.5]}>
        {/* ================================================================ */}
        {/* 1. PERGOLA TEDUH & BANGKU KAYU MENGHADAP KOLAM ([26.9, 0, 79.8]) */}
        {/* ================================================================ */}
        <group position={[-0.6, 0, -1.7]}>
          <mesh position={[0, 0.025, 0.25]} receiveShadow>
            <boxGeometry args={[2.8, 0.05, 2.1]} />
            <meshStandardMaterial map={textures.paving} color="#64748b" roughness={0.88} />
          </mesh>
          {[
            [-1.25, -0.65],
            [1.25, -0.65],
            [-1.25, 1.15],
            [1.25, 1.15],
          ].map(([px, pz], idx) => (
            <mesh key={`smh-post-${idx}`} position={[px, 1.24, pz]} castShadow>
              <boxGeometry args={[0.12, 2.42, 0.12]} />
              <meshStandardMaterial color="#4a3120" roughness={0.82} />
            </mesh>
          ))}
          {[-0.45, 0, 0.45, 0.9].map((rz, idx) => (
            <mesh key={`smh-slat-${idx}`} position={[0, 2.46, rz]} castShadow>
              <boxGeometry args={[2.85, 0.07, 0.12]} />
              <meshStandardMaterial color="#5c3d28" roughness={0.8} />
            </mesh>
          ))}
          <mesh position={[0, 2.53, 0.25]}>
            <boxGeometry args={[2.75, 0.04, 1.95]} />
            <meshStandardMaterial color="#2f5e38" roughness={0.86} />
          </mesh>

          {/* Bangku Kayu Jati Menghadap Selatan (+Z) ke Kolam & Rak Hidroponik */}
          <mesh position={[0, 0.42, 0.12]} castShadow receiveShadow>
            <boxGeometry args={[1.8, 0.07, 0.52]} />
            <meshStandardMaterial map={textures.woodSlat} color="#7c5335" roughness={0.76} />
          </mesh>
          <mesh position={[0, 0.72, -0.12]} rotation={[-0.12, 0, 0]} castShadow>
            <boxGeometry args={[1.78, 0.5, 0.06]} />
            <meshStandardMaterial map={textures.woodSlat} color="#5e3e27" roughness={0.8} />
          </mesh>
          {[-0.72, 0.72].map((bx, idx) => (
            <mesh key={`smh-bleg-${idx}`} position={[bx, 0.21, 0.12]} castShadow>
              <boxGeometry args={[0.09, 0.42, 0.46]} />
              <meshStandardMaterial color="#3b2618" roughness={0.85} />
            </mesh>
          ))}

          {/* Bohlam Gantung Pergola */}
          <mesh position={[0, 2.28, 0.3]}>
            <sphereGeometry args={[0.09, 10, 10]} />
            <meshStandardMaterial
              color="#fff3c4"
              emissive="#fbbf24"
              emissiveIntensity={isWarmLit ? 2.8 : 0.25}
            />
          </mesh>
        </group>

        {/* ================================================================ */}
        {/* 2. KOLAM BATU IKAN NILA MERAH & MAS KOKI RT 04 ([29.2, 0, 81.7]) */}
        {/* ================================================================ */}
        <group position={[1.7, 0, 0.2]}>
          {/* Dinding Kolam Batu Alam */}
          <mesh position={[0, 0.21, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.6, 0.42, 1.82]} />
            <meshStandardMaterial map={textures.paving} color="#57534e" roughness={0.88} />
          </mesh>
          {/* Permukaan Air Kolam Jernih Kehijauan */}
          <mesh position={[0, 0.37, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[2.26, 1.48]} />
            <meshStandardMaterial color="#0f5c6e" roughness={0.2} metalness={0.18} />
          </mesh>
          {/* Riak Air Aerator & Taburan Pakan */}
          <mesh ref={rippleRef} position={[0.45, 0.38, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.14, 0.24, 16]} />
            <meshBasicMaterial color="#bae6fd" transparent opacity={0.55} />
          </mesh>
          {/* Pancuran Bambu Aerator di Bibir Timur Kolam */}
          <mesh position={[1.05, 0.58, 0]} rotation={[0, 0, 0.52]} castShadow>
            <cylinderGeometry args={[0.04, 0.045, 0.68, 8]} />
            <meshStandardMaterial color="#65a30d" roughness={0.76} />
          </mesh>

          {/* Kaleng Pakan Ikan & Buku Catatan Panen di Sudut Barat-Utara Bibir Kolam */}
          <mesh position={[-1.02, 0.49, -0.74]} castShadow>
            <cylinderGeometry args={[0.085, 0.085, 0.16, 12]} />
            <meshStandardMaterial color="#eab308" metalness={0.35} roughness={0.45} />
          </mesh>

          {/* 6 Ikan Nila Merah & Mas Koki Berenang */}
          <group ref={fishGroupRef}>
            {FISH_SPECS.map((f, idx) => (
              <group key={`smh-fish-${idx}`} position={[0, 0.31, 0]}>
                <mesh scale={[0.55, 0.45, 1.35]}>
                  <sphereGeometry args={[0.075, 8, 6]} />
                  <meshStandardMaterial color={f.color} roughness={0.35} />
                </mesh>
              </group>
            ))}
          </group>
        </group>

        {/* ================================================================ */}
        {/* 3. RAK HIDROPONIK PIPA PARALON 3 TINGKAT PKK ([25.3, 0, 82.6])   */}
        {/* ================================================================ */}
        <group position={[-2.2, 0, 1.1]}>
          {/* Rangka Kayu A-Frame */}
          {[-0.98, 0.98].map((fx, idx) => (
            <group key={`smh-frame-${idx}`} position={[fx, 0, 0]}>
              <mesh position={[0, 0.62, -0.24]} rotation={[0.24, 0, 0]} castShadow>
                <boxGeometry args={[0.07, 1.3, 0.07]} />
                <meshStandardMaterial color="#5c3d28" roughness={0.85} />
              </mesh>
              <mesh position={[0, 0.62, 0.24]} rotation={[-0.24, 0, 0]} castShadow>
                <boxGeometry args={[0.07, 1.3, 0.07]} />
                <meshStandardMaterial color="#5c3d28" roughness={0.85} />
              </mesh>
            </group>
          ))}

          {/* 3 Pipa Paralon Putih Bertingkat + 15 Rumpun Sayur Pakcoy & Selada */}
          {[
            [0.46, 0.22],
            [0.78, 0.0],
            [1.1, -0.2],
          ].map(([py, pz], tierIdx) => (
            <group key={`smh-pipe-${tierIdx}`} position={[0, py, pz]}>
              <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
                <cylinderGeometry args={[0.058, 0.058, 2.24, 10]} />
                <meshStandardMaterial color="#f1f5f9" roughness={0.35} />
              </mesh>
              {[-0.84, -0.42, 0, 0.42, 0.84].map((vx, vi) => (
                <mesh key={`smh-veg-${tierIdx}-${vi}`} position={[vx, 0.09, 0]} castShadow>
                  <dodecahedronGeometry args={[0.095, 0]} />
                  <meshStandardMaterial
                    color={(tierIdx + vi) % 2 === 0 ? '#22c55e' : '#16a34a'}
                    roughness={0.72}
                  />
                </mesh>
              ))}
            </group>
          ))}

          {/* Lampu Tumbuh Surya Hangat di Atas Rak Hidroponik */}
          <mesh position={[0, 1.36, -0.1]}>
            <boxGeometry args={[2.1, 0.035, 0.06]} />
            <meshStandardMaterial
              color="#fef9c3"
              emissive="#fde047"
              emissiveIntensity={isWarmLit ? 2.2 : 0.15}
            />
          </mesh>
        </group>

        {isWarmLit && settings.graphicsQuality !== 'potato' && (
          <pointLight position={[0, 2.1, -0.2]} color="#ffd584" intensity={1.75} distance={10} decay={1.8} />
        )}
      </group>
    </group>
  );
};
