/**
 * LeseKontext — WortKompass Yerel Almanca Bellek Motoru (15.000+ Kelime)
 * - Goethe A1/A2/B1/B2 küratörlü havuzu + 12.946 kelimelik A-Z geniş sözlük (lazy-load)
 * - Akıllı Almanca çekim çözücü (lemmatizer) & ayrılabilen fiil eşleştirici
 * - Bileşik isim (Kompositum) son-kelime artikel kuralı
 * - Çevrimdışı 0 ms CEFR sayfa seviye dağılımı hesaplayıcı
 */
window.LeseLocalDict = (function () {
  const TYPE_LABELS = {
    n: 'Nomen',
    v: 'Verb',
    a: 'Adjektiv',
    d: 'Adverb',
    p: 'Präposition',
    c: 'Konjunktion',
    s: 'Subjunktor',
    r: 'Pronomen',
    k: 'Partikel',
    i: 'Interjektion',
    m: 'Numerale',
    o: 'Wort'
  };

  const GENDER_MAP = {
    der: 'maskulin',
    die: 'feminin',
    das: 'neutrum',
    'die (Pl.)': 'plural'
  };

  const SEPARABLE_PREFIXES = [
    'zurück', 'hervor', 'vorbei', 'zusammen', 'herunter', 'heraus', 'herein',
    'hinunter', 'hinaus', 'hinein', 'weiter', 'wieder', 'gegenüber',
    'auf', 'aus', 'ein', 'an', 'ab', 'mit', 'vor', 'nach', 'zu', 'weg',
    'los', 'fest', 'fern', 'heim', 'teil', 'statt', 'um', 'bei', 'dar', 'fort'
  ];

  // Çok sık geçen yapısal/fonksiyon kelimeleri (sayfa CEFR analizinde gürültü yapmaması için)
  const STOP_WORDS = new Set([
    'der', 'die', 'das', 'den', 'dem', 'des', 'ein', 'eine', 'einen', 'einem', 'einer', 'eines',
    'und', 'oder', 'aber', 'denn', 'doch', 'nicht', 'auch', 'noch', 'schon', 'nur', 'sehr',
    'ich', 'du', 'er', 'sie', 'es', 'wir', 'ihr', 'mich', 'dich', 'sich', 'uns', 'euch',
    'mir', 'dir', 'ihm', 'ihnen', 'mein', 'meine', 'meinen', 'meinem', 'meiner',
    'dein', 'deine', 'sein', 'seine', 'seinen', 'seinem', 'seiner', 'ihre', 'ihren', 'ihrem',
    'in', 'im', 'an', 'am', 'auf', 'aus', 'bei', 'beim', 'für', 'mit', 'nach', 'von', 'vom',
    'vor', 'zu', 'zum', 'zur', 'über', 'unter', 'durch', 'gegen', 'ohne', 'um', 'bis', 'als', 'wie',
    'ist', 'sind', 'war', 'waren', 'hat', 'haben', 'hatte', 'hatten', 'wird', 'werden', 'wurde',
    'dieser', 'diese', 'dieses', 'diesem', 'diesen', 'man', 'was', 'wer', 'wo', 'da', 'so', 'hier', 'dort'
  ]);

  let initialized = false;
  const coreByLower = new Map(); // lower word -> normalized entry
  const verbStemIndex = new Map(); // conjugated form (lower) -> Array<{ lemma, prefix, entry }>
  const loadedLetters = new Set();
  const lgByLower = new Map(); // lower word -> normalized entry from data/lg/*.js
  const letterPromises = new Map();

  function cleanArticle(raw) {
    if (!raw) return null;
    const s = String(raw).trim();
    if (s === 'der' || s === 'die' || s === 'das') return s;
    if (s === 'die (Pl.)') return 'die';
    if (/^(der|die|das)\//.test(s)) return s.split('/')[0];
    return null;
  }

  function detectCefr(word, explicitLevel) {
    const WK = window.WK || {};
    const lower = String(word || '').trim().toLowerCase().replace(/^sich\s+/, '');
    if (WK.A1_SET && WK.A1_SET.has(lower)) return 'A1';
    if (WK.A2_SET && WK.A2_SET.has(lower)) return 'A2';
    if (explicitLevel) return explicitLevel;
    return null;
  }

  function indexVerbForms(entry) {
    if (!entry || !entry.verbForms) return;
    // Örn: "biegt ab · bog ab · ist abgebogen" veya "geht · ging · ist gegangen"
    const parts = entry.verbForms.split('·').map((s) => s.trim()).filter(Boolean);
    for (const part of parts) {
      const cleaned = part.replace(/^(hat|ist|hat\/ist|ist\/hat)\s+/i, '').trim();
      const tokens = cleaned.split(/\s+/);
      if (tokens.length === 2) {
        // Ayrılabilen fiil formu: "bog ab" -> stem "bog", prefix "ab"
        const stem = tokens[0].toLowerCase();
        const pref = tokens[1].toLowerCase();
        addVerbIndex(stem, { lemma: entry.lemma, prefix: pref, entry });
      } else if (tokens.length === 1 && tokens[0].length > 2) {
        const form = tokens[0].toLowerCase();
        addVerbIndex(form, { lemma: entry.lemma, prefix: null, entry });
      }
    }
  }

  function addVerbIndex(key, info) {
    if (!verbStemIndex.has(key)) verbStemIndex.set(key, []);
    const arr = verbStemIndex.get(key);
    if (!arr.some((x) => x.lemma === info.lemma && x.prefix === info.prefix)) {
      arr.push(info);
    }
  }

  function formatPlural(word, pl, art) {
    if (!pl || pl === 'Sg.' || pl === '—') return null;
    const p = String(pl).trim();
    if (p === 'Pl.') return 'yalnızca çoğul';
    if (p === '-') return `die ${word}`;
    if (p.startsWith('die ')) return p;
    if (p.startsWith('-')) return `die ${word}${p.slice(1)}`;
    if (p.startsWith('¨')) return `${p} (${word})`;
    return p;
  }

  function normalizeGoetheRich(g) {
    const isNoun = g.wordType === 'noun';
    const isVerb = g.wordType === 'verb';
    const art = isNoun && g.noun ? cleanArticle(g.noun.artikel) : null;
    const vForms =
      isVerb && g.verb
        ? [g.verb.praesens, g.verb.praeteritum, g.verb.perfekt].filter(Boolean).join(' · ')
        : null;

    const tipParts = [];
    if (isNoun && g.noun && g.noun.artikelTip) tipParts.push(g.noun.artikelTip);
    if (g.usageTip) tipParts.push(g.usageTip);

    const ex = Array.isArray(g.examples) && g.examples[0]
      ? (typeof g.examples[0] === 'string' ? g.examples[0] : `${g.examples[0].de || g.examples[0][0] || ''}`)
      : '';

    const collocations = Array.isArray(g.collocations)
      ? g.collocations.slice(0, 3).map((c) => (c.phrase ? `${c.phrase} (${c.tr})` : `${c[0]} (${c[1]})`))
      : [];

    return {
      source: 'wortkompass-goethe',
      lemma: g.word,
      partOfSpeech: g.wordTypeTr || (isNoun ? 'Nomen' : isVerb ? 'Verb' : 'Wort'),
      article: art,
      gender: art ? GENDER_MAP[art] : null,
      plural: isNoun && g.noun ? formatPlural(g.word, g.noun.plural, art) : null,
      genitiv: isNoun && g.noun ? g.noun.genitiv || null : null,
      contextualMeaningTr: g.turkishMeaning || '',
      dictionaryMeaningsTr:
        [g.turkishMeaning, ...(g.otherMeanings || [])].filter(Boolean).join(', '),
      verbForms: vForms || null,
      cefrLevel: detectCefr(g.word, g.cefr) || 'B1',
      exampleDe: ex,
      nuanceOrTipTr: tipParts.join(' · ') || null,
      collocations,
      germanDef: null
    };
  }

  function normalizeRawTuple(r, fallbackCefr) {
    // [word, type, art_or_forms, plural, turkish, example, cefr?]
    const word = r[0];
    const typeCode = r[1] || 'o';
    const artOrForms = r[2] || '';
    const pluralRaw = r[3] || '';
    const tr = r[4] || '';
    const ex = r[5] || '';
    const cefr = detectCefr(word, r[6] || fallbackCefr);
    const isNoun = typeCode === 'n';
    const isVerb = typeCode === 'v';
    const art = isNoun ? cleanArticle(artOrForms) : null;

    return {
      source: 'wortkompass-core',
      lemma: word,
      partOfSpeech: TYPE_LABELS[typeCode] || 'Wort',
      article: art,
      gender: art ? GENDER_MAP[art] : null,
      plural: isNoun ? formatPlural(word, pluralRaw, art) : null,
      genitiv: null,
      contextualMeaningTr: tr,
      dictionaryMeaningsTr: tr,
      verbForms: isVerb && artOrForms ? artOrForms : null,
      cefrLevel: cefr || 'B1',
      exampleDe: ex,
      nuanceOrTipTr: null,
      collocations: [],
      germanDef: null
    };
  }

  function normalizeLgTuple(r) {
    // [word, type, art_or_aux, plural, germanDef, example, turkish]
    const rawWord = String(r[0] || '');
    const cleanWord = rawWord.replace(/([a-zäöüß])-([a-zäöüß])/g, '$1$2');
    const typeCode = r[1] || 'o';
    const artOrAux = r[2] || '';
    const pluralRaw = r[3] || '';
    const germanDef = r[4] || '';
    const ex = r[5] || '';
    const tr = r[6] || '';
    const isNoun = typeCode === 'n';
    const isVerb = typeCode === 'v';
    const art = isNoun ? cleanArticle(artOrAux) : null;
    const cefr = detectCefr(cleanWord, null);

    return {
      source: 'wortkompass-lg',
      lemma: cleanWord,
      partOfSpeech: TYPE_LABELS[typeCode] || 'Wort',
      article: art,
      gender: art ? GENDER_MAP[art] : null,
      plural: isNoun ? formatPlural(cleanWord, pluralRaw, art) : null,
      genitiv: null,
      contextualMeaningTr: tr || germanDef,
      dictionaryMeaningsTr: tr || germanDef,
      verbForms: isVerb && artOrAux ? `${cleanWord} ${artOrAux}` : null,
      cefrLevel: cefr || 'B2',
      exampleDe: ex,
      nuanceOrTipTr: null,
      collocations: [],
      germanDef: germanDef || null
    };
  }

  function initCore() {
    if (initialized) return;
    initialized = true;
    const WK = window.WK || {};

    // 1. Önce B1_RAW yükle
    const b1 = WK.B1_RAW || [];
    for (let i = 0; i < b1.length; i++) {
      const entry = normalizeRawTuple(b1[i], 'B1');
      const key = entry.lemma.toLowerCase();
      if (!coreByLower.has(key)) coreByLower.set(key, entry);
      if (entry.verbForms) indexVerbForms(entry);
    }

    // 2. A1_A2_EXTRA (daha kesin A1/A2 verileri)
    const extra = WK.A1_A2_EXTRA || [];
    for (let i = 0; i < extra.length; i++) {
      const entry = normalizeRawTuple(extra[i], 'A2');
      const key = entry.lemma.toLowerCase();
      coreByLower.set(key, entry);
      if (entry.verbForms) indexVerbForms(entry);
    }

    // 3. GOETHE_WORDS (en zengin kayıtlar — artikel ipucu, Genitiv, kalıplar)
    const goethe = WK.GOETHE_WORDS || [];
    for (let i = 0; i < goethe.length; i++) {
      const entry = normalizeGoetheRich(goethe[i]);
      const key = entry.lemma.toLowerCase();
      // Eğer önceki kayıtta verbForms varsa ve bunda yoksa koru
      const prev = coreByLower.get(key);
      if (prev && prev.verbForms && !entry.verbForms) entry.verbForms = prev.verbForms;
      coreByLower.set(key, entry);
      if (entry.verbForms) indexVerbForms(entry);
    }
  }

  function letterForWord(word) {
    const ch = String(word || '').trim().charAt(0).toLowerCase();
    const map = { ä: 'a', ö: 'o', ü: 'u', ß: 's' };
    const normalized = map[ch] || ch;
    return /^[a-z]$/.test(normalized) ? normalized : null;
  }

  function ensureLetterLoaded(letter) {
    if (!letter) return Promise.resolve();
    const upper = letter.toUpperCase();
    if (loadedLetters.has(upper)) return Promise.resolve();
    if (letterPromises.has(upper)) return letterPromises.get(upper);

    const p = new Promise((resolve) => {
      const WK = (window.WK = window.WK || {});
      const ingest = () => {
        const list = WK.LG_LETTERS && WK.LG_LETTERS[upper];
        if (Array.isArray(list)) {
          for (let i = 0; i < list.length; i++) {
            const entry = normalizeLgTuple(list[i]);
            const key = entry.lemma.toLowerCase();
            if (!lgByLower.has(key)) lgByLower.set(key, entry);
          }
        }
        loadedLetters.add(upper);
        resolve();
      };

      if (WK.LG_LETTERS && WK.LG_LETTERS[upper]) {
        ingest();
        return;
      }

      const script = document.createElement('script');
      script.src = `./data/lg/${letter.toLowerCase()}.js`;
      script.async = true;
      script.onload = ingest;
      script.onerror = () => {
        loadedLetters.add(upper);
        resolve();
      };
      document.head.appendChild(script);
    });

    letterPromises.set(upper, p);
    return p;
  }

  function lookupExact(lowerKey) {
    return coreByLower.get(lowerKey) || lgByLower.get(lowerKey) || null;
  }

  function deUmlautVariants(str) {
    const out = [str];
    const pairs = [
      ['ä', 'a'],
      ['ö', 'o'],
      ['ü', 'u'],
      ['äu', 'au']
    ];
    for (const [u, base] of pairs) {
      if (str.includes(u)) out.push(str.replace(u, base));
    }
    return out;
  }

  function generateLemmaCandidates(word) {
    const w = String(word || '').trim();
    const lower = w.toLowerCase();
    const isCap = /^[A-ZÄÖÜ]/.test(w);
    const candidates = new Set([lower]);

    const add = (c) => {
      if (c && c.length >= 2) candidates.add(c);
    };

    // İsim / Sıfat / Fiil çekim eklerini soy
    const suffixes = isCap
      ? ['innen', 'en', 'er', 'es', 'em', 'e', 'n', 's']
      : ['esten', 'ester', 'estes', 'test', 'tet', 'ten', 'te', 'est', 'end', 'en', 'er', 'es', 'em', 'st', 'e', 't', 'n', 's'];

    for (const suf of suffixes) {
      if (lower.length > suf.length + 2 && lower.endsWith(suf)) {
        const stem = lower.slice(0, -suf.length);
        for (const variant of deUmlautVariants(stem)) {
          add(variant);
          add(variant + 'e');
          add(variant + 'en');
          add(variant + 'n');
          // Örn: dunklen -> dunkel, segeln
          if (/[^aeiouäöü][lr]$/.test(variant)) {
            add(variant.slice(0, -1) + 'e' + variant.slice(-1));
          }
        }
      }
    }

    // Partizip II: ge-...-t / ge-...-en / ...-ge-...
    if (lower.startsWith('ge') && lower.length > 5) {
      const rest = lower.slice(2);
      if (rest.endsWith('t')) add(rest.slice(0, -1) + 'en');
      if (rest.endsWith('et')) add(rest.slice(0, -2) + 'en');
      if (rest.endsWith('en')) add(rest);
    }

    for (const pref of SEPARABLE_PREFIXES) {
      if (lower.startsWith(pref + 'ge') && lower.length > pref.length + 4) {
        const rest = lower.slice(pref.length + 2);
        if (rest.endsWith('t')) add(pref + rest.slice(0, -1) + 'en');
        if (rest.endsWith('et')) add(pref + rest.slice(0, -2) + 'en');
        if (rest.endsWith('en')) add(pref + rest);
      }
    }

    return Array.from(candidates);
  }

  /**
   * Cümledeki ayrılabilen fiil çiftlerini yerel bellekten tespit eder!
   */
  async function findSeparableMatchInSentence(word, sentence) {
    if (!sentence) return null;
    const lower = word.toLowerCase();
    const sentWords = (sentence.match(/[A-Za-zÄÖÜäöüß]+/g) || []).map((w) => w.toLowerCase());

    // Durum 1: Tıklanan kelime ayrılmış bir fiil köküdür (örn. "wachte", "zog", "nahm", "stieg", "holte")
    const stemHits = verbStemIndex.get(lower) || [];
    for (const hit of stemHits) {
      if (hit.prefix && sentWords.includes(hit.prefix)) {
        return {
          entry: hit.entry,
          partnerWord: hit.prefix,
          fullVerb: hit.lemma
        };
      }
    }

    // Düzenli fiil kökü + cümlede önek kontrolü (örn. "wachte" -> "wachen" + cümlede "auf" -> "aufwachen")
    const verbCands = generateLemmaCandidates(word).filter((c) => c.endsWith('en') || c.endsWith('n'));
    for (const pref of SEPARABLE_PREFIXES) {
      if (pref !== lower && sentWords.includes(pref)) {
        for (const vc of verbCands) {
          const combined = pref + vc;
          await ensureLetterLoaded(letterForWord(combined));
          const hit = lookupExact(combined);
          if (hit && hit.partOfSpeech.toLowerCase().includes('verb')) {
            return { entry: hit, partnerWord: pref, fullVerb: hit.lemma };
          }
        }
      }
    }

    // Durum 2: Tıklanan kelime cümle sonundaki ayrılmış önektir (örn. "auf", "an", "mit", "ein", "hervor", "vorbei")
    if (SEPARABLE_PREFIXES.includes(lower)) {
      for (const sw of sentWords) {
        if (sw === lower || sw.length < 3) continue;
        // Önce düzensiz fiil indeksinden bak (örn. "zog" + "an" -> "anziehen")
        const hits = verbStemIndex.get(sw) || [];
        const match = hits.find((h) => h.prefix === lower);
        if (match) {
          return { entry: match.entry, partnerWord: sw, fullVerb: match.lemma };
        }
        // Sonra düzenli köklerle dene (örn. "holte" + "hervor" -> "hervorholen")
        const cands = generateLemmaCandidates(sw).filter((c) => c.endsWith('en') || c.endsWith('n'));
        for (const vc of cands) {
          const combined = lower + vc;
          await ensureLetterLoaded(letterForWord(combined));
          const hit = lookupExact(combined);
          if (hit && hit.partOfSpeech.toLowerCase().includes('verb')) {
            return { entry: hit, partnerWord: sw, fullVerb: hit.lemma };
          }
        }
      }
    }

    return null;
  }

  /**
   * Bileşik Almanca isim (Kompositum) için son kelime kuralıyla artikel ve parça tahmini
   */
  async function tryCompoundNounFallback(word) {
    if (!/^[A-ZÄÖÜ][a-zäöüß]{6,}$/.test(word)) return null;
    const lower = word.toLowerCase();
    for (let i = 3; i <= lower.length - 4; i++) {
      const tail = lower.slice(i);
      const letter = letterForWord(tail);
      await ensureLetterLoaded(letter);
      const hit = lookupExact(tail);
      if (hit && hit.article) {
        const prefixPart = word.slice(0, i).replace(/s$/, '');
        return {
          source: 'wortkompass-compound',
          clickedWord: word,
          lemma: word,
          partOfSpeech: 'Nomen (Kompositum)',
          article: hit.article,
          gender: hit.gender,
          plural: hit.plural ? `(son kök: ${hit.plural})` : null,
          contextualMeaningTr: `${prefixPart} + ${hit.lemma} (${hit.contextualMeaningTr})`,
          dictionaryMeaningsTr: `Bileşik isim: ${prefixPart} + ${hit.article} ${hit.lemma} (${hit.dictionaryMeaningsTr})`,
          isSeparableVerb: false,
          separableFullVerb: null,
          separablePartnerWord: null,
          verbForms: null,
          grammarCaseOrForm: 'Bileşik İsim (Son Kelime Kuralı)',
          grammarExplanationTr: `Almancada bileşik isimlerin artikeli daima son kelimeden gelir: "${hit.article} ${hit.lemma}" → "${hit.article} ${word}".`,
          idiomMatch: null,
          cefrLevel: hit.cefrLevel || 'B2',
          nuanceOrTipTr: `Bileşenler: ${prefixPart} + ${hit.article} ${hit.lemma} (${hit.dictionaryMeaningsTr}). Tam bağlamsal anlam için yapay zeka analizini kullanabilirsin.`
        };
      }
    }
    return null;
  }

  function toWordCardShape(entry, clickedWord, extra = {}) {
    const isSep = Boolean(extra.isSeparableVerb);
    const pos = isSep ? 'Verb (Trennbares Verb)' : entry.partOfSpeech;
    const grammarBits = [];
    if (entry.genitiv) grammarBits.push(`Genitiv: ${entry.genitiv}`);
    if (entry.germanDef && entry.germanDef !== entry.dictionaryMeaningsTr) {
      grammarBits.push(`DE: ${entry.germanDef}`);
    }
    if (entry.collocations && entry.collocations.length) {
      grammarBits.push(`Sık Kalıplar: ${entry.collocations.join(' · ')}`);
    }

    return {
      source: entry.source || 'wortkompass',
      clickedWord: clickedWord,
      lemma: extra.fullVerb || entry.lemma,
      partOfSpeech: pos,
      article: entry.article || null,
      gender: entry.gender || null,
      plural: entry.plural || null,
      contextualMeaningTr: entry.contextualMeaningTr || entry.dictionaryMeaningsTr || '',
      dictionaryMeaningsTr: entry.dictionaryMeaningsTr || '',
      isSeparableVerb: isSep,
      separableFullVerb: isSep ? extra.fullVerb || entry.lemma : null,
      separablePartnerWord: extra.partnerWord || null,
      verbForms: entry.verbForms || null,
      grammarCaseOrForm: extra.grammarCaseOrForm || (isSep ? 'Ayrılabilen Fiil' : entry.partOfSpeech),
      grammarExplanationTr:
        extra.grammarExplanationTr ||
        (grammarBits.length
          ? grammarBits.join(' | ')
          : entry.exampleDe
          ? `Örnek: „${entry.exampleDe}“`
          : 'WortKompass yerel Almanca belleğinden anında getirildi.'),
      idiomMatch: null,
      cefrLevel: entry.cefrLevel || null,
      nuanceOrTipTr: entry.nuanceOrTipTr || (entry.exampleDe ? `Örnek kullanım: „${entry.exampleDe}“` : null)
    };
  }

  /**
   * Ana Kelime Sorgulama Fonksiyonu (0 ms çekirdek + lazy A-Z sözlük + ayrılabilen fiil + bileşik isim)
   */
  async function lookupWord(word, sentence) {
    initCore();
    if (!word) return null;

    // 1. Önce cümlede ayrılabilen fiil çifti var mı bak (en yüksek bağlam önceliği!)
    const sepMatch = await findSeparableMatchInSentence(word, sentence);
    if (sepMatch) {
      return toWordCardShape(sepMatch.entry, word, {
        isSeparableVerb: true,
        fullVerb: sepMatch.fullVerb,
        partnerWord: sepMatch.partnerWord,
        grammarCaseOrForm: 'Ayrılabilen Fiil (Yerel Tespit)',
        grammarExplanationTr: `Cümlede „${word}“ ve „${sepMatch.partnerWord}“ parçaları birleşerek „${sepMatch.fullVerb}“ (${sepMatch.entry.dictionaryMeaningsTr}) fiilini oluşturuyor.`
      });
    }

    // 1.5 Kitaba özel yerleşik sözlük (eksik, çekimli, tarihsel ve özel isimler — 0 ms!)
    if (window.LeseBookLexicon) {
      const bookHit = window.LeseBookLexicon.lookup(word);
      if (bookHit) return bookHit;
    }

    // 2. Doğrudan çekirdek + A-Z harf dosyasında ara
    const firstLetter = letterForWord(word);
    await ensureLetterLoaded(firstLetter);

    const lower = word.toLowerCase();
    const direct = lookupExact(lower);
    if (direct) {
      return toWordCardShape(direct, word);
    }

    // 3. Düzensiz fiil çekim indeksi (örn. "strömte", "stand", "schloss", "lag", "hob")
    const vHits = verbStemIndex.get(lower);
    if (vHits && vHits.length) {
      const best = vHits.find((h) => !h.prefix) || vHits[0];
      return toWordCardShape(best.entry, word, {
        grammarCaseOrForm: `Fiil Çekimi (${best.lemma})`
      });
    }

    // 4. Morfolojik kök adayları (çoğul, sıfat çekimi, Präteritum, Partizip II)
    const candidates = generateLemmaCandidates(word);
    for (const cand of candidates) {
      const cLetter = letterForWord(cand);
      if (cLetter && cLetter !== firstLetter) {
        await ensureLetterLoaded(cLetter);
      }
      const hit = lookupExact(cand);
      if (hit) {
        return toWordCardShape(hit, word, {
          grammarCaseOrForm: cand !== lower ? `Çekimli Form → ${hit.lemma}` : hit.partOfSpeech
        });
      }
    }

    // 5. Bileşik Almanca isim (Kompositum) son kelime artikel kuralı
    const compound = await tryCompoundNounFallback(word);
    if (compound) return compound;

    return null;
  }

  /**
   * Çevrimdışı & Anlık Sayfa CEFR Seviye Analizi (WortKompass Goethe kümeleriyle)
   */
  function analyzePageLocally(pageText, userLevel = 'B1') {
    initCore();
    const WK = window.WK || {};
    const A1 = WK.A1_SET || new Set();
    const A2 = WK.A2_SET || new Set();

    const rawWords = pageText.match(/[A-Za-zÄÖÜäöüß]+/g) || [];
    const seen = new Set();
    const counts = { A1: 0, A2: 0, B1: 0, B2: 0, C1: 0 };
    const keyVocab = [];
    const levelOrder = { A1: 1, A2: 2, B1: 3, B2: 4, C1: 5 };
    const targetRank = levelOrder[userLevel] || 3;

    for (const raw of rawWords) {
      const lower = raw.toLowerCase();
      if (lower.length < 3 || STOP_WORDS.has(lower) || seen.has(lower)) continue;
      seen.add(lower);

      let matchedLevel = null;
      let matchedEntry = null;

      // Kök ve çekimli formları tara
      const cands = [lower, ...generateLemmaCandidates(raw)];
      for (const c of cands) {
        if (A1.has(c)) {
          matchedLevel = 'A1';
          matchedEntry = coreByLower.get(c) || null;
          break;
        }
        if (A2.has(c)) {
          matchedLevel = 'A2';
          matchedEntry = coreByLower.get(c) || null;
          break;
        }
        const core = coreByLower.get(c);
        if (core) {
          matchedLevel = core.cefrLevel || 'B1';
          matchedEntry = core;
          break;
        }
        const vh = verbStemIndex.get(c);
        if (vh && vh[0]) {
          matchedLevel = vh[0].entry.cefrLevel || 'B1';
          matchedEntry = vh[0].entry;
          break;
        }
      }

      if (!matchedLevel) {
        // Özel isim (cümle ortasında büyük harf ve bilinmiyor) olma ihtimaline karşı uzunluk kontrolü
        matchedLevel = raw.length >= 9 ? 'C1' : 'B2';
      }

      counts[matchedLevel] = (counts[matchedLevel] || 0) + 1;

      if (matchedEntry && (levelOrder[matchedLevel] || 3) >= targetRank && keyVocab.length < 10) {
        keyVocab.push({
          word: raw,
          lemma: matchedEntry.lemma,
          article: matchedEntry.article || null,
          cefr: matchedLevel,
          meaningTr: matchedEntry.dictionaryMeaningsTr || matchedEntry.contextualMeaningTr
        });
      }
    }

    const total = Object.values(counts).reduce((a, b) => a + b, 0) || 1;
    const pct = {
      A1: Math.round((counts.A1 / total) * 100),
      A2: Math.round((counts.A2 / total) * 100),
      B1: Math.round((counts.B1 / total) * 100),
      B2: Math.round((counts.B2 / total) * 100),
      C1: Math.round((counts.C1 / total) * 100)
    };

    // Ağırlıklı CEFR skoru
    const weighted =
      (counts.A1 * 18 + counts.A2 * 36 + counts.B1 * 56 + counts.B2 * 76 + counts.C1 * 92) / total;
    const cefrScore = Math.max(12, Math.min(96, Math.round(weighted)));
    const cefrLevel =
      cefrScore < 28 ? 'A1' : cefrScore < 44 ? 'A2' : cefrScore < 62 ? 'B1' : cefrScore < 78 ? 'B2' : 'C1';

    return {
      isLocalEstimate: true,
      cefrLevel,
      cefrScore,
      wordBreakdown: pct,
      uniqueAnalyzedWords: total,
      difficultySummary: `WortKompass yerel belleğiyle ${total} benzersiz içerik kelimesi tarandı: %${pct.A1 + pct.A2} A1–A2 (temel), %${pct.B1} B1 (orta), %${pct.B2 + pct.C1} B2–C1 (ileri). Tahmini okuma düzeyi: ${cefrLevel}.`,
      summaryTr: 'Anlık yerel analiz tamamlandı. Yapay zeka API anahtarı bağlıysa "AI ile Derinleştir" ile sayfa özeti ve deyim analizi de ekleyebilirsin.',
      grammarFeatures: [
        `Yerel Bellek Taraması: ${counts.A1} A1 · ${counts.A2} A2 · ${counts.B1} B1 · ${counts.B2 + counts.C1} B2+ kelime`,
        'Tıkladığın her kelime 15.000+ kelimelik WortKompass belleğinden 0 ms’de açılır.'
      ],
      separableVerbs: [],
      idioms: [],
      keyVocabulary: keyVocab
    };
  }

  function getStats() {
    initCore();
    const WK = window.WK || {};
    const lgTotal = (WK.LG_META && WK.LG_META.total) || 12946;
    return {
      coreCount: coreByLower.size,
      lgTotal,
      verbFormsIndexed: verbStemIndex.size
    };
  }

  return {
    initCore,
    lookupWord,
    analyzePageLocally,
    getStats
  };
})();
