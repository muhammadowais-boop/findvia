import { useRef, useState } from "react";
import { PanResponder, View } from "react-native";
import { color, shadow } from "../theme/tokens";

/** Two-thumb slider. Values snap to `step`. */
export function RangeSlider({
  min,
  max,
  step,
  low,
  high,
  onChange,
  label,
}: {
  min: number;
  max: number;
  step: number;
  low: number;
  high: number;
  onChange: (low: number, high: number) => void;
  label: string;
}) {
  const [w, setW] = useState(0);
  const THUMB = 28;
  const track = Math.max(1, w - THUMB);
  const toX = (v: number) => ((v - min) / (max - min)) * track;
  const toV = (x: number) => Math.round((min + (Math.max(0, Math.min(track, x)) / track) * (max - min)) / step) * step;
  const live = useRef({ low, high, start: 0 });
  live.current.low = low;
  live.current.high = high;

  const make = (which: "low" | "high") =>
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        live.current.start = toX(live.current[which]);
      },
      onPanResponderMove: (_, g) => {
        const v = toV(live.current.start + g.dx);
        if (which === "low") onChange(Math.min(v, live.current.high - step), live.current.high);
        else onChange(live.current.low, Math.max(v, live.current.low + step));
      },
    });
  const lowPan = make("low");
  const highPan = make("high");

  return (
    <View onLayout={(e) => setW(e.nativeEvent.layout.width)} style={{ height: 36, justifyContent: "center" }} accessibilityLabel={label}>
      <View style={{ height: 4, borderRadius: 2, backgroundColor: color.cool, marginHorizontal: THUMB / 2 }} />
      {w > 0 && (
        <>
          <View style={{ position: "absolute", height: 4, borderRadius: 2, backgroundColor: color.ink, left: toX(low) + THUMB / 2, width: toX(high) - toX(low) }} />
          {[
            { x: toX(low), pan: lowPan, a: "Minimum price" },
            { x: toX(high), pan: highPan, a: "Maximum price" },
          ].map((t) => (
            <View
              key={t.a}
              {...t.pan.panHandlers}
              accessibilityRole="adjustable"
              accessibilityLabel={t.a}
              style={{
                position: "absolute",
                left: t.x,
                width: THUMB,
                height: THUMB,
                borderRadius: THUMB / 2,
                backgroundColor: color.white,
                borderWidth: 2,
                borderColor: color.ink,
                ...shadow.card,
              }}
            />
          ))}
        </>
      )}
    </View>
  );
}
