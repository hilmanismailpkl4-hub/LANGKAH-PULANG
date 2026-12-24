import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { playerRuntime, shouldSkipPerfFrame } from '../../store/playerRuntime';
import { GameSettings, TimeOfDay } from '../../types/game';
import { getProceduralTextures } from './proceduralTextures';

interface NorthCourtyardAngklungParkProps {
  timeOfDay: TimeOfDay;
  settings: GameSettings;
}

function createCourtyardPlaqueTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#231812';
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = '#eab308';
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, 500, 116);
  ctx.fillStyle = '#fef3c7';
  ctx.font = 'bold 25px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('TAMAN HARMONI PELATARAN UTARA', 256, 46);
  ctx.fillStyle = '#fde68a';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('ANGKLUNG BAMBU PUBLIK · KOLAM TERATAI · RUANG JEDA KOTA', 256, 88);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const ANGKLUNG_TUBES = [
  { x: -0.44, len: 0.62, radius: 0.036, note: 'Do' },
  { x: -0.22, len: 0.55, radius: 0.034, note: 'Re' },
  { x: 0.0, len: 0.49, radius: 0.032, note: 'Mi' },
  { x: 0.22, len: 0.42, radius: 0.03, note: 'Sol' },
  { x: 0.44, len: 0.37, radius: 0.028, note: 'La' },
];

/**
 * Menghidupkan Pelataran Utara di belakang Menara Nusantara ([33.5, 0, -53.5]):
 * - Teras Batu Andesit & Pergola Kayu Jati Berkanopi Kaca Teduh (otomatis melipat payung saat hujan)
 * - Instalasi Angklung Bambu Taman Publik 5 Nada Pentatonis yang bergoyang saat dimainkan
 * - Kolam Cermin Batu Andesit Berbunga Teratai & Pancuran Bambu di sisi barat pelataran
 * - Bangku Kayu Jati Panjang Menghadap Boulevard Utara & Untaian Lampu Edison Hangat
 */
export const NorthCourtyardAngklungPark: React.FC<NorthCourtyardAngklungParkProps> = ({
  timeOfDay,
}) => {
  const textures = useMemo(() => getProceduralTextures(), []);
  const plaqueTex = useMemo(() => createCourtyardPlaqueTexture(), []);
  const isWarmLit = timeOfDay !== 'morning';

  const tubeRefs = useRef<(THREE.Group | null)[]>([]);
  const waterJetRef = useRef<THREE.Mesh>(null);
  const lotusGroupRef = useRef<THREE.Group>(null);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    if (playerRuntime.northAngklungTimer > 0) {
      playerRuntime.northAngklungTimer = Math.max(0, playerRuntime.northAngklungTimer - dt);
    }

    if (shouldSkipPerfFrame(33.5, -53.5, 54)) return;
    const t = clock.getElapsedTime();
    const activeTimer = playerRuntime.northAngklungTimer;

    for (let i = 0; i < ANGKLUNG_TUBES.length; i++) {
      const g = tubeRefs.current[i];
      if (!g) continue;
      if (activeTimer > 0) {
        // Getaran khas tabung angklung berurutan dari nada rendah ke tinggi
        const wave = Math.max(0, Math.min(1, (4.2 - activeTimer - i * 0.16) * 3.5));
        const decay = Math.min(1, activeTimer * 0.85);
        g.rotation.z = Math.sin(t * 28 + i * 1.4) * 0.16 * wave * decay;
        g.rotation.x = Math.cos(t * 19 + i) * 0.05 * wave * decay;
      } else {
        g.rotation.z = Math.sin(t * 1.5 + i * 0.8) * 0.018;
        g.rotation.x = 0;
      }
    }

    if (waterJetRef.current) {
      waterJetRef.current.scale.x = 0.92 + Math.sin(t * 9.5) * 0.1;
      waterJetRef.current.scale.z = 0.92 + Math.cos(t * 8.5) * 0.1;
    }

    if (lotusGroupRef.current) {
      lotusGroupRef.current.position.y = 0.455 + Math.sin(t * 1.8) * 0.008;
    }
  });

  return (
    <group position={[33.5, 0, -53.5]}>
      {/* ==================================================================== */}
      {/* 1. TERAS BATU ANDESIT BERUNDAK & PERGOLA KAYU JATI TEDUH             */}
      {/* ==================================================================== */}
      <mesh position={[0, 0.04, 0]} receiveShadow>
        <boxGeometry args={[7.8, 0.08, 5.8]} />
        <meshStandardMaterial map={textures.paving} color="#64748b" roughness={0.84} />
      </mesh>
      {/* Bingkai Lis Batu Krem */}
      <mesh position={[0, 0.082, 0]} receiveShadow>
        <boxGeometry args={[6.8, 0.012, 4.9]} />
        <meshStandardMaterial color="#94a3b8" roughness={0.78} />
      </mesh>

      {/* 4 Tiang Baja & Kayu Jati Penyangga Pergola (world [30.5/-55.8], [36.5/-55.8], [30.5/-51.4], [36.5/-51.4]) */}
      {[
        [-3.0, -2.3],
        [3.0, -2.3],
        [-3.0, 2.1],
        [3.0, 2.1],
      ].map(([px, pz], idx) => (
        <group key={`ncp-pil-${idx}`} position={[px, 0.08, pz]}>
          <mesh position={[0, 0.16, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.34, 0.32, 0.34]} />
            <meshStandardMaterial color="#334155" roughness={0.8} />
          </mesh>
          <mesh position={[0, 1.56, 0]} castShadow>
            <boxGeometry args={[0.2, 2.56, 0.2]} />
            <meshStandardMaterial map={textures.woodSlat} color="#6b4226" roughness={0.76} />
          </mesh>
        </group>
      ))}

      {/* Balok Utama, Kisi Kayu & Kanopi Kaca Teduh Hujan */}
      <group position={[0, 2.92, -0.1]}>
        {[-2.3, 2.1].map((bz, bi) => (
          <mesh key={`ncp-mb-${bi}`} position={[0, 0, bz]} castShadow>
            <boxGeometry args={[6.6, 0.18, 0.2]} />
            <meshStandardMaterial color="#4a2e1b" roughness={0.78} />
          </mesh>
        ))}
        {[-2.7, -1.8, -0.9, 0, 0.9, 1.8, 2.7].map((rx, ri) => (
          <mesh key={`ncp-rf-${ri}`} position={[rx, 0.12, -0.1]} castShadow>
            <boxGeometry args={[0.11, 0.12, 4.9]} />
            <meshStandardMaterial map={textures.woodSlat} color="#7c4d2b" roughness={0.74} />
          </mesh>
        ))}
        {/* Panel Kaca Akrilik Teduh Hujan Berwarna Amber Lembut */}
        <mesh position={[0, 0.2, -0.1]}>
          <boxGeometry args={[6.55, 0.04, 4.88]} />
          <meshStandardMaterial
            color="#bae6fd"
            transparent
            opacity={0.34}
            roughness={0.18}
            metalness={0.25}
          />
        </mesh>

        {/* Papan Nama Kayu Bercahaya Menghadap Selatan (ke arah Menara & Boulevard) */}
        <mesh position={[0, -0.22, 2.24]}>
          <boxGeometry args={[3.5, 0.56, 0.09]} />
          <meshStandardMaterial
            map={plaqueTex}
            emissiveMap={plaqueTex}
            emissive="#ffffff"
            emissiveIntensity={isWarmLit ? 0.85 : 0.18}
            roughness={0.45}
          />
        </mesh>

        {/* 5 Lampu Gantung Edison Hangat */}
        {[-2.1, -1.05, 0, 1.05, 2.1].map((lx, li) => (
          <group key={`ncp-ed-${li}`} position={[lx, -0.18, -0.1 + (li % 2 === 0 ? 0.45 : -0.45)]}>
            <mesh position={[0, 0.1, 0]}>
              <cylinderGeometry args={[0.008, 0.008, 0.2, 6]} />
              <meshBasicMaterial color="#1e293b" />
            </mesh>
            <mesh position={[0, -0.04, 0]}>
              <sphereGeometry args={[0.075, 10, 10]} />
              <meshStandardMaterial
                color="#fef3c7"
                emissive="#f59e0b"
                emissiveIntensity={isWarmLit ? 2.7 : 0.18}
              />
            </mesh>
          </group>
        ))}
      </group>

      {isWarmLit && (
        <pointLight position={[0, 2.45, -0.2]} color="#ffc470" intensity={14} distance={15} decay={1.7} />
      )}

      {/* ==================================================================== */}
      {/* 2. BANGKU KAYU JATI PANJANG PELATARAN UTARA (world [32.1, 0, -55.1]) */}
      {/* ==================================================================== */}
      <group position={[-1.4, 0.08, -1.6]}>
        <mesh position={[0, 0.38, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.0, 0.08, 0.56]} />
          <meshStandardMaterial map={textures.woodSlat} color="#7c4a28" roughness={0.74} />
        </mesh>
        <mesh position={[0, 0.72, -0.24]} rotation={[-0.1, 0, 0]} castShadow>
          <boxGeometry args={[2.0, 0.46, 0.07]} />
          <meshStandardMaterial map={textures.woodSlat} color="#7c4a28" roughness={0.74} />
        </mesh>
        {[-0.82, 0.82].map((lx, li) => (
          <mesh key={`ncp-bl-${li}`} position={[lx, 0.19, 0]} castShadow>
            <boxGeometry args={[0.1, 0.38, 0.5]} />
            <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.38} />
          </mesh>
        ))}
      </group>

      {/* ==================================================================== */}
      {/* 3. INSTALASI ANGKLUNG BAMBU PUBLIK 5 NADA (world [35.2, 0, -54.6])   */}
      {/* ==================================================================== */}
      <group position={[1.7, 0.08, -1.1]}>
        {/* Alas Batu & Tiang Gawang Kayu Ukir */}
        <mesh position={[0, 0.05, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.42, 0.1, 0.56]} />
          <meshStandardMaterial color="#475569" roughness={0.82} />
        </mesh>
        {[-0.6, 0.6].map((sx, si) => (
          <mesh key={`angk-post-${si}`} position={[sx, 0.78, 0]} castShadow>
            <cylinderGeometry args={[0.045, 0.055, 1.42, 10]} />
            <meshStandardMaterial color="#5c361d" roughness={0.78} />
          </mesh>
        ))}
        {/* Palang Bambu Wulung Atas & Bawah */}
        <mesh position={[0, 1.42, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.042, 0.042, 1.36, 10]} />
          <meshStandardMaterial color="#78492a" roughness={0.72} />
        </mesh>
        <mesh position={[0, 0.42, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.024, 0.024, 1.24, 8]} />
          <meshStandardMaterial color="#78492a" roughness={0.76} />
        </mesh>

        {/* 5 Unit Angklung Bambu Gantung (Sepasang Tabung Resonator + Rangka Rotan) */}
        {ANGKLUNG_TUBES.map((tb, idx) => (
          <group
            key={`angk-unit-${tb.note}`}
            ref={(el) => {
              tubeRefs.current[idx] = el;
            }}
            position={[tb.x, 1.38, 0]}
          >
            {/* Tali Rotan Penggantung */}
            <mesh position={[0, -0.09, 0]}>
              <cylinderGeometry args={[0.007, 0.007, 0.18, 6]} />
              <meshStandardMaterial color="#d97706" roughness={0.85} />
            </mesh>
            {/* Tabung Bambu Besar & Tabung Oktaf Kecil */}
            <mesh position={[-0.026, -0.18 - tb.len * 0.5, 0]} castShadow>
              <cylinderGeometry args={[tb.radius * 0.82, tb.radius, tb.len, 10]} />
              <meshStandardMaterial color="#d4a359" roughness={0.62} />
            </mesh>
            <mesh position={[0.028, -0.18 - tb.len * 0.38, 0]} castShadow>
              <cylinderGeometry args={[tb.radius * 0.68, tb.radius * 0.82, tb.len * 0.76, 10]} />
              <meshStandardMaterial color="#dfb36b" roughness={0.6} />
            </mesh>
            {/* Tabung Dasar Horizontal Angklung */}
            <mesh position={[0, -0.2 - tb.len, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.026, 0.026, 0.15, 8]} />
              <meshStandardMaterial color="#b07d3c" roughness={0.7} />
            </mesh>
          </group>
        ))}
      </group>

      {/* ==================================================================== */}
      {/* 4. KOLAM CERMIN TERATAI & PANCURAN BAMBU (world [28.6, 0, -53.5])    */}
      {/* ==================================================================== */}
      <group position={[-4.9, 0, 0]}>
        {/* Dinding Bak Batu Andesit */}
        <mesh position={[0, 0.26, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.35, 0.52, 2.55]} />
          <meshStandardMaterial map={textures.paving} color="#475569" roughness={0.82} />
        </mesh>
        {/* Permukaan Air Biru Kehijauan Jernih */}
        <mesh position={[0, 0.45, 0]}>
          <boxGeometry args={[1.98, 0.16, 2.18]} />
          <meshStandardMaterial color="#0e7490" roughness={0.16} metalness={0.42} />
        </mesh>

        {/* Pancuran Bambu & Aliran Air Jernih */}
        <group position={[-0.78, 0.52, 0]}>
          <mesh position={[0, 0.24, 0]} rotation={[0, 0, -0.18]} castShadow>
            <cylinderGeometry args={[0.048, 0.056, 0.52, 10]} />
            <meshStandardMaterial color="#65a30d" roughness={0.72} />
          </mesh>
          <mesh position={[0.18, 0.42, 0]} rotation={[0, 0, -1.22]} castShadow>
            <cylinderGeometry args={[0.036, 0.04, 0.42, 10]} />
            <meshStandardMaterial color="#84cc16" roughness={0.68} />
          </mesh>
          <mesh ref={waterJetRef} position={[0.36, 0.16, 0]}>
            <cylinderGeometry args={[0.018, 0.028, 0.42, 8]} />
            <meshStandardMaterial
              color="#bae6fd"
              emissive="#38bdf8"
              emissiveIntensity={0.35}
              transparent
              opacity={0.78}
            />
          </mesh>
        </group>

        {/* 3 Daun & Bunga Teratai Mengapung Lembut */}
        <group ref={lotusGroupRef} position={[0.15, 0.455, 0]}>
          {[
            [-0.12, -0.52, '#f472b6'],
            [0.34, 0.12, '#fbcfe8'],
            [-0.22, 0.58, '#fde047'],
          ].map(([lx, lz, flowerCol], li) => (
            <group key={`nc-lot-${li}`} position={[lx as number, 0, lz as number]}>
              <mesh rotation={[-Math.PI / 2, 0, li * 1.1]}>
                <circleGeometry args={[0.23, 14]} />
                <meshStandardMaterial color="#15803d" roughness={0.78} />
              </mesh>
              <mesh position={[0, 0.045, 0]}>
                <coneGeometry args={[0.085, 0.11, 7]} />
                <meshStandardMaterial
                  color={flowerCol as string}
                  emissive={flowerCol as string}
                  emissiveIntensity={isWarmLit ? 0.25 : 0.06}
                  roughness={0.6}
                />
              </mesh>
            </group>
          ))}
        </group>
      </group>

      {/* 2 Pot Tanaman Monstera Tropis Penyejuk Sisi Timur Teras */}
      {[-1.7, 1.5].map((pz, pi) => (
        <group key={`ncp-pot-${pi}`} position={[3.55, 0.08, pz]}>
          <mesh position={[0, 0.22, 0]} castShadow>
            <cylinderGeometry args={[0.24, 0.18, 0.44, 12]} />
            <meshStandardMaterial color="#9a3412" roughness={0.82} />
          </mesh>
          <mesh position={[0, 0.58, 0]} castShadow>
            <dodecahedronGeometry args={[0.32, 0]} />
            <meshStandardMaterial color={pi === 0 ? '#15803d' : '#16a34a'} roughness={0.78} />
          </mesh>
        </group>
      ))}
    </group>
  );
};
