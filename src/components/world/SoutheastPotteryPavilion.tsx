import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { playerRuntime, shouldSkipPerfFrame } from '../../store/playerRuntime';
import { GameSettings, TimeOfDay } from '../../types/game';
import { getProceduralTextures } from './proceduralTextures';

interface SoutheastPotteryPavilionProps {
  timeOfDay: TimeOfDay;
  settings: GameSettings;
}

function createPotterySignTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#3b1d12';
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, 500, 116);
  ctx.fillStyle = '#fef3c7';
  ctx.font = 'bold 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SAUNG GERABAH & KENDI SENJA', 256, 46);
  ctx.fillStyle = '#fdba74';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('KERAJINAN TANAH LIAT WARGA · KENDI AIR · POT TERAKOTA', 256, 88);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Menghidupkan sudut Selatan-Tenggara di ujung Jl. Stasiun Timur ([62.5, 0, 77.0]):
 * - Jalan Setapak Batu Alam dari ujung selatan Jl. Stasiun Timur & arah Pendopo Timur Melati
 * - Saung Kayu Jati Beratap Genteng Terakota (teduh hujan otomatis + suara langkah lantai kayu)
 * - Meja Putar Roda Gerabah Tanah Liat Interaktif (berputar membentuk kendi basah saat disentuh)
 * - Rak Pajangan Kendi Air Tradisional, Cobek & Gentong Terakota + Bangku Istirahat & Lentera Rotan
 */
export const SoutheastPotteryPavilion: React.FC<SoutheastPotteryPavilionProps> = ({
  timeOfDay,
}) => {
  const textures = useMemo(() => getProceduralTextures(), []);
  const signTex = useMemo(() => createPotterySignTexture(), []);
  const isWarmLit = timeOfDay !== 'morning';

  const wheelTopRef = useRef<THREE.Group>(null);
  const flywheelRef = useRef<THREE.Mesh>(null);
  const lanternRef = useRef<THREE.Group>(null);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    if (playerRuntime.sePotterySpinTimer > 0) {
      playerRuntime.sePotterySpinTimer = Math.max(0, playerRuntime.sePotterySpinTimer - dt);
    }

    if (shouldSkipPerfFrame(62.5, 77.0, 54)) return;
    const t = clock.getElapsedTime();

    const spinTimer = playerRuntime.sePotterySpinTimer;
    if (spinTimer > 0) {
      const omega = Math.min(7.5, spinTimer * 2.6);
      if (wheelTopRef.current) wheelTopRef.current.rotation.y += dt * omega;
      if (flywheelRef.current) flywheelRef.current.rotation.y += dt * omega;
    }

    if (lanternRef.current) {
      lanternRef.current.rotation.z = Math.sin(t * 1.25) * 0.035;
    }
  });

  return (
    <group>
      {/* ==================================================================== */}
      {/* 1. BATU PIJAKAN TAMAN DARI UJUNG JL. STASIUN TIMUR & PENDOPO TIMUR   */}
      {/* ==================================================================== */}
      {[65.2, 67.4, 69.6, 71.8, 73.8].map((sz, idx) => (
        <mesh
          key={`sep-st-n-${idx}`}
          position={[62.7 + (idx % 2 === 0 ? -0.18 : 0.18), 0.02, sz]}
          receiveShadow
        >
          <cylinderGeometry args={[0.46, 0.5, 0.04, 10]} />
          <meshStandardMaterial map={textures.paving} color="#78716c" roughness={0.88} />
        </mesh>
      ))}
      {[50.2, 52.8, 55.4, 58.0].map((sx, idx) => (
        <mesh
          key={`sep-st-w-${idx}`}
          position={[sx, 0.02, 75.8 + (idx % 2 === 0 ? 0.16 : -0.16)]}
          receiveShadow
        >
          <cylinderGeometry args={[0.42, 0.46, 0.04, 10]} />
          <meshStandardMaterial map={textures.paving} color="#78716c" roughness={0.88} />
        </mesh>
      ))}

      {/* ==================================================================== */}
      {/* 2. SAUNG KAYU JATI & ATAP GENTENG TERAKOTA ([62.5, 0, 77.0])         */}
      {/* ==================================================================== */}
      <group position={[62.5, 0, 77.0]}>
        {/* Dek Kayu Panggung Rendah (top y = 0.12) */}
        <mesh position={[0, 0.06, 0]} receiveShadow castShadow>
          <boxGeometry args={[5.2, 0.12, 4.2]} />
          <meshStandardMaterial map={textures.woodFloor} color="#855634" roughness={0.76} />
        </mesh>
        {/* Lis Batu Bata Terakota di Keliling Dek */}
        <mesh position={[0, 0.025, 0]} receiveShadow>
          <boxGeometry args={[5.5, 0.05, 4.5]} />
          <meshStandardMaterial color="#9a3412" roughness={0.86} />
        </mesh>

        {/* 4 Tiang Sudut Kayu Jati ([60.2, 75.2], [64.8, 75.2], [60.2, 78.8], [64.8, 78.8]) */}
        {[
          [-2.3, -1.8],
          [2.3, -1.8],
          [-2.3, 1.8],
          [2.3, 1.8],
        ].map(([px, pz], idx) => (
          <group key={`sep-pil-${idx}`} position={[px, 0.12, pz]}>
            <mesh position={[0, 0.14, 0]} castShadow>
              <boxGeometry args={[0.3, 0.28, 0.3]} />
              <meshStandardMaterial color="#57534e" roughness={0.84} />
            </mesh>
            <mesh position={[0, 1.44, 0]} castShadow>
              <boxGeometry args={[0.19, 2.36, 0.19]} />
              <meshStandardMaterial map={textures.woodSlat} color="#5c381e" roughness={0.78} />
            </mesh>
          </group>
        ))}

        {/* Balok Plafon, Atap Limasan Genteng Terakota & Mahkota Bubungan Tanah Liat */}
        <mesh position={[0, 2.74, 0]} castShadow>
          <boxGeometry args={[5.5, 0.14, 4.5]} />
          <meshStandardMaterial color="#4a2c17" roughness={0.8} />
        </mesh>
        <mesh position={[0, 3.36, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[4.15, 1.18, 4]} />
          <meshStandardMaterial map={textures.roofTile} color="#b45338" roughness={0.78} />
        </mesh>
        {/* Hiasan Mahkota Kendi Terakota di Puncak Atap */}
        <mesh position={[0, 4.02, 0]} castShadow>
          <sphereGeometry args={[0.16, 10, 10]} />
          <meshStandardMaterial color="#c2410c" roughness={0.72} />
        </mesh>
        <mesh position={[0, 4.22, 0]}>
          <coneGeometry args={[0.07, 0.22, 8]} />
          <meshStandardMaterial color="#ea580c" roughness={0.7} />
        </mesh>

        {/* Papan Nama Sanggar Menghadap Utara (ke arah Jl. Stasiun Timur) */}
        <mesh position={[0, 2.52, -2.08]}>
          <boxGeometry args={[3.3, 0.54, 0.08]} />
          <meshStandardMaterial
            map={signTex}
            emissiveMap={signTex}
            emissive="#ffffff"
            emissiveIntensity={isWarmLit ? 0.85 : 0.18}
            roughness={0.48}
          />
        </mesh>

        {/* Lentera Anyaman Rotan Gantung Hangat */}
        <group ref={lanternRef} position={[0, 2.66, 0]}>
          <mesh position={[0, -0.14, 0]}>
            <cylinderGeometry args={[0.01, 0.01, 0.28, 6]} />
            <meshBasicMaterial color="#292524" />
          </mesh>
          <mesh position={[0, -0.38, 0]} castShadow>
            <cylinderGeometry args={[0.18, 0.14, 0.28, 12]} />
            <meshStandardMaterial
              color="#d97706"
              emissive="#f59e0b"
              emissiveIntensity={isWarmLit ? 1.85 : 0.12}
              roughness={0.68}
            />
          </mesh>
        </group>
        {isWarmLit && (
          <pointLight position={[0, 2.15, 0]} color="#ffbe66" intensity={13} distance={14} decay={1.7} />
        )}

        {/* ==================================================================== */}
        {/* 3. RAK PAJANGAN KENDI AIR, COBEK & POT TERAKOTA (world [62.5, 78.55])*/}
        {/* ==================================================================== */}
        <group position={[0, 0.12, 1.55]}>
          {[0.38, 0.92].map((sy, si) => (
            <mesh key={`sep-sh-${si}`} position={[0, sy, 0]} castShadow receiveShadow>
              <boxGeometry args={[2.95, 0.07, 0.52]} />
              <meshStandardMaterial map={textures.woodSlat} color="#6b4226" roughness={0.78} />
            </mesh>
          ))}
          {[-1.32, 0, 1.32].map((lx, li) => (
            <mesh key={`sep-sl-${li}`} position={[lx, 0.56, 0]} castShadow>
              <boxGeometry args={[0.09, 1.12, 0.46]} />
              <meshStandardMaterial color="#4a2c17" roughness={0.82} />
            </mesh>
          ))}

          {/* 4 Kendi Air Terakota Nusantara di Rak Atas */}
          {[-1.02, -0.34, 0.34, 1.02].map((kx, ki) => (
            <group key={`kendi-${ki}`} position={[kx, 0.96, 0]}>
              <mesh position={[0, 0.13, 0]} castShadow>
                <sphereGeometry args={[0.135, 12, 10]} />
                <meshStandardMaterial
                  color={ki % 2 === 0 ? '#c25934' : '#b44a27'}
                  roughness={0.72}
                />
              </mesh>
              <mesh position={[0, 0.29, 0]} castShadow>
                <cylinderGeometry args={[0.036, 0.052, 0.16, 10]} />
                <meshStandardMaterial color="#c25934" roughness={0.72} />
              </mesh>
              {/* Cerat Kendi Miring */}
              <mesh position={[0.11, 0.19, 0]} rotation={[0, 0, -0.78]}>
                <cylinderGeometry args={[0.016, 0.026, 0.12, 8]} />
                <meshStandardMaterial color="#b44a27" roughness={0.72} />
              </mesh>
            </group>
          ))}

          {/* Guci & Cobek Tanah Liat di Rak Bawah */}
          {[-0.85, 0, 0.85].map((gx, gi) => (
            <mesh key={`guci-${gi}`} position={[gx, 0.54, 0]} castShadow>
              <cylinderGeometry args={[0.13, 0.16, 0.24, 12]} />
              <meshStandardMaterial
                color={gi === 1 ? '#7c2d12' : '#9a3412'}
                roughness={0.76}
              />
            </mesh>
          ))}
        </group>

        {/* ==================================================================== */}
        {/* 4. MEJA PUTAR RODA GERABAH TANAH LIAT (world [63.95, 0, 76.8])       */}
        {/* ==================================================================== */}
        <group position={[1.45, 0.12, -0.2]}>
          {/* Meja Rangka Kayu Pengrajin */}
          <mesh position={[0, 0.52, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.98, 0.09, 0.98]} />
            <meshStandardMaterial map={textures.woodSlat} color="#5c381e" roughness={0.8} />
          </mesh>
          {[
            [-0.4, -0.4],
            [0.4, -0.4],
            [-0.4, 0.4],
            [0.4, 0.4],
          ].map(([lx, lz], li) => (
            <mesh key={`pw-leg-${li}`} position={[lx, 0.26, lz]} castShadow>
              <boxGeometry args={[0.08, 0.52, 0.08]} />
              <meshStandardMaterial color="#3f2512" roughness={0.85} />
            </mesh>
          ))}

          {/* Roda Gila Bawah (Flywheel Kayu) & Poros Besi */}
          <mesh ref={flywheelRef} position={[0, 0.16, 0]} castShadow>
            <cylinderGeometry args={[0.36, 0.36, 0.06, 16]} />
            <meshStandardMaterial color="#78492a" roughness={0.78} />
          </mesh>
          <mesh position={[0, 0.38, 0]}>
            <cylinderGeometry args={[0.025, 0.025, 0.46, 8]} />
            <meshStandardMaterial color="#475569" metalness={0.7} roughness={0.35} />
          </mesh>

          {/* Piringan Putar Atas + Guci Tanah Liat Basah yang Sedang Dibentuk */}
          <group ref={wheelTopRef} position={[0, 0.59, 0]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.27, 0.27, 0.04, 18]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.65} roughness={0.32} />
            </mesh>
            {/* Badan Guci Tanah Liat Basah Mengkilap */}
            <mesh position={[0, 0.13, 0]} castShadow>
              <cylinderGeometry args={[0.11, 0.145, 0.22, 16]} />
              <meshStandardMaterial color="#b45338" roughness={0.32} metalness={0.08} />
            </mesh>
            <mesh position={[0, 0.25, 0]} castShadow>
              <torusGeometry args={[0.105, 0.02, 8, 16]} />
              <meshStandardMaterial color="#c25e40" roughness={0.28} />
            </mesh>
          </group>

          {/* Mangkuk Air Pembasah Tangan di Sudut Meja */}
          <mesh position={[-0.33, 0.61, 0.32]} castShadow>
            <cylinderGeometry args={[0.1, 0.075, 0.09, 12]} />
            <meshStandardMaterial color="#7c2d12" roughness={0.7} />
          </mesh>
          <mesh position={[-0.33, 0.648, 0.32]}>
            <cylinderGeometry args={[0.086, 0.086, 0.015, 12]} />
            <meshStandardMaterial color="#38bdf8" roughness={0.15} metalness={0.35} />
          </mesh>
        </group>

        {/* ==================================================================== */}
        {/* 5. BANGKU KAYU JATI SISI BARAT SAUNG (world [61.05, 0, 76.8])        */}
        {/* ==================================================================== */}
        <group position={[-1.45, 0.12, -0.2]}>
          <mesh position={[0, 0.38, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.54, 0.08, 1.82]} />
            <meshStandardMaterial map={textures.woodSlat} color="#7c4a28" roughness={0.74} />
          </mesh>
          <mesh position={[-0.23, 0.7, 0]} rotation={[0, 0, 0.1]} castShadow>
            <boxGeometry args={[0.07, 0.44, 1.82]} />
            <meshStandardMaterial map={textures.woodSlat} color="#7c4a28" roughness={0.74} />
          </mesh>
          {[-0.72, 0.72].map((lz, li) => (
            <mesh key={`sep-bl-${li}`} position={[0, 0.19, lz]} castShadow>
              <boxGeometry args={[0.48, 0.38, 0.1]} />
              <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.4} />
            </mesh>
          ))}
        </group>
      </group>

      {/* 2 Gentong Besar Terakota & Tanaman Agave Hias di Luar Sudut Depan Saung */}
      {[-2.85, 2.85].map((ox, oi) => (
        <group key={`sep-urn-${oi}`} position={[62.5 + ox, 0, 74.55]}>
          <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.28, 0.2, 0.56, 12]} />
            <meshStandardMaterial color="#9a3412" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.66, 0]} castShadow>
            <dodecahedronGeometry args={[0.26, 0]} />
            <meshStandardMaterial color={oi === 0 ? '#15803d' : '#4d7c0f'} roughness={0.78} />
          </mesh>
        </group>
      ))}
    </group>
  );
};
