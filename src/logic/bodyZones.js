// Body zones for the front/back silhouette (240 x 520 SVG viewBox).
// Each zone is a rectangle CLIPPED to the body silhouette, so the figure reads as one smooth body.
// Front view faces the viewer: the patient's RIGHT side is on the viewer's LEFT.
// Back view is seen from behind: the patient's LEFT side is on the viewer's LEFT.

export const ZONE_LABELS = {
  head: 'Head',
  neck: 'Neck',
  chest: 'Chest',
  abdomen: 'Stomach / belly',
  pelvis: 'Lower belly / groin',
  upperBack: 'Upper back',
  lowerBack: 'Lower back',
  hips: 'Hips / buttocks',
  leftArm: 'Left arm',
  rightArm: 'Right arm',
  leftLeg: 'Left leg',
  rightLeg: 'Right leg',
};

// Silhouette pieces (union = body). Right-side limbs are mirrored with transform.
const ARM = 'M70 106 C54 110 46 124 44 146 L36 226 L30 296 C28 308 28 320 34 327 C40 334 50 331 52 320 L56 298 L60 236 L66 158 Z';
const LEG = 'M68 286 L119 286 L116 340 L112 420 L110 486 C110 498 104 506 92 506 C80 506 75 500 79 490 L82 420 L74 340 Z';
const MIRROR = 'translate(240 0) scale(-1 1)';

export const SILHOUETTE = [
  { kind: 'ellipse', cx: 120, cy: 46, rx: 29, ry: 35 },
  { kind: 'path', d: 'M105 72 L135 72 L139 106 L101 106 Z' },
  {
    kind: 'path',
    d: 'M120 98 C96 98 78 100 68 108 C58 116 58 132 62 152 L70 226 C71 244 67 262 68 296 L172 296 C173 262 169 244 170 226 L178 152 C182 132 182 116 172 108 C162 100 144 98 120 98 Z',
  },
  { kind: 'path', d: ARM },
  { kind: 'path', d: ARM, transform: MIRROR },
  { kind: 'path', d: LEG },
  { kind: 'path', d: LEG, transform: MIRROR },
];

// Zones: rectangles clipped to the silhouette, or (arms) the limb outline itself.
// Order matters: later zones sit on top, so arms are drawn last and cover the torso edge.
const core = (chest, abdomen, pelvis) => [
  { id: 'head', x: 0, y: 0, w: 240, h: 78 },
  { id: 'neck', x: 0, y: 78, w: 240, h: 26 },
  { id: chest, x: 0, y: 104, w: 240, h: 80 },
  { id: abdomen, x: 0, y: 184, w: 240, h: 60 },
  { id: pelvis, x: 60, y: 244, w: 120, h: 56 },
];
const limbs = (viewerLeftIsPatientLeft) => {
  const [aL, aR, lL, lR] = viewerLeftIsPatientLeft
    ? ['leftArm', 'rightArm', 'leftLeg', 'rightLeg']
    : ['rightArm', 'leftArm', 'rightLeg', 'leftLeg'];
  return [
    { id: lL, x: 60, y: 300, w: 60, h: 220 },
    { id: lR, x: 120, y: 300, w: 60, h: 220 },
    { id: aL, d: ARM },
    { id: aR, d: ARM, transform: MIRROR },
  ];
};

export const FRONT_ZONES = [...core('chest', 'abdomen', 'pelvis'), ...limbs(false)];
export const BACK_ZONES = [...core('upperBack', 'lowerBack', 'hips'), ...limbs(true)];
