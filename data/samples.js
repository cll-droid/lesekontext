(function (WK) {
  const GOETHE_WORDS = WK.GOETHE_WORDS || [];
  const B1_RAW = WK.B1_RAW || [];
  const A1_A2_EXTRA = WK.A1_A2_EXTRA || [];
  const A1_SET = WK.A1_SET || new Set();
  const A2_SET = WK.A2_SET || new Set();

  const GENUS_MAP = {
    der: 'Maskulin (Eril)',
    die: 'Feminin (Dişil)',
    das: 'Neutrum (Nötr)',
    'die (Pl.)': 'Plural (Çoğul)',
    'der/die': 'Maskulin / Feminin',
    'der/das': 'Maskulin / Neutrum'
  };

  const TYPE_MAP = {
    n: ['noun', 'İsim'],
    v: ['verb', 'Fiil'],
    a: ['adjective', 'Sıfat'],
    d: ['adverb', 'Zarf'],
    p: ['preposition', 'Edat'],
    c: ['conjunction', 'Bağlaç'],
    s: ['subjunction', 'Yan Cümle Bağlacı'],
    r: ['pronoun', 'Zamir'],
    k: ['particle', 'Vurgu / Edatcık'],
    i: ['interjection', 'Ünlem'],
    m: ['numeral', 'Sayı'],
    o: ['other', 'Diğer']
  };

  function membershipKeys(word) {
    const k = String(word || '').trim().toLowerCase();
    const noSich = k.replace(/^sich\s+/, '');
    const noDash = noSich.replace(/-$/, '');
    return [k, noSich, noDash];
  }

  function inSet(setObj, word) {
    const keys = membershipKeys(word);
    for (let i = 0; i < keys.length; i++) {
      if (setObj.has(keys[i])) return true;
    }
    return false;
  }

  /**
   * Build unified, deduplicated offline pool across Goethe A1 + A2 + B1.
   * Each word belongs strictly to its SINGLE foundational CEFR level (A1, A2, or B1):
   * - If in A1 -> 'A1' only (never duplicated in A2 or B1)
   * - Else if in A2 -> 'A2' only (never duplicated in B1)
   * - Else -> 'B1' only
   * Tuple format: [word, type, artOrForms, plural, turkish, example, cefr]
   */
  function buildOfflinePool() {
    const map = new Map();

    // 1. Add all B1_RAW entries tagged strictly with their lowest foundational CEFR level
    for (let i = 0; i < B1_RAW.length; i++) {
      const r = B1_RAW[i];
      const key = String(r[0] || '').trim().toLowerCase();
      if (!key || map.has(key)) continue;
      const isA1 = inSet(A1_SET, r[0]);
      const isA2 = !isA1 && inSet(A2_SET, r[0]);
      const cefr = isA1 ? 'A1' : isA2 ? 'A2' : 'B1';
      map.set(key, [r[0], r[1], r[2], r[3], r[4], r[5], cefr]);
    }

    // 2. Merge all extra A1 & A2 entries (Wortgruppen + A1/A2-only vocabulary)
    for (let i = 0; i < A1_A2_EXTRA.length; i++) {
      const r = A1_A2_EXTRA[i];
      const key = String(r[0] || '').trim().toLowerCase();
      if (!key || map.has(key)) continue;
      const isA1 = r[6] === 'A1' || inSet(A1_SET, r[0]);
      const cefr = isA1 ? 'A1' : 'A2';
      map.set(key, [r[0], r[1], r[2], r[3], r[4], r[5], cefr]);
    }

    const list = Array.from(map.values());
    list.sort((a, b) => a[0].localeCompare(b[0], 'de', { sensitivity: 'base' }));
    return list;
  }

  const OFFLINE_POOL = buildOfflinePool();

  function b1RawToEntry(raw) {
    const [word, typeCode, artOrForms, plural, defaultTr, example, cefr] = raw;
    const [wordType, wordTypeTr] = TYPE_MAP[typeCode] || ['other', 'Diğer'];

    // Respect user's custom edited Turkish meaning if saved
    let tr = defaultTr;
    let customNote = '';
    try {
      const customMap = WK.getB1CustomMap ? WK.getB1CustomMap() : null;
      const rec = customMap ? customMap[word.toLowerCase()] : null;
      if (rec?.tr) tr = rec.tr;
      if (rec?.note) customNote = rec.note;
    } catch {}

    let nounObj = null;
    let verbObj = null;

    if (wordType === 'noun') {
      const art = artOrForms || '';
      const fullPlural =
        plural && plural !== 'Pl.' && plural !== '-'
          ? `die ${word} (${plural})`
          : plural === '-'
            ? `die ${word}`
            : plural || '—';
      nounObj = {
        artikel: art,
        genus: GENUS_MAP[art] || '',
        plural: fullPlural,
        genitiv: '—',
        artikelTip: ''
      };
    } else if (wordType === 'verb') {
      const parts = String(artOrForms || '')
        .split('·')
        .map((s) => s.trim());
      const praesens3 = parts[0] || '';
      const praeteritum = parts[1] || '';
      const perfekt = parts[2] || '';
      const hilfsverb = /^ist\b/i.test(perfekt) ? 'sein' : 'haben';
      verbObj = {
        infinitiv: word,
        praesens3,
        praeteritum,
        perfekt,
        hilfsverb,
        partizip2: perfekt.replace(/^(hat|ist|hat\/ist|ist\/hat)\s+(sich\s+)?/i, ''),
        verbFlags: [],
        conjugation: null
      };
    }

    return {
      word,
      wordType,
      wordTypeTr,
      cefr: cefr || 'B1',
      pronunciation: '',
      turkishMeaning: tr,
      otherMeanings: [],
      inputNote: '',
      noun: nounObj,
      verb: verbObj,
      adjective: null,
      collocations: [],
      rektion: [],
      examples: example ? [{ de: example, tr: '' }] : [],
      synonyms: [],
      antonyms: [],
      usageTip: customNote || '',
      _isLiteB1: true,
      _isLocalDict: true
    };
  }

  function shuffleCopy(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  /**
   * Pick a balanced rotating batch of A1-B1 words (der, die, das, verbs, adjectives/others)
   */
  function pickRotatingB1Samples(count = 8, excludeWords = []) {
    const exclude = new Set(excludeWords.map((w) => w.toLowerCase()));
    const pool = OFFLINE_POOL.filter((r) => !exclude.has(r[0].toLowerCase()));
    const src = pool.length >= count ? pool : OFFLINE_POOL;

    const pickFrom = (pred, n) => shuffleCopy(src.filter(pred)).slice(0, n);

    const chosen = [
      ...pickFrom((r) => r[1] === 'n' && r[2] === 'der', 2),
      ...pickFrom((r) => r[1] === 'n' && r[2] === 'die', 2),
      ...pickFrom((r) => r[1] === 'n' && r[2] === 'das', 1),
      ...pickFrom((r) => r[1] === 'v', 2),
      ...pickFrom((r) => ['a', 'd', 'p', 'c', 's', 'r', 'k', 'i', 'm'].includes(r[1]), 1)
    ];

    const seen = new Set(chosen.map((r) => r[0].toLowerCase()));
    if (chosen.length < count) {
      for (const r of shuffleCopy(src)) {
        if (!seen.has(r[0].toLowerCase())) {
          chosen.push(r);
          seen.add(r[0].toLowerCase());
          if (chosen.length >= count) break;
        }
      }
    }

    return shuffleCopy(chosen.slice(0, count)).map((raw) => {
      const rich = GOETHE_WORDS.find((g) => g.word.toLowerCase() === raw[0].toLowerCase());
      return rich || b1RawToEntry(raw);
    });
  }

  function toTrLower(str) {
    return String(str || '').trim().toLocaleLowerCase('tr-TR');
  }

  function normalizeText(str) {
    return toTrLower(str)
      .replace(/^(der|die|das|ein|eine)\s+/i, '')
      .replace(/\s+/g, ' ');
  }

  function splitTurkishSenses(trStr) {
    const lower = toTrLower(trStr);
    if (!lower) return [];
    const rawParts = lower.split(/[,;/]/).map((p) => p.trim()).filter(Boolean);
    const expanded = [];
    for (let i = 0; i < rawParts.length; i++) {
      const p = rawParts[i];
      expanded.push(p);
      // Also match without parenthetical hints, e.g. "(para) çekmek" -> "çekmek"
      const noParen = p.replace(/\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();
      if (noParen && noParen !== p) expanded.push(noParen);
    }
    return expanded;
  }

  function getCustomMeaningMap() {
    try {
      return WK.getB1CustomMap ? WK.getB1CustomMap() : {};
    } catch {
      return {};
    }
  }

  function upgradeWithRichIfAvailable(rawEntry) {
    const entry = b1RawToEntry(rawEntry);
    const key = toTrLower(rawEntry[0]);
    const rich = GOETHE_WORDS.find((g) => toTrLower(g.word) === key);
    if (rich) {
      return {
        ...rich,
        // Preserve exact mutually exclusive A1/A2/B1 tag from the unified pool
        cefr: entry.cefr || rich.cefr,
        _isLocalDict: true
      };
    }
    return entry;
  }

  /**
   * Local-First smart bidirectional matcher across the entire Goethe A1-B1/B2 local pool.
   * - Case-insensitive with Turkish locale ('tr-TR')
   * - Ignores leading German articles (der, die, das, ein, eine) and reflexive 'sich'
   * - Searches both German headwords/forms and comma/semicolon/slash-separated Turkish meanings
   */
  function findStarterWord(query) {
    const clean = normalizeText(query);
    if (!clean) return null;

    const customMap = getCustomMeaningMap();

    // Pass 1: Exact German headword match in unified A1-B1 pool (article- & sich-insensitive)
    const exactDeRaw = OFFLINE_POOL.find((r) => {
      const w = normalizeText(r[0]);
      return w === clean || w.replace(/^sich\s+/, '') === clean || w.replace(/-$/, '') === clean;
    });
    if (exactDeRaw) return upgradeWithRichIfAvailable(exactDeRaw);

    // Pass 2: Exact German headword / plural / verb-form match in rich Goethe B1-B2 library
    const exactDeRich = GOETHE_WORDS.find((item) => {
      const w = normalizeText(item.word);
      if (w === clean || w.replace(/^sich\s+/, '') === clean) return true;
      if (item.noun?.plural && normalizeText(item.noun.plural) === clean) return true;
      if (item.verb) {
        const p2 = toTrLower(item.verb.partizip2);
        const pt = toTrLower(item.verb.praeteritum);
        const p3 = toTrLower(item.verb.praesens3);
        if (clean === p2 || clean === pt || clean === p3) return true;
      }
      return false;
    });
    if (exactDeRich) return { ...exactDeRich, _isLocalDict: true };

    // Pass 3: Exact German verb-form match inside OFFLINE_POOL (e.g. "trifft", "traf", "hat getroffen")
    const verbFormRaw = OFFLINE_POOL.find((r) => {
      if (r[1] !== 'v' || !r[2]) return false;
      const forms = toTrLower(r[2]).split('·').map((f) => f.trim());
      return forms.some((f) => f === clean || f.replace(/^(hat|ist)\s+/, '') === clean);
    });
    if (verbFormRaw) return upgradeWithRichIfAvailable(verbFormRaw);

    // Pass 4: Exact Turkish meaning match (checking each comma/semicolon/slash sense + user custom Turkish)
    const exactTrRaw = OFFLINE_POOL.find((r) => {
      const k = String(r[0] || '').toLowerCase();
      const trText = customMap[k]?.tr ? `${customMap[k].tr}, ${r[4] || ''}` : (r[4] || '');
      return splitTurkishSenses(trText).includes(clean);
    });
    if (exactTrRaw) return upgradeWithRichIfAvailable(exactTrRaw);

    const exactTrRich = GOETHE_WORDS.find((item) => {
      const allTr = [item.turkishMeaning || '', ...(item.otherMeanings || [])].join(', ');
      return splitTurkishSenses(allTr).includes(clean);
    });
    if (exactTrRich) return { ...exactTrRich, _isLocalDict: true };

    // Pass 5: Smart word-level Turkish match (only when query >= 3 chars, matches whole word inside a sense)
    if (clean.length >= 3) {
      const escaped = clean.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const wordRe = new RegExp(`(^|[\\s,(/-])${escaped}($|[\\s,)/-])`);

      const partialTrRaw = OFFLINE_POOL.find((r) => {
        const k = String(r[0] || '').toLowerCase();
        const trText = customMap[k]?.tr ? `${customMap[k].tr}, ${r[4] || ''}` : (r[4] || '');
        return splitTurkishSenses(trText).some((sense) => wordRe.test(sense));
      });
      if (partialTrRaw) return upgradeWithRichIfAvailable(partialTrRaw);
    }

    return null;
  }

  WK.OFFLINE_POOL = OFFLINE_POOL;
  WK.STARTER_WORDS = pickRotatingB1Samples(8);
  WK.ALL_OFFLINE_WORDS = GOETHE_WORDS;
  WK.b1RawToEntry = b1RawToEntry;
  WK.pickRotatingB1Samples = pickRotatingB1Samples;
  WK.findStarterWord = findStarterWord;
})(window.WK = window.WK || {});
