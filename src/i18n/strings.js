// Bilingual phrase catalogue (English for providers, Urdu for patients).
// Every phrase the app can SPEAK must come from here or from the decision tree,
// so `npm run audio` can pre-generate an mp3 for it.
import { ZONE_LABELS } from '../logic/bodyZones.js';

export const UI = {
  start: { en: 'Start', ur: 'شروع کریں' },
  back: { en: 'Go back', ur: 'واپس جائیں' },
  restart: { en: 'Start over', ur: 'نئے سرے سے شروع کریں' },
  confirm: { en: 'Confirm', ur: 'تصدیق کریں' },
  showBack: { en: 'Show the back of the body', ur: 'جسم کا پچھلا حصہ دکھائیں' },
  showFront: { en: 'Show the front of the body', ur: 'جسم کا اگلا حصہ دکھائیں' },
  yes: { en: 'Yes', ur: 'ہاں' },
  no: { en: 'No', ur: 'نہیں' },
  unsure: { en: 'Not sure', ur: 'پتا نہیں' },
  recheck: { en: 'Check pain again', ur: 'درد دوبارہ چیک کریں' },
  print: { en: 'Print summary', ur: 'خلاصہ پرنٹ کریں' },
  newPatient: { en: 'New patient', ur: 'نیا مریض' },
  repeat: { en: 'Repeat the question', ur: 'سوال دوبارہ سنیں' },
  headTracking: { en: 'Start head tracking with Eviacam', ur: 'سر کی حرکت سے کنٹرول شروع کریں' },
  audioOn: { en: 'Audio is on', ur: 'آواز چل رہی ہے' },
  audioOff: { en: 'Audio is off', ur: 'آواز بند ہے' },
  langUr: { en: 'Speak in Urdu', ur: 'اردو میں بولیں' },
  langEn: { en: 'Speak in English', ur: 'انگریزی میں بولیں' },
  dwellOn: { en: 'Hover to select is on', ur: 'بٹن پر رکنے سے انتخاب چالو ہے' },
  dwellOff: { en: 'Hover to select is off', ur: 'بٹن پر رکنے سے انتخاب بند ہے' },
  tagline: { en: 'Communicate pain without words.', ur: 'الفاظ کے بغیر اپنا درد بتائیں۔' },
  chooseZone: { en: 'Touch where it hurts', ur: 'جہاں درد ہے وہاں چھوئیں' },
  chooseLevel: { en: 'Choose a number', ur: 'ایک نمبر چنیں' },
};

// Spoken automatically when each page opens.
export const STEP_Q = {
  body: { en: 'Where does it hurt?', ur: 'آپ کو کہاں درد ہو رہا ہے؟' },
  scale: { en: 'How much does it hurt? Choose from one to ten.', ur: 'درد کتنا زیادہ ہے؟ ایک سے دس تک چنیں۔' },
  recheck: { en: 'How much does it hurt now?', ur: 'اب درد کتنا ہے؟ دوبارہ چنیں۔' },
  quality: { en: 'What does the pain feel like?', ur: 'درد کیسا محسوس ہوتا ہے؟' },
  questions: { en: 'A few more questions', ur: 'چند مزید سوالات' },
  result: { en: 'Your result', ur: 'آپ کا نتیجہ' },
};

export const ZONE_UR = {
  head: 'سر',
  neck: 'گردن',
  chest: 'سینہ',
  abdomen: 'پیٹ',
  pelvis: 'پیٹ کا نچلا حصہ',
  upperBack: 'کمر کا اوپری حصہ',
  lowerBack: 'کمر کا نچلا حصہ',
  hips: 'کولہے',
  leftArm: 'بایاں بازو',
  rightArm: 'دایاں بازو',
  leftLeg: 'بائیں ٹانگ',
  rightLeg: 'دائیں ٹانگ',
};

export const zonePhrase = (id) => ({ en: ZONE_LABELS[id], ur: ZONE_UR[id] });

export const LEVELS = {
  1: { en: 'No pain', ur: 'کوئی درد نہیں' },
  2: { en: 'Barely noticeable', ur: 'بہت ہلکا' },
  3: { en: 'Mild', ur: 'ہلکا' },
  4: { en: 'Uncomfortable', ur: 'تکلیف دہ' },
  5: { en: 'Moderate', ur: 'درمیانہ' },
  6: { en: 'Distracting', ur: 'پریشان کن' },
  7: { en: 'Strong', ur: 'شدید' },
  8: { en: 'Intense', ur: 'بہت شدید' },
  9: { en: 'Severe', ur: 'انتہائی شدید' },
  10: { en: 'Worst possible', ur: 'ناقابلِ برداشت' },
};
const NUM_UR = ['', 'ایک', 'دو', 'تین', 'چار', 'پانچ', 'چھ', 'سات', 'آٹھ', 'نو', 'دس'];
export const levelPhrase = (n) => ({ en: `${n}. ${LEVELS[n].en}`, ur: `${NUM_UR[n]}۔ ${LEVELS[n].ur}` });

export const QUALITIES = [
  {
    id: 'burning', icon: 'Flame', tone: 'orange',
    en: 'Burning', ur: 'جلن والا درد', desc: 'Hot, like a burn',
  },
  {
    id: 'stabbing', icon: 'Zap', tone: 'amber',
    en: 'Stabbing', ur: 'چبھنے والا تیز درد', desc: 'Sharp, like a knife',
  },
  {
    id: 'aching', icon: 'Weight', tone: 'slate',
    en: 'Aching', ur: 'مسلسل دکھن', desc: 'Dull and heavy',
  },
  {
    id: 'throbbing', icon: 'Waves', tone: 'violet',
    en: 'Throbbing', ur: 'دھڑکن کی طرح ٹیس', desc: 'Pulsing, like a heartbeat',
  },
];
export const qualityById = (id) => QUALITIES.find((q) => q.id === id);

export const TRIAGE_TEXT = {
  green: { en: 'Can wait — see a GP', ur: 'انتظار کر سکتے ہیں — عام ڈاکٹر کو دکھائیں' },
  yellow: { en: 'See a doctor today', ur: 'آج ہی ڈاکٹر کو دکھائیں' },
  red: { en: 'Go to emergency now', ur: 'فوراً ایمرجنسی جائیں' },
};
