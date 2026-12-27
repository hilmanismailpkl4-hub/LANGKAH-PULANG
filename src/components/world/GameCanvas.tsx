import React, { Suspense, useEffect, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { PHOTO_FILTER_BY_ID } from '../../data/photoFilters';
import { playerRuntime } from '../../store/playerRuntime';
import { useGameStore } from '../../store/useGameStore';
import { GameSettings, TimeOfDay } from '../../types/game';
import { detectIsMobileDevice } from '../../utils/mobileUtils';
import { AfternoonAndCreativeLife } from './AfternoonAndCreativeLife';
import { ArchitecturalAndRooftopUpgrade } from './ArchitecturalAndRooftopUpgrade';
import { ArtisticAndStationDetails } from './ArtisticAndStationDetails';
import { Atmosphere } from './Atmosphere';
import { BarberNurseryAndGallonDepot } from './BarberNurseryAndGallonDepot';
import { BicycleEntity } from './BicycleEntity';
import { CafeAndNightStreetLife } from './CafeAndNightStreetLife';
import { CilokBikeShareAndWatchmaker } from './CilokBikeShareAndWatchmaker';
import { CityDetails } from './CityDetails';
import { CityGeometry } from './CityGeometry';
import { CityLife } from './CityLife';
import { CraftAndPingPongLife } from './CraftAndPingPongLife';
import { DogerChessAndKrlBoard } from './DogerChessAndKrlBoard';
import { EastGazeboAndBougainvilleaNook } from './EastGazeboAndBougainvilleaNook';
import { FishingAndFlowerLibrary } from './FishingAndFlowerLibrary';
import { FloatingWaterLanterns } from './FloatingWaterLanterns';
import { HomeKitchenAndParkNature } from './HomeKitchenAndParkNature';
import { HomeLivingAndBusStop } from './HomeLivingAndBusStop';
import { HomeWarmthAndButterflies } from './HomeWarmthAndButterflies';
import { HomeYardLife } from './HomeYardLife';
import { InteriorArchitecturalLife } from './InteriorArchitecturalLife';
import { KetoprakLotusAndWeatherPlaza } from './KetoprakLotusAndWeatherPlaza';
import { KonterJamuAndLakeBirdScope } from './KonterJamuAndLakeBirdScope';
import { LakeBoatsBandrekAndParkLights } from './LakeBoatsBandrekAndParkLights';
import { LivingValleyAndStreetscape } from './LivingValleyAndStreetscape';
import { MelatiBackyardAndCommunityLife } from './MelatiBackyardAndCommunityLife';
import { MorningDucksFlowersAndBubur } from './MorningDucksFlowersAndBubur';
import { MorningParkAndBadminton } from './MorningParkAndBadminton';
import { MusholaTehPociAndAngkotBoard } from './MusholaTehPociAndAngkotBoard';
import { MusicAndKiosLife } from './MusicAndKiosLife';
import { NatureAndRainbow } from './NatureAndRainbow';
import { NeighborhoodIceCreamFruitAndPortal } from './NeighborhoodIceCreamFruitAndPortal';
import { NeighborhoodMorningAndFridge } from './NeighborhoodMorningAndFridge';
import { NightDiningAtmAndOpang } from './NightDiningAtmAndOpang';
import { NightNeighborhoodAndClock } from './NightNeighborhoodAndClock';
import { NorthCourtyardAngklungPark } from './NorthCourtyardAngklungPark';
import { NortheastSundialGarden } from './NortheastSundialGarden';
import { NorthRiverBatikPavilion } from './NorthRiverBatikPavilion';
import { NorthwestRiverPocketPark } from './NorthwestRiverPocketPark';
import { NorthwestWindChimeGazebo } from './NorthwestWindChimeGazebo';
import { OfficeLobbyLife } from './OfficeLobbyLife';
import { ParkFountainPicnicAndJoggers } from './ParkFountainPicnicAndJoggers';
import { ParkJasukeWaterAndWayfinder } from './ParkJasukeWaterAndWayfinder';
import { ParkPlaygroundAndKoi } from './ParkPlaygroundAndKoi';
import { PempekBakeryAndRiverGauge } from './PempekBakeryAndRiverGauge';
import { PerformanceOptimizer } from './PerformanceOptimizer';
import { PharmacyEsTelerAndToyBox } from './PharmacyEsTelerAndToyBox';
import { PlayerController } from './PlayerController';
import { PostEffects } from './PostEffects';
import { PutuWorkshopAndLaundry } from './PutuWorkshopAndLaundry';
import { RetroStreetAndParkSwing } from './RetroStreetAndParkSwing';
import { RiverAndParkLife } from './RiverAndParkLife';
import { RiversideNightMarket } from './RiversideNightMarket';
import { RooftopLakeAndRtBoard } from './RooftopLakeAndRtBoard';
import { ScooterEntity } from './ScooterEntity';
import { SerabiHistoryAndButterflyGarden } from './SerabiHistoryAndButterflyGarden';
import { SoutheastHeritageSquareAndRuko } from './SoutheastHeritageSquareAndRuko';
import { SoutheastPotteryPavilion } from './SoutheastPotteryPavilion';
import { SoutheastTrainLookoutGarden } from './SoutheastTrainLookoutGarden';
import { SouthMelatiHydroponicPond } from './SouthMelatiHydroponicPond';
import { SouthRiverbankDeck } from './SouthRiverbankDeck';
import { SouthwestPaddyGranaryNook } from './SouthwestPaddyGranaryNook';
import { StationAndBuskerLife } from './StationAndBuskerLife';
import { StationWarkopBirdsAndMusicBench } from './StationWarkopBirdsAndMusicBench';
import { StreetRealismAndSate } from './StreetRealismAndSate';
import { TabebuyaAndBambooSanctuary } from './TabebuyaAndBambooSanctuary';
import { TropicalLandmarkAndDawet } from './TropicalLandmarkAndDawet';
import { VeggieTailorAndRailCrossing } from './VeggieTailorAndRailCrossing';
import { WaypointBeacon } from './WaypointBeacon';
import { WestBoardwalkAndNorthPlaza } from './WestBoardwalkAndNorthPlaza';
import { WorldInteractables } from './WorldInteractables';

interface DistrictDetailProps {
  timeOfDay: TimeOfDay;
  settings: GameSettings;
}

/**
 * Urutan streaming detail distrik: area rumah Jl. Melati (titik awal pemain) dipasang LANGSUNG di frame pertama,
 * sisanya dialirkan bertahap beberapa komponen per jeda singkat di balik Layar Judul.
 * Hasilnya: layar loading menutup jauh lebih cepat & animasi loading tidak membeku di HP.
 */
const DISTRICT_DETAIL_COMPONENTS: React.ComponentType<DistrictDetailProps>[] = [
  HomeKitchenAndParkNature,
  NeighborhoodMorningAndFridge,
  HomeLivingAndBusStop,
  HomeWarmthAndButterflies,
  HomeYardLife,
  InteriorArchitecturalLife,
  MelatiBackyardAndCommunityLife,
  SouthRiverbankDeck,
  NightNeighborhoodAndClock,
  CafeAndNightStreetLife,
  MusicAndKiosLife,
  NeighborhoodIceCreamFruitAndPortal,
  StreetRealismAndSate,
  RiversideNightMarket,
  RiverAndParkLife,
  RooftopLakeAndRtBoard,
  OfficeLobbyLife,
  ParkPlaygroundAndKoi,
  ParkFountainPicnicAndJoggers,
  MorningParkAndBadminton,
  StationAndBuskerLife,
  TropicalLandmarkAndDawet,
  AfternoonAndCreativeLife,
  ArtisticAndStationDetails,
  CraftAndPingPongLife,
  NightDiningAtmAndOpang,
  RetroStreetAndParkSwing,
  DogerChessAndKrlBoard,
  KetoprakLotusAndWeatherPlaza,
  StationWarkopBirdsAndMusicBench,
  ParkJasukeWaterAndWayfinder,
  BarberNurseryAndGallonDepot,
  MorningDucksFlowersAndBubur,
  MusholaTehPociAndAngkotBoard,
  PutuWorkshopAndLaundry,
  CilokBikeShareAndWatchmaker,
  LakeBoatsBandrekAndParkLights,
  VeggieTailorAndRailCrossing,
  PharmacyEsTelerAndToyBox,
  KonterJamuAndLakeBirdScope,
  PempekBakeryAndRiverGauge,
  SerabiHistoryAndButterflyGarden,
  FishingAndFlowerLibrary,
  LivingValleyAndStreetscape,
  TabebuyaAndBambooSanctuary,
  NorthwestRiverPocketPark,
  SoutheastHeritageSquareAndRuko,
  WestBoardwalkAndNorthPlaza,
  EastGazeboAndBougainvilleaNook,
  NortheastSundialGarden,
  SoutheastTrainLookoutGarden,
  SouthwestPaddyGranaryNook,
  NorthwestWindChimeGazebo,
  SouthMelatiHydroponicPond,
  NorthCourtyardAngklungPark,
  SoutheastPotteryPavilion,
  NorthRiverBatikPavilion,
];

const INITIAL_DETAIL_COUNT = 8;
const TOTAL_DETAIL_COUNT = DISTRICT_DETAIL_COMPONENTS.length;

type IdleWindow = Window & {
  requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
  cancelIdleCallback?: (id: number) => void;
};

/** Mengalirkan komponen detail distrik bertahap setelah frame 3D pertama selesai dirender. */
function useProgressiveDetailCount(isMobile: boolean): number {
  const [count, setCount] = useState(INITIAL_DETAIL_COUNT);
  const [retryTick, setRetryTick] = useState(0);

  useEffect(() => {
    if (count >= TOTAL_DETAIL_COUNT) {
      // Minta Performance Optimizer memindai ulang grup distrik & lampu sekali saja di akhir streaming
      playerRuntime.perf.worldDetailEpoch += 1;
      return;
    }
    const w = window as IdleWindow;
    const batch = isMobile ? 3 : 5;
    let idleId: number | null = null;
    const timerId = window.setTimeout(() => {
      const advance = () => {
        if (!playerRuntime.perf.sceneReady) {
          // Frame 3D pertama belum tampil: coba lagi sebentar lagi tanpa menambah beban
          setRetryTick((r) => r + 1);
          return;
        }
        setCount((c) => Math.min(TOTAL_DETAIL_COUNT, c + batch));
      };
      if (typeof w.requestIdleCallback === 'function') {
        idleId = w.requestIdleCallback(advance, { timeout: 220 });
      } else {
        advance();
      }
    }, isMobile ? 90 : 50);

    return () => {
      window.clearTimeout(timerId);
      if (idleId !== null && typeof w.cancelIdleCallback === 'function') {
        w.cancelIdleCallback(idleId);
      }
    };
  }, [count, retryTick, isMobile]);

  return count;
}

export const GameCanvas: React.FC = () => {
  const timeOfDay = useGameStore((s) => s.timeOfDay);
  const titlePreviewTime = useGameStore((s) => s.titlePreviewTime);
  const screen = useGameStore((s) => s.screen);
  const settings = useGameStore((s) => s.settings);
  const flags = useGameStore((s) => s.flags);
  const isPhotoMode = useGameStore((s) => s.isPhotoMode);
  const photoFilter = useGameStore((s) => s.photoFilter);

  const effectiveTime = screen === 'title' ? titlePreviewTime : timeOfDay;
  const isMobile = detectIsMobileDevice();
  const isPotato = settings.graphicsQuality === 'potato';
  const maxDpr = isPotato
    ? 0.72
    : isMobile
      ? settings.graphicsQuality === 'low'
        ? 0.95
        : 1.15
      : 2.0;
  const dpr = Math.max(0.55, Math.min(maxDpr, settings.resolutionScale));
  const buWatiLampFixed = flags.includes('bu_wati_lamp_fixed');
  const pierLampFixed = flags.includes('pier_lamp_fixed');

  const activeFilter = isPhotoMode ? PHOTO_FILTER_BY_ID[photoFilter] : null;
  const detailCount = useProgressiveDetailCount(isMobile);

  return (
    <div className="fixed inset-0 w-full h-full select-none touch-none">
      <div
        className="w-full h-full transition-[filter] duration-200"
        style={activeFilter && activeFilter.cssFilter !== 'none' ? { filter: activeFilter.cssFilter } : undefined}
      >
        <Canvas
          shadows={!isPotato && (!isMobile && settings.shadowQuality !== 'off' ? true : settings.shadowQuality === 'sharp')}
          dpr={dpr}
          camera={{ fov: isMobile ? 58 : 52, near: 0.42, far: isPotato ? 96 : isMobile ? 132 : 300, position: [-20, 4, 73] }}
          gl={{
            antialias: !isMobile && !isPotato && settings.graphicsQuality !== 'low',
            powerPreference: isMobile || isPotato ? 'default' : 'high-performance',
            preserveDrawingBuffer: true,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: settings.exposure,
          }}
          onCreated={({ gl }) => {
            // Pulihkan otomatis konteks WebGL jika memori GPU HP padat agar tidak pernah layar hitam permanen
            gl.domElement.addEventListener(
              'webglcontextlost',
              (ev) => {
                ev.preventDefault();
              },
              false,
            );
          }}
        >
          <Suspense fallback={null}>
            <PerformanceOptimizer settings={settings} timeOfDay={effectiveTime} />
            <Atmosphere timeOfDay={effectiveTime} settings={settings} />
            <NatureAndRainbow timeOfDay={effectiveTime} settings={settings} />
            <CityGeometry
              timeOfDay={effectiveTime}
              buWatiLampFixed={buWatiLampFixed}
              settings={settings}
            />
            <CityDetails timeOfDay={effectiveTime} settings={settings} pierLampFixed={pierLampFixed} />
            <ArchitecturalAndRooftopUpgrade timeOfDay={effectiveTime} settings={settings} />

            {/* Grup Detail Distrik yang dikelola otomatis oleh Distance Culler pada mode Hemat HP / HP Kentang */}
            <group name="__district_detail_root__">
              <Suspense fallback={null}>
                {DISTRICT_DETAIL_COMPONENTS.slice(0, detailCount).map((DetailComp, idx) => (
                  <DetailComp key={`district-${idx}`} timeOfDay={effectiveTime} settings={settings} />
                ))}
              </Suspense>
            </group>

            <CityLife timeOfDay={effectiveTime} settings={settings} />
            <FloatingWaterLanterns settings={settings} />
            <ScooterEntity timeOfDay={effectiveTime} settings={settings} />
            <BicycleEntity timeOfDay={effectiveTime} settings={settings} />
            <PlayerController />
            <WorldInteractables />
            <WaypointBeacon />
          </Suspense>
          <PostEffects settings={settings} timeOfDay={effectiveTime} />
        </Canvas>
      </div>

      {/* Lapisan Warna Film Hangat Real-Time khusus saat Mode Foto [P] */}
      {activeFilter?.tintColor && (
        <div
          className="pointer-events-none fixed inset-0 transition-opacity duration-200"
          style={{ backgroundColor: activeFilter.tintColor }}
        />
      )}
      <div className="pointer-events-none fixed inset-0 film-vignette" />
    </div>
  );
};
