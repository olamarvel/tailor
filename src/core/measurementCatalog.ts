import type { GarmentPreset, MeasurementCategory, MeasurementDefinition } from './types';

export const MEASUREMENT_CATEGORIES: MeasurementCategory[] = [
  'Neck & Shoulders',
  'Torso & Waist',
  'Hips & Lower Body',
  'Arms & Sleeves',
  'Full Lengths & Trousers',
];

export const GARMENT_PRESETS: GarmentPreset[] = [
  'All Measurements',
  'Shirt / Blouse',
  'Trousers / Pants',
  'Dress / Evening Gown',
  'Bespoke Suit / Agbada / Traditional',
];

const ALL: GarmentPreset[] = [
  'All Measurements',
  'Shirt / Blouse',
  'Trousers / Pants',
  'Dress / Evening Gown',
  'Bespoke Suit / Agbada / Traditional',
];

export const MEASUREMENT_CATALOG: MeasurementDefinition[] = [
  // 1. NECK & SHOULDERS
  {
    id: 'neck_circumference',
    order: 1,
    name: 'Neck Circumference',
    shortName: 'Neck',
    category: 'Neck & Shoulders',
    zone: 'neck',
    kind: 'circumference',
    primaryView: 'front',
    easeBadge: '2-Finger Ease',
    presets: ['All Measurements', 'Shirt / Blouse', 'Bespoke Suit / Agbada / Traditional'],
    steps: [
      'Wrap the tape around the base of the neck just above the collarbone.',
      'Slide one or two fingers comfortably inside the tape for collar ease.',
      'Keep the tape level from the C7 vertebra at the back to the throat hollow.',
    ],
    commonMistake: 'Measuring too high up the throat or pulling the tape tight without finger ease.',
    views: {
      front: {
        frontPath: 'M 103 77 Q 120 84 137 77',
        backWrapPath: 'M 103 77 Q 120 71 137 77',
        landmarks: [{ x: 120, y: 81, label: 'Collarbone Hollow' }],
      },
      side: {
        frontPath: 'M 105 76 Q 120 82 135 76',
        backWrapPath: 'M 105 76 Q 120 71 135 76',
        landmarks: [{ x: 132, y: 74, label: 'C7 Neck Bone' }],
      },
      back: {
        frontPath: 'M 103 75 Q 120 81 137 75',
        backWrapPath: 'M 103 75 Q 120 70 137 75',
        landmarks: [{ x: 120, y: 77, label: 'C7 Neck Bone' }],
      },
    },
  },
  {
    id: 'shoulder_width',
    order: 2,
    name: 'Shoulder Width (Across Back)',
    shortName: 'Shoulder Width',
    category: 'Neck & Shoulders',
    zone: 'shoulders',
    kind: 'linear',
    primaryView: 'back',
    easeBadge: 'Snug',
    presets: ['All Measurements', 'Shirt / Blouse', 'Dress / Evening Gown', 'Bespoke Suit / Agbada / Traditional'],
    steps: [
      'Locate the outer acromion bone at the edge of each shoulder.',
      'Lay the tape across the upper back, passing slightly over the C7 neck bone.',
      'Follow the natural curve of the upper shoulders without stretching.',
    ],
    commonMistake: 'Measuring in a straight horizontal line instead of curving slightly up over the C7 bone.',
    views: {
      front: {
        frontPath: 'M 72 95 Q 120 86 168 95',
        landmarks: [
          { x: 72, y: 95, label: 'Left Acromion' },
          { x: 168, y: 95, label: 'Right Acromion' },
        ],
      },
      side: {
        frontPath: 'M 116 94 L 124 94',
        landmarks: [{ x: 120, y: 94, label: 'Shoulder Point' }],
      },
      back: {
        frontPath: 'M 72 95 Q 120 84 168 95',
        landmarks: [
          { x: 72, y: 95, label: 'Left Shoulder Bone' },
          { x: 120, y: 86, label: 'C7 Bone' },
          { x: 168, y: 95, label: 'Right Shoulder Bone' },
        ],
      },
    },
  },
  {
    id: 'shoulder_slope',
    order: 3,
    name: 'Shoulder Slope / Seam',
    shortName: 'Shoulder Seam',
    category: 'Neck & Shoulders',
    zone: 'shoulders',
    kind: 'linear',
    primaryView: 'front',
    easeBadge: 'Snug',
    presets: ['All Measurements', 'Shirt / Blouse', 'Bespoke Suit / Agbada / Traditional'],
    steps: [
      'Place the tape at the High Point Shoulder (HPS) where neck meets shoulder.',
      'Measure straight along the top ridge to the outer shoulder bone.',
      'Keep the client standing naturally with arms relaxed at their sides.',
    ],
    commonMistake: 'Letting the client shrug or raise their shoulders while measuring.',
    views: {
      front: {
        frontPath: 'M 103 78 L 72 95',
        landmarks: [
          { x: 103, y: 78, label: 'High Point Shoulder' },
          { x: 72, y: 95, label: 'Shoulder Tip' },
        ],
      },
      side: {
        frontPath: 'M 114 78 L 120 94',
        landmarks: [{ x: 114, y: 78, label: 'HPS' }],
      },
      back: {
        frontPath: 'M 137 78 L 168 95',
        landmarks: [{ x: 137, y: 78, label: 'HPS' }],
      },
    },
  },
  {
    id: 'across_chest',
    order: 4,
    name: 'Across Chest',
    shortName: 'Across Chest',
    category: 'Neck & Shoulders',
    zone: 'chest',
    kind: 'linear',
    primaryView: 'front',
    easeBadge: 'Snug',
    presets: ['All Measurements', 'Shirt / Blouse', 'Dress / Evening Gown', 'Bespoke Suit / Agbada / Traditional'],
    steps: [
      'Measure horizontally across the upper chest between the front armhole creases.',
      'Position the tape about 2.5" to 3" below the collarbone hollow.',
      'Keep arms relaxed so the front armscye crease is clearly visible.',
    ],
    commonMistake: 'Measuring too low near the full bust instead of the upper chest crease.',
    views: {
      front: {
        frontPath: 'M 83 114 L 157 114',
        landmarks: [
          { x: 83, y: 114, label: 'Left Armscye Crease' },
          { x: 157, y: 114, label: 'Right Armscye Crease' },
        ],
      },
      side: {
        frontPath: 'M 106 114 L 120 114',
        landmarks: [{ x: 106, y: 114, label: 'Upper Chest' }],
      },
      back: {
        frontPath: 'M 83 114 L 157 114',
        landmarks: [{ x: 120, y: 114, label: 'Upper Chest Level' }],
      },
    },
  },
  {
    id: 'across_back',
    order: 5,
    name: 'Across Back',
    shortName: 'Across Back',
    category: 'Neck & Shoulders',
    zone: 'shoulders',
    kind: 'linear',
    primaryView: 'back',
    easeBadge: 'Snug',
    presets: ['All Measurements', 'Shirt / Blouse', 'Dress / Evening Gown', 'Bespoke Suit / Agbada / Traditional'],
    steps: [
      'Measure horizontally across the shoulder blades from armhole crease to armhole crease.',
      'Position the tape roughly 4" to 5" below the C7 neck bone.',
      'Ensure the client stands naturally without pulling shoulders back.',
    ],
    commonMistake: 'Asking the client to stand at attention, which narrows the back measurement.',
    views: {
      front: {
        frontPath: 'M 82 118 L 158 118',
        landmarks: [{ x: 120, y: 118, label: 'Across Back Level' }],
      },
      side: {
        frontPath: 'M 120 118 L 136 118',
        landmarks: [{ x: 136, y: 118, label: 'Shoulder Blade' }],
      },
      back: {
        frontPath: 'M 82 118 L 158 118',
        landmarks: [
          { x: 82, y: 118, label: 'Left Back Crease' },
          { x: 158, y: 118, label: 'Right Back Crease' },
        ],
      },
    },
  },

  // 2. TORSO & WAIST
  {
    id: 'full_bust_chest',
    order: 6,
    name: 'Full Bust / Chest',
    shortName: 'Chest / Bust',
    category: 'Torso & Waist',
    zone: 'chest',
    kind: 'circumference',
    primaryView: 'front',
    easeBadge: '2-Finger Ease',
    easeKey: 'chest',
    presets: ['All Measurements', 'Shirt / Blouse', 'Dress / Evening Gown', 'Bespoke Suit / Agbada / Traditional'],
    steps: [
      'Wrap the tape horizontally around the fullest part of the bust or chest.',
      'Check the side profile to ensure the tape stays parallel to the floor.',
      'Keep two fingers under the tape and ask the client to breathe normally.',
    ],
    commonMistake: 'Letting the tape dip down across the back, which under-reads the chest.',
    views: {
      front: {
        frontPath: 'M 79 136 Q 120 144 161 136',
        backWrapPath: 'M 79 136 Q 120 130 161 136',
        landmarks: [{ x: 120, y: 141, label: 'Fullest Part of Bust / Chest' }],
      },
      side: {
        frontPath: 'M 98 136 L 141 136',
        backWrapPath: 'M 98 136 Q 120 132 141 136',
        landmarks: [
          { x: 98, y: 136, label: 'Apex' },
          { x: 141, y: 136, label: 'Level Back' },
        ],
      },
      back: {
        frontPath: 'M 79 136 Q 120 142 161 136',
        backWrapPath: 'M 79 136 Q 120 131 161 136',
        landmarks: [{ x: 120, y: 138, label: 'Mid-Back Level' }],
      },
    },
  },
  {
    id: 'underbust',
    order: 7,
    name: 'Underbust',
    shortName: 'Underbust',
    category: 'Torso & Waist',
    zone: 'chest',
    kind: 'circumference',
    primaryView: 'front',
    easeBadge: 'Snug',
    presets: ['All Measurements', 'Dress / Evening Gown'],
    steps: [
      'Wrap the tape snugly directly beneath the bust line.',
      'Keep the tape horizontal all the way around the ribcage.',
      'Take the reading on a normal exhale.',
    ],
    commonMistake: 'Allowing the tape to twist or ride up over the lower bust.',
    views: {
      front: {
        frontPath: 'M 83 153 Q 120 158 157 153',
        backWrapPath: 'M 83 153 Q 120 148 157 153',
        landmarks: [{ x: 120, y: 156, label: 'Underbust Ribcage' }],
      },
      side: {
        frontPath: 'M 101 153 L 138 153',
        landmarks: [{ x: 101, y: 153, label: 'Underbust Line' }],
      },
      back: {
        frontPath: 'M 83 153 Q 120 157 157 153',
        backWrapPath: 'M 83 153 Q 120 149 157 153',
        landmarks: [{ x: 120, y: 155, label: 'Lower Ribcage' }],
      },
    },
  },
  {
    id: 'high_waist',
    order: 8,
    name: 'High Waist',
    shortName: 'High Waist',
    category: 'Torso & Waist',
    zone: 'waist',
    kind: 'circumference',
    primaryView: 'front',
    easeBadge: '2-Finger Ease',
    presets: ['All Measurements', 'Dress / Evening Gown'],
    steps: [
      'Locate the narrowest part of the upper torso, roughly 2" above the navel.',
      'Wrap the tape parallel to the floor with gentle tension.',
      'Ensure the client is not holding their breath.',
    ],
    commonMistake: 'Confusing the high empire waist with the natural waist crease.',
    views: {
      front: {
        frontPath: 'M 86 168 Q 120 173 154 168',
        backWrapPath: 'M 86 168 Q 120 163 154 168',
        landmarks: [{ x: 120, y: 171, label: 'High Waist' }],
      },
      side: {
        frontPath: 'M 103 168 L 136 168',
        landmarks: [{ x: 103, y: 168, label: 'High Waist' }],
      },
      back: {
        frontPath: 'M 86 168 Q 120 172 154 168',
        backWrapPath: 'M 86 168 Q 120 164 154 168',
        landmarks: [{ x: 120, y: 170, label: 'High Waist Back' }],
      },
    },
  },
  {
    id: 'natural_waist',
    order: 9,
    name: 'Natural Waist',
    shortName: 'Natural Waist',
    category: 'Torso & Waist',
    zone: 'waist',
    kind: 'circumference',
    primaryView: 'front',
    easeBadge: '2-Finger Ease',
    easeKey: 'waist',
    presets: ALL,
    steps: [
      'Ask the client to bend slightly sideways to find the natural waist crease.',
      'Wrap the tape around that exact crease, keeping it level.',
      'Leave 1–2 fingers of ease unless a tight corset fit is desired.',
    ],
    commonMistake: 'Asking the client to suck in their stomach, causing tight waistbands.',
    views: {
      front: {
        frontPath: 'M 85 184 Q 120 190 155 184',
        backWrapPath: 'M 85 184 Q 120 179 155 184',
        landmarks: [{ x: 120, y: 187, label: 'Natural Waist Crease' }],
      },
      side: {
        frontPath: 'M 103 184 L 136 184',
        landmarks: [{ x: 103, y: 184, label: 'Natural Waist' }],
      },
      back: {
        frontPath: 'M 85 184 Q 120 189 155 184',
        backWrapPath: 'M 85 184 Q 120 180 155 184',
        landmarks: [{ x: 120, y: 186, label: 'Small of Back' }],
      },
    },
  },
  {
    id: 'lower_waist',
    order: 10,
    name: 'Lower Waist (Trouser Waist)',
    shortName: 'Trouser Waist',
    category: 'Torso & Waist',
    zone: 'waist',
    kind: 'circumference',
    primaryView: 'front',
    easeBadge: '2-Finger Ease',
    presets: ['All Measurements', 'Trousers / Pants', 'Bespoke Suit / Agbada / Traditional'],
    steps: [
      'Locate where the client prefers their trouser waistband to sit (just below navel).',
      'Wrap the tape around this line, parallel to the floor.',
      'Check comfort when the client shifts weight slightly.',
    ],
    commonMistake: 'Measuring at the natural waist when the client wears trousers lower on the hip.',
    views: {
      front: {
        frontPath: 'M 81 200 Q 120 206 159 200',
        backWrapPath: 'M 81 200 Q 120 195 159 200',
        landmarks: [{ x: 120, y: 203, label: 'Trouser Waistband Line' }],
      },
      side: {
        frontPath: 'M 100 200 L 138 200',
        landmarks: [{ x: 100, y: 200, label: 'Waistband Level' }],
      },
      back: {
        frontPath: 'M 81 200 Q 120 205 159 200',
        backWrapPath: 'M 81 200 Q 120 196 159 200',
        landmarks: [{ x: 120, y: 202, label: 'Rear Waistband' }],
      },
    },
  },
  {
    id: 'front_waist_length',
    order: 11,
    name: 'Front Waist Length (HPS to Waist)',
    shortName: 'Front Waist Len',
    category: 'Torso & Waist',
    zone: 'waist',
    kind: 'linear',
    primaryView: 'front',
    easeBadge: 'Snug',
    presets: ['All Measurements', 'Shirt / Blouse', 'Dress / Evening Gown'],
    steps: [
      'Start at the High Point Shoulder (HPS) next to the neck.',
      'Drape the tape straight down over the fullest part of the bust/chest.',
      'Stop at the natural waist tape or elastic.',
    ],
    commonMistake: 'Pulling the tape taut into the hollow instead of draping over the bust.',
    views: {
      front: {
        frontPath: 'M 103 78 L 103 136 L 105 186',
        landmarks: [
          { x: 103, y: 78, label: 'HPS' },
          { x: 103, y: 136, label: 'Over Bust' },
          { x: 105, y: 186, label: 'Natural Waist' },
        ],
      },
      side: {
        frontPath: 'M 114 78 L 98 136 L 103 184',
        landmarks: [{ x: 98, y: 136, label: 'Bust Contour' }],
      },
      back: {
        frontPath: 'M 103 78 L 105 186',
        landmarks: [{ x: 105, y: 186, label: 'Waist Level' }],
      },
    },
  },
  {
    id: 'back_waist_length',
    order: 12,
    name: 'Back Waist Length (C7 to Waist)',
    shortName: 'Back Waist Len',
    category: 'Torso & Waist',
    zone: 'waist',
    kind: 'linear',
    primaryView: 'back',
    easeBadge: 'Snug',
    presets: ['All Measurements', 'Shirt / Blouse', 'Dress / Evening Gown', 'Bespoke Suit / Agbada / Traditional'],
    steps: [
      'Place the tape start at the prominent C7 bone at the base of the neck.',
      'Follow the center spine straight down to the natural waist.',
      'Keep the client standing upright looking straight ahead.',
    ],
    commonMistake: 'Starting too high on the hairline instead of the C7 vertebra.',
    views: {
      front: {
        frontPath: 'M 120 77 L 120 186',
        landmarks: [{ x: 120, y: 186, label: 'Waist' }],
      },
      side: {
        frontPath: 'M 134 76 L 138 136 L 136 184',
        landmarks: [{ x: 134, y: 76, label: 'C7 Bone' }],
      },
      back: {
        frontPath: 'M 120 77 L 120 186',
        landmarks: [
          { x: 120, y: 77, label: 'C7 Neck Bone' },
          { x: 120, y: 186, label: 'Natural Waist' },
        ],
      },
    },
  },
  {
    id: 'bust_point_to_bust_point',
    order: 13,
    name: 'Bust Point to Bust Point (Apex)',
    shortName: 'Apex Span',
    category: 'Torso & Waist',
    zone: 'chest',
    kind: 'linear',
    primaryView: 'front',
    easeBadge: 'Snug',
    presets: ['All Measurements', 'Dress / Evening Gown'],
    steps: [
      'Measure horizontally between the two bust apex points.',
      'Ensure the client is wearing the intended undergarments.',
      'Keep the tape parallel to the floor.',
    ],
    commonMistake: 'Guessing the apex width instead of measuring with the proper bra.',
    views: {
      front: {
        frontPath: 'M 101 136 L 139 136',
        landmarks: [
          { x: 101, y: 136, label: 'Left Apex' },
          { x: 139, y: 136, label: 'Right Apex' },
        ],
      },
      side: {
        frontPath: 'M 98 136 L 106 136',
        landmarks: [{ x: 98, y: 136, label: 'Bust Apex' }],
      },
      back: {
        frontPath: 'M 101 136 L 139 136',
        landmarks: [{ x: 120, y: 136, label: 'Apex Level' }],
      },
    },
  },
  {
    id: 'shoulder_to_bust_point',
    order: 14,
    name: 'Shoulder to Bust Point',
    shortName: 'HPS to Apex',
    category: 'Torso & Waist',
    zone: 'chest',
    kind: 'linear',
    primaryView: 'front',
    easeBadge: 'Snug',
    presets: ['All Measurements', 'Dress / Evening Gown'],
    steps: [
      'Place the tape at the High Point Shoulder (HPS).',
      'Measure straight down to the bust apex point.',
      'Use this to position darts and princess seams accurately.',
    ],
    commonMistake: 'Measuring from the outer shoulder tip instead of the neck-shoulder junction.',
    views: {
      front: {
        frontPath: 'M 103 78 L 101 136',
        landmarks: [
          { x: 103, y: 78, label: 'HPS' },
          { x: 101, y: 136, label: 'Bust Apex' },
        ],
      },
      side: {
        frontPath: 'M 114 78 L 98 136',
        landmarks: [{ x: 98, y: 136, label: 'Bust Apex' }],
      },
      back: {
        frontPath: 'M 103 78 L 101 136',
        landmarks: [{ x: 103, y: 78, label: 'HPS' }],
      },
    },
  },

  // 3. HIPS & LOWER BODY
  {
    id: 'high_hip',
    order: 15,
    name: 'High Hip',
    shortName: 'High Hip',
    category: 'Hips & Lower Body',
    zone: 'hips',
    kind: 'circumference',
    primaryView: 'front',
    easeBadge: '2-Finger Ease',
    presets: ['All Measurements', 'Trousers / Pants', 'Dress / Evening Gown'],
    steps: [
      'Measure about 3" to 4" below the natural waist over the upper hip bones.',
      'Keep the tape horizontal all the way around.',
      'Ensure pockets are empty.',
    ],
    commonMistake: 'Measuring with keys, wallet, or phone in pockets.',
    views: {
      front: {
        frontPath: 'M 77 212 Q 120 218 163 212',
        backWrapPath: 'M 77 212 Q 120 207 163 212',
        landmarks: [{ x: 120, y: 215, label: 'Upper Hip Bone' }],
      },
      side: {
        frontPath: 'M 98 212 L 141 212',
        landmarks: [{ x: 98, y: 212, label: 'High Hip' }],
      },
      back: {
        frontPath: 'M 77 212 Q 120 217 163 212',
        backWrapPath: 'M 77 212 Q 120 208 163 212',
        landmarks: [{ x: 120, y: 214, label: 'High Hip Back' }],
      },
    },
  },
  {
    id: 'full_hip_seat',
    order: 16,
    name: 'Full Hip / Seat',
    shortName: 'Full Hip',
    category: 'Hips & Lower Body',
    zone: 'hips',
    kind: 'circumference',
    primaryView: 'side',
    easeBadge: '2-Finger Ease',
    easeKey: 'hip',
    presets: ALL,
    steps: [
      'Stand to the side to locate the fullest projection of the seat/hip.',
      'Wrap the tape around the widest point, parallel to the floor.',
      'Keep feet together and leave 2 fingers of ease.',
    ],
    commonMistake: 'Measuring too high and missing the fullest part of the seat.',
    views: {
      front: {
        frontPath: 'M 72 232 Q 120 239 168 232',
        backWrapPath: 'M 72 232 Q 120 226 168 232',
        landmarks: [{ x: 120, y: 235, label: 'Fullest Hip' }],
      },
      side: {
        frontPath: 'M 95 232 L 147 232',
        backWrapPath: 'M 95 232 Q 120 228 147 232',
        landmarks: [{ x: 147, y: 232, label: 'Fullest Seat Projection' }],
      },
      back: {
        frontPath: 'M 72 232 Q 120 238 168 232',
        backWrapPath: 'M 72 232 Q 120 227 168 232',
        landmarks: [{ x: 120, y: 235, label: 'Seat Level' }],
      },
    },
  },
  {
    id: 'waist_to_hip_depth',
    order: 17,
    name: 'Waist to Hip Depth',
    shortName: 'Waist to Hip',
    category: 'Hips & Lower Body',
    zone: 'hips',
    kind: 'linear',
    primaryView: 'side',
    easeBadge: 'Snug',
    presets: ['All Measurements', 'Trousers / Pants', 'Dress / Evening Gown'],
    steps: [
      'Measure vertically along the side seam from the natural waist.',
      'Stop at the fullest hip/seat level.',
      'Usually ranges between 7" and 9" for most adults.',
    ],
    commonMistake: 'Measuring diagonally across the front instead of straight down the side.',
    views: {
      front: {
        frontPath: 'M 85 184 L 72 232',
        landmarks: [
          { x: 85, y: 184, label: 'Natural Waist' },
          { x: 72, y: 232, label: 'Full Hip' },
        ],
      },
      side: {
        frontPath: 'M 120 184 L 120 232',
        landmarks: [
          { x: 120, y: 184, label: 'Waist' },
          { x: 120, y: 232, label: 'Full Hip' },
        ],
      },
      back: {
        frontPath: 'M 155 184 L 168 232',
        landmarks: [{ x: 168, y: 232, label: 'Full Hip' }],
      },
    },
  },
  {
    id: 'thigh_circumference',
    order: 18,
    name: 'Thigh Circumference',
    shortName: 'Thigh',
    category: 'Hips & Lower Body',
    zone: 'legs',
    kind: 'circumference',
    primaryView: 'front',
    easeBadge: '2-Finger Ease',
    easeKey: 'thigh',
    presets: ['All Measurements', 'Trousers / Pants', 'Bespoke Suit / Agbada / Traditional'],
    steps: [
      'Wrap the tape around the fullest part of the upper thigh, ~1" below the crotch.',
      'Keep the tape parallel to the floor.',
      'Ask the client to stand with weight evenly distributed.',
    ],
    commonMistake: 'Measuring mid-thigh instead of the widest upper thigh.',
    views: {
      front: {
        frontPath: 'M 80 264 Q 98 269 116 264',
        backWrapPath: 'M 80 264 Q 98 260 116 264',
        landmarks: [{ x: 98, y: 267, label: 'Upper Thigh' }],
      },
      side: {
        frontPath: 'M 100 264 L 138 264',
        landmarks: [{ x: 119, y: 264, label: 'Upper Thigh' }],
      },
      back: {
        frontPath: 'M 80 264 Q 98 268 116 264',
        backWrapPath: 'M 80 264 Q 98 260 116 264',
        landmarks: [{ x: 98, y: 266, label: 'Upper Thigh' }],
      },
    },
  },
  {
    id: 'knee_circumference',
    order: 19,
    name: 'Knee Circumference',
    shortName: 'Knee',
    category: 'Hips & Lower Body',
    zone: 'legs',
    kind: 'circumference',
    primaryView: 'front',
    easeBadge: '2-Finger Ease',
    presets: ['All Measurements', 'Trousers / Pants'],
    steps: [
      'Wrap the tape around the center of the kneecap.',
      'Keep the leg straight and relaxed.',
      'Ensure enough ease for sitting comfortably.',
    ],
    commonMistake: 'Pulling the tape too tight on the straight leg, restricting seated movement.',
    views: {
      front: {
        frontPath: 'M 86 322 Q 100 326 114 322',
        backWrapPath: 'M 86 322 Q 100 318 114 322',
        landmarks: [{ x: 100, y: 324, label: 'Kneecap Center' }],
      },
      side: {
        frontPath: 'M 106 322 L 132 322',
        landmarks: [{ x: 106, y: 322, label: 'Kneecap' }],
      },
      back: {
        frontPath: 'M 86 322 Q 100 325 114 322',
        backWrapPath: 'M 86 322 Q 100 319 114 322',
        landmarks: [{ x: 100, y: 324, label: 'Back of Knee' }],
      },
    },
  },
  {
    id: 'ankle_hem_circumference',
    order: 20,
    name: 'Ankle / Hem Circumference',
    shortName: 'Ankle / Hem',
    category: 'Hips & Lower Body',
    zone: 'legs',
    kind: 'circumference',
    primaryView: 'front',
    easeBadge: 'Relaxed',
    presets: ['All Measurements', 'Trousers / Pants'],
    steps: [
      'Measure around the ankle bone or desired trouser hem opening.',
      'For slim trousers, check that the opening clears the heel.',
      'Keep the tape level.',
    ],
    commonMistake: 'Making the hem opening too narrow to pass over the foot.',
    views: {
      front: {
        frontPath: 'M 89 396 Q 100 400 111 396',
        backWrapPath: 'M 89 396 Q 100 393 111 396',
        landmarks: [{ x: 100, y: 398, label: 'Ankle Bone' }],
      },
      side: {
        frontPath: 'M 110 396 L 128 396',
        landmarks: [{ x: 119, y: 396, label: 'Ankle' }],
      },
      back: {
        frontPath: 'M 89 396 Q 100 399 111 396',
        backWrapPath: 'M 89 396 Q 100 393 111 396',
        landmarks: [{ x: 100, y: 398, label: 'Ankle' }],
      },
    },
  },

  // 4. ARMS & SLEEVES
  {
    id: 'armhole_scye_depth',
    order: 21,
    name: 'Armhole / Scye Depth',
    shortName: 'Armhole',
    category: 'Arms & Sleeves',
    zone: 'arms',
    kind: 'circumference',
    primaryView: 'side',
    easeBadge: '2-Finger Ease',
    presets: ['All Measurements', 'Shirt / Blouse', 'Dress / Evening Gown', 'Bespoke Suit / Agbada / Traditional'],
    steps: [
      'Loop the tape under the armpit and up over the outer shoulder bone.',
      'Keep the arm relaxed at the side.',
      'Leave 2 fingers of comfort ease under the arm.',
    ],
    commonMistake: 'Pulling the tape tight into the armpit, which causes sleeve pinching.',
    views: {
      front: {
        frontPath: 'M 72 95 Q 84 118 79 138',
        landmarks: [{ x: 72, y: 95, label: 'Shoulder Tip' }],
      },
      side: {
        frontPath: 'M 120 94 Q 104 116 120 138 Q 136 116 120 94',
        landmarks: [
          { x: 120, y: 94, label: 'Shoulder Tip' },
          { x: 120, y: 138, label: 'Underarm Base' },
        ],
      },
      back: {
        frontPath: 'M 168 95 Q 156 118 161 138',
        landmarks: [{ x: 168, y: 95, label: 'Shoulder Tip' }],
      },
    },
  },
  {
    id: 'bicep_circumference',
    order: 22,
    name: 'Bicep Circumference',
    shortName: 'Bicep',
    category: 'Arms & Sleeves',
    zone: 'arms',
    kind: 'circumference',
    primaryView: 'front',
    easeBadge: '2-Finger Ease',
    easeKey: 'bicep',
    presets: ['All Measurements', 'Shirt / Blouse', 'Bespoke Suit / Agbada / Traditional'],
    steps: [
      'Wrap the tape around the fullest part of the upper arm.',
      'Ask the client to relax their arm (or slightly flex for athletic fit).',
      'Keep 2 fingers of ease inside the tape.',
    ],
    commonMistake: 'Measuring with the arm flexed tightly, or too close to the elbow.',
    views: {
      front: {
        frontPath: 'M 54 146 Q 63 150 72 146',
        backWrapPath: 'M 54 146 Q 63 142 72 146',
        landmarks: [{ x: 63, y: 148, label: 'Mid-Bicep' }],
      },
      side: {
        frontPath: 'M 111 146 L 129 146',
        landmarks: [{ x: 120, y: 146, label: 'Fullest Bicep' }],
      },
      back: {
        frontPath: 'M 168 146 Q 177 150 186 146',
        backWrapPath: 'M 168 146 Q 177 142 186 146',
        landmarks: [{ x: 177, y: 148, label: 'Mid-Bicep' }],
      },
    },
  },
  {
    id: 'wrist_circumference',
    order: 23,
    name: 'Wrist Circumference',
    shortName: 'Wrist',
    category: 'Arms & Sleeves',
    zone: 'arms',
    kind: 'circumference',
    primaryView: 'front',
    easeBadge: '2-Finger Ease',
    presets: ['All Measurements', 'Shirt / Blouse', 'Bespoke Suit / Agbada / Traditional'],
    steps: [
      'Wrap the tape around the wrist bone.',
      'If the client wears a wristwatch, measure over the watch.',
      'Add 1–2 fingers of ease for cuff comfort.',
    ],
    commonMistake: 'Forgetting to account for a wristwatch on the left wrist.',
    views: {
      front: {
        frontPath: 'M 44 224 Q 50 227 56 224',
        backWrapPath: 'M 44 224 Q 50 221 56 224',
        landmarks: [{ x: 50, y: 225, label: 'Wrist Bone' }],
      },
      side: {
        frontPath: 'M 114 224 L 126 224',
        landmarks: [{ x: 120, y: 224, label: 'Wrist' }],
      },
      back: {
        frontPath: 'M 184 224 Q 190 227 196 224',
        backWrapPath: 'M 184 224 Q 190 221 196 224',
        landmarks: [{ x: 190, y: 225, label: 'Wrist Bone' }],
      },
    },
  },
  {
    id: 'full_sleeve_length',
    order: 24,
    name: 'Full Sleeve Length',
    shortName: 'Sleeve Length',
    category: 'Arms & Sleeves',
    zone: 'arms',
    kind: 'linear',
    primaryView: 'side',
    easeBadge: 'Snug',
    presets: ['All Measurements', 'Shirt / Blouse', 'Dress / Evening Gown', 'Bespoke Suit / Agbada / Traditional'],
    steps: [
      'Ask the client to bend their elbow slightly (hand on hip or relaxed).',
      'Start at the outer shoulder bone (acromion) and pass over the elbow point.',
      'End just below the wrist bone.',
    ],
    commonMistake: 'Measuring with a stiffly straight arm, which makes sleeves too short when bent.',
    views: {
      front: {
        frontPath: 'M 72 95 L 58 162 L 50 224',
        landmarks: [
          { x: 72, y: 95, label: 'Shoulder Bone' },
          { x: 58, y: 162, label: 'Elbow' },
          { x: 50, y: 224, label: 'Wrist Bone' },
        ],
      },
      side: {
        frontPath: 'M 120 94 L 128 162 L 118 224',
        landmarks: [
          { x: 120, y: 94, label: 'Shoulder Bone' },
          { x: 128, y: 162, label: 'Bent Elbow' },
          { x: 118, y: 224, label: 'Wrist Bone' },
        ],
      },
      back: {
        frontPath: 'M 168 95 L 182 162 L 190 224',
        landmarks: [
          { x: 168, y: 95, label: 'Shoulder Bone' },
          { x: 190, y: 224, label: 'Wrist' },
        ],
      },
    },
  },

  // 5. FULL LENGTHS & TROUSERS
  {
    id: 'outseam',
    order: 25,
    name: 'Outseam (Waist to Ankle)',
    shortName: 'Outseam',
    category: 'Full Lengths & Trousers',
    zone: 'legs',
    kind: 'linear',
    primaryView: 'side',
    easeBadge: 'Snug',
    presets: ['All Measurements', 'Trousers / Pants', 'Bespoke Suit / Agbada / Traditional'],
    steps: [
      'Start at the trouser waistband line on the side of the body.',
      'Measure straight down the outer leg over the hip curve.',
      'End at the ankle bone or desired shoe break.',
    ],
    commonMistake: 'Measuring while the client looks down at the tape, which shifts posture.',
    views: {
      front: {
        frontPath: 'M 81 200 L 72 232 L 89 396',
        landmarks: [
          { x: 81, y: 200, label: 'Waistband' },
          { x: 89, y: 396, label: 'Ankle / Hem' },
        ],
      },
      side: {
        frontPath: 'M 120 200 L 120 396',
        landmarks: [
          { x: 120, y: 200, label: 'Waistband' },
          { x: 120, y: 396, label: 'Ankle / Hem' },
        ],
      },
      back: {
        frontPath: 'M 159 200 L 168 232 L 151 396',
        landmarks: [{ x: 151, y: 396, label: 'Ankle' }],
      },
    },
  },
  {
    id: 'inseam',
    order: 26,
    name: 'Inseam (Crotch to Ankle)',
    shortName: 'Inseam',
    category: 'Full Lengths & Trousers',
    zone: 'legs',
    kind: 'linear',
    primaryView: 'front',
    easeBadge: 'Snug',
    presets: ['All Measurements', 'Trousers / Pants', 'Bespoke Suit / Agbada / Traditional'],
    steps: [
      'Place the tape at the highest point of the inner thigh (crotch seam).',
      'Measure straight down the inner leg to the ankle bone.',
      'Keep feet slightly apart and weight balanced.',
    ],
    commonMistake: 'Starting too low on the inner thigh, resulting in a sagging crotch.',
    views: {
      front: {
        frontPath: 'M 118 250 L 111 396',
        landmarks: [
          { x: 118, y: 250, label: 'Crotch Point' },
          { x: 111, y: 396, label: 'Ankle Bone' },
        ],
      },
      side: {
        frontPath: 'M 120 250 L 120 396',
        landmarks: [{ x: 120, y: 250, label: 'Crotch Level' }],
      },
      back: {
        frontPath: 'M 118 250 L 111 396',
        landmarks: [{ x: 118, y: 250, label: 'Crotch Point' }],
      },
    },
  },
  {
    id: 'crotch_depth',
    order: 27,
    name: 'Crotch Depth (Seated / U-Rise)',
    shortName: 'Crotch Depth',
    category: 'Full Lengths & Trousers',
    zone: 'hips',
    kind: 'linear',
    primaryView: 'side',
    easeBadge: 'Snug',
    presets: ['All Measurements', 'Trousers / Pants'],
    steps: [
      'Have the client sit upright on a flat, hard chair.',
      'Measure vertically on the side from the waist down to the chair surface.',
      'Subtract 0.25" if a closer rise is preferred.',
    ],
    commonMistake: 'Measuring on a soft cushion, which sinks and distorts the rise.',
    views: {
      front: {
        frontPath: 'M 85 184 L 85 250',
        landmarks: [{ x: 85, y: 250, label: 'Seated Surface' }],
      },
      side: {
        frontPath: 'M 136 184 L 136 250',
        landmarks: [
          { x: 136, y: 184, label: 'Waist' },
          { x: 136, y: 250, label: 'Chair Seat Level' },
        ],
      },
      back: {
        frontPath: 'M 155 184 L 155 250',
        landmarks: [{ x: 155, y: 250, label: 'Seat Level' }],
      },
    },
  },
  {
    id: 'full_garment_length',
    order: 28,
    name: 'Full Garment Length (HPS to Hem)',
    shortName: 'Garment Length',
    category: 'Full Lengths & Trousers',
    zone: 'legs',
    kind: 'linear',
    primaryView: 'front',
    easeBadge: 'Relaxed',
    presets: ['All Measurements', 'Shirt / Blouse', 'Dress / Evening Gown', 'Bespoke Suit / Agbada / Traditional'],
    steps: [
      'Start at the High Point Shoulder (HPS) next to the neck.',
      'Drape the tape over the bust/chest and straight down to the desired hem.',
      'For Agbada or evening gowns, measure to the ankle or floor.',
    ],
    commonMistake: 'Measuring from the center front neck instead of the High Point Shoulder.',
    views: {
      front: {
        frontPath: 'M 103 78 L 103 136 L 100 388',
        landmarks: [
          { x: 103, y: 78, label: 'HPS' },
          { x: 100, y: 388, label: 'Desired Hem' },
        ],
      },
      side: {
        frontPath: 'M 114 78 L 98 136 L 106 388',
        landmarks: [{ x: 106, y: 388, label: 'Hemline' }],
      },
      back: {
        frontPath: 'M 137 78 L 140 388',
        landmarks: [{ x: 140, y: 388, label: 'Back Hem' }],
      },
    },
  },
];

export function filterMeasurementsByPreset(preset: GarmentPreset): MeasurementDefinition[] {
  if (preset === 'All Measurements') {
    return MEASUREMENT_CATALOG;
  }
  return MEASUREMENT_CATALOG.filter((m) => m.presets.includes(preset));
}
