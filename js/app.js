/**
 * LeseKontext — Ana Uygulama Kontrolcüsü
 */
(function () {
  const Storage = window.LeseStorage;
  const AI = window.LeseAI;
  const PDF = window.LesePDF;
  const TTS = window.LeseTTS;
  const LocalDict = window.LeseLocalDict;

  const MODEL_OPTIONS = {
    gemini: [
      { value: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash (Önerilen — Hızlı & Vision)' },
      { value: 'gemini-2.0-flash', label: 'Gemini 2.0 Flash (Çok Hızlı)' },
      { value: 'gemini-2.5-pro', label: 'Gemini 2.5 Pro (En Derin Dilbilgisi)' }
    ],
    openai: [
      { value: 'gpt-4o-mini', label: 'GPT-4o mini (Hızlı & Ekonomik)' },
      { value: 'gpt-4o', label: 'GPT-4o (Yüksek Kalite Vision & Analiz)' }
    ]
  };

  const state = {
    settings: Storage.loadSettings(),
    pages: Storage.loadPages(),
    vocab: Storage.loadVocab(),
    activePageId: null,
    activeBookId: null,
    lastPageByBook: {},
    pageFilterQuery: '',
    pageTypeFilter: 'all', // 'all' | 'story' | 'exercise'
    exProgress: Storage.loadExerciseProgress ? Storage.loadExerciseProgress() : {},
    lastFocusedExInput: null,
    activeTab: 'word', // 'word' | 'analysis' | 'vocab'
    activeSentenceId: null,
    activeSentenceText: '',
    activeWordText: '',
    activeWordAnalysis: null,
    sentencesMap: {}, // sentenceId -> { id, text, paragraphText }
    orderedSentences: [],
    vocabFilter: 'all',
    vocabQuery: '',
    // Upload modal state
    uploadSource: 'pdf',
    pdfCurrentPage: 1,
    photoPrepared: null,
    // Flashcards state
    flashDeck: [],
    flashIndex: 0
  };

  const $ = (id) => document.getElementById(id);

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(msg, duration = 3000) {
    const container = $('toastContainer');
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.25s';
      setTimeout(() => el.remove(), 260);
    }, duration);
  }

  function getActivePage() {
    return state.pages.find((p) => p.id === state.activePageId) || state.pages[0] || null;
  }

  function getBookGroups() {
    const map = new Map();
    state.pages.forEach((p) => {
      const bId = p.bookId || 'custom';
      const bTitle = p.bookTitle || (bId === 'custom' ? 'Kendi Sayfalarım' : p.author || 'Kitap');
      if (!map.has(bId)) {
        map.set(bId, { id: bId, title: bTitle, pages: [] });
      }
      map.get(bId).pages.push(p);
    });
    return Array.from(map.values());
  }

  function getVisiblePages() {
    if (!state.activeBookId) {
      const active = getActivePage();
      if (active) state.activeBookId = active.bookId || 'custom';
    }
    const filtered = state.pages.filter((p) => (p.bookId || 'custom') === state.activeBookId);
    return filtered.length ? filtered : state.pages;
  }

  function getPageExercises(page) {
    if (!page || !window.LeseExercises) return [];
    const list = window.LeseExercises[page.id];
    return Array.isArray(list) ? list : [];
  }

  function isPageExercisesSolved(page) {
    const exs = getPageExercises(page);
    if (!exs.length) return false;
    return exs.every((ex) => state.exProgress[ex.id] && state.exProgress[ex.id].done);
  }

  /* ==================== TEMA & GÖRÜNÜM ==================== */
  function applyVisualSettings() {
    const s = state.settings;
    document.documentElement.setAttribute('data-theme', s.theme || 'paper');
    document.documentElement.style.setProperty('--reader-font-size', (s.fontSize || 20) + 'px');
    document.documentElement.style.setProperty(
      '--reader-font-family',
      s.fontFamily === 'sans' ? 'var(--font-sans-reader)' : 'var(--font-serif)'
    );

    document.querySelectorAll('[data-theme-set]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.themeSet === s.theme);
    });

    $('btnFontToggle').textContent = s.fontFamily === 'sans' ? 'Sans' : 'Serif';
    $('readerStage').classList.toggle('show-highlights', s.showAnalysisHighlights !== false);
    $('readerStage').classList.toggle('show-saved', s.showSavedUnderlines !== false);
    $('btnToggleHighlights').style.borderColor = s.showAnalysisHighlights ? 'var(--accent)' : '';

    // API durum etiketi
    const pill = $('btnApiStatus');
    const label = $('apiStatusLabel');
    if (s.apiKey && s.apiKey.trim()) {
      pill.classList.add('connected');
      label.textContent = s.provider === 'openai' ? 'OpenAI Hazır' : 'Gemini Hazır';
    } else {
      pill.classList.remove('connected');
      label.textContent = 'Demo Modu · API Ekle';
    }
  }

  /* ==================== METİN PARÇALAMA (ALMANCA TOKENIZER) ==================== */
  function splitIntoSentences(paragraph) {
    const clean = paragraph.replace(/\s+/g, ' ').trim();
    if (!clean) return [];
    // Yaygın Almanca kısaltmaları, saat/ondalık sayıları ve sıra sayılarını geçici koru
    const protectedText = clean
      .replace(/\b(z\.B|d\.h|u\.a|usw|bzw|ca|Dr|Prof|Nr|Hr|Fr|St|Mio|Mrd)\./g, '$1__DOT__')
      .replace(/(\d)\.(\d)/g, '$1__DOT__$2')
      .replace(/(^|\s)(\d{1,2})\.(?=\s)/g, '$1$2__DOT__');
    const rawParts =
      protectedText.match(/[^.!?]+[.!?]+(?:[»“”"„'’)\]]*)?|[^.!?]+$/g) || [protectedText];
    return rawParts
      .map((s) => s.replace(/__DOT__/g, '.').trim())
      .filter(Boolean);
  }

  function tokenizeSentence(sentence) {
    // Almanca harfler + dahili tireli bileşik kelimeleri tek token yakala
    const regex = /([A-Za-zÄÖÜäöüß]+(?:-[A-Za-zÄÖÜäöüß]+)*)|([^A-Za-zÄÖÜäöüß]+)/g;
    const tokens = [];
    let match;
    while ((match = regex.exec(sentence)) !== null) {
      if (match[1]) {
        tokens.push({ type: 'word', text: match[1] });
      } else if (match[2]) {
        tokens.push({ type: 'other', text: match[2] });
      }
    }
    return tokens;
  }

  function buildPageHighlightSets(page) {
    const keyVocabSet = new Set();
    const sepPartSet = new Set();
    const idiomWordSet = new Set();

    const analysis = page && page.pageAnalysis;
    if (analysis) {
      (analysis.keyVocabulary || []).forEach((v) => {
        if (v.word) keyVocabSet.add(v.word.toLowerCase());
        if (v.lemma) keyVocabSet.add(v.lemma.toLowerCase());
      });
      (analysis.separableVerbs || []).forEach((sv) => {
        (sv.parts || []).forEach((p) => sepPartSet.add(p.toLowerCase()));
      });
      (analysis.idioms || []).forEach((id) => {
        if (id.phrase) {
          id.phrase
            .split(/\s+/)
            .filter((w) => w.length > 3)
            .forEach((w) => idiomWordSet.add(w.replace(/[^A-Za-zÄÖÜäöüß]/g, '').toLowerCase()));
        }
      });
    }

    const savedSet = new Set();
    state.vocab.forEach((v) => {
      if (v.word) savedSet.add(v.word.toLowerCase());
      if (v.lemma) savedSet.add(v.lemma.toLowerCase());
    });

    return { keyVocabSet, sepPartSet, idiomWordSet, savedSet };
  }

  /* ==================== SOL KİTAPLIK LİSTESİ ==================== */
  function renderSidebar() {
    const tabsEl = $('bookTabs');
    const container = $('pageList');
    if (!state.pages.length) {
      if (tabsEl) tabsEl.innerHTML = '';
      container.innerHTML = `
        <div class="empty-state" style="padding:24px 8px;">
          <div class="empty-state-icon">📚</div>
          <h4>Kitaplığın boş</h4>
          <p>PDF, kitap fotoğrafı veya metin ekleyerek başla.</p>
        </div>`;
      return;
    }

    const activePage = getActivePage();
    if (!state.activeBookId && activePage) {
      state.activeBookId = activePage.bookId || 'custom';
    }

    const groups = getBookGroups();
    if (!groups.some((g) => g.id === state.activeBookId) && groups.length) {
      state.activeBookId = groups[0].id;
    }

    if (tabsEl) {
      tabsEl.innerHTML = groups
        .map((g) => {
          const isActive = g.id === state.activeBookId;
          const ico = g.id === 'custom' ? '📝' : '📖';
          return `
            <button class="book-tab ${isActive ? 'active' : ''}" data-select-book="${escapeHtml(g.id)}" role="tab" aria-selected="${isActive ? 'true' : 'false'}">
              <span class="book-tab-name">${ico} ${escapeHtml(g.title)}</span>
              <span class="book-tab-count">${g.pages.length}</span>
            </button>`;
        })
        .join('');
    }

    const visiblePages = getVisiblePages();
    const jumpBar = $('pageJumpBar');
    if (jumpBar) {
      jumpBar.classList.toggle('hidden', visiblePages.length <= 15);
    }

    // Sayfa türü filtresi (Tümü / Hikâye / Alıştırmalar)
    const ptypeFilterEl = $('pageTypeFilters');
    if (ptypeFilterEl) {
      ptypeFilterEl.querySelectorAll('[data-ptype]').forEach((b) => {
        b.classList.toggle('active', b.dataset.ptype === state.pageTypeFilter);
      });
    }

    const typeFiltered = visiblePages.filter((p) => {
      if (state.pageTypeFilter === 'story') return p.pageType !== 'exercise';
      if (state.pageTypeFilter === 'exercise') {
        return p.pageType === 'exercise' || getPageExercises(p).length > 0;
      }
      return true;
    });

    const q = (state.pageFilterQuery || '').trim().toLowerCase();
    const filteredPages = q
      ? typeFiltered.filter((p) => {
          const exs = getPageExercises(p);
          const exNames = exs.map((e) => e.title || '').join(' ');
          const hay = `${p.pageNumber || ''} ${p.title || ''} ${exNames}`.toLowerCase();
          return hay.includes(q);
        })
      : typeFiltered;

    const sourceIcons = { pdf: '📄', photo: '📷', text: '📝', demo: '✨' };

    if (!filteredPages.length) {
      container.innerHTML = `
        <div class="empty-state" style="padding:20px 8px;">
          <p style="font-size:12.5px;">Bu filtreyle eşleşen sayfa bulunamadı.</p>
        </div>`;
      return;
    }

    container.innerHTML = filteredPages
      .map((p) => {
        const isActive = p.id === state.activePageId;
        const cefr = p.pageAnalysis && p.pageAnalysis.cefrLevel;
        const isExOnly = p.pageType === 'exercise';
        const exs = getPageExercises(p);
        const solved = isPageExercisesSolved(p);
        const icon = isExOnly ? '✏️' : sourceIcons[p.sourceType] || '📖';
        const titleParts = (p.title || '').split(' · ');
        const displayTitle =
          titleParts.length >= 2 && titleParts[0] === p.pageNumber
            ? titleParts[0]
            : p.title;
        const metaText =
          titleParts.length >= 2 && titleParts[0] === p.pageNumber
            ? titleParts.slice(1).join(' · ')
            : p.pageNumber || p.author || 'Almanca Sayfa';
        const exTag = exs.length
          ? `<span class="ex-badge ${solved ? 'is-done' : ''}" title="${escapeHtml(exs.map((e) => e.title).join(' · '))}">${
              solved ? '✓' : '✏️'
            } ${isExOnly ? 'Test' : 'Üb.' + (exs[0].number || '')}</span>`
          : '';
        return `
          <div class="page-item ${isActive ? 'active' : ''}" data-open-page="${escapeHtml(p.id)}" role="button" tabindex="0">
            <div class="page-item-top">
              <span class="page-item-title">${icon} ${escapeHtml(displayTitle)}</span>
              <div style="display:flex; align-items:center; gap:4px;">
                ${exTag}
                ${cefr ? `<span class="cefr-badge cefr-${escapeHtml(cefr)}">${escapeHtml(cefr)}</span>` : ''}
                <button class="page-item-delete" data-delete-page="${escapeHtml(p.id)}" title="Sayfayı Sil">✕</button>
              </div>
            </div>
            <div class="page-item-meta">
              <span>${escapeHtml(metaText)}</span>
            </div>
          </div>`;
      })
      .join('');
  }

  function scrollActivePageIntoSidebarView() {
    requestAnimationFrame(() => {
      const activeEl = document.querySelector('#pageList .page-item.active');
      if (activeEl) {
        activeEl.scrollIntoView({ block: 'center', behavior: 'instant' });
      }
    });
  }

  /* ==================== ORTA KİTAP SAYFASI RENDER ==================== */
  function renderReader() {
    const page = getActivePage();
    if (!page) {
      $('bookTitle').textContent = 'Henüz bir sayfa yok';
      $('bookMeta').textContent = 'Sağ üstten PDF, fotoğraf veya metin ekleyerek başlayabilirsin.';
      $('bookCefrContainer').innerHTML = '';
      $('bookContent').innerHTML = '';
      $('wordCountBadge').textContent = '';
      return;
    }

    state.activePageId = page.id;
    state.activeBookId = page.bookId || 'custom';
    state.lastPageByBook[state.activeBookId] = page.id;
    Storage.setActivePageId(page.id);

    $('bookTitle').textContent = page.title || 'İsimsiz Sayfa';
    const metaParts = [page.author, page.pageNumber].filter(Boolean);
    $('bookMeta').innerHTML = metaParts.length
      ? metaParts.map((m) => `<span>${escapeHtml(m)}</span>`).join(' · ')
      : '<span>Almanca Okuma Sayfası</span>';

    const cefr = page.pageAnalysis && page.pageAnalysis.cefrLevel;
    const pageExercises = getPageExercises(page);
    const isExerciseOnly = page.pageType === 'exercise' && pageExercises.length > 0;
    const exJumpHtml =
      !isExerciseOnly && pageExercises.length
        ? `<button class="ex-jump-pill" data-scroll-exercises="1" title="Bu sayfanın etkileşimli alıştırmasına atla">✏️ Übung ${escapeHtml(
            pageExercises.map((e) => e.number).filter(Boolean).join(' & ') || ''
          )}</button>`
        : isExerciseOnly
        ? `<span class="ex-jump-pill" style="cursor:default;">✏️ Etkileşimli Sayfa</span>`
        : '';

    $('bookCefrContainer').innerHTML =
      exJumpHtml +
      (cefr
        ? `<span class="cefr-badge cefr-${escapeHtml(cefr)}" style="font-size:13px; padding:5px 11px;">CEFR ${escapeHtml(cefr)}</span>`
        : `<span class="meta-chip">Analiz bekliyor</span>`);

    const paragraphs = (page.rawText || '')
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean);

    const { keyVocabSet, sepPartSet, idiomWordSet, savedSet } = buildPageHighlightSets(page);
    state.sentencesMap = {};
    state.orderedSentences = [];
    let sentenceCounter = 0;
    let totalWords = 0;

    if (isExerciseOnly) {
      // Tamamen alıştırma/test sayfalarında düz metin duvarı yerine temiz özet + etkileşimli soru kartları göster
      $('bookContent').innerHTML = '';
      $('bookContent').classList.add('hidden');
    } else {
      $('bookContent').classList.remove('hidden');
      const html = paragraphs
        .map((para) => {
          const sentences = splitIntoSentences(para);
          const sentHtml = sentences
            .map((sentence) => {
              const sId = 's-' + sentenceCounter++;
              state.sentencesMap[sId] = { id: sId, text: sentence, paragraphText: para };
              state.orderedSentences.push({ id: sId, text: sentence });

              const tokens = tokenizeSentence(sentence);
              const inner = tokens
                .map((tok, tIdx) => {
                  if (tok.type !== 'word') return escapeHtml(tok.text);
                  totalWords++;
                  const lower = tok.text.toLowerCase();
                  const classes = ['word-token'];
                  if (savedSet.has(lower)) classes.push('is-saved');
                  if (keyVocabSet.has(lower)) classes.push('is-key-vocab');
                  if (sepPartSet.has(lower)) classes.push('is-separable-hint');
                  if (idiomWordSet.has(lower)) classes.push('is-idiom-hint');
                  return `<span class="${classes.join(' ')}" data-word="${escapeHtml(tok.text)}" data-sid="${sId}" data-tid="${sId}-w${tIdx}">${escapeHtml(tok.text)}</span>`;
                })
                .join('');

              return `<span class="sentence-span" data-sentence-id="${sId}">${inner}</span>`;
            })
            .join(' ');
          return `<p class="book-paragraph">${sentHtml}</p>`;
        })
        .join('');

      $('bookContent').innerHTML = html;
    }

    renderExerciseSection(page, pageExercises, isExerciseOnly, savedSet);

    $('wordCountBadge').textContent = isExerciseOnly
      ? `${pageExercises.length} etkileşimli alıştırma · ${pageExercises.reduce((a, b) => a + (b.items ? b.items.length : 0), 0)} soru`
      : `${totalWords} kelime · ${sentenceCounter} cümle${pageExercises.length ? ' · ✏️ ' + pageExercises.length + ' alıştırma' : ''}`;

    updatePageNavUI();
    renderAnalysisTab();
  }

  function tokenizeExerciseText(text, sid, savedSet) {
    state.sentencesMap[sid] = { id: sid, text: text, paragraphText: text };
    const tokens = tokenizeSentence(text);
    const inner = tokens
      .map((tok, tIdx) => {
        if (tok.type !== 'word') return escapeHtml(tok.text);
        const lower = tok.text.toLowerCase();
        const cls = savedSet.has(lower) ? 'word-token is-saved' : 'word-token';
        return `<span class="${cls}" data-word="${escapeHtml(tok.text)}" data-sid="${sid}" data-tid="${sid}-w${tIdx}">${escapeHtml(tok.text)}</span>`;
      })
      .join('');
    return `<span class="sentence-span" data-sentence-id="${sid}">${inner}</span>`;
  }

  function normalizeGermanAnswer(str) {
    return String(str || '')
      .toLowerCase()
      .replace(/[„“”"»«'’.,!?;:()]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function checkAnswerMatch(userVal, officialAnswer) {
    const u = normalizeGermanAnswer(userVal);
    if (!u) return false;
    const accepted = String(officialAnswer || '')
      .split(/\s*\/\s*/)
      .map((part) => normalizeGermanAnswer(part))
      .filter(Boolean);
    return accepted.some((acc) => acc === u || (acc.length > 6 && u === acc));
  }

  function renderExerciseSection(page, exercises, isExerciseOnly, savedSet) {
    const sec = $('exerciseSection');
    if (!sec) return;
    if (!exercises || !exercises.length) {
      sec.classList.add('hidden');
      sec.innerHTML = '';
      return;
    }

    sec.classList.remove('hidden');
    sec.classList.toggle('is-standalone', isExerciseOnly);

    const bannerHtml = !isExerciseOnly
      ? `<div class="ex-section-banner">
           <span>✏️ Bu Sayfanın Etkileşimli Alıştırması (Hikâyeden Ayrı)</span>
           <span style="font-size:11.5px; opacity:0.8;">Kelimelere dokunup anlam bakabilirsin</span>
         </div>`
      : '';

    const cardsHtml = exercises
      .map((ex, exIdx) => {
        const prog = state.exProgress[ex.id] || {};
        const totalItems = (ex.items || []).length;
        const solvedCount = Number(prog.correctCount || 0);
        const isDone = Boolean(prog.done);

        let scoreLabel = '';
        if (ex.type === 'choice' || ex.type === 'input') {
          scoreLabel = prog.checked || Object.keys(prog.choices || {}).length
            ? `${solvedCount} / ${totalItems} Doğru`
            : `${totalItems} Soru`;
        } else {
          scoreLabel = isDone ? '✓ Tamamlandı' : `${totalItems} Madde`;
        }

        const wordBankHtml =
          Array.isArray(ex.wordBank) && ex.wordBank.length
            ? `<div class="ex-word-bank">
                 <div class="ex-bank-label">Kelime Havuzu (tıkla → boşluğa yerleştir):</div>
                 ${ex.wordBank
                   .map(
                     (w) =>
                       `<button type="button" class="ex-bank-chip" data-ex-bank-word="${escapeHtml(w)}" data-ex-id="${escapeHtml(ex.id)}">${escapeHtml(w)}</button>`
                   )
                   .join('')}
               </div>`
            : '';

        let bodyHtml = '';
        if (ex.type === 'choice') {
          const chosenMap = prog.choices || {};
          bodyHtml = `<div class="ex-items-list">${(ex.items || [])
            .map((it, iIdx) => {
              const sid = `ex-${exIdx}-${iIdx}`;
              const chosen = chosenMap[iIdx];
              const hasChosen = chosen !== undefined && chosen !== null;
              const optsHtml = (it.options || [])
                .map((opt, oIdx) => {
                  let cls = 'ex-opt-btn';
                  if (hasChosen) {
                    if (oIdx === it.correctIndex) cls += ' is-correct';
                    else if (oIdx === chosen) cls += ' is-wrong';
                  }
                  const prefix = hasChosen
                    ? oIdx === it.correctIndex
                      ? '✅ '
                      : oIdx === chosen
                      ? '❌ '
                      : ''
                    : '';
                  return `<button type="button" class="${cls}" data-ex-choice="${oIdx}" data-ex-id="${escapeHtml(ex.id)}" data-item-idx="${iIdx}">${prefix}${escapeHtml(opt)}</button>`;
                })
                .join('');
              const feedbackHtml = hasChosen
                ? `<div class="ex-answer-box">
                     <strong>${chosen === it.correctIndex ? '✓ Doğru!' : 'Doğru cevap:'}</strong> ${escapeHtml(it.answer || '')}
                     ${it.hintTr ? `<div class="ex-hint-tr">💡 ${escapeHtml(it.hintTr)}</div>` : ''}
                   </div>`
                : '';
              return `
                <div class="ex-item">
                  <div class="ex-item-head">
                    <span class="ex-item-num">${escapeHtml(it.num || String(iIdx + 1))}</span>
                    <div class="ex-item-prompt">${tokenizeExerciseText(it.prompt || '', sid, savedSet)}</div>
                  </div>
                  <div class="ex-options">${optsHtml}</div>
                  ${feedbackHtml}
                </div>`;
            })
            .join('')}</div>`;
        } else if (ex.type === 'input') {
          const vals = prog.inputs || {};
          const checked = Boolean(prog.checked);
          bodyHtml = `<div class="ex-items-list">${(ex.items || [])
            .map((it, iIdx) => {
              const sid = `ex-${exIdx}-${iIdx}`;
              const val = vals[iIdx] || '';
              let inpCls = 'ex-input';
              if (checked && val.trim()) {
                inpCls += checkAnswerMatch(val, it.answer) ? ' is-correct' : ' is-wrong';
              }
              return `
                <div class="ex-item">
                  <div class="ex-item-head">
                    <span class="ex-item-num">${escapeHtml(it.num || String(iIdx + 1))}</span>
                    <div class="ex-item-prompt">${tokenizeExerciseText(it.prompt || '', sid, savedSet)}</div>
                  </div>
                  <div class="ex-input-row">
                    <input type="text" class="${inpCls}" data-ex-input="${iIdx}" data-ex-id="${escapeHtml(ex.id)}" value="${escapeHtml(val)}" placeholder="Almanca cevabını yaz..." autocomplete="off" />
                    <button type="button" class="btn btn-sm btn-secondary" data-ex-toggle-item="${iIdx}" data-ex-id="${escapeHtml(ex.id)}" title="Resmi cevabı göster">👁 Cevap</button>
                  </div>
                  <div class="ex-answer-box hidden" id="ans-${escapeHtml(ex.id)}-${iIdx}">
                    <strong>Lösung:</strong> ${escapeHtml(it.answer || '')}
                  </div>
                </div>`;
            })
            .join('')}</div>`;
        } else {
          // 'study' type (in-story marking / open-ended speaking-writing)
          const hasRichPrompts = (ex.items || []).some((it) => it.prompt && !/^Madde \d+$/.test(it.prompt) && it.prompt !== 'Resmi Çözüm Anahtarı (Lösung)');
          if (hasRichPrompts) {
            bodyHtml = `<div class="ex-items-list">${(ex.items || [])
              .map((it, iIdx) => {
                const sid = `ex-${exIdx}-${iIdx}`;
                return `
                  <div class="ex-item">
                    <div class="ex-item-head">
                      <span class="ex-item-num">${escapeHtml(it.num || String(iIdx + 1))}</span>
                      <div class="ex-item-prompt">${tokenizeExerciseText(it.prompt || '', sid, savedSet)}</div>
                    </div>
                    <div class="ex-answer-box hidden" id="ans-${escapeHtml(ex.id)}-${iIdx}">
                      <strong>Örnek / Çözüm:</strong> ${escapeHtml(it.answer || '')}
                    </div>
                  </div>`;
              })
              .join('')}</div>`;
          } else {
            bodyHtml = `
              <div class="ex-study-solutions hidden" id="study-sol-${escapeHtml(ex.id)}">
                <div style="font-size:11.5px; font-weight:800; color:var(--text-muted); margin-bottom:2px;">RESMİ ÇÖZÜM ANAHTARI (LÖSUNG)</div>
                ${(ex.items || [])
                  .map(
                    (it) =>
                      `<div class="ex-study-row"><span class="ex-study-key">${escapeHtml(it.num)}.</span><span>${escapeHtml(it.answer || '')}</span></div>`
                  )
                  .join('')}
              </div>`;
          }
        }

        const actionsHtml =
          ex.type === 'input'
            ? `<div class="ex-actions">
                 <button type="button" class="btn btn-sm btn-primary" data-ex-check="${escapeHtml(ex.id)}">✓ Kontrol Et</button>
                 <button type="button" class="btn btn-sm btn-secondary" data-ex-toggle-all="${escapeHtml(ex.id)}">👁 Tüm Çözümleri Göster</button>
                 ${ex.solutionNote ? `<span class="ex-note-pill hidden" id="note-${escapeHtml(ex.id)}">🔑 ${escapeHtml(ex.solutionNote)}</span>` : ''}
               </div>`
            : ex.type === 'study'
            ? `<div class="ex-actions">
                 <button type="button" class="btn btn-sm btn-secondary" data-ex-toggle-all="${escapeHtml(ex.id)}">👁 Resmi Çözümü Göster (Lösung)</button>
                 <button type="button" class="btn btn-sm ${isDone ? 'btn-secondary' : 'btn-primary'}" data-ex-mark-done="${escapeHtml(ex.id)}">${
                   isDone ? '✓ Tamamlandı' : '✓ Tamamladım'
                 }</button>
                 ${ex.solutionNote ? `<span class="ex-note-pill hidden" id="note-${escapeHtml(ex.id)}">🔑 ${escapeHtml(ex.solutionNote)}</span>` : ''}
               </div>`
            : `<div class="ex-actions">
                 <button type="button" class="btn btn-sm btn-secondary" data-ex-reset="${escapeHtml(ex.id)}">↻ Soruları Sıfırla</button>
               </div>`;

        return `
          <div class="ex-card ${isDone ? 'is-solved' : ''}" data-ex-card="${escapeHtml(ex.id)}">
            <div class="ex-card-header">
              <div style="min-width:0; flex:1;">
                <h3 class="ex-title">✏️ ${escapeHtml(ex.title)}</h3>
                ${ex.instructionTr ? `<p class="ex-instr-tr">${escapeHtml(ex.instructionTr)}</p>` : ''}
              </div>
              <span class="ex-score-pill ${isDone ? 'perfect' : ''}">${escapeHtml(scoreLabel)}</span>
            </div>
            ${wordBankHtml}
            ${bodyHtml}
            ${actionsHtml}
          </div>`;
      })
      .join('');

    sec.innerHTML = bannerHtml + cardsHtml;
  }

  function updatePageNavUI() {
    const list = getVisiblePages();
    const total = list.length;
    const idx = list.findIndex((p) => p.id === state.activePageId);
    const current = idx >= 0 ? list[idx] : null;
    const labelNum = current && current.pageNumber ? current.pageNumber : `Bölüm ${idx + 1}`;
    const shortText = total ? `${labelNum} · ${idx + 1}/${total}` : '0 / 0';

    const ind = $('pageIndicatorText');
    if (ind) ind.textContent = shortText;
    const fsLbl = $('fsPageLabel');
    if (fsLbl) fsLbl.textContent = shortText;

    const disablePrev = idx <= 0;
    const disableNext = idx < 0 || idx >= total - 1;
    if ($('btnPrevPage')) $('btnPrevPage').disabled = disablePrev;
    if ($('btnNextPage')) $('btnNextPage').disabled = disableNext;
    if ($('btnFsPrev')) $('btnFsPrev').disabled = disablePrev;
    if ($('btnFsNext')) $('btnFsNext').disabled = disableNext;
  }

  function goToPageByIndex(newIdx) {
    const list = getVisiblePages();
    if (newIdx < 0 || newIdx >= list.length) return;
    TTS.stop();
    syncTtsButtons(false);
    closeMobileInspector();
    state.activePageId = list[newIdx].id;
    renderSidebar();
    renderReader();
    const sheet = $('bookSheet');
    if (sheet) {
      sheet.classList.remove('page-turn-anim');
      void sheet.offsetWidth;
      sheet.classList.add('page-turn-anim');
    }
    const stage = $('readerStage');
    if (stage) stage.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function goToPageByDelta(delta) {
    const list = getVisiblePages();
    const idx = list.findIndex((p) => p.id === state.activePageId);
    if (idx === -1) return;
    const target = idx + delta;
    if (target < 0 || target >= list.length) {
      showToast(delta < 0 ? 'Bu kitabın ilk bölümündesin.' : 'Bu kitabın son bölümündesin.', 1500);
      return;
    }
    goToPageByIndex(target);
  }

  function syncTtsButtons(isPlaying) {
    const b1 = $('btnReadPage');
    if (b1) b1.textContent = isPlaying ? '⏹ Durdur' : '🔊 Dinle';
    const b2 = $('btnFsSpeak');
    if (b2) b2.textContent = isPlaying ? '⏹' : '🔊';
  }

  /* ==================== KELİMEYE TIKLAMA & BAĞLAMSAL ANALİZ ==================== */
  function clearReaderSelections() {
    document.querySelectorAll('.word-token.selected, .word-token.sep-partner').forEach((el) => {
      el.classList.remove('selected', 'sep-partner');
    });
    document.querySelectorAll('.sentence-span.active-sentence').forEach((el) => {
      el.classList.remove('active-sentence');
    });
  }

  function highlightSeparablePartner(sentenceId, partnerWord, clickedTokenId) {
    if (!partnerWord || !sentenceId) return;
    const sentEl = document.querySelector(`.sentence-span[data-sentence-id="${sentenceId}"]`);
    if (!sentEl) return;
    const targetLower = partnerWord.trim().toLowerCase();
    const tokens = sentEl.querySelectorAll('.word-token');
    tokens.forEach((tok) => {
      if (tok.dataset.tid !== clickedTokenId && (tok.dataset.word || '').toLowerCase() === targetLower) {
        tok.classList.add('sep-partner');
      }
    });
  }

  function getCachedWordAnalysis(page, sentenceId, word) {
    if (!page || !page.wordCache) return null;
    const wLower = word.toLowerCase();
    return page.wordCache[`${sentenceId}:${wLower}`] || page.wordCache[wLower] || null;
  }

  async function handleWordClick(tokenEl) {
    const page = getActivePage();
    if (!page) return;

    const word = tokenEl.dataset.word;
    const sid = tokenEl.dataset.sid;
    const tid = tokenEl.dataset.tid;
    const sentInfo = state.sentencesMap[sid];
    if (!word || !sentInfo) return;

    clearReaderSelections();
    tokenEl.classList.add('selected');
    const sentSpan = tokenEl.closest('.sentence-span');
    if (sentSpan) sentSpan.classList.add('active-sentence');

    state.activeSentenceId = sid;
    state.activeSentenceText = sentInfo.text;
    state.activeWordText = word;

    switchInspectorTab('word');
    openMobileInspector();

    // 1. Önbellekte (AI / Demo) varsa 0 ms'de göster!
    const cached = getCachedWordAnalysis(page, sid, word);
    if (cached) {
      state.activeWordAnalysis = cached;
      if (cached.isSeparableVerb && cached.separablePartnerWord) {
        highlightSeparablePartner(sid, cached.separablePartnerWord, tid);
      }
      renderWordInspector(cached, sentInfo.text, page);
      return;
    }

    // 2. WortKompass Yerel Almanca Belleği (15.000+ kelime — 0 ms, çevrimdışı!)
    let localHit = null;
    if (LocalDict) {
      try {
        localHit = await LocalDict.lookupWord(word, sentInfo.text);
      } catch (e) {
        console.warn('Yerel sözlük araması:', e);
      }
    }

    const hasApiKey = Boolean(state.settings.apiKey && state.settings.apiKey.trim());

    if (localHit) {
      state.activeWordAnalysis = localHit;
      if (localHit.isSeparableVerb && localHit.separablePartnerWord) {
        highlightSeparablePartner(sid, localHit.separablePartnerWord, tid);
      }
      renderWordInspector(localHit, sentInfo.text, page, {
        isLocalOnly: true,
        aiEnriching: hasApiKey
      });

      if (!hasApiKey) return;
    } else if (!hasApiKey) {
      // Ne yerel bellekte ne de API anahtarı var
      state.activeWordAnalysis = null;
      renderNoApiWordCard(word, sentInfo.text, page);
      return;
    } else {
      renderWordLoading(word, sentInfo.text);
    }

    // 3. Canlı AI Bağlam & Kasus Analizi (yerel sözlük referansıyla güçlendirilmiş!)
    try {
      const result = await AI.analyzeWordInContext(
        state.settings,
        word,
        sentInfo.text,
        sentInfo.paragraphText,
        localHit
      );
      result.source = localHit ? 'hybrid-ai-wk' : 'ai';
      const cacheKey = `${sid}:${word.toLowerCase()}`;
      const updated = Storage.updatePage(page.id, (curr) => {
        curr.wordCache = curr.wordCache || {};
        curr.wordCache[cacheKey] = result;
        return curr;
      });
      if (updated) {
        const idx = state.pages.findIndex((p) => p.id === page.id);
        if (idx >= 0) state.pages[idx] = updated;
      }

      // Kullanıcı hâlâ aynı kelimeye bakıyorsa kartı zenginleştirilmiş bağlamla güncelle
      if (state.activeWordText === word && state.activeSentenceId === sid) {
        state.activeWordAnalysis = result;
        if (result.isSeparableVerb && result.separablePartnerWord) {
          highlightSeparablePartner(sid, result.separablePartnerWord, tid);
        }
        renderWordInspector(result, sentInfo.text, updated || page);
      }
    } catch (err) {
      if (localHit) {
        // AI başarısız olsa bile yerel WortKompass kartını koru!
        renderWordInspector(localHit, sentInfo.text, page, {
          isLocalOnly: true,
          aiEnriching: false
        });
        showToast('Yerel sözlük gösteriliyor (AI bağlam alınamadı: ' + err.message + ')', 3500);
      } else {
        renderWordError(word, sentInfo.text, err.message);
      }
    }
  }

  function renderWordLoading(word, sentence) {
    $('wordInspectorContent').innerHTML = `
      <div class="card">
        <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:12px;">
          <strong style="font-size:20px; font-family:var(--font-serif);">${escapeHtml(word)}</strong>
          <span class="meta-chip">Bağlam analiz ediliyor...</span>
        </div>
        <div class="skeleton" style="height:54px; margin-bottom:10px;"></div>
        <div class="skeleton" style="height:18px; width:75%; margin-bottom:8px;"></div>
        <div class="skeleton" style="height:42px; margin-bottom:10px;"></div>
      </div>
      <div class="sentence-box">
        <div class="info-section-title">Bağlam Cümlesi</div>
        <p class="sentence-quote">„${escapeHtml(sentence)}“</p>
      </div>`;
  }

  function renderWordError(word, sentence, errMsg) {
    $('wordInspectorContent').innerHTML = `
      <div class="card" style="border-color:#DC2626;">
        <h4 style="margin:0 0 8px; color:#DC2626;">Analiz Alınamadı: ${escapeHtml(word)}</h4>
        <p style="font-size:13px; color:var(--text-secondary); margin:0 0 12px;">${escapeHtml(errMsg)}</p>
        <div style="display:flex; gap:8px;">
          <button class="btn btn-sm btn-primary" id="btnRetryWord">↻ Tekrar Dene</button>
          <button class="btn btn-sm btn-secondary" id="btnErrSettings">⚙ API Ayarları</button>
        </div>
      </div>`;
    const retry = $('btnRetryWord');
    if (retry) {
      retry.onclick = () => {
        const sel = document.querySelector('.word-token.selected');
        if (sel) handleWordClick(sel);
      };
    }
    const setBtn = $('btnErrSettings');
    if (setBtn) setBtn.onclick = openSettingsModal;
  }

  function renderNoApiWordCard(word, sentence, page) {
    const cachedSentence = page.sentenceCache && page.sentenceCache[sentence];
    $('wordInspectorContent').innerHTML = `
      <div class="card">
        <div class="word-card-header">
          <div>
            <div class="word-headline">
              <span class="word-lemma">${escapeHtml(word)}</span>
            </div>
            <div class="word-pos-row">
              <span class="meta-chip">Demo Modu</span>
            </div>
          </div>
          <button class="btn btn-icon" id="btnDemoSpeakWord" title="Almanca Telaffuz">🔊</button>
        </div>
        <p style="font-size:13px; line-height:1.55; color:var(--text-secondary); margin:0 0 12px;">
          Bu kelime çevrimdışı demo önbelleğinde yer almıyor. <strong>Ücretsiz Gemini API anahtarı</strong> eklediğinde, kendi yüklediğin kitaplar dahil sayfadaki <em>her kelimenin</em> cümle içindeki bağlamsal anlamını ve gramer kartını anında çıkarabilirsin.
        </p>
        <div style="font-size:12px; color:var(--text-muted); margin-bottom:12px;">
          İpucu: Demo sayfasında altı noktalı işaretli kelimelere (örn. <em>wachte, auf, zog, an, Herbstluft, Drücker, stieg, ein, holte, hervor, Obwohl</em>) tıklayarak tam gramer kartını hemen inceleyebilirsin!
        </div>
        <button class="btn btn-primary" id="btnDemoOpenApi" style="width:100%;">🔑 Ücretsiz Gemini API Anahtarı Ekle</button>
      </div>
      ${renderSentenceBoxHtml(sentence, cachedSentence)}`;

    $('btnDemoSpeakWord').onclick = () => TTS.speak(word, state.settings.ttsRate);
    $('btnDemoOpenApi').onclick = openSettingsModal;
    bindSentenceBoxEvents(sentence, page);
  }

  function renderWordInspector(data, sentence, page, opts = {}) {
    const isSaved = Storage.isWordSaved(data.clickedWord, data.lemma);
    const artClass =
      data.article === 'der'
        ? 'artikel-der'
        : data.article === 'die'
        ? 'artikel-die'
        : data.article === 'das'
        ? 'artikel-das'
        : '';

    const displayHeadword = data.lemma || data.clickedWord;
    const cachedSentence = page && page.sentenceCache && page.sentenceCache[sentence];
    const isLocalSource =
      opts.isLocalOnly ||
      String(data.source || '').startsWith('wortkompass') ||
      data.source === 'book-lexicon';
    const sourceBadgeText = opts.aiEnriching
      ? '📚 Yerel Bellek (0 ms) · ⏳ AI bağlam ekleniyor...'
      : data.source === 'hybrid-ai-wk'
      ? '✨ Hibrit (Yerel Bellek + AI Bağlam)'
      : data.source === 'book-lexicon'
      ? '📖 Kitap Yerleşik Belleği (0 ms)'
      : isLocalSource
      ? '📚 WortKompass Yerel Bellek (0 ms)'
      : '✨ Bağlamsal Analiz';

    $('wordInspectorContent').innerHTML = `
      <div class="card">
        <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:8px;">
          <span class="meta-chip" style="font-size:10.5px; ${
            opts.aiEnriching ? 'background:var(--accent-soft); color:var(--accent-text);' : ''
          }">${escapeHtml(sourceBadgeText)}</span>
        </div>
        <div class="word-card-header">
          <div>
            <div class="word-headline">
              ${data.article ? `<span class="artikel-pill ${artClass}">${escapeHtml(data.article)}</span>` : ''}
              <span class="word-lemma">${escapeHtml(displayHeadword)}</span>
            </div>
            <div class="word-pos-row">
              ${data.partOfSpeech ? `<span class="meta-chip">${escapeHtml(data.partOfSpeech)}</span>` : ''}
              ${data.cefrLevel ? `<span class="cefr-badge cefr-${escapeHtml(data.cefrLevel)}">${escapeHtml(data.cefrLevel)}</span>` : ''}
              ${data.plural && data.plural !== 'null' ? `<span class="meta-chip">Pl: ${escapeHtml(data.plural)}</span>` : ''}
            </div>
          </div>
          <button class="btn btn-icon" id="btnSpeakWord" title="Kelimeyi Dinle">🔊</button>
        </div>

        <div class="meaning-box">
          <div class="meaning-label">${isLocalSource ? 'WortKompass Anlamı' : 'Bu Cümledeki Anlamı'}</div>
          <div class="meaning-main">${escapeHtml(data.contextualMeaningTr)}</div>
          ${
            data.dictionaryMeaningsTr && data.dictionaryMeaningsTr !== data.contextualMeaningTr
              ? `<div class="meaning-dict">Sözlük: ${escapeHtml(data.dictionaryMeaningsTr)}</div>`
              : ''
          }
        </div>

        ${
          data.isSeparableVerb
            ? `<div class="separable-banner">
                <strong>⚡ Ayrılabilen Fiil (Trennbares Verb):</strong>
                ${escapeHtml(data.separableFullVerb || data.lemma)}
                ${
                  data.separablePartnerWord
                    ? `<br><span style="opacity:0.9;">Cümlede <b>„${escapeHtml(data.clickedWord)}“</b> + <b>„${escapeHtml(data.separablePartnerWord)}“</b> parçaları birlikte vurgulanmıştır.</span>`
                    : ''
                }
              </div>`
            : ''
        }

        ${
          data.idiomMatch
            ? `<div class="idiom-banner">
                <strong>💬 Deyim (Redewendung):</strong> ${escapeHtml(data.idiomMatch)}
              </div>`
            : ''
        }

        ${
          data.verbForms
            ? `<div class="info-section">
                <div class="info-section-title">Fiil Çekimleri (Stammformen)</div>
                <div class="verb-forms-pill">${escapeHtml(data.verbForms)}</div>
              </div>`
            : ''
        }

        ${
          data.grammarCaseOrForm || data.grammarExplanationTr
            ? `<div class="info-section">
                <div class="info-section-title">Dilbilgisi & Bağlam Notu ${data.grammarCaseOrForm ? '· ' + escapeHtml(data.grammarCaseOrForm) : ''}</div>
                <p class="info-section-text">${escapeHtml(data.grammarExplanationTr || '')}</p>
              </div>`
            : ''
        }

        ${
          data.nuanceOrTipTr
            ? `<div class="info-section" style="background:var(--bg-card); padding:9px 11px; border-radius:9px; border:1px dashed var(--border-strong);">
                <div class="info-section-title">💡 Öğrenme İpucu</div>
                <p class="info-section-text">${escapeHtml(data.nuanceOrTipTr)}</p>
              </div>`
            : ''
        }

        <div class="card-actions">
          <button id="btnSaveToVocab" class="btn btn-sm ${isSaved ? 'btn-secondary' : 'btn-primary'}" style="flex:1;">
            ${isSaved ? '✓ Defterde Kayıtlı (Güncelle)' : '＋ Kelime Defterine Kaydet'}
          </button>
        </div>
      </div>

      ${renderSentenceBoxHtml(sentence, cachedSentence)}`;

    $('btnSpeakWord').onclick = () => {
      const speakTarget = data.article ? `${data.article} ${displayHeadword}` : displayHeadword;
      TTS.speak(speakTarget, state.settings.ttsRate);
    };

    $('btnSaveToVocab').onclick = () => {
      Storage.upsertVocab(
        Object.assign({}, data, {
          exampleSentence: sentence,
          bookTitle: page ? page.title : ''
        })
      );
      state.vocab = Storage.loadVocab();
      renderVocabTab();
      updateSavedMarksInReader();
      $('btnSaveToVocab').textContent = '✓ Defterde Kayıtlı';
      $('btnSaveToVocab').className = 'btn btn-sm btn-secondary';
      showToast(`"${displayHeadword}" kelime defterine kaydedildi!`);
    };

    bindSentenceBoxEvents(sentence, page);
  }

  function renderSentenceBoxHtml(sentence, cachedSentence) {
    return `
      <div class="sentence-box">
        <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:6px;">
          <span class="info-section-title" style="margin:0;">Cümle Bağlamı</span>
          <button id="btnSpeakSentence" class="btn btn-sm btn-ghost">🔊 Cümleyi Dinle</button>
        </div>
        <p class="sentence-quote">„${escapeHtml(sentence)}“</p>
        <div id="sentenceAnalysisArea">
          ${
            cachedSentence
              ? renderSentenceAnalysisResultHtml(cachedSentence)
              : `<button id="btnAnalyzeSentence" class="btn btn-sm btn-secondary" style="width:100%;">✨ Cümlenin Tam Çevirisi & Yapısını Çözümle</button>`
          }
        </div>
      </div>`;
  }

  function renderSentenceAnalysisResultHtml(res) {
    return `
      <div style="background:var(--bg-card); border-radius:9px; padding:10px 12px; border:1px solid var(--border-color);">
        <div class="info-section-title">Doğal Türkçe Çeviri</div>
        <div style="font-size:13.5px; font-weight:600; margin-bottom:8px; line-height:1.5;">${escapeHtml(res.naturalTranslationTr)}</div>
        ${
          res.literalStructureTr
            ? `<div class="info-section-title">Öge Dizilimi</div>
               <div style="font-size:12px; color:var(--text-secondary); margin-bottom:6px; line-height:1.5;">${escapeHtml(res.literalStructureTr)}</div>`
            : ''
        }
        ${
          res.grammarBreakdown && res.grammarBreakdown.length
            ? `<div class="info-section-title" style="margin-top:6px;">Yapısal Notlar</div>
               <ul class="grammar-bullet-list">${res.grammarBreakdown.map((b) => `<li>${escapeHtml(b)}</li>`).join('')}</ul>`
            : ''
        }
      </div>`;
  }

  function bindSentenceBoxEvents(sentence, page) {
    const speakBtn = $('btnSpeakSentence');
    if (speakBtn) {
      speakBtn.onclick = () => TTS.speak(sentence, state.settings.ttsRate);
    }
    const analyzeBtn = $('btnAnalyzeSentence');
    if (analyzeBtn) {
      analyzeBtn.onclick = async () => {
        if (!state.settings.apiKey || !state.settings.apiKey.trim()) {
          showToast('Cümle çözümleme için Ayarlar’dan ücretsiz Gemini API anahtarı ekleyin.');
          openSettingsModal();
          return;
        }
        analyzeBtn.disabled = true;
        analyzeBtn.textContent = '⏳ Cümle çözümleniyor...';
        try {
          const sentInfo = state.sentencesMap[state.activeSentenceId];
          const res = await AI.analyzeSentence(
            state.settings,
            sentence,
            sentInfo ? sentInfo.paragraphText : sentence
          );
          const updated = Storage.updatePage(page.id, (curr) => {
            curr.sentenceCache = curr.sentenceCache || {};
            curr.sentenceCache[sentence] = res;
            return curr;
          });
          if (updated) {
            const idx = state.pages.findIndex((p) => p.id === page.id);
            if (idx >= 0) state.pages[idx] = updated;
          }
          const area = $('sentenceAnalysisArea');
          if (area) area.innerHTML = renderSentenceAnalysisResultHtml(res);
        } catch (err) {
          analyzeBtn.disabled = false;
          analyzeBtn.textContent = '↻ Tekrar Dene';
          showToast('Hata: ' + err.message, 4000);
        }
      };
    }
  }

  function updateSavedMarksInReader() {
    const savedSet = new Set();
    state.vocab.forEach((v) => {
      if (v.word) savedSet.add(v.word.toLowerCase());
      if (v.lemma) savedSet.add(v.lemma.toLowerCase());
    });
    document.querySelectorAll('.word-token').forEach((el) => {
      const w = (el.dataset.word || '').toLowerCase();
      el.classList.toggle('is-saved', savedSet.has(w));
    });
  }

  /* ==================== SAYFA CEFR & METİN ANALİZİ SEKMESİ ==================== */
  function renderAnalysisTab() {
    const page = getActivePage();
    const container = $('analysisInspectorContent');
    if (!page) {
      container.innerHTML = '';
      return;
    }

    const a = page.pageAnalysis;
    if (!a) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">📊</div>
          <h4>Sayfa Analizi Hazır Değil</h4>
          <p style="margin-bottom:14px;">Bu sayfanın CEFR zorluk seviyesini, ayrılabilen fiillerini, deyimlerini ve kilit kelimelerini çıkarmak için analizi başlat.</p>
          <button id="btnTriggerAnalysisInside" class="btn btn-primary">✨ Sayfayı Analiz Et</button>
        </div>`;
      const btn = $('btnTriggerAnalysisInside');
      if (btn) btn.onclick = runCurrentPageAnalysis;
      return;
    }

    const localStats = LocalDict && page.rawText
      ? LocalDict.analyzePageLocally(page.rawText, state.settings.userLevel)
      : null;
    const breakdown = (a && a.wordBreakdown) || (localStats && localStats.wordBreakdown) || null;
    const score = Math.max(5, Math.min(100, Number(a.cefrScore) || 50));
    container.innerHTML = `
      <div class="card">
        <div class="cefr-hero">
          <div class="cefr-circle cefr-${escapeHtml(a.cefrLevel)}">${escapeHtml(a.cefrLevel)}</div>
          <div class="cefr-bar-wrap">
            <div style="display:flex; justify-content:space-between; font-size:12px; font-weight:700;">
              <span>Metin Zorluk Düzeyi ${a.isLocalEstimate ? '(Yerel)' : '(AI)'}</span>
              <span>${score}/100</span>
            </div>
            <div class="cefr-meter"><div class="cefr-meter-fill" style="width:${score}%;"></div></div>
            <div style="font-size:11.5px; color:var(--text-muted); margin-top:4px;">Hedef seviyen: ${escapeHtml(state.settings.userLevel)}</div>
          </div>
        </div>
        ${
          breakdown
            ? `<div style="display:grid; grid-template-columns:repeat(5,1fr); gap:5px; margin-bottom:12px; text-align:center;">
                <div style="background:var(--bg-card); border:1px solid var(--border-color); border-radius:8px; padding:5px 2px;">
                  <div class="cefr-badge cefr-A1" style="margin-bottom:2px;">A1</div>
                  <div style="font-size:12px; font-weight:700;">%${breakdown.A1}</div>
                </div>
                <div style="background:var(--bg-card); border:1px solid var(--border-color); border-radius:8px; padding:5px 2px;">
                  <div class="cefr-badge cefr-A2" style="margin-bottom:2px;">A2</div>
                  <div style="font-size:12px; font-weight:700;">%${breakdown.A2}</div>
                </div>
                <div style="background:var(--bg-card); border:1px solid var(--border-color); border-radius:8px; padding:5px 2px;">
                  <div class="cefr-badge cefr-B1" style="margin-bottom:2px;">B1</div>
                  <div style="font-size:12px; font-weight:700;">%${breakdown.B1}</div>
                </div>
                <div style="background:var(--bg-card); border:1px solid var(--border-color); border-radius:8px; padding:5px 2px;">
                  <div class="cefr-badge cefr-B2" style="margin-bottom:2px;">B2</div>
                  <div style="font-size:12px; font-weight:700;">%${breakdown.B2}</div>
                </div>
                <div style="background:var(--bg-card); border:1px solid var(--border-color); border-radius:8px; padding:5px 2px;">
                  <div class="cefr-badge cefr-C1" style="margin-bottom:2px;">C1+</div>
                  <div style="font-size:12px; font-weight:700;">%${breakdown.C1}</div>
                </div>
              </div>`
            : ''
        }
        <p class="info-section-text" style="margin-bottom:10px;">${escapeHtml(a.difficultySummary || '')}</p>
        ${
          a.summaryTr
            ? `<div style="background:var(--bg-card); padding:10px 12px; border-radius:9px; border:1px solid var(--border-color);">
                <div class="info-section-title">Sayfa Özeti</div>
                <p class="info-section-text">${escapeHtml(a.summaryTr)}</p>
              </div>`
            : ''
        }
      </div>

      ${
        a.grammarFeatures && a.grammarFeatures.length
          ? `<div class="card">
              <div class="info-section-title">Bu Sayfadaki Dilbilgisi Yapıları</div>
              <ul class="grammar-bullet-list">${a.grammarFeatures.map((g) => `<li>${escapeHtml(g)}</li>`).join('')}</ul>
            </div>`
          : ''
      }

      ${
        a.separableVerbs && a.separableVerbs.length
          ? `<div class="card">
              <div class="info-section-title">⚡ Ayrılabilen Fiiller (${a.separableVerbs.length})</div>
              ${a.separableVerbs
                .map(
                  (sv) => `
                  <div style="padding:7px 0; border-bottom:1px solid var(--border-color); font-size:12.5px;">
                    <div style="display:flex; justify-content:space-between; gap:8px;">
                      <strong style="color:var(--accent-text);">${escapeHtml(sv.verbInfinitive)}</strong>
                      <span>${escapeHtml(sv.meaningTr)}</span>
                    </div>
                    <div style="font-size:11.5px; color:var(--text-muted); margin-top:2px;">
                      Parçalar: <code>${escapeHtml((sv.parts || []).join(' ... '))}</code>
                    </div>
                  </div>`
                )
                .join('')}
            </div>`
          : ''
      }

      ${
        a.idioms && a.idioms.length
          ? `<div class="card">
              <div class="info-section-title">💬 Deyimler & Kalıplar (Redewendungen)</div>
              ${a.idioms
                .map(
                  (id) => `
                  <div style="padding:7px 0; border-bottom:1px solid var(--border-color); font-size:12.5px;">
                    <div style="font-weight:700; color:#7E22CE;">„${escapeHtml(id.phrase)}“</div>
                    <div style="margin-top:2px;"><strong>Anlamı:</strong> ${escapeHtml(id.contextualTr)}</div>
                    ${id.literalTr ? `<div style="font-size:11.5px; color:var(--text-muted);">Kelimesi kelimesine: ${escapeHtml(id.literalTr)}</div>` : ''}
                    ${id.note ? `<div style="font-size:11.5px; color:var(--text-secondary); margin-top:2px;">${escapeHtml(id.note)}</div>` : ''}
                  </div>`
                )
                .join('')}
            </div>`
          : ''
      }

      ${
        a.keyVocabulary && a.keyVocabulary.length
          ? `<div class="card">
              <div class="info-section-title">🎯 Sayfanın Kilit Kelimeleri</div>
              ${a.keyVocabulary
                .map((kv) => {
                  const artClass = kv.article ? `artikel-${kv.article}` : '';
                  return `
                    <div class="key-vocab-item" data-jump-word="${escapeHtml(kv.word || kv.lemma)}">
                      <div>
                        ${kv.article ? `<span class="artikel-pill ${artClass}" style="font-size:11px; padding:1px 6px;">${escapeHtml(kv.article)}</span> ` : ''}
                        <strong style="font-size:13.5px;">${escapeHtml(kv.lemma || kv.word)}</strong>
                        <div style="font-size:12px; color:var(--text-secondary);">${escapeHtml(kv.meaningTr)}</div>
                      </div>
                      ${kv.cefr ? `<span class="cefr-badge cefr-${escapeHtml(kv.cefr)}">${escapeHtml(kv.cefr)}</span>` : ''}
                    </div>`;
                })
                .join('')}
            </div>`
          : ''
      }

      <button id="btnReRunPageAnalysis" class="btn btn-sm btn-secondary" style="width:100%;">↻ Seviye Analizini Yenile</button>`;

    container.querySelectorAll('[data-jump-word]').forEach((el) => {
      el.onclick = () => {
        const target = (el.dataset.jumpWord || '').toLowerCase();
        const token = Array.from(document.querySelectorAll('.word-token')).find((t) => {
          const w = (t.dataset.word || '').toLowerCase();
          return w === target || w.includes(target.slice(0, Math.max(4, target.length - 2)));
        });
        if (token) {
          token.scrollIntoView({ behavior: 'smooth', block: 'center' });
          handleWordClick(token);
        } else {
          TTS.speak(el.dataset.jumpWord, state.settings.ttsRate);
        }
      };
    });

    const rerun = $('btnReRunPageAnalysis');
    if (rerun) rerun.onclick = runCurrentPageAnalysis;
  }

  async function runCurrentPageAnalysis() {
    const page = getActivePage();
    if (!page) return;

    const localEval = LocalDict
      ? LocalDict.analyzePageLocally(page.rawText, state.settings.userLevel)
      : null;

    if (!state.settings.apiKey || !state.settings.apiKey.trim()) {
      if (localEval) {
        const updated = Storage.updatePage(page.id, { pageAnalysis: localEval });
        if (updated) {
          const idx = state.pages.findIndex((p) => p.id === page.id);
          if (idx >= 0) state.pages[idx] = updated;
        }
        switchInspectorTab('analysis');
        openMobileInspector();
        renderSidebar();
        renderReader();
        showToast(`WortKompass yerel analizi tamamlandı: CEFR ${localEval.cefrLevel} (0 ms)`);
        return;
      }
      showToast('Derin sayfa analizi için Ayarlar’dan ücretsiz Gemini API anahtarı ekleyin.');
      openSettingsModal();
      return;
    }

    switchInspectorTab('analysis');
    openMobileInspector();
    $('analysisInspectorContent').innerHTML = `
      <div class="card">
        <div style="font-weight:700; margin-bottom:10px;">📊 Sayfa seviyesi ve dilbilgisi analiz ediliyor...</div>
        <div class="skeleton" style="height:64px; margin-bottom:10px;"></div>
        <div class="skeleton" style="height:90px; margin-bottom:10px;"></div>
        <div class="skeleton" style="height:70px;"></div>
      </div>`;

    try {
      const analysis = await AI.analyzePage(state.settings, page.rawText);
      if (localEval && localEval.wordBreakdown) {
        analysis.wordBreakdown = localEval.wordBreakdown;
      }
      const updated = Storage.updatePage(page.id, { pageAnalysis: analysis });
      if (updated) {
        const idx = state.pages.findIndex((p) => p.id === page.id);
        if (idx >= 0) state.pages[idx] = updated;
      }
      renderSidebar();
      renderReader();
      showToast(`Analiz tamamlandı: CEFR ${analysis.cefrLevel}`);
    } catch (err) {
      if (localEval) {
        const updated = Storage.updatePage(page.id, { pageAnalysis: localEval });
        if (updated) {
          const idx = state.pages.findIndex((p) => p.id === page.id);
          if (idx >= 0) state.pages[idx] = updated;
        }
        renderSidebar();
        renderReader();
      }
      showToast('AI analiz hatası (yerel CEFR gösteriliyor): ' + err.message, 4500);
    }
  }

  /* ==================== KELİME DEFTERİ & ANKİ ==================== */
  function getFilteredVocab() {
    const q = state.vocabQuery.trim().toLowerCase();
    return state.vocab.filter((v) => {
      if (state.vocabFilter === 'der' && v.article !== 'der') return false;
      if (state.vocabFilter === 'die' && v.article !== 'die') return false;
      if (state.vocabFilter === 'das' && v.article !== 'das') return false;
      if (state.vocabFilter === 'verb' && !(v.partOfSpeech || '').toLowerCase().includes('verb')) return false;
      if (state.vocabFilter === 'new' && v.mastery === 'known') return false;
      if (q) {
        const hay = `${v.lemma} ${v.word} ${v.contextualMeaningTr} ${v.dictionaryMeaningsTr}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function renderVocabTab() {
    $('vocabCount').textContent = state.vocab.length;
    const list = getFilteredVocab();
    const container = $('vocabList');

    if (!list.length) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-state-icon">📓</div>
          <h4>${state.vocab.length ? 'Eşleşen kelime yok' : 'Kelime defterin henüz boş'}</h4>
          <p>${
            state.vocab.length
              ? 'Arama veya filtreyi temizlemeyi dene.'
              : 'Kitap okurken tıkladığın kelimeleri tek dokunuşla buraya kaydedip kart çalışabilir veya Anki’ye aktarabilirsin.'
          }</p>
        </div>`;
      return;
    }

    container.innerHTML = list
      .map((v) => {
        const artClass = v.article ? `artikel-${v.article}` : '';
        const masteryLabel = v.mastery === 'known' ? '✓ Öğrenildi' : '● Çalışılıyor';
        return `
          <div class="vocab-item">
            <div class="vocab-item-head">
              <div class="vocab-item-word">
                ${v.article ? `<span class="artikel-pill ${artClass}" style="font-size:11px; padding:1px 6px;">${escapeHtml(v.article)}</span>` : ''}
                <span>${escapeHtml(v.lemma || v.word)}</span>
                ${v.cefrLevel ? `<span class="cefr-badge cefr-${escapeHtml(v.cefrLevel)}">${escapeHtml(v.cefrLevel)}</span>` : ''}
              </div>
              <div style="display:flex; gap:2px;">
                <button class="btn btn-icon" data-vocab-speak="${escapeHtml((v.article ? v.article + ' ' : '') + (v.lemma || v.word))}" title="Dinle">🔊</button>
                <button class="btn btn-icon" data-vocab-del="${escapeHtml(v.id)}" title="Sil">✕</button>
              </div>
            </div>
            <div class="vocab-item-meaning">${escapeHtml(v.contextualMeaningTr || v.dictionaryMeaningsTr)}</div>
            ${v.verbForms ? `<div style="font-size:11.5px; color:var(--text-secondary); margin-bottom:4px;"><code>${escapeHtml(v.verbForms)}</code></div>` : ''}
            ${v.exampleSentence ? `<div class="vocab-item-sentence">„${escapeHtml(v.exampleSentence)}“</div>` : ''}
            <div class="vocab-item-foot">
              <span style="font-size:11px; color:var(--text-muted);">${escapeHtml(v.bookTitle || '')}</span>
              <button class="btn btn-sm btn-ghost" data-vocab-toggle="${escapeHtml(v.id)}" style="font-size:11.5px;">${masteryLabel}</button>
            </div>
          </div>`;
      })
      .join('');

    container.querySelectorAll('[data-vocab-speak]').forEach((b) => {
      b.onclick = () => TTS.speak(b.dataset.vocabSpeak, state.settings.ttsRate);
    });
    container.querySelectorAll('[data-vocab-del]').forEach((b) => {
      b.onclick = () => {
        state.vocab = Storage.removeVocab(b.dataset.vocabDel);
        renderVocabTab();
        updateSavedMarksInReader();
      };
    });
    container.querySelectorAll('[data-vocab-toggle]').forEach((b) => {
      b.onclick = () => {
        const item = state.vocab.find((x) => x.id === b.dataset.vocabToggle);
        if (!item) return;
        const next = item.mastery === 'known' ? 'new' : 'known';
        state.vocab = Storage.updateVocabMastery(item.id, next);
        renderVocabTab();
      };
    });
  }

  function downloadFile(content, fileName, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  /* ==================== FLASHCARD MODALI ==================== */
  function openFlashcards() {
    const deck = getFilteredVocab();
    if (!deck.length) {
      showToast('Kart çalışmak için önce kelime defterine birkaç kelime kaydet.');
      return;
    }
    state.flashDeck = deck.slice();
    state.flashIndex = 0;
    renderCurrentFlashcard();
    openModalById('modalFlashcards');
  }

  function renderCurrentFlashcard() {
    const card = state.flashDeck[state.flashIndex];
    if (!card) return;
    $('flashcardEl').classList.remove('flipped');
    $('flashProgress').textContent = `Kart ${state.flashIndex + 1} / ${state.flashDeck.length}`;

    const artClass = card.article ? `artikel-${card.article}` : '';
    $('flashFront').innerHTML = `
      ${card.cefrLevel ? `<span class="cefr-badge cefr-${escapeHtml(card.cefrLevel)}" style="margin-bottom:10px;">${escapeHtml(card.cefrLevel)}</span>` : ''}
      <div style="display:flex; align-items:center; gap:8px; justify-content:center; flex-wrap:wrap;">
        ${card.article ? `<span class="artikel-pill ${artClass}" style="font-size:18px; padding:3px 10px;">${escapeHtml(card.article)}</span>` : ''}
        <span style="font-family:var(--font-serif); font-size:28px; font-weight:700;">${escapeHtml(card.lemma || card.word)}</span>
      </div>
      ${card.exampleSentence ? `<p style="font-family:var(--font-serif); font-style:italic; font-size:14px; color:var(--text-secondary); margin:16px 0 0; line-height:1.5;">„${escapeHtml(card.exampleSentence)}“</p>` : ''}`;

    $('flashBack').innerHTML = `
      <div style="font-size:11px; text-transform:uppercase; letter-spacing:0.06em; color:var(--text-muted); margin-bottom:6px;">Bağlamsal Anlam</div>
      <div style="font-size:22px; font-weight:700; margin-bottom:8px;">${escapeHtml(card.contextualMeaningTr || card.dictionaryMeaningsTr)}</div>
      ${card.verbForms ? `<div class="verb-forms-pill" style="margin-bottom:8px;">${escapeHtml(card.verbForms)}</div>` : ''}
      ${card.grammarExplanationTr ? `<p style="font-size:13px; color:var(--text-secondary); margin:6px 0 0; line-height:1.5;">${escapeHtml(card.grammarExplanationTr)}</p>` : ''}`;
  }

  function nextFlashcard(markKnown) {
    const card = state.flashDeck[state.flashIndex];
    if (card) {
      state.vocab = Storage.updateVocabMastery(card.id, markKnown ? 'known' : 'learning');
      renderVocabTab();
    }
    if (state.flashIndex + 1 < state.flashDeck.length) {
      state.flashIndex++;
      renderCurrentFlashcard();
    } else {
      closeModalById('modalFlashcards');
      showToast('🎉 Tüm kartları tamamladın!');
    }
  }

  /* ==================== SAYFA / PDF / FOTOĞRAF YÜKLEME MODALI ==================== */
  function openUploadModal() {
    $('inputBookTitle').value = '';
    $('inputBookPage').value = '';
    $('inputExtractedText').value = '';
    $('pdfPreviewBox').classList.add('hidden');
    $('photoPreviewBox').classList.add('hidden');
    state.photoPrepared = null;
    PDF.resetPdf();
    setUploadSource('pdf');
    openModalById('modalUpload');
  }

  function setUploadSource(src) {
    state.uploadSource = src;
    document.querySelectorAll('.source-tab').forEach((t) => {
      t.classList.toggle('active', t.dataset.source === src);
    });
    $('sourcePdfPanel').classList.toggle('hidden', src !== 'pdf');
    $('sourcePhotoPanel').classList.toggle('hidden', src !== 'photo');
  }

  async function handlePdfSelected(file) {
    if (!file) return;
    try {
      showToast('PDF hazırlanıyor...');
      const info = await PDF.openPdfFile(file);
      state.pdfCurrentPage = 1;
      $('pdfTotalPages').textContent = info.numPages;
      $('inputPdfPageNum').value = 1;
      $('inputPdfPageNum').max = info.numPages;
      if (!$('inputBookTitle').value.trim()) {
        $('inputBookTitle').value = info.fileName;
      }
      $('inputBookPage').value = `Sayfa 1 / ${info.numPages}`;
      $('pdfPreviewBox').classList.remove('hidden');
      await renderPdfPreview(1);
    } catch (err) {
      showToast('PDF önizleme yüklenemedi: ' + err.message, 4500);
      // Yedek yol: Gemini doğrudan PDF OCR
      if (state.settings.provider === 'gemini' && state.settings.apiKey) {
        try {
          showToast('Gemini doğrudan PDF okumayı deniyor...');
          const b64 = await PDF.fileToBase64(file);
          const text = await AI.extractTextFromPdfDirect(state.settings, b64, 1);
          $('inputExtractedText').value = text;
          if (!$('inputBookTitle').value.trim()) $('inputBookTitle').value = file.name.replace(/\.pdf$/i, '');
          showToast('PDF metni Gemini ile çıkarıldı!');
        } catch (e2) {
          showToast('Doğrudan PDF okuma hatası: ' + e2.message, 4500);
        }
      }
    }
  }

  async function renderPdfPreview(pageNum) {
    const total = PDF.getPageCount();
    if (!total) return;
    const safe = Math.max(1, Math.min(total, Number(pageNum) || 1));
    state.pdfCurrentPage = safe;
    $('inputPdfPageNum').value = safe;
    $('inputBookPage').value = `Sayfa ${safe} / ${total}`;
    await PDF.renderPageToCanvas(safe, $('pdfPreviewCanvas'), 1.25);
  }

  async function handlePhotoSelected(file) {
    if (!file) return;
    try {
      const prepared = await PDF.preparePhotoForOCR(file);
      state.photoPrepared = prepared;
      $('photoPreviewImg').src = prepared.dataUrl;
      $('photoPreviewBox').classList.remove('hidden');
      if (!$('inputBookTitle').value.trim()) {
        $('inputBookTitle').value = file.name.replace(/\.[^.]+$/, '') || 'Kitap Sayfası';
      }
    } catch (err) {
      showToast('Fotoğraf işlenemedi: ' + err.message, 4000);
    }
  }

  /* ==================== AYARLAR MODALI ==================== */
  function populateModelSelect(provider, currentModel) {
    const sel = $('setModel');
    const opts = MODEL_OPTIONS[provider] || MODEL_OPTIONS.gemini;
    sel.innerHTML = opts.map((o) => `<option value="${o.value}">${o.label}</option>`).join('');
    if (opts.some((o) => o.value === currentModel)) {
      sel.value = currentModel;
    } else {
      sel.value = opts[0].value;
    }
  }

  function openSettingsModal() {
    const s = state.settings;
    $('setProvider').value = s.provider || 'gemini';
    populateModelSelect(s.provider || 'gemini', s.model);
    $('setApiKey').value = s.apiKey || '';
    $('setUserLevel').value = s.userLevel || 'B1';
    $('setTtsRate').value = s.ttsRate || 0.9;
    $('ttsRateVal').textContent = (s.ttsRate || 0.9) + 'x';
    openModalById('modalSettings');
  }

  /* ==================== NAVİGASYON, GERİ TUŞU & TAM EKRAN ==================== */
  const uiOverlayStack = [];
  let ignorePopCount = 0;

  function pushOverlayState(tag) {
    if (uiOverlayStack[uiOverlayStack.length - 1] === tag) return;
    uiOverlayStack.push(tag);
    try {
      history.pushState({ lkOverlay: tag }, '');
    } catch {}
  }

  function popOverlayState(tag) {
    const idx = uiOverlayStack.lastIndexOf(tag);
    if (idx === -1) return;
    uiOverlayStack.splice(idx, 1);
    if (idx === uiOverlayStack.length) {
      ignorePopCount++;
      try {
        history.back();
      } catch {
        ignorePopCount = Math.max(0, ignorePopCount - 1);
      }
    }
  }

  function syncBackdrop() {
    const inspectorOpen = $('inspector').classList.contains('mobile-open');
    const sidebarOpen = $('sidebar').classList.contains('mobile-open');
    const toolsOpen = !$('readerToolsDrawer').classList.contains('hidden');
    const needBackdrop = inspectorOpen || sidebarOpen || (toolsOpen && window.innerWidth <= 1080);
    $('mobileBackdrop').classList.toggle('hidden', !needBackdrop);
  }

  function setActiveMobileNav(view) {
    document.querySelectorAll('[data-mobile-view]').forEach((b) => {
      b.classList.toggle('active', b.dataset.mobileView === view);
    });
  }

  function openModalById(id) {
    closeToolsDrawer();
    const el = $(id);
    if (!el || !el.classList.contains('hidden')) return;
    el.classList.remove('hidden');
    pushOverlayState('modal:' + id);
  }

  function closeModalById(id, fromPopstate = false) {
    const el = $(id);
    if (!el || el.classList.contains('hidden')) return;
    el.classList.add('hidden');
    if (!fromPopstate) popOverlayState('modal:' + id);
  }

  function switchInspectorTab(tab) {
    state.activeTab = tab;
    document.querySelectorAll('.inspector-tab').forEach((b) => {
      b.classList.toggle('active', b.dataset.tab === tab);
    });
    $('tabWord').classList.toggle('hidden', tab !== 'word');
    $('tabAnalysis').classList.toggle('hidden', tab !== 'analysis');
    $('tabVocab').classList.toggle('hidden', tab !== 'vocab');
  }

  function openMobileInspector() {
    const isFullscreen = document.body.classList.contains('fullscreen-reading');
    const hint = $('readerHint');
    if (hint) hint.classList.add('hidden');
    if (window.innerWidth <= 1080 || isFullscreen) {
      closeToolsDrawer();
      $('sidebar').classList.remove('mobile-open');
      const wasOpen = $('inspector').classList.contains('mobile-open');
      $('inspector').classList.add('mobile-open');
      syncBackdrop();
      if (!wasOpen) pushOverlayState('inspector');
    }
  }

  function closeMobileInspector(fromPopstate = false) {
    const wasOpen = $('inspector').classList.contains('mobile-open');
    if (!wasOpen) return;
    $('inspector').classList.remove('mobile-open');
    clearReaderSelections();
    syncBackdrop();
    setActiveMobileNav('reader');
    if (!fromPopstate) popOverlayState('inspector');
  }

  function openMobileSidebar() {
    if (window.innerWidth <= 1080) {
      closeToolsDrawer();
      $('inspector').classList.remove('mobile-open');
      const wasOpen = $('sidebar').classList.contains('mobile-open');
      $('sidebar').classList.add('mobile-open');
      syncBackdrop();
      setActiveMobileNav('library');
      scrollActivePageIntoSidebarView();
      if (!wasOpen) pushOverlayState('sidebar');
    }
  }

  function closeMobileSidebar(fromPopstate = false) {
    const wasOpen = $('sidebar').classList.contains('mobile-open');
    if (!wasOpen) return;
    $('sidebar').classList.remove('mobile-open');
    syncBackdrop();
    setActiveMobileNav('reader');
    if (!fromPopstate) popOverlayState('sidebar');
  }

  function toggleToolsDrawer() {
    const drawer = $('readerToolsDrawer');
    if (drawer.classList.contains('hidden')) {
      drawer.classList.remove('hidden');
      syncBackdrop();
      pushOverlayState('tools');
    } else {
      closeToolsDrawer();
    }
  }

  function closeToolsDrawer(fromPopstate = false) {
    const drawer = $('readerToolsDrawer');
    if (!drawer || drawer.classList.contains('hidden')) return;
    drawer.classList.add('hidden');
    syncBackdrop();
    if (!fromPopstate) popOverlayState('tools');
  }

  function closeMobileOverlays() {
    closeToolsDrawer();
    closeMobileInspector();
    closeMobileSidebar();
  }

  function enterFullscreenReading() {
    closeToolsDrawer();
    closeMobileSidebar();
    closeMobileInspector();
    if (document.body.classList.contains('fullscreen-reading')) return;
    document.body.classList.add('fullscreen-reading');
    $('fsFloatingBar').classList.remove('hidden');
    pushOverlayState('fullscreen');
    if (document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(() => {});
    }
  }

  function exitFullscreenReading(fromPopstate = false) {
    if (!document.body.classList.contains('fullscreen-reading')) return;
    document.body.classList.remove('fullscreen-reading');
    $('fsFloatingBar').classList.add('hidden');
    if ($('inspector').classList.contains('mobile-open')) {
      $('inspector').classList.remove('mobile-open');
      syncBackdrop();
    }
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
    if (!fromPopstate) popOverlayState('fullscreen');
  }

  function setupBackButtonHandler() {
    window.addEventListener('popstate', () => {
      if (ignorePopCount > 0) {
        ignorePopCount--;
        return;
      }
      const top = uiOverlayStack.pop();
      if (!top) return;
      if (top.startsWith('modal:')) {
        closeModalById(top.slice(6), true);
      } else if (top === 'tools') {
        closeToolsDrawer(true);
      } else if (top === 'inspector') {
        closeMobileInspector(true);
      } else if (top === 'sidebar') {
        closeMobileSidebar(true);
      } else if (top === 'fullscreen') {
        exitFullscreenReading(true);
      }
    });
  }

  function setupSwipeNavigation() {
    const stage = $('readerStage');
    if (!stage) return;
    let startX = 0;
    let startY = 0;
    let startTime = 0;

    stage.addEventListener(
      'touchstart',
      (e) => {
        if (e.touches.length !== 1) return;
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
        startTime = Date.now();
      },
      { passive: true }
    );

    stage.addEventListener(
      'touchend',
      (e) => {
        if (!startTime || e.changedTouches.length !== 1) return;
        const dt = Date.now() - startTime;
        startTime = 0;
        if (dt > 650) return;

        // Açık panel veya modal varken sayfa çevirme
        const anyModal = document.querySelector('.modal-backdrop:not(.hidden)');
        if (
          anyModal ||
          $('inspector').classList.contains('mobile-open') ||
          $('sidebar').classList.contains('mobile-open') ||
          !$('readerToolsDrawer').classList.contains('hidden')
        ) {
          return;
        }

        const dx = e.changedTouches[0].clientX - startX;
        const dy = e.changedTouches[0].clientY - startY;
        if (Math.abs(dx) > 72 && Math.abs(dx) > Math.abs(dy) * 1.9) {
          if (dx < 0) goToPageByDelta(1); // sola kaydır → sonraki sayfa
          else goToPageByDelta(-1); // sağa kaydır → önceki sayfa
        }
      },
      { passive: true }
    );
  }

  /* ==================== OLAY BAĞLANTILARI ==================== */
  function bindEvents() {
    // Sidebar toggle
    $('btnToggleSidebar').onclick = () => {
      if (window.innerWidth <= 1080) {
        if ($('sidebar').classList.contains('mobile-open')) closeMobileSidebar();
        else openMobileSidebar();
      } else {
        $('workspace').classList.toggle('sidebar-collapsed');
      }
    };

    if ($('btnCloseSidebar')) $('btnCloseSidebar').onclick = () => closeMobileSidebar();
    if ($('btnCloseInspector')) $('btnCloseInspector').onclick = () => closeMobileInspector();
    if ($('mobileBackdrop')) {
      $('mobileBackdrop').onclick = () => {
        if (!$('readerToolsDrawer').classList.contains('hidden')) closeToolsDrawer();
        if ($('inspector').classList.contains('mobile-open')) closeMobileInspector();
        if ($('sidebar').classList.contains('mobile-open')) closeMobileSidebar();
      };
    }

    // Okuma Araçları (Aa) çekmecesi
    $('btnToggleReaderTools').onclick = toggleToolsDrawer;
    if ($('btnCloseTools')) $('btnCloseTools').onclick = () => closeToolsDrawer();

    // Tam Ekran Okuma Modu
    $('btnFullscreen').onclick = () => {
      if (document.body.classList.contains('fullscreen-reading')) exitFullscreenReading();
      else enterFullscreenReading();
    };
    $('btnFsExit').onclick = () => exitFullscreenReading();
    $('btnFsPrev').onclick = () => goToPageByDelta(-1);
    $('btnFsNext').onclick = () => goToPageByDelta(1);
    $('btnFsSpeak').onclick = () => $('btnReadPage').click();

    // Sayfa geçiş butonları & sayfa seçici
    $('btnPrevPage').onclick = () => goToPageByDelta(-1);
    $('btnNextPage').onclick = () => goToPageByDelta(1);
    $('btnPagePicker').onclick = () => {
      if (window.innerWidth <= 1080) {
        openMobileSidebar();
      } else {
        $('workspace').classList.remove('sidebar-collapsed');
        scrollActivePageIntoSidebarView();
      }
    };

    // İpucu çubuğunu gizle
    if ($('btnDismissHint')) {
      $('btnDismissHint').onclick = () => $('readerHint').classList.add('hidden');
    }

    // Yeni sayfa butonları
    $('btnNewPage').onclick = openUploadModal;
    $('btnSidebarAdd').onclick = openUploadModal;

    // Ayarlar
    $('btnOpenSettings').onclick = openSettingsModal;
    $('btnApiStatus').onclick = openSettingsModal;

    // Tema / Yazı boyutu / Font / Vurgular
    document.querySelectorAll('[data-theme-set]').forEach((btn) => {
      btn.onclick = () => {
        state.settings = Storage.saveSettings({ theme: btn.dataset.themeSet });
        applyVisualSettings();
      };
    });

    $('btnFontInc').onclick = () => {
      const next = Math.min(28, (state.settings.fontSize || 20) + 2);
      state.settings = Storage.saveSettings({ fontSize: next });
      applyVisualSettings();
    };

    $('btnFontDec').onclick = () => {
      const next = Math.max(15, (state.settings.fontSize || 20) - 2);
      state.settings = Storage.saveSettings({ fontSize: next });
      applyVisualSettings();
    };

    $('btnFontToggle').onclick = () => {
      const next = state.settings.fontFamily === 'sans' ? 'serif' : 'sans';
      state.settings = Storage.saveSettings({ fontFamily: next });
      applyVisualSettings();
    };

    $('btnToggleHighlights').onclick = () => {
      const next = !state.settings.showAnalysisHighlights;
      state.settings = Storage.saveSettings({ showAnalysisHighlights: next });
      applyVisualSettings();
      showToast(next ? 'Sayfa analiz vurguları açıldı' : 'Sayfa analiz vurguları gizlendi', 1800);
    };

    // Sayfayı sesli dinle (TTS)
    $('btnReadPage').onclick = () => {
      if (!TTS.isSupported()) {
        showToast('Tarayıcınız sesli okumayı desteklemiyor.');
        return;
      }
      if (TTS.isSpeaking()) {
        TTS.stop();
        document.querySelectorAll('.sentence-span.tts-speaking').forEach((el) => el.classList.remove('tts-speaking'));
        syncTtsButtons(false);
        return;
      }
      syncTtsButtons(true);
      TTS.speakSentences(
        state.orderedSentences,
        state.settings.ttsRate,
        (sId) => {
          document.querySelectorAll('.sentence-span.tts-speaking').forEach((el) => el.classList.remove('tts-speaking'));
          const el = document.querySelector(`.sentence-span[data-sentence-id="${sId}"]`);
          if (el) {
            el.classList.add('tts-speaking');
            el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
        },
        () => {
          document.querySelectorAll('.sentence-span.tts-speaking').forEach((el) => el.classList.remove('tts-speaking'));
          syncTtsButtons(false);
        }
      );
    };

    // Sayfa Seviye Analizi
    $('btnRunPageAnalysis').onclick = () => {
      closeToolsDrawer();
      runCurrentPageAnalysis();
    };

    // Kitap seçici sekmeleri (Çoklu Kitap Kütüphanesi)
    if ($('bookTabs')) {
      $('bookTabs').addEventListener('click', (e) => {
        const tab = e.target.closest('[data-select-book]');
        if (!tab) return;
        const bId = tab.dataset.selectBook;
        if (!bId) return;
        state.activeBookId = bId;
        state.pageFilterQuery = '';
        state.pageTypeFilter = 'all';
        if ($('inputPageJump')) $('inputPageJump').value = '';
        const bookPages = state.pages.filter((p) => (p.bookId || 'custom') === bId);
        if (bookPages.length) {
          const remembered = state.lastPageByBook[bId];
          const targetPage =
            bookPages.find((p) => p.id === remembered) || bookPages[0];
          TTS.stop();
          syncTtsButtons(false);
          state.activePageId = targetPage.id;
          renderSidebar();
          renderReader();
          const stage = $('readerStage');
          if (stage) stage.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    }

    // Hızlı sayfa arama / Sayfaya Git (Enter ile doğrudan o sayfayı açar)
    if ($('inputPageJump')) {
      $('inputPageJump').oninput = (e) => {
        state.pageFilterQuery = e.target.value;
        renderSidebar();
      };
      $('inputPageJump').addEventListener('keydown', (e) => {
        if (e.key !== 'Enter') return;
        const raw = e.target.value.trim();
        if (!raw) return;
        const visible = getVisiblePages();
        const numMatch = raw.match(/^\d+$/);
        let hit = null;
        if (numMatch) {
          const targetNum = 'sayfa ' + numMatch[0];
          hit = visible.find((p) => (p.pageNumber || '').toLowerCase() === targetNum);
        }
        if (!hit) {
          const q = raw.toLowerCase();
          hit = visible.find((p) => `${p.pageNumber || ''} ${p.title || ''}`.toLowerCase().includes(q));
        }
        if (hit) {
          TTS.stop();
          syncTtsButtons(false);
          state.activePageId = hit.id;
          state.pageFilterQuery = '';
          $('inputPageJump').value = '';
          renderSidebar();
          renderReader();
          closeMobileOverlays();
          const stage = $('readerStage');
          if (stage) stage.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    }

    // Kitaplık tıklama / silme
    $('pageList').addEventListener('click', (e) => {
      const delBtn = e.target.closest('[data-delete-page]');
      if (delBtn) {
        e.stopPropagation();
        const id = delBtn.dataset.deletePage;
        if (confirm('Bu sayfayı kitaplıktan silmek istediğine emin misin?')) {
          state.pages = Storage.deletePage(id);
          if (state.activePageId === id) {
            const sameBook = state.pages.filter((p) => (p.bookId || 'custom') === state.activeBookId);
            const fallback = sameBook[0] || state.pages[0] || null;
            state.activePageId = fallback ? fallback.id : null;
            state.activeBookId = fallback ? fallback.bookId || 'custom' : null;
          }
          renderSidebar();
          renderReader();
          showToast('Sayfa silindi.');
        }
        return;
      }
      const item = e.target.closest('[data-open-page]');
      if (item) {
        TTS.stop();
        syncTtsButtons(false);
        state.activePageId = item.dataset.openPage;
        renderSidebar();
        renderReader();
        closeMobileOverlays();
        const stage = $('readerStage');
        if (stage) stage.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });

    // Kitap sayfasındaki kelimelere tıklama (Event Delegation)
    $('bookContent').addEventListener('click', (e) => {
      const token = e.target.closest('.word-token');
      if (token) {
        handleWordClick(token);
      }
    });

    // Başlıktaki "✏️ Übung N" rozetine tıklayınca alıştırmaya yumuşak kaydır
    $('bookCefrContainer').addEventListener('click', (e) => {
      if (e.target.closest('[data-scroll-exercises]')) {
        const sec = $('exerciseSection');
        if (sec) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });

    // Kitaplık sayfa türü filtresi (Tümü / Hikâye / Alıştırmalar)
    if ($('pageTypeFilters')) {
      $('pageTypeFilters').addEventListener('click', (e) => {
        const pill = e.target.closest('[data-ptype]');
        if (!pill) return;
        state.pageTypeFilter = pill.dataset.ptype || 'all';
        renderSidebar();
      });
    }

    // Etkileşimli Alıştırmalar olayları (Event Delegation)
    if ($('exerciseSection')) {
      $('exerciseSection').addEventListener('focusin', (e) => {
        if (e.target && e.target.matches('[data-ex-input]')) {
          state.lastFocusedExInput = e.target;
        }
      });

      $('exerciseSection').addEventListener('click', (e) => {
        // 1. Alıştırma metni içindeki herhangi bir Almanca kelimeye dokunma -> Sözlük aç!
        const token = e.target.closest('.word-token');
        if (token) {
          handleWordClick(token);
          return;
        }

        const page = getActivePage();
        const pageExercises = getPageExercises(page);

        // 2. Çoktan seçmeli (a/b/c) seçeneğe tıklama
        const optBtn = e.target.closest('[data-ex-choice]');
        if (optBtn) {
          const exId = optBtn.dataset.exId;
          const itemIdx = parseInt(optBtn.dataset.itemIdx, 10);
          const optIdx = parseInt(optBtn.dataset.exChoice, 10);
          const ex = pageExercises.find((x) => x.id === exId);
          if (!ex) return;
          const prev = state.exProgress[exId] || {};
          const choices = Object.assign({}, prev.choices || {}, { [itemIdx]: optIdx });
          let correctCount = 0;
          (ex.items || []).forEach((it, idx) => {
            if (choices[idx] === it.correctIndex) correctCount++;
          });
          const done = Object.keys(choices).length >= (ex.items || []).length && correctCount === (ex.items || []).length;
          state.exProgress = Storage.saveExerciseProgress(exId, { choices, correctCount, done });
          const { savedSet } = buildPageHighlightSets(page);
          renderExerciseSection(page, pageExercises, page.pageType === 'exercise', savedSet);
          renderSidebar();
          return;
        }

        // 3. Kelime havuzu chip'ine tıklama -> aktif veya ilk boş input'a doldur
        const bankChip = e.target.closest('[data-ex-bank-word]');
        if (bankChip) {
          const exId = bankChip.dataset.exId;
          const word = bankChip.dataset.exBankWord;
          const card = $('exerciseSection').querySelector(`[data-ex-card="${exId}"]`);
          if (!card) return;
          let targetInp =
            state.lastFocusedExInput && card.contains(state.lastFocusedExInput)
              ? state.lastFocusedExInput
              : Array.from(card.querySelectorAll('[data-ex-input]')).find((el) => !el.value.trim()) ||
                card.querySelector('[data-ex-input]');
          if (targetInp) {
            targetInp.value = word;
            targetInp.focus();
            state.lastFocusedExInput = targetInp;
          }
          return;
        }

        // 4. Tek soru için "👁 Cevap" aç/kapat
        const itemToggle = e.target.closest('[data-ex-toggle-item]');
        if (itemToggle) {
          const box = document.getElementById(`ans-${itemToggle.dataset.exId}-${itemToggle.dataset.exToggleItem}`);
          if (box) box.classList.toggle('hidden');
          return;
        }

        // 5. Tüm çözümleri göster / gizle
        const allToggle = e.target.closest('[data-ex-toggle-all]');
        if (allToggle) {
          const exId = allToggle.dataset.exToggleAll;
          const card = $('exerciseSection').querySelector(`[data-ex-card="${exId}"]`);
          if (!card) return;
          const studyBox = document.getElementById(`study-sol-${exId}`);
          const noteEl = document.getElementById(`note-${exId}`);
          if (studyBox) {
            const nowHidden = studyBox.classList.toggle('hidden');
            if (noteEl) noteEl.classList.toggle('hidden', nowHidden);
            allToggle.textContent = nowHidden ? '👁 Resmi Çözümü Göster (Lösung)' : '🙈 Çözümü Gizle';
          } else {
            const boxes = Array.from(card.querySelectorAll('.ex-answer-box'));
            const anyHidden = boxes.some((b) => b.classList.contains('hidden'));
            boxes.forEach((b) => b.classList.toggle('hidden', !anyHidden));
            if (noteEl) noteEl.classList.toggle('hidden', !anyHidden);
            allToggle.textContent = anyHidden ? '🙈 Çözümleri Gizle' : '👁 Tüm Çözümleri Göster';
          }
          return;
        }

        // 6. Input alıştırmasını "✓ Kontrol Et"
        const checkBtn = e.target.closest('[data-ex-check]');
        if (checkBtn) {
          const exId = checkBtn.dataset.exCheck;
          const ex = pageExercises.find((x) => x.id === exId);
          const card = $('exerciseSection').querySelector(`[data-ex-card="${exId}"]`);
          if (!ex || !card) return;
          const inputs = {};
          let correctCount = 0;
          card.querySelectorAll('[data-ex-input]').forEach((el) => {
            const idx = parseInt(el.dataset.exInput, 10);
            const val = el.value || '';
            inputs[idx] = val;
            if (checkAnswerMatch(val, ex.items[idx] && ex.items[idx].answer)) {
              correctCount++;
            }
          });
          const total = (ex.items || []).length;
          const done = total > 0 && correctCount === total;
          state.exProgress = Storage.saveExerciseProgress(exId, {
            inputs,
            checked: true,
            correctCount,
            done
          });
          const { savedSet } = buildPageHighlightSets(page);
          renderExerciseSection(page, pageExercises, page.pageType === 'exercise', savedSet);
          renderSidebar();
          showToast(`${correctCount} / ${total} doğru! Eksikler için 👁 Cevap butonuna bakabilirsin.`, 2600);
          return;
        }

        // 7. Study alıştırmasını "✓ Tamamladım"
        const doneBtn = e.target.closest('[data-ex-mark-done]');
        if (doneBtn) {
          const exId = doneBtn.dataset.exMarkDone;
          const prev = state.exProgress[exId] || {};
          const nextDone = !prev.done;
          state.exProgress = Storage.saveExerciseProgress(exId, { done: nextDone });
          const { savedSet } = buildPageHighlightSets(page);
          renderExerciseSection(page, pageExercises, page.pageType === 'exercise', savedSet);
          renderSidebar();
          showToast(nextDone ? '✅ Alıştırma tamamlandı olarak işaretlendi!' : 'İşaret kaldırıldı.', 1800);
          return;
        }

        // 8. Çoktan seçmeli sıfırla
        const resetBtn = e.target.closest('[data-ex-reset]');
        if (resetBtn) {
          const exId = resetBtn.dataset.exReset;
          state.exProgress = Storage.saveExerciseProgress(exId, { choices: {}, correctCount: 0, done: false });
          const { savedSet } = buildPageHighlightSets(page);
          renderExerciseSection(page, pageExercises, page.pageType === 'exercise', savedSet);
          renderSidebar();
          showToast('Sorular sıfırlandı, yeniden deneyebilirsin!', 1800);
        }
      });
    }

    // Inspector sekmeleri
    document.querySelectorAll('.inspector-tab').forEach((btn) => {
      btn.onclick = () => switchInspectorTab(btn.dataset.tab);
    });

    // Kelime defteri arama & filtre
    $('vocabSearch').oninput = (e) => {
      state.vocabQuery = e.target.value;
      renderVocabTab();
    };
    $('vocabFilters').addEventListener('click', (e) => {
      const chip = e.target.closest('[data-filter]');
      if (!chip) return;
      state.vocabFilter = chip.dataset.filter;
      $('vocabFilters').querySelectorAll('.filter-chip').forEach((c) => c.classList.toggle('active', c === chip));
      renderVocabTab();
    });

    $('btnStartFlashcards').onclick = openFlashcards;
    $('btnExportAnki').onclick = () => {
      if (!state.vocab.length) return showToast('Dışa aktarılacak kelime yok.');
      const tsv = Storage.buildAnkiTsv(state.vocab);
      downloadFile(tsv, 'lesekontext-anki.tsv', 'text/tab-separated-values;charset=utf-8');
      showToast('Anki dosyası indirildi! Anki → İçe Aktar (HTML açık) ile yükleyebilirsin.');
    };
    $('btnExportCsv').onclick = () => {
      if (!state.vocab.length) return showToast('Dışa aktarılacak kelime yok.');
      const csv = Storage.buildVocabCsv(state.vocab);
      downloadFile(csv, 'lesekontext-kelime-defteri.csv', 'text/csv;charset=utf-8');
      showToast('CSV dosyası indirildi.');
    };

    // Flashcard kontrolleri
    $('flashcardEl').onclick = () => $('flashcardEl').classList.toggle('flipped');
    $('btnFlashSpeak').onclick = () => {
      const c = state.flashDeck[state.flashIndex];
      if (c) TTS.speak((c.article ? c.article + ' ' : '') + (c.lemma || c.word), state.settings.ttsRate);
    };
    $('btnFlashAgain').onclick = () => nextFlashcard(false);
    $('btnFlashKnown').onclick = () => nextFlashcard(true);

    // Upload modal kaynak sekmeleri
    document.querySelectorAll('.source-tab').forEach((tab) => {
      tab.onclick = () => setUploadSource(tab.dataset.source);
    });

    // PDF Dropzone & Seçim
    const pdfZone = $('pdfDropzone');
    pdfZone.onclick = () => $('inputPdfFile').click();
    pdfZone.ondragover = (e) => {
      e.preventDefault();
      pdfZone.classList.add('dragover');
    };
    pdfZone.ondragleave = () => pdfZone.classList.remove('dragover');
    pdfZone.ondrop = (e) => {
      e.preventDefault();
      pdfZone.classList.remove('dragover');
      const f = e.dataTransfer.files[0];
      if (f && f.type === 'application/pdf') handlePdfSelected(f);
    };
    $('inputPdfFile').onchange = (e) => handlePdfSelected(e.target.files[0]);
    $('btnPdfPrev').onclick = () => renderPdfPreview(state.pdfCurrentPage - 1);
    $('btnPdfNext').onclick = () => renderPdfPreview(state.pdfCurrentPage + 1);
    $('inputPdfPageNum').onchange = (e) => renderPdfPreview(e.target.value);

    $('btnPdfExtractText').onclick = async () => {
      const btn = $('btnPdfExtractText');
      btn.disabled = true;
      btn.textContent = '⏳ Çıkarılıyor...';
      try {
        const text = await PDF.extractEmbeddedText(state.pdfCurrentPage);
        if (!text || text.length < 30) {
          showToast('Bu sayfa taranmış görüntü gibi görünüyor — "Vision OCR ile Tara" butonunu kullanabilirsin!', 4500);
        } else {
          $('inputExtractedText').value = text;
          showToast(`Sayfa ${state.pdfCurrentPage} metni çıkarıldı!`);
        }
      } catch (err) {
        showToast('Metin çıkarma hatası: ' + err.message, 4000);
      } finally {
        btn.disabled = false;
        btn.textContent = '⚡ Metni Çıkar (Dijital PDF)';
      }
    };

    $('btnPdfOcrPage').onclick = async () => {
      if (!state.settings.apiKey || !state.settings.apiKey.trim()) {
        showToast('Vision OCR için Ayarlar’dan ücretsiz Gemini API anahtarı eklemelisin.');
        openSettingsModal();
        return;
      }
      const btn = $('btnPdfOcrPage');
      btn.disabled = true;
      btn.textContent = '⏳ Sayfa taranıyor (Vision OCR)...';
      try {
        const b64 = await PDF.renderPageToBase64Jpeg(state.pdfCurrentPage, 2.0);
        const text = await AI.extractTextFromImage(state.settings, b64, 'image/jpeg');
        $('inputExtractedText').value = text;
        showToast('Sayfa başarıyla Almanca metne dönüştürüldü!');
      } catch (err) {
        showToast('OCR Hatası: ' + err.message, 4500);
      } finally {
        btn.disabled = false;
        btn.textContent = '👁 Vision OCR ile Tara (Taranmış PDF)';
      }
    };

    // Fotoğraf seçimi & OCR
    $('inputCameraFile').onchange = (e) => handlePhotoSelected(e.target.files[0]);
    $('inputGalleryFile').onchange = (e) => handlePhotoSelected(e.target.files[0]);
    $('btnRunPhotoOcr').onclick = async () => {
      if (!state.photoPrepared) return;
      if (!state.settings.apiKey || !state.settings.apiKey.trim()) {
        showToast('Fotoğraftan metin çıkarmak için Ayarlar’dan ücretsiz Gemini API anahtarı eklemelisin.');
        openSettingsModal();
        return;
      }
      const btn = $('btnRunPhotoOcr');
      btn.disabled = true;
      btn.textContent = '⏳ Fotoğraf okunuyor...';
      try {
        const text = await AI.extractTextFromImage(
          state.settings,
          state.photoPrepared.base64,
          state.photoPrepared.mimeType
        );
        $('inputExtractedText').value = text;
        showToast('Fotoğraftaki Almanca metin çıkarıldı!');
      } catch (err) {
        showToast('OCR Hatası: ' + err.message, 4500);
      } finally {
        btn.disabled = false;
        btn.textContent = '✨ Fotoğraftan Almanca Metin Çıkar (OCR)';
      }
    };

    // Yeni sayfayı kaydet
    $('btnSaveNewPage').onclick = async () => {
      const rawText = $('inputExtractedText').value.trim();
      if (!rawText) {
        showToast('Lütfen önce Almanca metni çıkarın veya yapıştırın.');
        return;
      }
      const title = $('inputBookTitle').value.trim() || 'Yeni Almanca Sayfa';
      const pageMeta = $('inputBookPage').value.trim();
      const autoAnalyze = $('chkAutoAnalyze').checked;

      const localInitialAnalysis = LocalDict
        ? LocalDict.analyzePageLocally(rawText, state.settings.userLevel)
        : null;

      const created = Storage.addPage({
        title,
        pageNumber: pageMeta,
        sourceType: state.uploadSource,
        rawText,
        pageAnalysis: localInitialAnalysis
      });

      state.pages = Storage.loadPages();
      state.activeBookId = created.bookId || 'custom';
      state.activePageId = created.id;
      closeModalById('modalUpload');
      renderSidebar();
      renderReader();
      showToast(
        localInitialAnalysis
          ? `"${title}" eklendi (WortKompass tahmini: CEFR ${localInitialAnalysis.cefrLevel})`
          : `"${title}" kitaplığına eklendi!`
      );

      if (autoAnalyze && state.settings.apiKey && state.settings.apiKey.trim()) {
        runCurrentPageAnalysis();
      }
    };

    // Ayarlar olayları
    $('setProvider').onchange = (e) => {
      populateModelSelect(e.target.value, '');
    };
    $('setTtsRate').oninput = (e) => {
      $('ttsRateVal').textContent = e.target.value + 'x';
    };

    $('btnTestApi').onclick = async () => {
      const tempSettings = {
        provider: $('setProvider').value,
        model: $('setModel').value,
        apiKey: $('setApiKey').value.trim()
      };
      if (!tempSettings.apiKey) return showToast('Önce API anahtarını girin.');
      const btn = $('btnTestApi');
      btn.disabled = true;
      btn.textContent = '⏳...';
      try {
        await AI.testConnection(tempSettings);
        showToast('✅ Bağlantı başarılı! Artık tüm analizler canlı çalışacak.');
      } catch (err) {
        showToast('❌ Bağlantı hatası: ' + err.message, 5000);
      } finally {
        btn.disabled = false;
        btn.textContent = 'Test Et';
      }
    };

    $('btnSaveSettings').onclick = () => {
      state.settings = Storage.saveSettings({
        provider: $('setProvider').value,
        model: $('setModel').value,
        apiKey: $('setApiKey').value.trim(),
        userLevel: $('setUserLevel').value,
        ttsRate: parseFloat($('setTtsRate').value) || 0.9
      });
      applyVisualSettings();
      closeModalById('modalSettings');
      showToast('Ayarlar kaydedildi.');
    };

    $('btnExportBackup').onclick = () => {
      const json = Storage.exportAllBackup();
      downloadFile(json, 'lesekontext-yedek.json', 'application/json;charset=utf-8');
      showToast('Yedek dosyası indirildi.');
    };

    $('inputImportBackup').onchange = (e) => {
      const f = e.target.files[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          Storage.importAllBackup(reader.result);
          state.pages = Storage.loadPages();
          state.vocab = Storage.loadVocab();
          state.settings = Storage.loadSettings();
          state.activePageId = state.pages[0] ? state.pages[0].id : null;
          applyVisualSettings();
          renderSidebar();
          renderReader();
          renderVocabTab();
          closeModalById('modalSettings');
          showToast('Yedek başarıyla geri yüklendi!');
        } catch (err) {
          showToast('Yedek yüklenemedi: ' + err.message, 4500);
        }
      };
      reader.readAsText(f);
    };

    // Modal kapatma
    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.onclick = () => closeModalById(btn.dataset.closeModal);
    });
    document.querySelectorAll('.modal-backdrop').forEach((bg) => {
      bg.addEventListener('click', (e) => {
        if (e.target === bg) closeModalById(bg.id);
      });
    });

    // Mobil alt bar
    document.querySelectorAll('[data-mobile-view]').forEach((btn) => {
      btn.onclick = () => {
        const view = btn.dataset.mobileView;
        setActiveMobileNav(view);
        if (view === 'library') {
          openMobileSidebar();
        } else if (view === 'reader') {
          closeMobileOverlays();
        } else if (view === 'analysis') {
          switchInspectorTab('analysis');
          openMobileInspector();
        } else if (view === 'vocab') {
          switchInspectorTab('vocab');
          openMobileInspector();
        }
      };
    });

    // Klavye kısayolları (Escape + Sol/Sağ oklarla sayfa geçişi)
    document.addEventListener('keydown', (e) => {
      const tag = (e.target && e.target.tagName) || '';
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'Escape') {
        const openModal = document.querySelector('.modal-backdrop:not(.hidden)');
        if (openModal) closeModalById(openModal.id);
        else if (!$('readerToolsDrawer').classList.contains('hidden')) closeToolsDrawer();
        else if ($('inspector').classList.contains('mobile-open')) closeMobileInspector();
        else if ($('sidebar').classList.contains('mobile-open')) closeMobileSidebar();
        else if (document.body.classList.contains('fullscreen-reading')) exitFullscreenReading();
      } else if (e.key === 'ArrowRight') {
        goToPageByDelta(1);
      } else if (e.key === 'ArrowLeft') {
        goToPageByDelta(-1);
      }
    });

    setupBackButtonHandler();
    setupSwipeNavigation();
  }

  /* ==================== BAŞLATMA ==================== */
  let deferredInstallPrompt = null;

  function setupPwaInstall() {
    const btn = $('btnInstallPwa');
    if (!btn) return;
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      btn.classList.remove('hidden');
    });
    btn.onclick = async () => {
      if (!deferredInstallPrompt) return;
      deferredInstallPrompt.prompt();
      const choice = await deferredInstallPrompt.userChoice.catch(() => null);
      deferredInstallPrompt = null;
      btn.classList.add('hidden');
      if (choice && choice.outcome === 'accepted') {
        showToast('📲 LeseKontext telefonuna uygulama olarak kuruluyor!');
      }
    };
    window.addEventListener('appinstalled', () => {
      btn.classList.add('hidden');
      deferredInstallPrompt = null;
      showToast('✅ LeseKontext başarıyla kuruldu!');
    });
  }

  function registerServiceWorker() {
    if ('serviceWorker' in navigator && (location.protocol === 'http:' || location.protocol === 'https:')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  function init() {
    if (LocalDict) {
      const stats = LocalDict.getStats();
      const badge = $('localDictBadge');
      if (badge) {
        badge.innerHTML = `<strong>📚 WortKompass Belleği:</strong> ${(stats.lgTotal + stats.coreCount).toLocaleString('tr-TR')}+ kayıt · 0 ms çevrimdışı`;
      }
    }
    applyVisualSettings();
    const savedId = Storage.getActivePageId();
    state.activePageId =
      state.pages.some((p) => p.id === savedId)
        ? savedId
        : state.pages[0]
        ? state.pages[0].id
        : null;

    bindEvents();
    setupPwaInstall();
    renderSidebar();
    renderReader();
    renderVocabTab();
    registerServiceWorker();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
