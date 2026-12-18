/**
 * LeseKontext — Kalıcı Yerel Depolama (Kitaplık, Önbellek, Kelime Defteri, Ayarlar & Anki Export)
 */
window.LeseStorage = (function () {
  const KEYS = {
    PAGES: 'lesekontext_pages_v2',
    VOCAB: 'lesekontext_vocab_v1',
    SETTINGS: 'lesekontext_settings_v1',
    ACTIVE_PAGE: 'lesekontext_active_page_v2',
    SYNCED_BOOKS: 'lesekontext_synced_books_v1',
    EX_PROGRESS: 'lesekontext_ex_progress_v1'
  };

  const DEFAULT_SETTINGS = {
    provider: 'gemini', // 'gemini' | 'openai'
    apiKey: '',
    model: 'gemini-2.5-flash',
    userLevel: 'B1',
    theme: 'paper', // 'paper' | 'light' | 'dark'
    fontSize: 20,
    fontFamily: 'serif', // 'serif' | 'sans'
    ttsRate: 0.9,
    showSavedUnderlines: true,
    showAnalysisHighlights: true
  };

  // Android content:// veya gizli önizleyicilerde localStorage kilitliyse bellek içi yedek kullan
  const memFallback = new Map();
  const store = {
    get(k) {
      try { return window.localStorage.getItem(k); } catch { return memFallback.get(k) || null; }
    },
    set(k, v) {
      try { window.localStorage.setItem(k, v); } catch { memFallback.set(k, String(v)); }
    },
    remove(k) {
      try { window.localStorage.removeItem(k); } catch { memFallback.delete(k); }
    }
  };

  function safeParse(raw, fallback) {
    try {
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function loadSettings() {
    const saved = safeParse(store.get(KEYS.SETTINGS), {});
    return Object.assign({}, DEFAULT_SETTINGS, saved);
  }

  function saveSettings(partial) {
    const next = Object.assign({}, loadSettings(), partial);
    store.set(KEYS.SETTINGS, JSON.stringify(next));
    return next;
  }

  function loadPages() {
    const demos = window.LeseDemoData ? window.LeseDemoData.getDemoPages() : [];
    const raw = store.get(KEYS.PAGES);
    if (!raw) {
      const bookIds = Array.from(new Set(demos.map((d) => d.bookId).filter(Boolean)));
      store.set(KEYS.SYNCED_BOOKS, JSON.stringify(bookIds));
      savePages(demos);
      return demos;
    }
    const parsed = safeParse(raw, []);
    if (!Array.isArray(parsed)) return [];

    // Mevcut yerleşik sayfalara eksik bookId / bookTitle alanlarını ekle
    const demoById = new Map(demos.map((d) => [d.id, d]));
    let dirty = false;
    parsed.forEach((p) => {
      const ref = demoById.get(p.id);
      if (ref) {
        if (!p.bookId && ref.bookId) {
          p.bookId = ref.bookId;
          dirty = true;
        }
        if (!p.bookTitle && ref.bookTitle) {
          p.bookTitle = ref.bookTitle;
          dirty = true;
        }
        if (ref.pageType && p.pageType !== ref.pageType) {
          p.pageType = ref.pageType;
          dirty = true;
        }
        // Abschlusstest (Sayfa 136) güncellenmişse başlık ve özetini yenile
        if (p.id === 'mog-p136' && ref.title && p.title !== ref.title) {
          p.title = ref.title;
          p.pageNumber = ref.pageNumber;
          p.rawText = ref.rawText;
          p.pageAnalysis = ref.pageAnalysis;
          dirty = true;
        }
      } else if (!p.bookId) {
        p.bookId = 'custom';
        p.bookTitle = 'Kendi Sayfalarım';
        dirty = true;
      }
    });

    // Eski 24 toplu bölümlü MOG sürümünden (mog-00..23) 134 tekil sayfaya (mog-p003..p136) otomatik geçiş
    const hasLegacyMog = parsed.some((p) => /^mog-\d{2}$/.test(p.id || ''));
    const freshMogPages = demos.filter((d) => d.bookId === 'mann-ohne-gesicht');
    const syncedBooks = new Set(safeParse(store.get(KEYS.SYNCED_BOOKS), []));

    if (hasLegacyMog && freshMogPages.length > 0) {
      const kept = parsed.filter((p) => !/^mog-\d{2}$/.test(p.id || ''));
      const keptIds = new Set(kept.map((p) => p.id));
      const toInsert = freshMogPages.filter((p) => !keptIds.has(p.id));
      const migrated = [...toInsert, ...kept];
      syncedBooks.add('mann-ohne-gesicht');
      syncedBooks.add('mann-ohne-gesicht-pages');
      kept.forEach((p) => {
        if (p.bookId && p.bookId !== 'custom') syncedBooks.add(p.bookId);
      });
      store.set(KEYS.SYNCED_BOOKS, JSON.stringify(Array.from(syncedBooks)));
      savePages(migrated);
      if (freshMogPages[0] && freshMogPages[0].id) {
        setActivePageId(freshMogPages[0].id);
      }
      return migrated;
    }

    // Yeni eklenen yerleşik kitapları (örn. Der Mann ohne Gesicht) kullanıcı verilerini silmeden otomatik birleştir
    const existingIds = new Set(parsed.map((p) => p.id));
    const newBuiltinPages = [];
    const newlySyncedBookIds = new Set();

    demos.forEach((d) => {
      const bId = d.bookId || 'builtin';
      const syncKey = bId === 'mann-ohne-gesicht' ? 'mann-ohne-gesicht-pages' : bId;
      if (!syncedBooks.has(syncKey) && !existingIds.has(d.id)) {
        newBuiltinPages.push(d);
        newlySyncedBookIds.add(syncKey);
        newlySyncedBookIds.add(bId);
      }
    });

    if (newBuiltinPages.length > 0) {
      const merged = [...newBuiltinPages, ...parsed];
      newlySyncedBookIds.forEach((id) => syncedBooks.add(id));
      // Mevcut kitapları da senkronize işaretle
      parsed.forEach((p) => {
        if (p.bookId && p.bookId !== 'custom') syncedBooks.add(p.bookId);
      });
      store.set(KEYS.SYNCED_BOOKS, JSON.stringify(Array.from(syncedBooks)));
      savePages(merged);
      // Yeni eklenen kitabı hemen açılışa getir (eski kitaplar Kitaplık'ta korunur)
      if (newBuiltinPages[0] && newBuiltinPages[0].id) {
        setActivePageId(newBuiltinPages[0].id);
      }
      return merged;
    }

    // Eksik yeni tekil etkileşimli test sayfaları (örn. mog-p137) varsa mevcut kitap sonuna ekle
    const p137Ref = demoById.get('mog-p137');
    if (p137Ref && !parsed.some((p) => p.id === 'mog-p137') && parsed.some((p) => p.id === 'mog-p136')) {
      const idx136 = parsed.findIndex((p) => p.id === 'mog-p136');
      parsed.splice(idx136 + 1, 0, p137Ref);
      dirty = true;
    }

    if (dirty) {
      savePages(parsed);
    }
    return parsed;
  }

  function savePages(pages) {
    try {
      store.set(KEYS.PAGES, JSON.stringify(pages));
    } catch (e) {
      console.warn('Depolama sınırına yaklaşıldı:', e);
    }
  }

  function addPage(page) {
    const pages = loadPages();
    const record = Object.assign(
      {
        id: 'page-' + Date.now() + '-' + Math.random().toString(36).slice(2, 7),
        bookId: 'custom',
        bookTitle: 'Kendi Sayfalarım',
        title: 'İsimsiz Sayfa',
        author: '',
        pageNumber: '',
        sourceType: 'text',
        rawText: '',
        pageAnalysis: null,
        wordCache: {},
        sentenceCache: {},
        createdAt: Date.now(),
        updatedAt: Date.now()
      },
      page
    );
    pages.unshift(record);
    savePages(pages);
    return record;
  }

  function updatePage(pageId, updater) {
    const pages = loadPages();
    const idx = pages.findIndex((p) => p.id === pageId);
    if (idx === -1) return null;
    const current = pages[idx];
    const updated = typeof updater === 'function' ? updater(current) : Object.assign({}, current, updater);
    updated.updatedAt = Date.now();
    pages[idx] = updated;
    savePages(pages);
    return updated;
  }

  function deletePage(pageId) {
    const pages = loadPages().filter((p) => p.id !== pageId);
    savePages(pages);
    return pages;
  }

  function getActivePageId() {
    return store.get(KEYS.ACTIVE_PAGE) || null;
  }

  function setActivePageId(id) {
    if (id) store.set(KEYS.ACTIVE_PAGE, id);
    else store.remove(KEYS.ACTIVE_PAGE);
  }

  function loadVocab() {
    const list = safeParse(store.get(KEYS.VOCAB), []);
    return Array.isArray(list) ? list : [];
  }

  function saveVocabList(list) {
    store.set(KEYS.VOCAB, JSON.stringify(list));
  }

  function upsertVocab(entry) {
    const list = loadVocab();
    const normalizedKey = (entry.lemma || entry.clickedWord || '').trim().toLowerCase();
    const existingIdx = list.findIndex(
      (v) => (v.lemma || v.word || '').trim().toLowerCase() === normalizedKey
    );

    const record = {
      id: existingIdx >= 0 ? list[existingIdx].id : 'voc-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      word: entry.clickedWord || entry.word || entry.lemma,
      lemma: entry.lemma || entry.clickedWord || entry.word,
      article: entry.article || null,
      gender: entry.gender || null,
      plural: entry.plural || null,
      partOfSpeech: entry.partOfSpeech || '',
      contextualMeaningTr: entry.contextualMeaningTr || '',
      dictionaryMeaningsTr: entry.dictionaryMeaningsTr || '',
      grammarExplanationTr: entry.grammarExplanationTr || '',
      verbForms: entry.verbForms || null,
      cefrLevel: entry.cefrLevel || '',
      exampleSentence: entry.exampleSentence || '',
      bookTitle: entry.bookTitle || '',
      mastery: existingIdx >= 0 ? list[existingIdx].mastery : 'new',
      createdAt: existingIdx >= 0 ? list[existingIdx].createdAt : Date.now(),
      updatedAt: Date.now()
    };

    if (existingIdx >= 0) {
      list[existingIdx] = record;
    } else {
      list.unshift(record);
    }
    saveVocabList(list);
    return record;
  }

  function removeVocab(id) {
    const next = loadVocab().filter((v) => v.id !== id);
    saveVocabList(next);
    return next;
  }

  function updateVocabMastery(id, mastery) {
    const list = loadVocab();
    const item = list.find((v) => v.id === id);
    if (item) {
      item.mastery = mastery;
      item.updatedAt = Date.now();
      saveVocabList(list);
    }
    return list;
  }

  function isWordSaved(word, lemma) {
    const list = loadVocab();
    const w = (word || '').toLowerCase();
    const l = (lemma || '').toLowerCase();
    return list.some((v) => {
      const vw = (v.word || '').toLowerCase();
      const vl = (v.lemma || '').toLowerCase();
      return (w && (vw === w || vl === w)) || (l && (vw === l || vl === l));
    });
  }

  function escapeTsv(str) {
    return String(str || '')
      .replace(/\t/g, ' ')
      .replace(/\r?\n/g, '<br>')
      .trim();
  }

  function escapeCsv(str) {
    const s = String(str || '').replace(/"/g, '""');
    return `"${s}"`;
  }

  function getArticleColorHex(article) {
    if (article === 'der') return '#2563EB';
    if (article === 'die') return '#DC2626';
    if (article === 'das') return '#16A34A';
    return '#475569';
  }

  /**
   * Anki'ye doğrudan içe aktarılabilir (HTML renk kodlu) TSV formatı
   */
  function buildAnkiTsv(vocabList) {
    const rows = vocabList.map((v) => {
      const artHtml = v.article
        ? `<span style="color:${getArticleColorHex(v.article)};font-weight:700;">${v.article}</span> `
        : '';
      const front = `${artHtml}<b>${v.lemma || v.word}</b>${
        v.plural && v.plural !== '—' ? `<br><small style="color:#64748b;">Pl: ${v.plural}</small>` : ''
      }${v.exampleSentence ? `<br><br><i style="color:#475569;">„${v.exampleSentence}“</i>` : ''}`;

      const backParts = [
        `<b style="font-size:1.1em;">${v.contextualMeaningTr || v.dictionaryMeaningsTr}</b>`,
        v.dictionaryMeaningsTr && v.dictionaryMeaningsTr !== v.contextualMeaningTr
          ? `<br><small>Sözlük: ${v.dictionaryMeaningsTr}</small>`
          : '',
        v.verbForms ? `<br><span style="color:#0f766e;">${v.verbForms}</span>` : '',
        v.grammarExplanationTr ? `<br><small style="color:#475569;">${v.grammarExplanationTr}</small>` : ''
      ].filter(Boolean);

      const tags = [
        'LeseKontext',
        v.cefrLevel ? `CEFR_${v.cefrLevel}` : '',
        v.article ? `Artikel_${v.article}` : ''
      ]
        .filter(Boolean)
        .join(' ');

      return `${escapeTsv(front)}\t${escapeTsv(backParts.join(''))}\t${escapeTsv(tags)}`;
    });
    return rows.join('\n');
  }

  function buildVocabCsv(vocabList) {
    const header = [
      'Artikel',
      'Kelime (Lemma)',
      'Çoğul / Fiil Çekimi',
      'Bağlamsal Anlam (TR)',
      'Sözlük Anlamı (TR)',
      'Dilbilgisi Notu',
      'CEFR',
      'Örnek Cümle',
      'Kitap'
    ].join(',');
    const rows = vocabList.map((v) =>
      [
        escapeCsv(v.article || ''),
        escapeCsv(v.lemma || v.word),
        escapeCsv(v.verbForms || v.plural || ''),
        escapeCsv(v.contextualMeaningTr || ''),
        escapeCsv(v.dictionaryMeaningsTr || ''),
        escapeCsv(v.grammarExplanationTr || ''),
        escapeCsv(v.cefrLevel || ''),
        escapeCsv(v.exampleSentence || ''),
        escapeCsv(v.bookTitle || '')
      ].join(',')
    );
    return '\uFEFF' + [header, ...rows].join('\n');
  }

  function exportAllBackup() {
    const settings = loadSettings();
    const safeSettings = Object.assign({}, settings, { apiKey: '' }); // Güvenlik için API anahtarını dışa aktarma
    return JSON.stringify(
      {
        version: 1,
        exportedAt: new Date().toISOString(),
        pages: loadPages(),
        vocab: loadVocab(),
        settings: safeSettings
      },
      null,
      2
    );
  }

  function importAllBackup(jsonText) {
    const data = JSON.parse(jsonText);
    if (!data || !Array.isArray(data.pages)) {
      throw new Error('Geçersiz yedek dosyası formatı.');
    }
    savePages(data.pages);
    if (Array.isArray(data.vocab)) saveVocabList(data.vocab);
    if (data.settings) {
      const currentKey = loadSettings().apiKey;
      saveSettings(Object.assign({}, data.settings, { apiKey: currentKey }));
    }
  }

  function loadExerciseProgress() {
    return safeParse(store.get(KEYS.EX_PROGRESS), {});
  }

  function saveExerciseProgress(exId, data) {
    const all = loadExerciseProgress();
    all[exId] = Object.assign({}, all[exId] || {}, data, { updatedAt: Date.now() });
    store.set(KEYS.EX_PROGRESS, JSON.stringify(all));
    return all;
  }

  return {
    DEFAULT_SETTINGS,
    loadSettings,
    saveSettings,
    loadPages,
    savePages,
    addPage,
    updatePage,
    deletePage,
    getActivePageId,
    setActivePageId,
    loadVocab,
    upsertVocab,
    removeVocab,
    updateVocabMastery,
    isWordSaved,
    loadExerciseProgress,
    saveExerciseProgress,
    buildAnkiTsv,
    buildVocabCsv,
    exportAllBackup,
    importAllBackup
  };
})();
