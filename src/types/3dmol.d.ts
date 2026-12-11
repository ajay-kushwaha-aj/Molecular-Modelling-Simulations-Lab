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
