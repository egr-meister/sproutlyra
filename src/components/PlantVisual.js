import React from 'react';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';
import { colors } from '../theme';

const VALID_STAGES = ['seed', 'sprout', 'leaf', 'bloom'];

function Leaf({ cx, cy, rx, ry, angle, fill }) {
  return (
    <Ellipse
      cx={cx}
      cy={cy}
      rx={rx}
      ry={ry}
      fill={fill}
      transform={`rotate(${angle} ${cx} ${cy})`}
    />
  );
}

// Simple, stable plant scene built from lightweight SVG shapes.
// Stages: seed -> sprout -> leaf -> bloom. No animations, no heavy assets.
export default function PlantVisual({ stage = 'seed', size = 200 }) {
  const s = VALID_STAGES.includes(stage) ? stage : 'seed';
  const dim = Number(size) > 0 ? Number(size) : 200;

  return (
    <Svg width={dim} height={dim} viewBox="0 0 200 200">
      {/* Soft water mark */}
      <Path
        d="M164 20 Q173 33 173 41 A9 9 0 1 1 155 41 Q155 33 164 20 Z"
        fill={colors.water}
        opacity={0.85}
      />
      <Circle cx={148} cy={54} r={4} fill={colors.water} opacity={0.55} />

      {/* Soil base */}
      <Ellipse cx={100} cy={172} rx={62} ry={16} fill={colors.soil} />
      <Ellipse cx={100} cy={168} rx={44} ry={9} fill={colors.soilDark} opacity={0.45} />

      {s === 'seed' && (
        <>
          <Ellipse cx={100} cy={157} rx={11} ry={14} fill={colors.seed} />
          <Path
            d="M100 146 Q105 153 102 165"
            stroke={colors.soilDark}
            strokeWidth={2}
            fill="none"
            opacity={0.55}
          />
        </>
      )}

      {s === 'sprout' && (
        <>
          <Path
            d="M100 166 Q99 149 100 132"
            stroke={colors.stem}
            strokeWidth={5}
            strokeLinecap="round"
            fill="none"
          />
          <Leaf cx={85} cy={132} rx={15} ry={7} angle={-28} fill={colors.leaf} />
          <Leaf cx={115} cy={127} rx={15} ry={7} angle={24} fill={colors.leafDark} />
        </>
      )}

      {s === 'leaf' && (
        <>
          <Path
            d="M100 166 Q98 131 100 97"
            stroke={colors.stem}
            strokeWidth={6}
            strokeLinecap="round"
            fill="none"
          />
          <Leaf cx={81} cy={141} rx={17} ry={8} angle={-30} fill={colors.leaf} />
          <Leaf cx={119} cy={133} rx={17} ry={8} angle={26} fill={colors.leafDark} />
          <Leaf cx={83} cy={113} rx={15} ry={7} angle={-24} fill={colors.leafDark} />
          <Leaf cx={117} cy={105} rx={15} ry={7} angle={20} fill={colors.leaf} />
        </>
      )}

      {s === 'bloom' && (
        <>
          <Path
            d="M100 166 Q98 122 100 80"
            stroke={colors.stem}
            strokeWidth={6}
            strokeLinecap="round"
            fill="none"
          />
          <Leaf cx={80} cy={143} rx={17} ry={8} angle={-30} fill={colors.leaf} />
          <Leaf cx={120} cy={134} rx={17} ry={8} angle={26} fill={colors.leafDark} />
          <Leaf cx={82} cy={112} rx={15} ry={7} angle={-24} fill={colors.leafDark} />
          <Leaf cx={118} cy={103} rx={15} ry={7} angle={20} fill={colors.leaf} />
          {/* Bloom petals */}
          <Circle cx={100} cy={50} r={9} fill={colors.bloom} />
          <Circle cx={112} cy={57} r={9} fill={colors.bloom} />
          <Circle cx={112} cy={71} r={9} fill={colors.bloom} />
          <Circle cx={100} cy={78} r={9} fill={colors.bloom} />
          <Circle cx={88} cy={71} r={9} fill={colors.bloom} />
          <Circle cx={88} cy={57} r={9} fill={colors.bloom} />
          <Circle cx={100} cy={64} r={9} fill={colors.bloomCenter} />
        </>
      )}
    </Svg>
  );
}
