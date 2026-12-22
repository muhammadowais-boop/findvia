export type MapPoint = { id: string; lat: number; lng: number; label: string };
export type Bounds = { n: number; s: number; e: number; w: number };

export type MapCanvasHandle = {
  zoomIn: () => void;
  zoomOut: () => void;
  locate: () => void;
  set3D: (on: boolean) => void;
  fit: () => void;
};

export type MapCanvasProps = {
  points: MapPoint[];
  selectedId?: string | null;
  onSelect?: (id: string | null) => void;
  /** Fired after the user pans/zooms (byUser=true) or the map settles after a fit. */
  onMoveEnd?: (b: Bounds, byUser: boolean) => void;
  /** Static preview: no gestures, one pin, fixed zoom. */
  compact?: boolean;
  zoom?: number;
};
