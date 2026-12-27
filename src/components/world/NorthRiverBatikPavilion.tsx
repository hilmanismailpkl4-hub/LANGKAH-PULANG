import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { playerRuntime, shouldSkipPerfFrame } from '../../store/playerRuntime';
import { GameSettings, TimeOfDay } from '../../types/game';
import { getProceduralTextures } from './proceduralTextures';

interface NorthRiverBatikPavilionProps {
  timeOfDay: TimeOfDay;
  settings: GameSettings;
}

function createBatikSignTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#172554';
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = '#fbbf24';
  ctx.lineWidth = 6;
  ctx.strokeRect(6, 6, 500, 116);
  ctx.fillStyle = '#fef3c7';
  ctx.font = 'bold 25px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('BALE BATIK TULIS TEPI SUNGAI', 256, 46);
  ctx.fillStyle = '#bae6fd';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('CANTING MALAM · CELUP INDIGO ALAMI · MOTIF KAWUNG & AWAN SENJA', 256, 88);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBatikClothTexture(variant: 'indigo_kawung' | 'soga_megamendung'): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 384;
  const ctx = c.getContext('2d')!;

  if (variant === 'indigo_kawung') {
    ctx.fillStyle = '#172e54';
    ctx.fillRect(0, 0, 256, 384);

    // Tumpal pinggiran atas & bawah
    ctx.fillStyle = '#eab308';
    ctx.fillRect(0, 0, 256, 18);
    ctx.fillRect(0, 366, 256, 18);

    // Pola Kawung Geometris Klasik (4 kelopak elips krem gading)
    ctx.strokeStyle = '#f5e6c8';
    ctx.lineWidth = 2.4;
    for (let gy = 40; gy < 352; gy += 48) {
      for (let gx = 32; gx < 240; gx += 48) {
        for (const ang of [Math.PI / 4, (3 * Math.PI) / 4]) {
          ctx.save();
          ctx.translate(gx, gy);
          ctx.rotate(ang);
          ctx.beginPath();
          ctx.ellipse(0, 0, 19, 9, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        ctx.fillStyle = '#fde68a';
        ctx.beginPath();
        ctx.arc(gx, gy, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else {
    // Soga & Mega Mendung Senja
    ctx.fillStyle = '#5c2614';
    ctx.fillRect(0, 0, 256, 384);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(0, 0, 256, 18);
    ctx.fillRect(0, 366, 256, 18);

    const cloudCols = ['#fed7aa', '#f59e0b', '#fb923c'];
    for (let row = 0; row < 6; row++) {
      const cy = 54 + row * 54;
      const cx = row % 2 === 0 ? 78 : 174;
      cloudCols.forEach((col, ci) => {
        const scale = 1 - ci * 0.24;
        ctx.strokeStyle = col;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 48 * scale, 20 * scale, 0, 0, Math.PI * 2);
        ctx.stroke();
      });
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Menghidupkan Bantaran Barat Sungai Utara ([-61.2, 0, -53.0]) di antara Sungai Kota & Paviliun Bambu:
 * - Dek Kayu Tepi Sungai Utara & Bale Beratap Sirap Teduh Hujan
 * - Jemuran 2 Helai Kain Batik Tulis Nusantara (Kawung Indigo & Mega Mendung Soga) yang berkibar lembut
 * - Gawangan Batik Kayu, Kain Mori Bermotif Malam & Wajan Malam Tembaga Interaktif
 * - Bangku Kayu Jati Menghadap Aliran Sungai Utara & Jalur Batu Pijakan ke Paviliun Bambu
 */
export const NorthRiverBatikPavilion: React.FC<NorthRiverBatikPavilionProps> = ({
  timeOfDay,
}) => {
  const textures = useMemo(() => getProceduralTextures(), []);
  const signTex = useMemo(() => createBatikSignTexture(), []);
  const indigoClothTex = useMemo(() => createBatikClothTexture('indigo_kawung'), []);
  const sogaClothTex = useMemo(() => createBatikClothTexture('soga_megamendung'), []);
  const isWarmLit = timeOfDay !== 'morning';

  const clothARef = useRef<THREE.Group>(null);
  const clothBRef = useRef<THREE.Group>(null);
  const waxSteamRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    if (playerRuntime.northBatikBreezeTimer > 0) {
      playerRuntime.northBatikBreezeTimer = Math.max(0, playerRuntime.northBatikBreezeTimer - dt);
    }

    if (shouldSkipPerfFrame(-61.2, -53.0, 54)) return;
    const t = clock.getElapsedTime();
    const boost = playerRuntime.northBatikBreezeTimer > 0 ? 2.6 : 1.0;

    if (clothARef.current) {
      clothARef.current.rotation.x = Math.sin(t * 2.1 * Math.min(1.6, boost)) * 0.065 * boost;
    }
    if (clothBRef.current) {
      clothBRef.current.rotation.x = Math.sin(t * 2.1 * Math.min(1.6, boost) + 1.3) * 0.065 * boost;
    }
    if (waxSteamRef.current) {
      const p = (t * 0.7) % 1;
      waxSteamRef.current.position.y = 0.78 + p * 0.24;
      const s = 0.55 + p * 0.75;
      waxSteamRef.current.scale.set(s, s, s);
      (waxSteamRef.current.material as THREE.MeshBasicMaterial).opacity = Math.sin(p * Math.PI) * 0.32;
    }
  });

  return (
    <group>
      {/* ==================================================================== */}
      {/* 1. BATU PIJAKAN DARI PAVILIUN BAMBU UTARA & PROMENADE SUNGAI BARAT   */}
      {/* ==================================================================== */}
      {[-73.2, -70.6, -68.0, -65.4].map((sx, idx) => (
        <mesh
          key={`nrb-st-w-${idx}`}
          position={[sx, 0.02, -51.8 + (idx % 2 === 0 ? 0.16 : -0.16)]}
          receiveShadow
        >
          <cylinderGeometry args={[0.42, 0.46, 0.04, 10]} />
          <meshStandardMaterial map={textures.paving} color="#64748b" roughness={0.88} />
        </mesh>
      ))}
      {[-48.8, -46.6].map((sz, idx) => (
        <mesh
          key={`nrb-st-s-${idx}`}
          position={[-61.2 + (idx % 2 === 0 ? -0.15 : 0.15), 0.02, sz]}
          receiveShadow
        >
          <cylinderGeometry args={[0.44, 0.48, 0.04, 10]} />
          <meshStandardMaterial map={textures.paving} color="#64748b" roughness={0.88} />
        </mesh>
      ))}

      {/* ==================================================================== */}
      {/* 2. DEK KAYU & BALE BATIK TEPI SUNGAI UTARA ([-61.2, 0, -53.0])       */}
      {/* ==================================================================== */}
      <group position={[-61.2, 0, -53.0]}>
        {/* Papan Dek Kayu Menghadap Sungai (top y = 0.12) */}
        <mesh position={[0, 0.06, 0]} receiveShadow castShadow>
          <boxGeometry args={[5.0, 0.12, 4.6]} />
          <meshStandardMaterial map={textures.woodFloor} color="#7c5032" roughness={0.76} />
        </mesh>

        {/* Pagar Pengaman Kayu Rendah di Sisi Timur Menghadap Sungai (world x = -58.82) */}
        <group position={[2.38, 0.12, 0]}>
          <mesh position={[0, 0.46, 0]} castShadow>
            <boxGeometry args={[0.08, 0.08, 4.2]} />
            <meshStandardMaterial color="#4a2e1b" roughness={0.82} />
          </mesh>
          {[-1.85, -0.62, 0.62, 1.85].map((pz, pi) => (
            <mesh key={`nrb-rp-${pi}`} position={[0, 0.24, pz]} castShadow>
              <boxGeometry args={[0.1, 0.48, 0.1]} />
              <meshStandardMaterial color="#3b2314" roughness={0.85} />
            </mesh>
          ))}
        </group>

        {/* 4 Tiang Bambu Wulung & Kayu Penyangga Atap (world [-63.4/-59.0, -55.0/-51.0]) */}
        {[
          [-2.2, -2.0],
          [2.2, -2.0],
          [-2.2, 2.0],
          [2.2, 2.0],
        ].map(([px, pz], idx) => (
          <group key={`nrb-pil-${idx}`} position={[px, 0.12, pz]}>
            <mesh position={[0, 0.13, 0]} castShadow>
              <boxGeometry args={[0.28, 0.26, 0.28]} />
              <meshStandardMaterial color="#475569" roughness={0.84} />
            </mesh>
            <mesh position={[0, 1.44, 0]} castShadow>
              <cylinderGeometry args={[0.09, 0.1, 2.4, 10]} />
              <meshStandardMaterial color="#4a2e1b" roughness={0.76} />
            </mesh>
          </group>
        ))}

        {/* Balok Atap & Atap Limasan Sirap Kayu Gelap */}
        <mesh position={[0, 2.74, 0]} castShadow>
          <boxGeometry args={[5.35, 0.14, 4.9]} />
          <meshStandardMaterial color="#3b2314" roughness={0.82} />
        </mesh>
        <mesh position={[0, 3.36, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[4.2, 1.16, 4]} />
          <meshStandardMaterial map={textures.roofTile} color="#4e3526" roughness={0.82} />
        </mesh>

        {/* Papan Nama Bale Batik Menghadap Selatan */}
        <mesh position={[0, 2.52, 2.28]}>
          <boxGeometry args={[3.3, 0.54, 0.08]} />
          <meshStandardMaterial
            map={signTex}
            emissiveMap={signTex}
            emissive="#ffffff"
            emissiveIntensity={isWarmLit ? 0.85 : 0.18}
            roughness={0.48}
          />
        </mesh>

        {/* Lentera Gantung Kaca Amber-Indigo */}
        <group position={[0, 2.66, 0]}>
          <mesh position={[0, -0.14, 0]}>
            <cylinderGeometry args={[0.008, 0.008, 0.28, 6]} />
            <meshBasicMaterial color="#1e293b" />
          </mesh>
          <mesh position={[0, -0.36, 0]}>
            <octahedronGeometry args={[0.18, 0]} />
            <meshStandardMaterial
              color="#fde68a"
              emissive="#f59e0b"
              emissiveIntensity={isWarmLit ? 2.1 : 0.15}
              roughness={0.4}
            />
          </mesh>
        </group>
        {isWarmLit && (
          <pointLight position={[0, 2.15, 0]} color="#ffc878" intensity={13} distance={14} decay={1.7} />
        )}

        {/* ==================================================================== */}
        {/* 3. GAWANGAN JEMURAN 2 KAIN BATIK PANJANG (world [-61.2, 0, -54.7])   */}
        {/* ==================================================================== */}
        <group position={[0, 0.12, -1.7]}>
          {[-1.45, 1.45].map((px, pi) => (
            <mesh key={`btk-post-${pi}`} position={[px, 1.05, 0]} castShadow>
              <cylinderGeometry args={[0.04, 0.048, 2.1, 8]} />
              <meshStandardMaterial color="#5c381e" roughness={0.8} />
            </mesh>
          ))}
          <mesh position={[0, 2.02, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.036, 0.036, 3.1, 10]} />
            <meshStandardMaterial color="#78492a" roughness={0.74} />
          </mesh>

          {/* Helai Kiri: Batik Kawung Indigo */}
          <group ref={clothARef} position={[-0.72, 2.0, 0]}>
            <mesh position={[0, -0.78, 0]} castShadow>
              <boxGeometry args={[1.08, 1.56, 0.018]} />
              <meshStandardMaterial map={indigoClothTex} roughness={0.82} />
            </mesh>
          </group>

          {/* Helai Kanan: Batik Mega Mendung Soga Senja */}
          <group ref={clothBRef} position={[0.72, 2.0, 0]}>
            <mesh position={[0, -0.78, 0]} castShadow>
              <boxGeometry args={[1.08, 1.56, 0.018]} />
              <meshStandardMaterial map={sogaClothTex} roughness={0.82} />
            </mesh>
          </group>
        </group>

        {/* ==================================================================== */}
        {/* 4. GAWANGAN KAIN MORI & WAJAN MALAM CANTING (world [-62.45, -52.6])  */}
        {/* ==================================================================== */}
        <group position={[-1.25, 0.12, 0.4]}>
          {/* Kaki Gawangan Bambu & Kain Mori Putih Setengah Membatik */}
          {[-0.44, 0.44].map((ez, ei) => (
            <mesh key={`gaw-l-${ei}`} position={[-0.12, 0.56, ez]} castShadow>
              <cylinderGeometry args={[0.03, 0.036, 1.12, 8]} />
              <meshStandardMaterial color="#6b4226" roughness={0.8} />
            </mesh>
          ))}
          <mesh position={[-0.12, 1.08, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.032, 0.032, 1.02, 8]} />
            <meshStandardMaterial color="#7c4d2b" roughness={0.75} />
          </mesh>
          <mesh position={[0.04, 0.78, 0]} rotation={[0, 0, -0.34]} castShadow>
            <boxGeometry args={[0.016, 0.72, 0.82]} />
            <meshStandardMaterial color="#faf5e8" roughness={0.88} />
          </mesh>

          {/* Bangku Kecil, Anglo Terakota, Wajan Malam Tembaga & Canting */}
          <mesh position={[0.34, 0.24, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.22, 0.25, 0.48, 12]} />
            <meshStandardMaterial color="#4a2e1b" roughness={0.84} />
          </mesh>
          <mesh position={[0.34, 0.54, 0]} castShadow>
            <cylinderGeometry args={[0.12, 0.1, 0.12, 12]} />
            <meshStandardMaterial color="#9a3412" roughness={0.78} />
          </mesh>
          <mesh position={[0.34, 0.62, 0]} castShadow>
            <cylinderGeometry args={[0.14, 0.08, 0.06, 14]} />
            <meshStandardMaterial color="#292524" metalness={0.55} roughness={0.4} />
          </mesh>
          {/* Lilin Malam Cair Keemasan */}
          <mesh position={[0.34, 0.652, 0]}>
            <cylinderGeometry args={[0.115, 0.115, 0.01, 12]} />
            <meshStandardMaterial color="#d97706" emissive="#b45309" emissiveIntensity={0.3} roughness={0.25} />
          </mesh>
          {/* Canting Tembaga Kecil */}
          <mesh position={[0.38, 0.67, 0.08]} rotation={[0.2, 0.4, Math.PI / 2]}>
            <cylinderGeometry args={[0.01, 0.012, 0.18, 6]} />
            <meshStandardMaterial color="#b45309" metalness={0.65} roughness={0.35} />
          </mesh>
          {/* Uap Hangat Tipis Wajan Malam */}
          <mesh ref={waxSteamRef} position={[0.34, 0.78, 0]}>
            <sphereGeometry args={[0.055, 8, 8]} />
            <meshBasicMaterial color="#fffbeb" transparent opacity={0.22} depthWrite={false} />
          </mesh>
        </group>

        {/* ==================================================================== */}
        {/* 5. BANGKU JATI MENGHADAP TIMUR KE SUNGAI (world [-59.95, 0, -52.6])  */}
        {/* ==================================================================== */}
        <group position={[1.25, 0.12, 0.4]}>
          <mesh position={[0, 0.38, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.54, 0.08, 1.76]} />
            <meshStandardMaterial map={textures.woodSlat} color="#7c4a28" roughness={0.74} />
          </mesh>
          <mesh position={[-0.23, 0.7, 0]} rotation={[0, 0, 0.1]} castShadow>
            <boxGeometry args={[0.07, 0.44, 1.76]} />
            <meshStandardMaterial map={textures.woodSlat} color="#7c4a28" roughness={0.74} />
          </mesh>
          {[-0.7, 0.7].map((lz, li) => (
            <mesh key={`nrb-bl-${li}`} position={[0, 0.19, lz]} castShadow>
              <boxGeometry args={[0.48, 0.38, 0.1]} />
              <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.4} />
            </mesh>
          ))}
        </group>
      </group>
    </group>
  );
};
