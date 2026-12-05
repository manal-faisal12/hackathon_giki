import {
  Flame, Zap, Weight, Waves, BicepsFlexed, Wind, Droplets, Droplet, Thermometer, TriangleAlert,
  ScanFace, Eye, Utensils, Footprints, Toilet, Bandage, Expand, Snowflake, HeartPulse, Siren,
  Stethoscope, House, Hand, ArrowDown, Frown, Split, Scan, CircleHelp,
} from 'lucide-react';

// Explicit map keeps the bundle small (no `import *`).
const ICONS = {
  Flame, Zap, Weight, Waves, BicepsFlexed, Wind, Droplets, Droplet, Thermometer, TriangleAlert,
  ScanFace, Eye, Utensils, Footprints, Toilet, Bandage, Expand, Snowflake, HeartPulse, Siren,
  Stethoscope, House, Hand, ArrowDown, Frown, Split, Scan,
};

export default function Icon({ name, ...props }) {
  const C = ICONS[name] || CircleHelp;
  return <C aria-hidden="true" {...props} />;
}
