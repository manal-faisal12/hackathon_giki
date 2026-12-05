// Smart Symptom Decision Tree (hardcoded, deterministic, no AI).
//
// Each body zone maps to a tree: { start, nodes }.
// A node is either:
//   yes/no node: { icon, prompt, ur, yes: Outcome, no: Outcome }   ("not sure" follows the `no` path, scores 0)
//   choice node: { type: 'choice', icon, prompt, ur, options: [{ id, label, ur, visual?, ...Outcome }] }
// Outcome: { next?: nodeId, points?: number, redFlag?: string, concern?: string }
//   - next omitted  -> questions finished, go to triage
//   - redFlag       -> forces a RED (go to emergency) result
//   - concern       -> shown to the provider in the summary
//   - points        -> added to the triage score
//
// `prompt` is English (provider); `ur` is the Urdu text shown and spoken to the patient.
// `icon` is a lucide-react icon name (see src/components/Icon.jsx).

const fever = (next) => ({
  icon: 'Thermometer',
  prompt: 'Do you have a fever or feel very hot?',
  ur: 'کیا آپ کو بخار ہے یا بہت گرمی محسوس ہو رہی ہے؟',
  yes: { next, points: 2, concern: 'Fever reported' },
  no: { next },
});

const breath = (yes, no) => ({
  icon: 'Wind',
  prompt: 'Is it hard to breathe?',
  ur: 'کیا سانس لینے میں دشواری ہے؟',
  yes,
  no,
});

// Limb tree factory (arms and legs share structure with small differences).
const limbTree = ({ isLeg = false, cardiacCheck = false } = {}) => {
  const nodes = {
    injury: {
      icon: 'Bandage',
      prompt: 'Did it start after a fall, hit or accident?',
      ur: 'کیا یہ گرنے، چوٹ لگنے یا حادثے کے بعد شروع ہوا؟',
      yes: { next: 'move', points: 1, concern: 'Pain after injury' },
      no: { next: 'move' },
    },
    move: {
      icon: isLeg ? 'Footprints' : 'Hand',
      prompt: isLeg ? 'Unable to stand or put weight on it?' : 'Unable to move or use it?',
      ur: isLeg ? 'کیا آپ اس پر کھڑے نہیں ہو سکتے یا وزن نہیں ڈال سکتے؟' : 'کیا آپ اسے ہلا یا استعمال نہیں کر سکتے؟',
      yes: { next: 'swell', points: 3, concern: 'Loss of function — possible fracture or serious injury' },
      no: { next: 'swell' },
    },
    swell: {
      icon: 'Expand',
      prompt: 'Is it swollen, red or warm to touch?',
      ur: 'کیا یہ سوجا ہوا، سرخ یا چھونے میں گرم ہے؟',
      yes: {
        next: 'numb',
        points: 2,
        concern: isLeg ? 'Swollen, warm leg — possible blood clot (DVT)' : 'Swelling / redness — possible infection or injury',
      },
      no: { next: 'numb' },
    },
    numb: {
      icon: 'Snowflake',
      prompt: 'Is it numb, cold, or turning pale/blue?',
      ur: 'کیا یہ سُن، ٹھنڈا، یا پیلا یا نیلا ہو رہا ہے؟',
      yes: { redFlag: 'Numb, cold or pale limb — possible loss of blood supply' },
      no: {},
    },
  };
  if (cardiacCheck) {
    nodes.chestToo = {
      icon: 'HeartPulse',
      prompt: 'Is there also pain or pressure in your chest or jaw?',
      ur: 'کیا سینے یا جبڑے میں بھی درد یا دباؤ ہے؟',
      yes: { next: 'breath', points: 3, concern: 'Left arm + chest/jaw pain — cardiac pattern' },
      no: { next: 'injury' },
    };
    nodes.breath = breath(
      { redFlag: 'Left arm + chest pain with breathlessness — possible heart attack' },
      { next: 'injury' },
    );
    return { start: 'chestToo', nodes };
  }
  return { start: 'injury', nodes };
};

const lowerBackTree = {
  start: 'injury',
  nodes: {
    injury: {
      icon: 'Bandage',
      prompt: 'Did it start after a fall, lifting or accident?',
      ur: 'کیا یہ گرنے، وزن اٹھانے یا حادثے کے بعد شروع ہوا؟',
      yes: { next: 'numb', points: 2, concern: 'Back pain after injury' },
      no: { next: 'numb' },
    },
    numb: {
      icon: 'Zap',
      prompt: 'Numbness or weakness in your legs, or between your legs?',
      ur: 'کیا ٹانگوں میں یا ٹانگوں کے درمیان سُن پن یا کمزوری ہے؟',
      yes: { next: 'bladder', redFlag: 'Back pain with leg/saddle numbness — possible spinal cord compression' },
      no: { next: 'bladder' },
    },
    bladder: {
      icon: 'Toilet',
      prompt: 'Have you lost control of your bladder or bowels?',
      ur: 'کیا آپ پیشاب یا پاخانے پر قابو کھو بیٹھے ہیں؟',
      yes: { next: 'fever', redFlag: 'Loss of bladder/bowel control — possible cauda equina syndrome' },
      no: { next: 'fever' },
    },
    fever: fever(undefined),
  },
};

export const TREES = {
  chest: {
    start: 'arm',
    nodes: {
      arm: {
        icon: 'BicepsFlexed',
        prompt: 'Does the pain spread to your left arm, jaw or back?',
        ur: 'کیا درد بائیں بازو، جبڑے یا کمر تک جاتا ہے؟',
        yes: { next: 'breath', points: 3, concern: 'Chest pain radiating to arm/jaw — cardiac pattern' },
        no: { next: 'breath' },
      },
      breath: breath(
        { next: 'sweat', redFlag: 'Chest pain with shortness of breath — possible heart attack' },
        { next: 'sweat' },
      ),
      sweat: {
        icon: 'Droplets',
        prompt: 'Are you sweating, sick to your stomach, or dizzy?',
        ur: 'کیا آپ کو پسینہ آ رہا ہے، متلی ہو رہی ہے یا چکر آ رہے ہیں؟',
        yes: { points: 2, concern: 'Sweating / nausea / dizziness with chest pain' },
        no: {},
      },
    },
  },

  head: {
    start: 'sudden',
    nodes: {
      sudden: {
        icon: 'Zap',
        prompt: 'Did it start suddenly, within seconds?',
        ur: 'کیا یہ اچانک، چند سیکنڈ میں شروع ہوا؟',
        yes: { next: 'worst', points: 3, concern: 'Sudden-onset (thunderclap) headache' },
        no: { next: 'fever' },
      },
      worst: {
        icon: 'TriangleAlert',
        prompt: 'Is this the worst headache of your life?',
        ur: 'کیا یہ آپ کی زندگی کا سب سے شدید سر درد ہے؟',
        yes: { next: 'face', redFlag: 'Sudden "worst-ever" headache — possible bleeding in the brain' },
        no: { next: 'fever' },
      },
      fever: {
        icon: 'Thermometer',
        prompt: 'Do you have a fever or feel very hot?',
        ur: 'کیا آپ کو بخار ہے یا بہت گرمی محسوس ہو رہی ہے؟',
        yes: { next: 'stiff', points: 2, concern: 'Headache with fever' },
        no: { next: 'face' },
      },
      stiff: {
        icon: 'ArrowDown',
        prompt: 'Is your neck stiff, or does it hurt to bend your head down?',
        ur: 'کیا گردن اکڑی ہوئی ہے، یا سر نیچے جھکانے میں درد ہوتا ہے؟',
        yes: { next: 'face', redFlag: 'Fever with stiff neck — possible meningitis' },
        no: { next: 'face' },
      },
      face: {
        icon: 'ScanFace',
        prompt: 'Face drooping, or weakness/numbness on one side of the body?',
        ur: 'کیا چہرہ ایک طرف لٹک رہا ہے، یا جسم کے ایک طرف کمزوری یا سُن پن ہے؟',
        yes: { next: 'vision', redFlag: 'One-sided weakness or face droop — possible stroke' },
        no: { next: 'vision' },
      },
      vision: {
        icon: 'Eye',
        prompt: 'Blurred or double vision?',
        ur: 'کیا دھندلا یا دوہرا نظر آ رہا ہے؟',
        yes: { points: 2, concern: 'Visual disturbance with headache' },
        no: {},
      },
    },
  },

  abdomen: {
    start: 'where',
    nodes: {
      where: {
        type: 'choice',
        icon: 'Scan',
        prompt: 'Where exactly in the belly?',
        ur: 'پیٹ میں بالکل کہاں درد ہے؟',
        options: [
          { id: 'UR', label: 'Upper right', ur: 'اوپر دائیں طرف', visual: 'UR', next: 'eating' },
          { id: 'UL', label: 'Upper left', ur: 'اوپر بائیں طرف', visual: 'UL', next: 'vomit' },
          { id: 'C', label: 'Middle', ur: 'درمیان میں', visual: 'C', next: 'eating' },
          { id: 'LR', label: 'Lower right', ur: 'نیچے دائیں طرف', visual: 'LR', next: 'walk' },
          { id: 'LL', label: 'Lower left', ur: 'نیچے بائیں طرف', visual: 'LL', next: 'vomit' },
        ],
      },
      eating: {
        icon: 'Utensils',
        prompt: 'Is it worse after eating (especially fatty food)?',
        ur: 'کیا کھانے کے بعد، خاص طور پر چکنائی والا کھانا کھا کر، درد بڑھ جاتا ہے؟',
        yes: { next: 'fever', points: 2, concern: 'Upper/middle pain after meals — possible gallbladder or ulcer' },
        no: { next: 'fever' },
      },
      walk: {
        icon: 'Footprints',
        prompt: 'Is it worse when walking, coughing or going over bumps?',
        ur: 'کیا چلنے، کھانسنے یا جھٹکے لگنے سے درد بڑھتا ہے؟',
        yes: { next: 'fever', points: 3, concern: 'Lower-right pain worse with movement — possible appendicitis' },
        no: { next: 'fever' },
      },
      fever: fever('vomit'),
      vomit: {
        icon: 'Frown',
        prompt: 'Are you vomiting?',
        ur: 'کیا آپ کو الٹیاں ہو رہی ہیں؟',
        yes: { next: 'blood', points: 1, concern: 'Vomiting' },
        no: { next: 'blood' },
      },
      blood: {
        icon: 'Droplet',
        prompt: 'Blood in vomit or stool, or black stool?',
        ur: 'کیا الٹی یا پاخانے میں خون ہے، یا پاخانہ کالا ہے؟',
        yes: { redFlag: 'Signs of bleeding in the gut' },
        no: {},
      },
    },
  },

  pelvis: {
    start: 'urine',
    nodes: {
      urine: {
        icon: 'Toilet',
        prompt: 'Does it burn or hurt when you pee?',
        ur: 'کیا پیشاب کرتے وقت جلن یا درد ہوتا ہے؟',
        yes: { next: 'fever', points: 1, concern: 'Painful urination — possible urinary infection' },
        no: { next: 'fever' },
      },
      fever: fever('blood'),
      blood: {
        icon: 'Droplet',
        prompt: 'Is there blood in your urine?',
        ur: 'کیا پیشاب میں خون ہے؟',
        yes: { points: 2, concern: 'Blood in urine' },
        no: {},
      },
    },
  },

  neck: {
    start: 'injury',
    nodes: {
      injury: {
        icon: 'Bandage',
        prompt: 'Did it start after a fall or accident?',
        ur: 'کیا یہ گرنے یا حادثے کے بعد شروع ہوا؟',
        yes: { next: 'fever', redFlag: 'Neck pain after trauma — protect the spine' },
        no: { next: 'fever' },
      },
      fever: {
        icon: 'Thermometer',
        prompt: 'Do you have a fever or feel very hot?',
        ur: 'کیا آپ کو بخار ہے یا بہت گرمی محسوس ہو رہی ہے؟',
        yes: { next: 'stiff', points: 2, concern: 'Neck pain with fever' },
        no: { next: 'numb' },
      },
      stiff: {
        icon: 'ArrowDown',
        prompt: 'Does it hurt to bend your head down?',
        ur: 'کیا سر نیچے جھکانے میں درد ہوتا ہے؟',
        yes: { next: 'numb', redFlag: 'Fever with stiff neck — possible meningitis' },
        no: { next: 'numb' },
      },
      numb: {
        icon: 'Hand',
        prompt: 'Numbness or tingling in your arms or hands?',
        ur: 'کیا بازوؤں یا ہاتھوں میں سُن پن یا جھنجھناہٹ ہے؟',
        yes: { points: 2, concern: 'Arm numbness — possible nerve involvement' },
        no: {},
      },
    },
  },

  upperBack: {
    start: 'tearing',
    nodes: {
      tearing: {
        icon: 'Split',
        prompt: 'Sudden, tearing pain going through to the chest?',
        ur: 'کیا اچانک، چیرنے جیسا درد ہے جو سینے تک جاتا ہے؟',
        yes: { next: 'breath', redFlag: 'Sudden tearing back/chest pain — possible aortic emergency' },
        no: { next: 'breath' },
      },
      breath: {
        icon: 'Wind',
        prompt: 'Does it hurt more, or is it hard, to breathe?',
        ur: 'کیا سانس لینے سے درد بڑھتا ہے، یا سانس لینا مشکل ہے؟',
        yes: { next: 'injury', points: 2, concern: 'Pain with breathing' },
        no: { next: 'injury' },
      },
      injury: {
        icon: 'Bandage',
        prompt: 'Did it start after a fall or accident?',
        ur: 'کیا یہ گرنے یا حادثے کے بعد شروع ہوا؟',
        yes: { points: 2, concern: 'Back pain after injury' },
        no: {},
      },
    },
  },

  lowerBack: lowerBackTree,
  hips: lowerBackTree,
  leftArm: limbTree({ cardiacCheck: true }),
  rightArm: limbTree(),
  leftLeg: limbTree({ isLeg: true }),
  rightLeg: limbTree({ isLeg: true }),
};

export const ANSWER_LABELS = { yes: 'Yes', no: 'No', unsure: 'Not sure' };

export function getTree(zone) {
  const tree = TREES[zone];
  if (!tree) throw new Error(`No decision tree for zone "${zone}"`);
  return tree;
}

export function getNode(zone, nodeId) {
  return getTree(zone).nodes[nodeId];
}

/**
 * Resolve an answer at a node.
 * @param {string} zone
 * @param {string} nodeId
 * @param {string} answer  'yes' | 'no' | 'unsure' for yes/no nodes, or an option id for choice nodes
 * @returns {{ record: object, next: string|null }}
 */
export function answerNode(zone, nodeId, answer) {
  const node = getNode(zone, nodeId);
  if (!node) throw new Error(`Unknown node "${nodeId}" in zone "${zone}"`);

  let outcome;
  let answerLabel;
  if (node.type === 'choice') {
    outcome = node.options.find((o) => o.id === answer);
    if (!outcome) throw new Error(`Unknown option "${answer}" for node "${nodeId}"`);
    answerLabel = outcome.label;
  } else {
    if (!['yes', 'no', 'unsure'].includes(answer)) throw new Error(`Invalid answer "${answer}"`);
    const base = answer === 'yes' ? node.yes : node.no;
    // "Not sure" follows the "no" path but never scores or flags.
    outcome = answer === 'unsure' ? { next: base.next } : base;
    answerLabel = ANSWER_LABELS[answer];
  }

  const record = {
    nodeId,
    icon: node.icon,
    prompt: node.prompt,
    answer,
    answerLabel,
    points: outcome.points ?? 0,
    redFlag: outcome.redFlag ?? null,
    concern: outcome.concern ?? null,
  };
  return { record, next: outcome.next ?? null };
}
