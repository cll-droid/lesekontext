/**
 * LeseKontext — Yapay Zeka Analiz & Vision OCR Servisi (Gemini + OpenAI)
 */
window.LeseAI = (function () {
  function extractJson(text) {
    if (!text) throw new Error('Yapay zekadan boş yanıt alındı.');
    let cleaned = text.trim();
    const fenceMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (fenceMatch) cleaned = fenceMatch[1].trim();
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace !== -1) {
      cleaned = cleaned.slice(firstBrace, lastBrace + 1);
    }
    return JSON.parse(cleaned);
  }

  async function callGemini(settings, parts, expectJson = true) {
    const apiKey = (settings.apiKey || '').trim();
    if (!apiKey) {
      throw new Error('NO_API_KEY');
    }
    const model = settings.model || 'gemini-2.5-flash';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent?key=${encodeURIComponent(apiKey)}`;

    const body = {
      contents: [{ role: 'user', parts }],
      generationConfig: {
        temperature: 0.2
      }
    };
    if (expectJson) {
      body.generationConfig.responseMimeType = 'application/json';
    }

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const msg = data?.error?.message || `Gemini API hatası (${res.status})`;
      throw new Error(msg);
    }

    const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('') || '';
    if (!text) throw new Error('Gemini boş bir yanıt döndürdü.');
    return expectJson ? extractJson(text) : text.trim();
  }

  async function callOpenAI(settings, messages, expectJson = true) {
    const apiKey = (settings.apiKey || '').trim();
    if (!apiKey) {
      throw new Error('NO_API_KEY');
    }
    const model = settings.model || 'gpt-4o-mini';
    const body = {
      model,
      messages,
      temperature: 0.2
    };
    if (expectJson) {
      body.response_format = { type: 'json_object' };
    }

    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify(body)
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const msg = data?.error?.message || `OpenAI API hatası (${res.status})`;
      throw new Error(msg);
    }

    const text = data?.choices?.[0]?.message?.content || '';
    if (!text) throw new Error('OpenAI boş bir yanıt döndürdü.');
    return expectJson ? extractJson(text) : text.trim();
  }

  async function requestTextJson(settings, promptText) {
    if (settings.provider === 'openai') {
      return callOpenAI(
        settings,
        [
          {
            role: 'system',
            content: 'Sen uzman bir Almanca dilbilimci ve Türkçe konuşan öğrenciler için kitap okuma koçusun. Daima geçerli JSON döndür.'
          },
          { role: 'user', content: promptText }
        ],
        true
      );
    }
    return callGemini(settings, [{ text: promptText }], true);
  }

  /**
   * Fotoğraf veya taranmış PDF sayfasından temiz Almanca metin çıkarır (Vision OCR)
   */
  async function extractTextFromImage(settings, base64Data, mimeType = 'image/jpeg') {
    const prompt = `Bu bir Almanca kitap sayfasının görüntüsüdür.
Görevlerin:
1. Sayfadaki tüm Almanca ana metni eksiksiz, doğru yazımla (ä, ö, ü, ß karakterlerini koruyarak) çıkar.
2. Satır sonlarında tire ile bölünmüş Almanca kelimeleri ("Silben-\\ntrennung" -> "Silbentrennung") birleştir.
3. Sayfa numaralarını, üst/alt bilgi (header/footer) yazılarını hariç tut.
4. Gerçek paragrafları boş bir satırla ayırarak normal bir kitap sayfası gibi temiz biçimde döndür.
5. Çeviri veya yorum ekleme, SADECE çıkarılan Almanca metni ver.`;

    if (settings.provider === 'openai') {
      return callOpenAI(
        settings,
        [
          {
            role: 'user',
            content: [
              { type: 'text', text: prompt },
              {
                type: 'image_url',
                image_url: { url: `data:${mimeType};base64,${base64Data}` }
              }
            ]
          }
        ],
        false
      );
    }

    return callGemini(
      settings,
      [
        { text: prompt },
        { inlineData: { mimeType, data: base64Data } }
      ],
      false
    );
  }

  /**
   * PDF dosyasını doğrudan Gemini multimodal ile metne çevirme (yedek yol)
   */
  async function extractTextFromPdfDirect(settings, base64Pdf, pageHint) {
    if (settings.provider !== 'gemini') {
      throw new Error('Doğrudan PDF OCR yalnızca Gemini ile desteklenir. PDF önizlemesinden görsel olarak tarayabilirsiniz.');
    }
    const hint = pageHint ? `Özellikle ${pageHint}. sayfaya odaklan.` : 'İlk sayfanın ana metnini çıkar.';
    const prompt = `Bu Almanca PDF belgesinden temiz okuma metni çıkar. ${hint}
- Satır sonu tire bölünmelerini düzelt.
- Paragrafları koru, üst/alt sayfa numaralarını atla.
- Çeviri veya açıklama ekleme, sadece Almanca metni döndür.`;

    return callGemini(
      settings,
      [
        { text: prompt },
        { inlineData: { mimeType: 'application/pdf', data: base64Pdf } }
      ],
      false
    );
  }

  /**
   * Hibrit Mod — Sayfa Seviye Analizi (CEFR + Ayrılabilen Fiiller + Deyimler + Önemli Kelimeler)
   */
  async function analyzePage(settings, pageText) {
    const userLevel = settings.userLevel || 'B1';
    const prompt = `Aşağıdaki Almanca kitap sayfasını, hedef seviyesi ${userLevel} olan Türkçe konuşan bir öğrenci için analiz et.

METİN:
"""
${pageText.slice(0, 6500)}
"""

Aşağıdaki JSON şemasına birebir uygun yanıt ver (tüm açıklamalar anlaşılır Türkçe olsun):
{
  "cefrLevel": "A1 | A2 | B1 | B2 | C1 | C2",
  "cefrScore": 1 ile 100 arası zorluk puanı (sayı),
  "difficultySummary": "Bu sayfanın neden bu CEFR seviyesinde olduğunu açıklayan 2-3 cümlelik Türkçe değerlendirme",
  "summaryTr": "Sayfanın içeriğini özetleyen 2 cümlelik Türkçe özet",
  "grammarFeatures": ["Sayfada öne çıkan 3-5 dilbilgisi yapısı (Türkçe, Almanca kısa örnekli)"],
  "separableVerbs": [
    {
      "verbInfinitive": "aufmachen",
      "parts": ["machte", "auf"],
      "meaningTr": "açmak",
      "sentenceSnippet": "metindeki kısa alıntı"
    }
  ],
  "idioms": [
    {
      "phrase": "metinde geçen deyim veya kalıp",
      "literalTr": "kelimesi kelimesine anlamı",
      "contextualTr": "doğal Türkçe anlamı",
      "note": "kısa kullanım notu"
    }
  ],
  "keyVocabulary": [
    {
      "word": "metinde geçen önemli kelime (6-10 adet, özellikle ${userLevel} ve üstü)",
      "lemma": "sözlük temel hali",
      "article": "der | die | das | null",
      "cefr": "A1-C2",
      "meaningTr": "bu sayfadaki kısa Türkçe anlamı"
    }
  ]
}`;

    return requestTextJson(settings, prompt);
  }

  /**
   * Bağlamsal Kelime Kartı — Tıklanan kelimeyi içinde geçtiği cümleye göre analiz eder
   * (Varsa WortKompass yerel sözlük verisini referans olarak kullanır)
   */
  async function analyzeWordInContext(settings, word, sentence, surroundingText, localHint) {
    const userLevel = settings.userLevel || 'B1';
    const localRef = localHint
      ? `\nYEREL SÖZLÜK REFERANSI (WortKompass — doğrulayarak kullan):\n- Lemma: ${localHint.lemma || ''}\n- Artikel: ${localHint.article || 'yok'}\n- Çoğul / Çekim: ${localHint.plural || localHint.verbForms || 'yok'}\n- Temel Anlam: ${localHint.dictionaryMeaningsTr || ''}\n- CEFR: ${localHint.cefrLevel || ''}\n`
      : '';
    const prompt = `Bir Almanca kitap okuyucusu metindeki "${word}" kelimesine tıkladı.
Öğrencinin seviyesi: ${userLevel}.

KELİMENİN GEÇTİĞİ CÜMLE:
"${sentence}"

YAKIN BAĞLAM:
"${(surroundingText || sentence).slice(0, 1000)}"
${localRef}
ÖNEMLİ KURALLAR:
- Kelimenin BU CÜMLEDEKİ gerçek bağlamsal anlamını ver (sadece kör sözlük çevirisi değil!).
- Eğer kelime bir ayrılabilen fiilin (trennbares Verb) kökü VEYA cümle sonundaki ayrılmış öneki ise (örn. "wachte ... auf", "macht ... zu", "stieg ... ein"), bunu MUTLAKA tespit et, tam mastar halini (lemma / separableFullVerb) ve cümledeki eşleşen diğer parçayı (separablePartnerWord) belirt!
- İsimse artikelini (der/die/das), cinsiyetini, çoğul halini ve bu cümlede hangi halde (Nominativ/Akkusativ/Dativ/Genitiv) olduğunu açıkla.
- Bir deyimin (Redewendung) parçasıysa idiomMatch alanında tüm deyimi açıkla.

Aşağıdaki JSON şemasında döndür:
{
  "clickedWord": "${word}",
  "lemma": "kelimenin sözlük temel hali (ayrılabilen fiilse tam mastar örn. aufmachen)",
  "partOfSpeech": "Nomen | Verb | Verb (Trennbares Verb) | Adjektiv | Adverb | Präposition | Konjunktion | Pronomen | Partikel",
  "article": "der | die | das | null",
  "gender": "maskulin | feminin | neutrum | plural | null",
  "plural": "die ... veya null",
  "contextualMeaningTr": "BU CÜMLEDEKİ en doğal ve doğru Türkçe anlamı",
  "dictionaryMeaningsTr": "kelimenin diğer yaygın temel sözlük anlamları (kısa)",
  "isSeparableVerb": true veya false,
  "separableFullVerb": "ayrılabilen fiilse tam hali (örn. aufwachen), değilse null",
  "separablePartnerWord": "cümlede bu fiili tamamlayan diğer kelime tam yazılışıyla (örn. auf veya wachte), yoksa null",
  "verbForms": "fiilse 'Infinitiv · Präteritum · Perfekt' formatında, değilse null",
  "grammarCaseOrForm": "örn. 'Dativ Tekil' veya '3. Tekil Şahıs · Präteritum'",
  "grammarExplanationTr": "Bu kelimenin bu cümlede neden bu formda/halde kullanıldığını açıklayan 1-2 net Türkçe cümle",
  "idiomMatch": "deyim parçasıysa 'deyim = anlamı', değilse null",
  "cefrLevel": "A1 | A2 | B1 | B2 | C1 | C2",
  "nuanceOrTipTr": "öğrenci için akılda kalıcı kısa ipucu (bileşik isim ayrımı, sahte arkadaş veya kullanım nüansı) ya da null"
}`;

    return requestTextJson(settings, prompt);
  }

  /**
   * Cümle Bazlı Tam Çeviri ve Yapı Çözümlemesi
   */
  async function analyzeSentence(settings, sentence, surroundingText) {
    const prompt = `Aşağıdaki Almanca kitap cümlesini bağlamına uygun şekilde Türkçeye çevir ve dilbilgisi yapısını anlaşılır şekilde çözümle.

CÜMLE:
"${sentence}"

BAĞLAM:
"${(surroundingText || sentence).slice(0, 800)}"

JSON formatı:
{
  "naturalTranslationTr": "Doğal, akıcı ve edebi Türkçe çeviri",
  "literalStructureTr": "Cümlenin Almanca öge dizilimini köşeli parantezlerle açıklayan kısa yapısal okuma",
  "grammarBreakdown": [
    "Cümledeki 2-4 önemli dilbilgisi noktası (yan cümle, ayrılabilen fiil, Kasus, zaman vb.)"
  ]
}`;

    return requestTextJson(settings, prompt);
  }

  async function testConnection(settings) {
    const res = await requestTextJson(
      settings,
      'Sadece şu JSON objesini döndür: {"ok": true, "message": "Bağlantı başarılı!"}'
    );
    return Boolean(res && res.ok);
  }

  return {
    extractTextFromImage,
    extractTextFromPdfDirect,
    analyzePage,
    analyzeWordInContext,
    analyzeSentence,
    testConnection
  };
})();
