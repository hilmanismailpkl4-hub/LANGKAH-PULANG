import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { playerRuntime, shouldSkipPerfFrame } from '../../store/playerRuntime';
import { GameSettings, TimeOfDay } from '../../types/game';
import { getProceduralTextures } from './proceduralTextures';

interface WestBoardwalkAndNorthPlazaProps {
  timeOfDay: TimeOfDay;
  settings: GameSettings;
}

const CLOCK_ANGLES: Record<TimeOfDay, { h: number; m: number }> = {
  morning: { h: (8.4 / 12) * Math.PI * 2, m: (24 / 60) * Math.PI * 2 },
  sunset: { h: (5.3 / 12) * Math.PI * 2, m: (18 / 60) * Math.PI * 2 },
  rain_dusk: { h: (5.9 / 12) * Math.PI * 2, m: (54 / 60) * Math.PI * 2 },
  night: { h: (8.7 / 12) * Math.PI * 2, m: (42 / 60) * Math.PI * 2 },
};

function createNorthFacadeSign(
  bg: string,
  border: string,
  title: string,
  sub: string,
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = border;
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, 500, 116);
  ctx.fillStyle = '#fef3c7';
  ctx.font = 'bold 27px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title, 256, 46);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText(sub, 256, 88);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Upgrade 2 Zona Tepi Peta yang Sebelumnya Kosong (Barat Jauh & Utara Tengah):
 * 1. Selasar Kayu Senja & Hammock Gantung Tepi Barat Danau (x = -100.2, z = -35.5..-19.5):
 *    Dek kayu tepi air menghadap timur ke seluruh Danau Senja, rumpun ilalang air (typha),
 *    lampu dek tenaga surya, bangku senja, & ayunan hammock kain gantung tempat bersantai!
 * 2. Tugu Jam Bundaran Utara ([9.6, 0, -49.5]) & Fasad Ruko Lantai Dasar Gedung Utara:
 *    "Pustaka Senja & Ruang Baca" ([-5.0, 0, -47.4]) serta "Atelier Flora Nusantara" ([-21.0, 0, -40.0]).
 */
export const WestBoardwalkAndNorthPlaza: React.FC<WestBoardwalkAndNorthPlazaProps> = ({
  timeOfDay,
}) => {
  const textures = useMemo(() => getProceduralTextures(), []);
  const isEveningOrNight = timeOfDay !== 'morning';
  const clockAngle = CLOCK_ANGLES[timeOfDay];

  const bookshopSignTex = useMemo(
    () =>
      createNorthFacadeSign(
        '#1e293b',
        '#fbbf24',
        'PUSTAKA SENJA & RUANG BACA',
        'SASTRA INDONESIA · JURNAL ARSITEKTUR · KOPI SORE',
      ),
    [],
  );
  const floraSignTex = useMemo(
    () =>
      createNorthFacadeSign(
        '#14532d',
        '#86efac',
        'ATELIER FLORA & KERAJINAN',
        'TANAMAN HIAS TROPIS · POT TERAKOTA · ANYAMAN ROTAN',
      ),
    [],
  );

  const hammockRef = useRef<THREE.Group>(null);
  const reedsRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (shouldSkipPerfFrame(-100.2, -26.5, 58)) return;
    const t = clock.getElapsedTime();

    if (hammockRef.current) {
      const occupied = playerRuntime.sitState?.label === 'Hammock Tepi Barat Danau Senja';
      hammockRef.current.rotation.z = Math.sin(t * (occupied ? 1.5 : 0.9)) * (occupied ? 0.12 : 0.035);
    }
    if (reedsRef.current) {
      reedsRef.current.rotation.z = Math.sin(t * 1.4) * 0.045;
    }
  });

  return (
    <group>
      {/* ==================================================================== */}
      {/* 1. SELASAR KAYU SENJA & HAMMOCK TEPI BARAT DANAU ([-100.2, 0, -27.5]) */}
      {/* ==================================================================== */}
      <group position={[-100.2, 0, -27.5]}>
        {/* Papan Dek Kayu Panjang 16m Menyusuri Bibir Barat Danau */}
        <mesh position={[0.45, 0.07, 0]} receiveShadow castShadow>
          <boxGeometry args={[2.5, 0.1, 15.6]} />
          <meshStandardMaterial map={textures.woodFloor} color="#8c5e3c" roughness={0.78} />
        </mesh>
        {/* Pagar Rel Kayu Rendah di Bibir Air Timur (dengan bukaan pandang di tengah) */}
        {[-5.6, 5.6].map((rz, ri) => (
          <group key={`wbr-${ri}`} position={[1.62, 0, rz]}>
            <mesh position={[0, 0.52, 0]} castShadow>
              <boxGeometry args={[0.08, 0.08, 3.8]} />
              <meshStandardMaterial color="#5c3a21" roughness={0.8} />
            </mesh>
            {[-1.7, 0, 1.7].map((pz, pi) => (
              <mesh key={`wbp-${pi}`} position={[0, 0.3, pz]} castShadow>
                <boxGeometry args={[0.1, 0.52, 0.1]} />
                <meshStandardMaterial color="#4a2f1b" roughness={0.85} />
              </mesh>
            ))}
          </group>
        ))}

        {/* 4 Lampu Bollard Surya Hangat di Sepanjang Selasar Barat */}
        {[-6.8, -2.2, 2.2, 6.8].map((lz, li) => (
          <group key={`wbl-${li}`} position={[-0.65, 0.12, lz]}>
            <mesh position={[0, 0.28, 0]} castShadow>
              <cylinderGeometry args={[0.06, 0.07, 0.56, 8]} />
              <meshStandardMaterial color="#292524" metalness={0.5} roughness={0.45} />
            </mesh>
            <mesh position={[0, 0.58, 0]}>
              <sphereGeometry args={[0.09, 8, 8]} />
              <meshStandardMaterial
                color="#fef3c7"
                emissive="#f59e0b"
                emissiveIntensity={isEveningOrNight ? 2.5 : 0.15}
              />
            </mesh>
          </group>
        ))}

        {isEveningOrNight && (
          <pointLight position={[0.4, 1.8, 0]} color="#ffbe6b" intensity={13} distance={16} decay={1.7} />
        )}

        {/* Ayunan Hammock Kain Tenun Gantung Menghadap Danau (world [-100.8, 0, -24.0]) */}
        <group position={[-0.6, 0.12, 3.5]}>
          {[-1.35, 1.35].map((pz, pi) => (
            <mesh key={`hmp-${pi}`} position={[0, 0.72, pz]} rotation={[pi === 0 ? 0.14 : -0.14, 0, 0]} castShadow>
              <cylinderGeometry args={[0.07, 0.09, 1.5, 8]} />
              <meshStandardMaterial color="#4a2f1b" roughness={0.85} />
            </mesh>
          ))}
          <group ref={hammockRef} position={[0, 0.92, 0]}>
            <mesh position={[0, -0.34, 0]} scale={[0.9, 0.35, 2.15]} castShadow>
              <cylinderGeometry args={[0.45, 0.45, 1.0, 12, 1, false, 0, Math.PI]} />
              <meshStandardMaterial color="#d97706" roughness={0.88} side={THREE.DoubleSide} />
            </mesh>
            {/* Bantal kecil krem di ujung hammock */}
            <mesh position={[0, -0.26, -0.72]} castShadow>
              <boxGeometry args={[0.42, 0.1, 0.28]} />
              <meshStandardMaterial color="#fef3c7" roughness={0.85} />
            </mesh>
          </group>
        </group>

        {/* Bangku Kayu Senja Menghadap Timur ke Dermaga & Danau (world [-99.8, 0, -32.0]) */}
        <group position={[0.4, 0.12, -4.5]} rotation={[0, Math.PI / 2, 0]}>
          <mesh position={[0, 0.38, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.0, 0.08, 0.54]} />
            <meshStandardMaterial map={textures.woodSlat} color="#784b2a" roughness={0.76} />
          </mesh>
          <mesh position={[0, 0.68, -0.23]} castShadow>
            <boxGeometry args={[2.0, 0.45, 0.07]} />
            <meshStandardMaterial map={textures.woodSlat} color="#784b2a" roughness={0.76} />
          </mesh>
          {[-0.8, 0.8].map((lx, li) => (
            <mesh key={`wsb-${li}`} position={[lx, 0.19, 0]} castShadow>
              <boxGeometry args={[0.1, 0.38, 0.48]} />
              <meshStandardMaterial color="#1f2937" metalness={0.6} roughness={0.4} />
            </mesh>
          ))}
        </group>

        {/* Rumpun Ilalang Danau (Typha Cattails) Bergoyang Lembut di Tepi Air */}
        <group ref={reedsRef} position={[1.85, 0, -1.2]}>
          {[-5.2, -1.8, 1.6, 5.8].map((rz, ri) => (
            <group key={`reed-${ri}`} position={[0, 0, rz]}>
              {[-0.14, 0, 0.14].map((oz, oi) => (
                <group key={`rst-${oi}`} position={[(oi - 1) * 0.08, 0, oz]}>
                  <mesh position={[0, 0.55, 0]}>
                    <cylinderGeometry args={[0.014, 0.02, 1.1, 5]} />
                    <meshStandardMaterial color="#4d7c0f" roughness={0.85} />
                  </mesh>
                  <mesh position={[0, 0.96, 0]}>
                    <cylinderGeometry args={[0.032, 0.032, 0.22, 6]} />
                    <meshStandardMaterial color="#5c3317" roughness={0.9} />
                  </mesh>
                </group>
              ))}
            </group>
          ))}
        </group>
      </group>

      {/* ==================================================================== */}
      {/* 2. TUGU JAM BUNDARAN UTARA & BANGKU TAMAN ([9.6, 0, -49.5])           */}
      {/* ==================================================================== */}
      <group position={[9.6, 0, -49.5]}>
        {/* Lantai Bundar Batu Andesit */}
        <mesh position={[0, 0.02, 0]} receiveShadow>
          <cylinderGeometry args={[3.6, 3.7, 0.04, 24]} />
          <meshStandardMaterial map={textures.paving} color="#94a3b8" roughness={0.85} />
        </mesh>
        {/* Kolam Batu Segi Delapan & Menara Tugu Jam Kota */}
        <mesh position={[0, 0.26, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.25, 1.38, 0.52, 8]} />
          <meshStandardMaterial color="#475569" roughness={0.78} />
        </mesh>
        <mesh position={[0, 0.48, 0]}>
          <cylinderGeometry args={[1.08, 1.08, 0.06, 16]} />
          <meshStandardMaterial color="#0284c7" roughness={0.2} metalness={0.5} />
        </mesh>
        <mesh position={[0, 2.25, 0]} castShadow>
          <boxGeometry args={[0.76, 3.5, 0.76]} />
          <meshStandardMaterial map={textures.stucco} color="#e2d9c8" roughness={0.78} />
        </mesh>
        <mesh position={[0, 4.22, 0]} castShadow>
          <coneGeometry args={[0.64, 0.72, 4]} />
          <meshStandardMaterial color="#7c2d12" roughness={0.7} />
        </mesh>
        {/* Dial Jam Bercahaya Menghadap Selatan (ke Jl. Cempaka) */}
        <group position={[0, 3.25, 0.4]}>
          <mesh>
            <circleGeometry args={[0.28, 18]} />
            <meshStandardMaterial
              color="#fffbeb"
              emissive="#fde68a"
              emissiveIntensity={isEveningOrNight ? 1.4 : 0.2}
            />
          </mesh>
          <group rotation={[0, 0, -clockAngle.h]}>
            <mesh position={[0, 0.07, 0.01]}>
              <boxGeometry args={[0.028, 0.14, 0.01]} />
              <meshBasicMaterial color="#0f172a" />
            </mesh>
          </group>
          <group rotation={[0, 0, -clockAngle.m]}>
            <mesh position={[0, 0.095, 0.015]}>
              <boxGeometry args={[0.02, 0.19, 0.01]} />
              <meshBasicMaterial color="#b91c1c" />
            </mesh>
          </group>
        </group>

        {/* Bangku Taman Selatan Tugu Jam (world [9.6, 0, -47.0]) */}
        <group position={[0, 0, 2.5]}>
          <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.0, 0.08, 0.54]} />
            <meshStandardMaterial map={textures.woodSlat} color="#784b2a" roughness={0.76} />
          </mesh>
          {[-0.8, 0.8].map((lx, li) => (
            <mesh key={`ncb-${li}`} position={[lx, 0.21, 0]} castShadow>
              <boxGeometry args={[0.1, 0.42, 0.48]} />
              <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.4} />
            </mesh>
          ))}
        </group>
      </group>

      {/* ==================================================================== */}
      {/* 3. FASAD LANTAI DASAR 2 GEDUNG UTARA (PUSTAKA SENJA & ATELIER FLORA)  */}
      {/* ==================================================================== */}
      {/* Pustaka Senja di Gedung Utara 1 ([-5.0, 0, -47.4]) */}
      <group position={[-5.0, 0, -47.4]}>
        <mesh position={[0, 3.25, 0.55]} rotation={[-0.15, 0, 0]} castShadow>
          <boxGeometry args={[11.2, 0.16, 1.25]} />
          <meshStandardMaterial color="#1e3a5f" roughness={0.6} />
        </mesh>
        <mesh position={[0, 3.85, 0.12]}>
          <boxGeometry args={[6.8, 0.86, 0.12]} />
          <meshStandardMaterial
            map={bookshopSignTex}
            emissiveMap={bookshopSignTex}
            emissive="#ffffff"
            emissiveIntensity={isEveningOrNight ? 0.88 : 0.18}
          />
        </mesh>
        {[-2.6, 2.6].map((wx, wi) => (
          <mesh key={`bsw-${wi}`} position={[wx, 1.55, 0.08]}>
            <boxGeometry args={[3.4, 2.1, 0.1]} />
            <meshStandardMaterial
              color="#fef3c7"
              emissive="#f59e0b"
              emissiveIntensity={isEveningOrNight ? 0.6 : 0.12}
            />
          </mesh>
        ))}
      </group>

      {/* Atelier Flora di Gedung Barat Laut ([-21.0, 0, -40.0]) */}
      <group position={[-21.0, 0, -40.0]}>
        <mesh position={[0, 3.25, 0.55]} rotation={[-0.15, 0, 0]} castShadow>
          <boxGeometry args={[11.6, 0.16, 1.25]} />
          <meshStandardMaterial color="#166534" roughness={0.65} />
        </mesh>
        <mesh position={[0, 3.85, 0.12]}>
          <boxGeometry args={[6.8, 0.86, 0.12]} />
          <meshStandardMaterial
            map={floraSignTex}
            emissiveMap={floraSignTex}
            emissive="#ffffff"
            emissiveIntensity={isEveningOrNight ? 0.85 : 0.18}
          />
        </mesh>
        {[-3.2, -1.1, 1.1, 3.2].map((px, pi) => (
          <group key={`flp-${pi}`} position={[px, 0, 0.55]}>
            <mesh position={[0, 0.2, 0]} castShadow>
              <cylinderGeometry args={[0.2, 0.15, 0.4, 10]} />
              <meshStandardMaterial color="#b45338" roughness={0.82} />
            </mesh>
            <mesh position={[0, 0.52, 0]}>
              <dodecahedronGeometry args={[0.24, 0]} />
              <meshStandardMaterial color={pi % 2 === 0 ? '#16a34a' : '#4ade80'} roughness={0.78} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
};
