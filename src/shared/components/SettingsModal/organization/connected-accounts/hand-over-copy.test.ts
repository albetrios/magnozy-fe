import { describe, expect, it } from 'vitest';

interface SettingsPack {
  panels: { connectedAccounts: { detail: { handOver: string; handOverSub: string } } };
}

const packs = import.meta.glob<SettingsPack>('/src/locales/*/settings.json', {
  eager: true,
  import: 'default',
});
const everyPack = import.meta.glob<string>('/src/locales/*/*.json', {
  eager: true,
  import: 'default',
  query: '?raw',
});

/** Each language's own words for: a teammate, replying, the Inbox, the automation, "nobody has it yet". */
const SAYS: Record<string, readonly RegExp[]> = {
  ar: [/عضو من فريقك/, /يردّ/, /البريد الوارد/, /أتمتة/, /لم يتولَّها أحد/],
  de: [/Teammitglied/, /antwortet/, /Posteingang/, /Automatisierung/, /noch niemand/],
  en: [/teammate/, /replies/, /Inbox/, /automation/, /nobody has it yet/],
  es: [/compañero/, /responde/, /Bandeja de entrada/, /automatización/, /nadie/],
  fr: [/coéquipier/, /répond/, /Boîte de réception/, /automatisation/, /personne ne/],
  hi: [/साथी/, /जवाब/, /इनबॉक्स/, /ऑटोमेशन/, /किसी के पास न हो/],
  it: [/collega/, /risponde/, /Posta in arrivo/, /automazione/, /nessuno/],
  ja: [/メンバー/, /返信/, /受信箱/, /自動化/, /まだ担当者がいなければ/],
  ko: [/팀원/, /답장/, /받은편지함/, /자동화/, /아직 담당자가 없으면/],
  pt: [/colega/, /responde/, /Caixa de entrada/, /automação/, /ninguém/],
  zh: [/队友/, /回复/, /收件箱/, /自动化/, /还没有人接手/],
};

const languageOf = (path: string) => path.split('/').at(-2) ?? '';

/**
 * What the switch does (magnozy-be `sendTeamReply`): a team reply stops the person's automation and,
 * when nobody holds the chat, assigns it to who replied. No text of a contact's triggers it.
 */
describe('"Hand over to the Inbox" says what the switch does, in every language', () => {
  it('covers all 11 languages', () => {
    expect(Object.keys(packs).map(languageOf).sort()).toEqual(Object.keys(SAYS).sort());
  });

  it.each(Object.entries(packs))('%s', (path, pack) => {
    const line = pack.panels.connectedAccounts.detail.handOverSub;
    for (const words of SAYS[languageOf(path)] ?? []) expect(line).toMatch(words);
    expect(line.match(/{{\w+}}/g)).toEqual(['{{productWordmark}}']);
    expect(line).not.toMatch(/[—–]/);
  });

  it('is translated: no two languages share the line', () => {
    const lines = Object.values(packs).map(
      (pack) => pack.panels.connectedAccounts.detail.handOverSub,
    );
    expect(new Set(lines).size).toBe(lines.length);
  });

  it('no language still promises a stop when someone asks for a person', () => {
    const old = Object.entries(everyPack).filter(([, text]) =>
      /asks for a person/i.test(text),
    );
    expect(old.map(([path]) => path)).toEqual([]);
  });
});
