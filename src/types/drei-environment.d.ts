import type { ReactNode } from 'react';

export interface EnvironmentProps {
  children?: ReactNode;
  frames?: number;
  near?: number;
  far?: number;
  resolution?: number;
  background?: boolean | 'only';
  blur?: number;
  backgroundBlurriness?: number;
  backgroundIntensity?: number;
  environmentIntensity?: number;
  preset?: string;
  files?: string | string[];
  path?: string;
}

export declare function Environment(props: EnvironmentProps): JSX.Element | null;
