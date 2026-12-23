/** A person record's full name, first and last as stored ("Dr. Drashti Desai", "Riya Shah"). */
export function personFullName(person: {
  firstName: string;
  lastName?: string | null;
}): string {
  return [person.firstName, person.lastName].filter(Boolean).join(' ');
}

/** One sign with its skin tone or variation mark and its tag letters (a region's flag). */
const EMOJI_SIGN = String.raw`\p{Extended_Pictographic}[\p{Emoji_Modifier}\uFE0F]?[\u{E0020}-\u{E007F}]*`;

/** An emoji of letters or digits: a country's flag (two regional letters), a keycap. */
const LETTER_EMOJI = String.raw`\p{Regional_Indicator}{2}|[0-9#*]\uFE0F?\u20E3`;

/** A whole emoji at the start of a text: {@link LETTER_EMOJI}, or signs joined into one. */
const LEADING_EMOJI = new RegExp(
  String.raw`^(?:${LETTER_EMOJI}|${EMOJI_SIGN}(?:\u200D${EMOJI_SIGN})*)`,
  'u',
);

/**
 * The first `count` characters of a text as a person sees them, for a letter avatar: an
 * emoji stays whole — cut in half it draws a broken sign (Round 5 bug 15) — and any other
 * character is its letter alone (`"प्रिया"` → `"प"`).
 */
export function leadingCharacters(text: string, count = 1): string {
  let rest = text.trim();
  let taken = '';
  for (let index = 0; index < count && rest !== ''; index += 1) {
    const character = LEADING_EMOJI.exec(rest)?.[0] ?? Array.from(rest)[0] ?? '';
    taken += character;
    rest = rest.slice(character.length);
  }
  return taken;
}

/** The one letter of a name's avatar: its first character, whole, in capitals. */
export function personLetter(name: string): string {
  return leadingCharacters(name).toUpperCase();
}

/** Up to two initials from a display name — the first letter of the first two words. */
export function personInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((word) => leadingCharacters(word))
    .join('')
    .toUpperCase();
}

/**
 * The design's short name for a people cell: "Riya Shah" → "Riya S.", a
 * doctor keeps the name after the title — "Dr. Drashti Desai" → "Dr. Drashti"
 * (H:3747).
 */
export function shortPersonName(name: string): string {
  const words = name
    .trim()
    .replace(/^Dr\.\s*/, 'Dr. ')
    .split(/\s+/)
    .filter(Boolean);
  const [first = '', second] = words;
  if (first === 'Dr.' || !second) return words.slice(0, 2).join(' ');
  return `${first} ${leadingCharacters(second)}.`;
}

/**
 * A display name's first name, as "(you)" and "· was <first>" read it: "Riya Shah" → "Riya", a
 * doctor keeps the title — "Dr. Drashti Desai" → "Dr. Drashti".
 */
export function personFirstName(name: string): string {
  const short = shortPersonName(name);
  return short.startsWith('Dr. ') ? short : (short.split(' ')[0] ?? short);
}
