/** The festival pictures a day can show. Kept free of image imports so server code and tests can use it. */
export const FESTIVAL_ART_KEYS = ["diya", "holi", "shiv", "krishna", "ram", "hanuman", "ganesh", "devi", "vishnu", "purnima", "amavasya", "surya"] as const;
export type FestivalArtKey = (typeof FESTIVAL_ART_KEYS)[number];

/** Manager-facing names of the pictures. */
export const FESTIVAL_ART_LABELS: Record<FestivalArtKey, string> = {
  diya: "Diya (Diwali, any festival)", holi: "Holi colours", shiv: "Shiv Ji", krishna: "Shri Krishna", ram: "Shri Ram", hanuman: "Hanuman Ji",
  ganesh: "Ganesh Ji", devi: "Mata Rani", vishnu: "Vishnu Ji, Ekadashi", purnima: "Purnima", amavasya: "Amavasya", surya: "Surya, Sankranti",
};

// Checked in order: the first rule whose words appear in the festival name wins.
const RULES: readonly (readonly [FestivalArtKey, RegExp])[] = [
  ["hanuman", /हनुमान|hanuman/i],
  ["holi", /होली|होलिका|धुलेंडी|धुलंडी|रंग पंचमी|holi/i],
  ["diya", /दीपावली|दिवाली|दीवाली|धनतेरस|दीपोत्सव|नरक चतुर्दशी|diwali|deepavali|dhanteras/i],
  ["vishnu", /परशुराम|बलराम|नृसिंह|नरसिंह|वामन/],
  ["shiv", /शिवरात्रि|प्रदोष|महादेव|श्रावण सोमवार|सोमवार व्रत|कांवड़|shiv|pradosh/i],
  ["krishna", /जन्माष्टमी|कृष्ण|गोवर्धन|राधा|गोपाष्टमी|janmashtami|krishna|radha/i],
  ["ram", /राम|सीता|जानकी|विजयादशमी|दशहरा|\bram\b|sita|dussehra/i],
  ["ganesh", /गणेश|विनायक|संकष्टी|सकट|चतुर्थी|ganesh|chaturthi/i],
  ["devi", /नवरात्र|दुर्गा|माता|गौरी|तीज|करवा|लक्ष्मी|सरस्वती|वसंत पंचमी|बसंत पंचमी|काली|navratri|durga|lakshmi|saraswati/i],
  ["surya", /संक्रांति|छठ|सूर्य|रथ सप्तमी|पोंगल|उत्तरायण|लोहड़ी|sankranti|chhath|surya|pongal/i],
  ["vishnu", /एकादशी|विष्णु|तुलसी|सत्यनारायण|द्वादशी|ekadashi|vishnu|tulsi/i],
  ["purnima", /पूर्णिमा|purnima/i],
  ["amavasya", /अमावस्या|amavasya/i],
];

/** The picture for a day: the manager's choice when it is a known one, otherwise chosen from the festival name; null when the day has no festival. */
export function festivalArtKey(name: string, chosen?: string | null): FestivalArtKey | null {
  const known = FESTIVAL_ART_KEYS.find((k) => k === chosen);
  if (known) return known;
  if (name.trim() === "") return null;
  return RULES.find(([, words]) => words.test(name))?.[0] ?? "diya";
}

// Decorative tithi associations keep ordinary dates illustrated too; they do not claim a festival.
const TITHI_ART: Record<number, FestivalArtKey> = {
  3: "ganesh", // Chaturthi
  6: "surya", // Saptami
  7: "devi", // Ashtami
  8: "ram", // Navami
  10: "vishnu", // Ekadashi
  11: "vishnu", // Dwadashi
  12: "shiv", // Trayodashi / Pradosh
  13: "shiv", // Chaturdashi
};

/** A devotional picture for every lunar day, whether or not the manager has written a festival note. */
export function dailyArtKey(tithiIndex: number): FestivalArtKey {
  if (tithiIndex === 14) return "purnima";
  if (tithiIndex === 29) return "amavasya";
  return TITHI_ART[tithiIndex % 15] ?? "diya";
}
