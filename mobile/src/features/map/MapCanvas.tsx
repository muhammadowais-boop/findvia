import { forwardRef, useImperativeHandle, useRef } from "react";
import { Pressable } from "react-native";
import MapView, { Marker } from "react-native-maps";
import type { MapCanvasHandle, MapCanvasProps } from "./types";
import { MapMarker } from "../../components/MapMarker";

/**
 * Device map: react-native-maps (Apple Maps on iOS, no key needed).
 * Android needs a Google Maps API key in app.json (android.config.googleMaps.apiKey) — not configured in this prototype.
 */
export const MapCanvas = forwardRef<MapCanvasHandle, MapCanvasProps>(function MapCanvas({ points, selectedId, onSelect, onMoveEnd, compact }, ref) {
  const map = useRef<MapView>(null);
  const fit = () =>
    map.current?.fitToCoordinates(
      points.map((p) => ({ latitude: p.lat, longitude: p.lng })),
      { edgePadding: { top: 160, bottom: 260, left: 60, right: 60 }, animated: false },
    );

  useImperativeHandle(ref, () => ({
    zoomIn: () => map.current?.getCamera().then((c) => map.current?.animateCamera({ zoom: (c.zoom ?? 10) + 1 })),
    zoomOut: () => map.current?.getCamera().then((c) => map.current?.animateCamera({ zoom: (c.zoom ?? 10) - 1 })),
    set3D: (on) => map.current?.animateCamera({ pitch: on ? 58 : 0 }),
    locate: fit,
    fit,
  }));

  const first = points[0];
  return (
    <MapView
      ref={map}
      style={{ flex: 1 }}
      scrollEnabled={!compact}
      zoomEnabled={!compact}
      pitchEnabled={!compact}
      onMapReady={() => !compact && fit()}
      onPress={() => onSelect?.(null)}
      onRegionChangeComplete={(r, d) =>
        onMoveEnd?.({ n: r.latitude + r.latitudeDelta / 2, s: r.latitude - r.latitudeDelta / 2, e: r.longitude + r.longitudeDelta / 2, w: r.longitude - r.longitudeDelta / 2 }, !!d?.isGesture)
      }
      initialRegion={first ? { latitude: first.lat, longitude: first.lng, latitudeDelta: compact ? 0.02 : 0.2, longitudeDelta: compact ? 0.02 : 0.2 } : undefined}
    >
      {points.map((p) => {
        const active = p.id === selectedId;
        return (
          <Marker key={p.id} coordinate={{ latitude: p.lat, longitude: p.lng }} onPress={() => onSelect?.(p.id)} tracksViewChanges={false}>
            <Pressable accessibilityLabel={`${p.label}, select property`}>
              <MapMarker label={p.label} active={active} />
            </Pressable>
          </Marker>
        );
      })}
    </MapView>
  );
});
