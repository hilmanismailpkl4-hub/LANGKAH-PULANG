import type { ReactElement } from 'react';

export interface EffectComposerProps {
  enabled?: boolean;
  children: ReactElement | ReactElement[];
  depthBuffer?: boolean;
  disableNormalPass?: boolean;
  stencilBuffer?: boolean;
  autoClear?: boolean;
  resolutionScale?: number;
  multisampling?: number;
  renderPriority?: number;
}

export interface BloomProps {
  intensity?: number;
  luminanceThreshold?: number;
  luminanceSmoothing?: number;
  mipmapBlur?: boolean;
  radius?: number;
  levels?: number;
}

export interface HueSaturationProps {
  hue?: number;
  saturation?: number;
}

export interface VignetteProps {
  eskil?: boolean;
  offset?: number;
  darkness?: number;
}

export declare function EffectComposer(props: EffectComposerProps): JSX.Element | null;
export declare function Bloom(props: BloomProps): JSX.Element | null;
export declare function HueSaturation(props: HueSaturationProps): JSX.Element | null;
export declare function Vignette(props: VignetteProps): JSX.Element | null;
