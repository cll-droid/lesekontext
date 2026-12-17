(function (WK) {
  const GENUS_MAP = {
    der: 'Maskulin (Eril)',
    die: 'Feminin (Dişil)',
    das: 'Neutrum (Nötr)',
    'die (Pl.)': 'Plural (Çoğul)'
  };

  function noun(cfg) {
    return {
      word: cfg.w,
      wordType: 'noun',
      wordTypeTr: 'İsim',
      cefr: cfg.lvl,
      topic: cfg.topic || 'Goethe',
      pronunciation: cfg.pron || '',
      turkishMeaning: cfg.tr,
      otherMeanings: cfg.other || [],
      inputNote: '',
      noun: {
        artikel: cfg.art,
        genus: GENUS_MAP[cfg.art] || '',
        plural: cfg.pl,
        genitiv: cfg.gen,
        artikelTip: cfg.tip || ''
      },
      verb: null,
      adjective: null,
      collocations: (cfg.cols || []).map(([phrase, turkish, partnerWord, note]) => ({
        phrase,
        turkish,
        partnerWord: partnerWord || '',
        note: note || 'Nomen-Verb kalıbı'
      })),
      rektion: (cfg.rek || []).map(([pattern, turkish]) => ({ pattern, turkish })),
      examples: (cfg.ex || []).map(([de, tr]) => ({ de, tr })),
      synonyms: cfg.syn || [],
      antonyms: cfg.ant || [],
      usageTip: cfg.uTip || ''
    };
  }

  function verb(cfg) {
    const [p1, p2, p3, p4, p5, p6] = cfg.pr;
    const [t1, t2, t3, t4, t5, t6] = cfg.pt;
    const aux = cfg.aux || 'haben';
    const part2 = cfg.p2;
    const ref = cfg.refl ? ['mich', 'dich', 'sich', 'uns', 'euch', 'sich'] : null;

    const auxMap =
      aux === 'sein'
        ? ['bin', 'bist', 'ist', 'sind', 'seid', 'sind']
        : ['habe', 'hast', 'hat', 'haben', 'habt', 'haben'];

    const mkPerf = (i) => (ref ? `${auxMap[i]} ${ref[i]} ${part2}` : `${auxMap[i]} ${part2}`);

    return {
      word: cfg.w,
      wordType: 'verb',
      wordTypeTr: cfg.refl ? 'Dönüşlü Fiil' : 'Fiil',
      cefr: cfg.lvl,
      topic: cfg.topic || 'Goethe',
      pronunciation: cfg.pron || '',
      turkishMeaning: cfg.tr,
      otherMeanings: cfg.other || [],
      inputNote: '',
      noun: null,
      verb: {
        infinitiv: cfg.w,
        praesens3: p3,
        praeteritum: t3,
        perfekt: mkPerf(2),
        hilfsverb: aux,
        partizip2: part2,
        verbFlags: cfg.flags || [],
        conjugation: {
          praesens: { ich: p1, du: p2, er_sie_es: p3, wir: p4, ihr: p5, sie_Sie: p6 },
          praeteritum: { ich: t1, du: t2, er_sie_es: t3, wir: t4, ihr: t5, sie_Sie: t6 },
          perfekt: {
            ich: mkPerf(0),
            du: mkPerf(1),
            er_sie_es: mkPerf(2),
            wir: mkPerf(3),
            ihr: mkPerf(4),
            sie_Sie: mkPerf(5)
          },
          imperativ: cfg.imp
            ? { du: cfg.imp[0], ihr: cfg.imp[1], Sie: cfg.imp[2] }
            : null
        }
      },
      adjective: null,
      collocations: (cfg.cols || []).map(([phrase, turkish, partnerWord, note]) => ({
        phrase,
        turkish,
        partnerWord: partnerWord || '',
        note: note || 'Yaygın kalıp'
      })),
      rektion: (cfg.rek || []).map(([pattern, turkish]) => ({ pattern, turkish })),
      examples: (cfg.ex || []).map(([de, tr]) => ({ de, tr })),
      synonyms: cfg.syn || [],
      antonyms: cfg.ant || [],
      usageTip: cfg.uTip || ''
    };
  }

  function adj(cfg) {
    return {
      word: cfg.w,
      wordType: 'adjective',
      wordTypeTr: 'Sıfat',
      cefr: cfg.lvl,
      topic: cfg.topic || 'Goethe',
      pronunciation: cfg.pron || '',
      turkishMeaning: cfg.tr,
      otherMeanings: cfg.other || [],
      inputNote: '',
      noun: null,
      verb: null,
      adjective: {
        positiv: cfg.w,
        komparativ: cfg.komp,
        superlativ: cfg.sup
      },
      collocations: (cfg.cols || []).map(([phrase, turkish, partnerWord, note]) => ({
        phrase,
        turkish,
        partnerWord: partnerWord || '',
        note: note || 'Günlük kullanım'
      })),
      rektion: (cfg.rek || []).map(([pattern, turkish]) => ({ pattern, turkish })),
      examples: (cfg.ex || []).map(([de, tr]) => ({ de, tr })),
      synonyms: cfg.syn || [],
      antonyms: cfg.ant || [],
      usageTip: cfg.uTip || ''
    };
  }

  const GOETHE_WORDS = [
    // ===================== GOETHE B1 NOUNS =====================
    noun({
      w: 'Entscheidung', art: 'die', lvl: 'B1', pron: 'ent-ŞAY-dung',
      tr: 'karar', other: ['hüküm', 'seçim'],
      pl: 'die Entscheidungen', gen: 'der Entscheidung',
      tip: '-ung son ekiyle biten tüm isimler her zaman "die" alır!',
      cols: [
        ['eine Entscheidung treffen', 'bir karar vermek / almak', 'treffen', 'En yaygın Nomen-Verb kalıbı'],
        ['eine Entscheidung fällen', 'kesin karar vermek', 'fällen', 'Resmi kullanım'],
        ['vor einer Entscheidung stehen', 'bir kararın eşiğinde olmak', 'stehen', 'Günlük & B1/B2'],
        ['eine Entscheidung rückgängig machen', 'bir kararı geri almak', 'machen', 'İş / günlük']
      ],
      rek: [
        ['Entscheidung über + Akkusativ', '... hakkında karar'],
        ['Entscheidung für / gegen + Akk.', '... lehine / aleyhine karar']
      ],
      ex: [
        ['Ich muss bis morgen eine wichtige Entscheidung treffen.', 'Yarına kadar önemli bir karar vermem gerekiyor.'],
        ['Diese Entscheidung war überhaupt nicht leicht für mich.', 'Bu karar benim için hiç kolay olmadı.']
      ],
      syn: ['Beschluss', 'Wahl'], ant: ['Unentschlossenheit'],
      uTip: 'Türkçede "karar vermek" dediğimiz için "geben" kullanma — Almancada mutlaka "eine Entscheidung treffen" denir.'
    }),

    noun({
      w: 'Antrag', art: 'der', lvl: 'B1', pron: 'AN-trag',
      tr: 'başvuru, dilekçe', other: ['talep', 'önerge'],
      pl: 'die Anträge', gen: 'des Antrags',
      tip: 'Fiilden türeyen kısa isimlerin çoğu (an-tragen → der Antrag) "der" alır.',
      cols: [
        ['einen Antrag stellen', 'başvuruda bulunmak / dilekçe vermek', 'stellen', 'En kritik kalıp!'],
        ['einen Antrag ausfüllen', 'başvuru formu doldurmak', 'ausfüllen', 'Resmi daire'],
        ['einen Antrag ablehnen', 'başvuruyu reddetmek', 'ablehnen', 'Resmi dil'],
        ['einen Antrag genehmigen', 'başvuruyu onaylamak', 'genehmigen', 'Resmi dil']
      ],
      rek: [['Antrag auf + Akkusativ', '... için başvuru (örn. Antrag auf Urlaub)']],
      ex: [
        ['Ich habe gestern einen Antrag auf ein Visum gestellt.', 'Dün vize için başvuruda bulundum.'],
        ['Hast du den Antrag schon beim Amt abgegeben?', 'Dilekçeyi daireye teslim ettin mi?']
      ],
      syn: ['Gesuch', 'Bewerbung'], ant: ['Ablehnung'],
      uTip: '"Başvuru yapmak" için "machen" değil, her zaman "einen Antrag stellen" kullanılır.'
    }),

    noun({
      w: 'Gespräch', art: 'das', lvl: 'B1', pron: 'ge-ŞPREYH',
      tr: 'konuşma, görüşme, sohbet', other: ['mülakat', 'telefon görüşmesi'],
      pl: 'die Gespräche', gen: 'des Gesprächs',
      tip: '"Ge-" ön ekiyle başlayan çoğu isim (das Gespräch, das Gefühl, das Geschenk) "das" alır.',
      cols: [
        ['ein Gespräch führen', 'bir görüşme / konuşma yapmak', 'führen', 'En temel kalıp'],
        ['ins Gespräch kommen', 'sohbete başlamak / kaynaşmak', 'kommen', 'Günlük konuşma'],
        ['ein Gespräch vereinbaren', 'görüşme ayarlamak', 'vereinbaren', 'İş dili'],
        ['ein Gespräch abbrechen', 'konuşmayı yarıda kesmek', 'abbrechen', 'Günlük']
      ],
      rek: [
        ['Gespräch mit + Dativ', 'biriyle görüşme'],
        ['Gespräch über + Akkusativ', 'bir konu hakkında sohbet']
      ],
      ex: [
        ['Ich habe heute ein langes Gespräch mit meinem Chef geführt.', 'Bugün patronumla uzun bir görüşme yaptım.'],
        ['Im Zug bin ich sofort mit einer netten Frau ins Gespräch gekommen.', 'Trende hemen tatlı bir kadınla sohbete daldım.']
      ],
      syn: ['Unterhaltung', 'Dialog'], ant: ['Schweigen'],
      uTip: '"Görüşme yapmak" için "machen" yerine "ein Gespräch führen" kullan.'
    }),

    noun({
      w: 'Erfahrung', art: 'die', lvl: 'B1', pron: 'er-FA-rung',
      tr: 'deneyim, tecrübe', other: ['görgül bilgi'],
      pl: 'die Erfahrungen', gen: 'der Erfahrung',
      tip: '-ung ile biten her isim mutlaka "die" alır.',
      cols: [
        ['Erfahrungen sammeln', 'tecrübe kazanmak / biriktirmek', 'sammeln', 'En doğal kalıp'],
        ['Erfahrungen machen', 'deneyimler yaşamak', 'machen', 'Çok yaygın'],
        ['aus Erfahrung sprechen', 'tecrübeye dayanarak konuşmak', 'sprechen', 'Günlük ifade'],
        ['Erfahrungen austauschen', 'deneyim paylaşmak', 'austauschen', 'B1/B2 konuşma']
      ],
      rek: [['Erfahrung mit + Dativ / in + Dativ', '... konusunda tecrübe']],
      ex: [
        ['Im Praktikum habe ich viele wertvolle Erfahrungen gesammelt.', 'Stajda çok değerli tecrübeler kazandım.'],
        ['Glaub mir, ich spreche aus eigener Erfahrung!', 'İnan bana, kendi tecrübemden konuşuyorum!']
      ],
      syn: ['Praxis', 'Erlebnis'], ant: ['Unerfahrenheit'],
      uTip: 'Almancada "tecrübe toplamak" anlamında "Erfahrungen sammeln" çok sevilir.'
    }),

    noun({
      w: 'Vorschlag', art: 'der', lvl: 'B1', pron: 'FOR-şlag',
      tr: 'öneri, teklif', other: ['tavsiye'],
      pl: 'die Vorschläge', gen: 'des Vorschlags',
      tip: 'Fiil kökünden türeyen "-schlag" isimleri (der Vorschlag, der Ratschlag) "der" alır.',
      cols: [
        ['einen Vorschlag machen', 'bir öneride bulunmak', 'machen', 'Günlük & sınav'],
        ['einen Vorschlag annehmen', 'bir öneriyi kabul etmek', 'annehmen', 'B1/B2'],
        ['einen Vorschlag ablehnen', 'bir öneriyi reddetmek', 'ablehnen', 'B1/B2'],
        ['einen Vorschlag unterbreiten', 'öneri sunmak', 'unterbreiten', 'Resmi B2']
      ],
      rek: [['Vorschlag für + Akkusativ', '... için öneri']],
      ex: [
        ['Darf ich einen Vorschlag machen? Lass uns am Samstag ins Kino gehen!', 'Bir öneride bulunabilir miyim? Cumartesi sinemaya gidelim!'],
        ['Alle fanden meinen Vorschlag super.', 'Herkes önerimi harika buldu.']
      ],
      syn: ['Empfehlung', 'Idee'], ant: ['Ablehnung'],
      uTip: 'Goethe B1 konuşma sınavının "Gemeinsam etwas planen" bölümünde "Ich habe einen Vorschlag" cümlesi altın değerindedir!'
    }),

    noun({
      w: 'Verantwortung', art: 'die', lvl: 'B1', pron: 'fer-ANT-vor-tung',
      tr: 'sorumluluk', other: ['mesuliyet'],
      pl: 'die Verantwortungen (genelde tekil)', gen: 'der Verantwortung',
      tip: '-ung son ekli olduğu için kesinlikle "die" alır.',
      cols: [
        ['Verantwortung übernehmen', 'sorumluluk üstlenmek', 'übernehmen', 'En önemli kalıp!'],
        ['Verantwortung tragen', 'sorumluluk taşımak', 'tragen', 'Çok yaygın'],
        ['zur Verantwortung ziehen', 'hesap sormak / sorumlu tutmak', 'ziehen', 'B2 kalıbı']
      ],
      rek: [['Verantwortung für + Akkusativ', '... için sorumluluk']],
      ex: [
        ['Als Teamleiter muss man viel Verantwortung übernehmen.', 'Takım lideri olarak çok sorumluluk üstlenmek gerekir.'],
        ['Jeder trägt selbst die Verantwortung für seine Gesundheit.', 'Herkes kendi sağlığının sorumluluğunu taşır.']
      ],
      syn: ['Pflicht', 'Zuständigkeit'], ant: ['Verantwortungslosigkeit'],
      uTip: '"Sorumluluk almak" için Almancada "nehmen" değil "übernehmen" veya "tragen" kullanılır.'
    }),

    noun({
      w: 'Lösung', art: 'die', lvl: 'B1', pron: 'LÖ-zung',
      tr: 'çözüm', other: ['çözelti (kimya)'],
      pl: 'die Lösungen', gen: 'der Lösung',
      tip: '-ung ile bittiği için "die".',
      cols: [
        ['eine Lösung finden', 'bir çözüm bulmak', 'finden', 'En yaygın kalıp'],
        ['eine Lösung suchen', 'çözüm aramak', 'suchen', 'Günlük'],
        ['eine gemeinsame Lösung erarbeiten', 'ortak çözüm üretmek', 'erarbeiten', 'İş / B2']
      ],
      rek: [['Lösung für + Akkusativ', '... için çözüm']],
      ex: [
        ['Mach dir keine Sorgen, wir finden bestimmt eine Lösung.', 'Endişelenme, mutlaka bir çözüm buluruz.'],
        ['Das ist leider keine dauerhafte Lösung für das Problem.', 'Bu maalesef sorun için kalıcı bir çözüm değil.']
      ],
      syn: ['Ausweg', 'Antwort'], ant: ['Problem'],
      uTip: '"Soruna çözüm" derken Dativ değil "Lösung für das Problem" (für + Akkusativ) kullanılır.'
    }),

    noun({
      w: 'Bedingung', art: 'die', lvl: 'B1', pron: 'be-DİN-gung',
      tr: 'şart, koşul', other: ['durum (çoğulda: çalışma koşulları)'],
      pl: 'die Bedingungen', gen: 'der Bedingung',
      tip: '-ung son eki → daima "die".',
      cols: [
        ['eine Bedingung stellen', 'şart koşmak', 'stellen', 'Nomen-Verb kalıbı'],
        ['eine Bedingung erfüllen', 'bir şartı yerine getirmek', 'erfüllen', 'Resmi / B1-B2'],
        ['unter einer Bedingung', 'tek bir şartla', 'unter', 'Günlük konuşma']
      ],
      rek: [['unter der Bedingung, dass ...', '... şartıyla']],
      ex: [
        ['Ich helfe dir gern, aber unter einer Bedingung: Du musst pünktlich sein!', 'Sana memnuniyetle yardım ederim ama tek şartla: Dakik olmalısın!'],
        ['Die Arbeitsbedingungen in der neuen Firma sind sehr gut.', 'Yeni şirketteki çalışma koşulları çok iyi.']
      ],
      syn: ['Voraussetzung', 'Anforderung'], ant: ['Bedingungslosigkeit'],
      uTip: '"Şart koymak" → "eine Bedingung stellen", "şartı sağlamak" → "eine Bedingung erfüllen".'
    }),

    noun({
      w: 'Interesse', art: 'das', lvl: 'B1', pron: 'in-te-RES-se',
      tr: 'ilgi, alaka', other: ['çıkar, menfaat'],
      pl: 'die Interessen', gen: 'des Interesses',
      tip: 'İstisna! -e ile bitmesine rağmen "das Interesse" nötrdür ("das").',
      cols: [
        ['Interesse haben an + Dativ', 'bir şeye ilgi duymak', 'haben', 'En temel kullanım'],
        ['Interesse zeigen', 'ilgi göstermek', 'zeigen', 'Günlük & iş'],
        ['Interesse wecken', 'ilgi uyandırmak', 'wecken', 'B2 kalıbı'],
        ['das Interesse verlieren', 'ilgisini kaybetmek', 'verlieren', 'Günlük']
      ],
      rek: [['Interesse an + Dativ', '... konusunda ilgi']],
      ex: [
        ['Ich habe großes Interesse an der Stelle als Projektmanager.', 'Proje yöneticisi pozisyonuna büyük ilgi duyuyorum.'],
        ['Nach zehn Minuten habe ich das Interesse an dem Film verloren.', 'On dakika sonra filme olan ilgimi kaybettim.']
      ],
      syn: ['Neugier', 'Begeisterung'], ant: ['Desinteresse', 'Langeweile'],
      uTip: 'Sonu -e ile bittiği için "die" sanılır ama kesinlikle "das Interesse"dir ve "an + Dativ" alır!'
    }),

    noun({
      w: 'Ergebnis', art: 'das', lvl: 'B1', pron: 'er-GEB-nis',
      tr: 'sonuç, netice', other: ['skor, sınav sonucu'],
      pl: 'die Ergebnisse', gen: 'des Ergebnisses',
      tip: '-nis son ekiyle biten isimlerin çoğu (das Ergebnis, das Erlebnis, das Verständnis) "das" alır!',
      cols: [
        ['zu einem Ergebnis kommen', 'bir sonuca varmak', 'kommen', 'Çok sık kullanılır'],
        ['ein Ergebnis erzielen', 'bir sonuç elde etmek', 'erzielen', 'B2 / resmi'],
        ['ein Ergebnis präsentieren', 'sonucu sunmak', 'präsentieren', 'İş / sınav']
      ],
      rek: [['Ergebnis + Genitiv / von + Dativ', '... sonucu']],
      ex: [
        ['Wann bekommen wir endlich die Ergebnisse der Prüfung?', 'Sınav sonuçlarını nihayet ne zaman alacağız?'],
        ['Nach langer Diskussion sind wir zu einem guten Ergebnis gekommen.', 'Uzun tartışmadan sonra iyi bir sonuca vardık.']
      ],
      syn: ['Resultat', 'Folge'], ant: ['Ursache'],
      uTip: 'Çoğulda -s çiftleşir: das Ergebnis → die Ergebnisse.'
    }),

    noun({
      w: 'Gelegenheit', art: 'die', lvl: 'B1', pron: 'ge-LE-gen-hayt',
      tr: 'fırsat, imkan', other: ['vesile'],
      pl: 'die Gelegenheiten', gen: 'der Gelegenheit',
      tip: '-heit ve -keit ile biten tüm isimler istisnasız "die" alır!',
      cols: [
        ['eine Gelegenheit nutzen', 'bir fırsatı değerlendirmek', 'nutzen', 'En yaygın kalıp'],
        ['eine Gelegenheit verpassen', 'bir fırsatı kaçırmak', 'verpassen', 'Günlük'],
        ['bei Gelegenheit', 'fırsat buldukça / müsait olunca', 'bei', 'Günlük konuşma']
      ],
      rek: [['Gelegenheit zu + Dativ', '... için fırsat']],
      ex: [
        ['Ich möchte die Gelegenheit nutzen und mich bei euch bedanken.', 'Bu fırsatı değerlendirip size teşekkür etmek istiyorum.'],
        ['Ruf mich bei Gelegenheit mal wieder an!', 'Fırsat bulunca beni yine ara!']
      ],
      syn: ['Chance', 'Möglichkeit'], ant: ['Pech'],
      uTip: '"Fırsat bulunca" demek için günlük dilde "bei Gelegenheit" çok doğal durur.'
    }),

    noun({
      w: 'Fehler', art: 'der', lvl: 'B1', pron: 'FE-ler',
      tr: 'hata, yanlış', other: ['kusur, arıza'],
      pl: 'die Fehler', gen: 'des Fehlers',
      tip: '-er ile biten isimlerin büyük çoğunluğu "der" alır (çoğulda değişmez: die Fehler).',
      cols: [
        ['einen Fehler machen', 'hata yapmak', 'machen', 'Günlük'],
        ['einen Fehler begehen', 'hata işlemek', 'begehen', 'Daha resmi / B2'],
        ['aus Fehlern lernen', 'hatalardan ders çıkarmak', 'lernen', 'Çok yaygın'],
        ['einen Fehler zugeben', 'hatasını kabul etmek', 'zugeben', 'Günlük']
      ],
      rek: [['Fehler bei + Dativ / in + Dativ', '... konusunda hata']],
      ex: [
        ['Keine Panik, jeder macht am Anfang Fehler beim Deutschlernen.', 'Panik yapma, Almanca öğrenirken başta herkes hata yapar.'],
        ['Wichtig ist, dass man aus seinen Fehlern lernt.', 'Önemli olan hatalarından ders çıkarmaktır.']
      ],
      syn: ['Irrtum', 'Mangel'], ant: ['Richtigkeit'],
      uTip: 'Tekili ve çoğulu aynıdır: der Fehler → die Fehler.'
    }),

    noun({
      w: 'Ziel', art: 'das', lvl: 'B1', pron: 'tsil',
      tr: 'hedef, amaç, varış noktası', other: ['gaye'],
      pl: 'die Ziele', gen: 'des Ziels',
      tip: 'Tek heceli nötr isim — "das Ziel" olarak kalıpla ezberle.',
      cols: [
        ['ein Ziel erreichen', 'bir hedefe ulaşmak', 'erreichen', 'En temel kalıp'],
        ['sich ein Ziel setzen', 'kendine hedef koymak', 'setzen', 'Çok yaygın'],
        ['ein Ziel verfolgen', 'bir amacın peşinden gitmek', 'verfolgen', 'B2 dili']
      ],
      rek: [['das Ziel haben, zu + Infinitiv', '... hedefi olmak']],
      ex: [
        ['Mein Ziel ist es, dieses Jahr die B2-Prüfung zu bestehen.', 'Hedefim bu yıl B2 sınavını geçmek.'],
        ['Nach fünf Stunden Fahrt haben wir endlich unser Ziel erreicht.', 'Beş saatlik yolculuktan sonra nihayet varış noktamıza ulaştık.']
      ],
      syn: ['Zweck', 'Absicht'], ant: ['Ausgangspunkt'],
      uTip: '"Kendine hedef koymak" için "sich (Dativ) ein Ziel setzen" kullanılır: Ich setze mir ein Ziel.'
    }),

    noun({
      w: 'Frage', art: 'die', lvl: 'B1', pron: 'FRA-ge',
      tr: 'soru', other: ['mesele, konu'],
      pl: 'die Fragen', gen: 'der Frage',
      tip: '-e ile biten isimlerin büyük çoğunluğu "die" alır.',
      cols: [
        ['eine Frage stellen', 'soru sormak', 'stellen', 'En kritik kalıp!'],
        ['eine Frage beantworten', 'bir soruyu yanıtlamak', 'beantworten', 'Günlük'],
        ['in Frage kommen', 'söz konusu olmak / uygun olmak', 'kommen', 'B2 kalıbı!'],
        ['in Frage stellen', 'sorgulamak / şüpheye düşürmek', 'stellen', 'B2 kalıbı!']
      ],
      rek: [['Frage nach + Dativ / zu + Dativ', '... hakkında soru']],
      ex: [
        ['Entschuldigung, darf ich Ihnen kurz eine Frage stellen?', 'Affedersiniz, size kısaca bir soru sorabilir miyim?'],
        ['Für mich kommt ein Umzug im Moment nicht in Frage.', 'Benim için şu an taşınmak söz konusu bile değil.']
      ],
      syn: ['Anfrage', 'Problem'], ant: ['Antwort'],
      uTip: '"Soru sormak" = "eine Frage stellen" (asla "fragen eine Frage" deme!).'
    }),

    noun({
      w: 'Meinung', art: 'die', lvl: 'B1', pron: 'MAY-nung',
      tr: 'fikir, görüş, kanaat', other: ['düşünce'],
      pl: 'die Meinungen', gen: 'der Meinung',
      tip: '-ung ile bittiği için daima "die".',
      cols: [
        ['seine Meinung sagen / äußern', 'fikrini söylemek / ifade etmek', 'sagen', 'Çok yaygın'],
        ['der Meinung sein, dass ...', '... görüşünde olmak', 'sein', 'B1/B2 tartışma'],
        ['seine Meinung ändern', 'fikrini değiştirmek', 'ändern', 'Günlük'],
        ['gleicher / anderer Meinung sein', 'aynı / farklı fikirde olmak', 'sein', 'Sınav favorisi']
      ],
      rek: [['Meinung zu + Dativ / über + Akk.', '... hakkındaki görüş']],
      ex: [
        ['Meiner Meinung nach sollten wir mehr auf die Umwelt achten.', 'Bence çevreye daha fazla dikkat etmeliyiz.'],
        ['Ich bin da ganz deiner Meinung!', 'Bu konuda tamamen seninle aynı fikirdeyim!']
      ],
      syn: ['Ansicht', 'Auffassung'], ant: ['Tatsache'],
      uTip: 'B1/B2 konuşmada "Meiner Meinung nach + FİİL" sırasına dikkat et (örn. Meiner Meinung nach ist das richtig).'
    }),

    noun({
      w: 'Unterschied', art: 'der', lvl: 'B1', pron: 'UN-ter-şit',
      tr: 'fark, ayrım', other: ['farklılık'],
      pl: 'die Unterschiede', gen: 'des Unterschieds',
      tip: 'Fiil kökünden türeyen (unterscheiden → der Unterschied) isimler genelde "der" alır.',
      cols: [
        ['einen Unterschied machen', 'fark yaratmak / ayrım yapmak', 'machen', 'Çok yaygın'],
        ['einen Unterschied feststellen', 'fark tespit etmek', 'feststellen', 'B2 dili'],
        ['im Unterschied zu + Dativ', '... aksine / ... farkla', 'zu', 'B2 bağlaç kalıbı']
      ],
      rek: [['Unterschied zwischen + Dativ', '... arasındaki fark']],
      ex: [
        ['Gibt es einen großen Unterschied zwischen B1 und B2?', 'B1 ile B2 arasında büyük bir fark var mı?'],
        ['Für mich macht es keinen Unterschied, ob wir heute oder morgen gehen.', 'Bugün ya da yarın gitmemiz benim için fark etmez.']
      ],
      syn: ['Differenz', 'Abweichung'], ant: ['Gemeinsamkeit', 'Ähnlichkeit'],
      uTip: '"Benim için fark etmez" = "Das macht für mich keinen Unterschied".'
    }),

    // ===================== GOETHE B2 NOUNS =====================
    noun({
      w: 'Rücksicht', art: 'die', lvl: 'B2', pron: 'RÜK-ziht',
      tr: 'anlayış, özen, dikkate alma', other: ['düşüncelilik'],
      pl: 'die Rücksichten (genelde tekil)', gen: 'der Rücksicht',
      tip: '"die Sicht" (bakış) dişil olduğu için "die Rücksicht" de "die" alır.',
      cols: [
        ['Rücksicht nehmen auf + Akk.', 'birini/bir şeyi dikkate almak, anlayış göstermek', 'nehmen', 'En meşhur B2 kalıbı!'],
        ['aus Rücksicht auf + Akk.', '... hatırına / ... düşüncesiyle', 'aus', 'Edat kalıbı'],
        ['ohne Rücksicht auf + Akk.', '... gözetmeden', 'ohne', 'B2/C1']
      ],
      rek: [['Rücksicht nehmen auf + Akkusativ', '... dikkate almak']],
      ex: [
        ['Bitte nimm Rücksicht auf die Nachbarn und dreh die Musik leiser.', 'Lütfen komşuları düşün ve müziğin sesini kıs.'],
        ['Aus Rücksicht auf seine Gesundheit macht er jetzt mehr Sport.', 'Sağlığını gözeterek artık daha fazla spor yapıyor.']
      ],
      syn: ['Verständnis', 'Nachsicht'], ant: ['Egoismus'],
      uTip: 'Neredeyse her zaman "nehmen" fiili ve "auf + Akkusativ" ile kullanılır.'
    }),

    noun({
      w: 'Eindruck', art: 'der', lvl: 'B2', pron: 'AYN-druk',
      tr: 'izlenim, etki', other: ['intiba'],
      pl: 'die Eindrücke', gen: 'des Eindrucks',
      tip: '"der Druck" eril olduğu için tüm bileşikleri (der Eindruck, der Ausdruck) "der" alır.',
      cols: [
        ['einen guten Eindruck machen', 'iyi bir izlenim bırakmak', 'machen', 'Günlük & mülakat'],
        ['einen bleibenden Eindruck hinterlassen', 'kalıcı izlenim bırakmak', 'hinterlassen', 'B2 kalıbı'],
        ['den Eindruck haben, dass ...', '... izlenimine kapılmak', 'haben', 'Çok yaygın']
      ],
      rek: [['Eindruck von + Dativ', '... hakkında izlenim']],
      ex: [
        ['Beim Vorstellungsgespräch möchte ich einen guten Eindruck machen.', 'İş görüşmesinde iyi bir izlenim bırakmak istiyorum.'],
        ['Ich habe den Eindruck, dass er heute etwas gestresst ist.', 'Bugün biraz stresli olduğu izlenimine kapıldım.']
      ],
      syn: ['Gefühl', 'Wirkung'], ant: [],
      uTip: '"... gibi hissediyorum / bana öyle geliyor" demek için "Ich habe den Eindruck, dass ..." harika bir B2 kalıbıdır.'
    }),

    noun({
      w: 'Maßnahme', art: 'die', lvl: 'B2', pron: 'MAS-na-me',
      tr: 'önlem, tedbir', other: ['uygulama'],
      pl: 'die Maßnahmen', gen: 'der Maßnahme',
      tip: '-e ile biten dişil isim: "die Maßnahme".',
      cols: [
        ['Maßnahmen ergreifen', 'önlem almak (harekete geçmek)', 'ergreifen', 'B2 favori kalıbı!'],
        ['Maßnahmen treffen', 'tedbir almak', 'treffen', 'Çok yaygın'],
        ['Maßnahmen umsetzen', 'önlemleri uygulamak', 'umsetzen', 'Haber / iş dili']
      ],
      rek: [['Maßnahmen gegen + Akk. / für + Akk.', '... karşı / ... için önlemler']],
      ex: [
        ['Die Stadt muss dringend Maßnahmen gegen den Verkehr ergreifen.', 'Şehir trafiğe karşı acilen önlem almalı.'],
        ['Welche Maßnahmen wurden zum Umweltschutz getroffen?', 'Çevre koruması için hangi tedbirler alındı?']
      ],
      syn: ['Schritt', 'Vorkehrung'], ant: ['Untätigkeit'],
      uTip: '"Önlem almak" = "Maßnahmen ergreifen" veya "Maßnahmen treffen".'
    }),

    noun({
      w: 'Einfluss', art: 'der', lvl: 'B2', pron: 'AYN-flus',
      tr: 'etki, nüfuz', other: ['tesir'],
      pl: 'die Einflüsse', gen: 'des Einflusses',
      tip: '"der Fluss" eril olduğu için "der Einfluss" da "der" alır.',
      cols: [
        ['Einfluss haben auf + Akk.', 'üzerinde etkisi olmak', 'haben', 'En temel kullanım'],
        ['Einfluss ausüben auf + Akk.', 'üzerinde etki/baskı kurmak', 'ausüben', 'B2/C1 kalıbı'],
        ['Einfluss nehmen auf + Akk.', 'etki etmek / yönlendirmek', 'nehmen', 'Resmi']
      ],
      rek: [['Einfluss auf + Akkusativ', '... üzerinde etki']],
      ex: [
        ['Schlaf hat einen riesigen Einfluss auf unsere Konzentration.', 'Uykunun konsantrasyonumuz üzerinde devasa bir etkisi var.'],
        ['Soziale Medien üben großen Einfluss auf Jugendliche aus.', 'Sosyal medya gençler üzerinde büyük etki oluşturuyor.']
      ],
      syn: ['Wirkung', 'Auswirkung'], ant: ['Einflusslosigkeit'],
      uTip: 'Daima "auf + Akkusativ" ile kullanılır (auf die Gesundheit, auf mich).'
    }),

    noun({
      w: 'Kritik', art: 'die', lvl: 'B2', pron: 'kri-TİK',
      tr: 'eleştiri, tenkit', other: ['yorum'],
      pl: 'die Kritiken', gen: 'der Kritik',
      tip: '-ik son ekiyle biten kelimelerin neredeyse tamamı (die Musik, die Politik, die Kritik) "die" alır!',
      cols: [
        ['Kritik üben an + Dativ', 'eleştiri yöneltmek / eleştirmek', 'üben', 'B2 altın kalıbı!'],
        ['auf Kritik stoßen', 'eleştiriyle karşılaşmak', 'stoßen', 'Haber / B2'],
        ['Kritik annehmen', 'eleştiriyi kabul etmek', 'annehmen', 'Günlük']
      ],
      rek: [['Kritik an + Dativ', '... yönelik eleştiri']],
      ex: [
        ['Viele Bürger üben Kritik an den steigenden Mietpreisen.', 'Birçok vatandaş artan kira fiyatlarını eleştiriyor.'],
        ['Konstruktive Kritik hilft mir immer, besser zu werden.', 'Yapıcı eleştiri daha iyi olmama her zaman yardımcı olur.']
      ],
      syn: ['Tadel', 'Beanstandung'], ant: ['Lob'],
      uTip: '"Eleştiri yapmak" için "machen" yerine "Kritik üben an + Dativ" kullan!'
    }),

    noun({
      w: 'Verfügung', art: 'die', lvl: 'B2', pron: 'fer-FÜ-gung',
      tr: 'kullanım, emre amadelik, tasarruf', other: ['kararname'],
      pl: 'die Verfügungen', gen: 'der Verfügung',
      tip: '-ung son eki → daima "die".',
      cols: [
        ['zur Verfügung stehen', 'kullanıma hazır / müsait olmak', 'stehen', 'En sık çıkan B2 kalıbı!'],
        ['zur Verfügung stellen', 'kullanıma sunmak / sağlamak', 'stellen', 'Çok yaygın iş/sınav'],
        ['etwas zur Verfügung haben', 'elinde / kullanımında olmak', 'haben', 'Günlük']
      ],
      rek: [['jemandem (Dat.) zur Verfügung stehen', 'birinin hizmetinde/emrinde olmak']],
      ex: [
        ['Bei Fragen stehe ich Ihnen jederzeit gern zur Verfügung.', 'Sorularınız olursa her zaman memnuniyetle yardımcı olmaya hazırım.'],
        ['Die Firma stellt jedem Mitarbeiter einen Laptop zur Verfügung.', 'Şirket her çalışana bir dizüstü bilgisayar sağlıyor.']
      ],
      syn: ['Bereitstellung'], ant: [],
      uTip: 'E-posta bitişlerinde "Für Rückfragen stehe ich Ihnen gern zur Verfügung" kalıbı çok profesyoneldir!'
    }),

    noun({
      w: 'Verständnis', art: 'das', lvl: 'B2', pron: 'fer-ŞTENT-nis',
      tr: 'anlayış, kavrayış', other: ['hoşgörü'],
      pl: '— (tekil kullanılır)', gen: 'des Verständnisses',
      tip: '-nis son ekli isimler çoğunlukla "das" alır (das Verständnis, das Ergebnis).',
      cols: [
        ['Verständnis haben für + Akk.', 'bir şeye anlayış göstermek', 'haben', 'Çok yaygın'],
        ['Verständnis zeigen für + Akk.', 'anlayış sergilemek', 'zeigen', 'Günlük / iş'],
        ['um Verständnis bitten', 'anlayış rica etmek', 'bitten', 'Resmi / duyuru']
      ],
      rek: [['Verständnis für + Akkusativ', '... için anlayış']],
      ex: [
        ['Vielen Dank für Ihr Verständnis!', 'Anlayışınız için çok teşekkür ederiz!'],
        ['Ich habe volles Verständnis für deine schwierige Situation.', 'Zor durumuna tamamen anlayış gösteriyorum.']
      ],
      syn: ['Einsicht', 'Mitgefühl'], ant: ['Unverständnis'],
      uTip: 'Almanya\'da tren/kurum duyurularında en çok duyacağın cümle: "Wir bitten um Ihr Verständnis."'
    }),

    noun({
      w: 'Auswirkung', art: 'die', lvl: 'B2', pron: 'AUS-vir-kung',
      tr: 'etki, yansıma, sonuç', other: ['tesir'],
      pl: 'die Auswirkungen', gen: 'der Auswirkung',
      tip: '-ung son ekli → kesinlikle "die".',
      cols: [
        ['Auswirkungen haben auf + Akk.', 'üzerinde etkileri olmak', 'haben', 'B2 temel kalıp'],
        ['positive / negative Auswirkungen', 'olumlu / olumsuz etkiler', 'negativ', 'Tartışma dili'],
        ['Auswirkungen spüren', 'etkilerini hissetmek', 'spüren', 'Günlük']
      ],
      rek: [['Auswirkungen auf + Akkusativ', '... üzerindeki etkiler']],
      ex: [
        ['Der Klimawandel hat starke Auswirkungen auf das Wetter.', 'İklim değişikliğinin hava durumu üzerinde güçlü etkileri var.'],
        ['Wir spüren die Auswirkungen der Inflation jeden Tag im Supermarkt.', 'Enflasyonun etkilerini her gün süpermarkette hissediyoruz.']
      ],
      syn: ['Folge', 'Wirkung', 'Einfluss'], ant: ['Ursache'],
      uTip: 'Genellikle çoğul olarak "Auswirkungen haben auf + Akk." şeklinde kullanılır.'
    }),

    noun({
      w: 'Zusammenhang', art: 'der', lvl: 'B2', pron: 'tsu-ZAM-men-hang',
      tr: 'bağlantı, bağlam, ilişki', other: ['ilgi, alaka'],
      pl: 'die Zusammenhänge', gen: 'des Zusammenhangs',
      tip: '"der Hang" eril olduğu için "der Zusammenhang" da "der" alır.',
      cols: [
        ['im Zusammenhang stehen mit + Dat.', 'ile bağlantılı olmak', 'stehen', 'B2 kalıbı!'],
        ['in diesem Zusammenhang', 'bu bağlamda / bu vesileyle', 'dieser', 'Sunum & yazı favorisi'],
        ['einen Zusammenhang erkennen', 'bir bağlantı görmek', 'erkennen', 'B2/C1']
      ],
      rek: [['Zusammenhang mit + Dativ / zwischen + Dat.', '... ile / ... arasındaki bağlantı']],
      ex: [
        ['In diesem Zusammenhang möchte ich noch einen wichtigen Punkt erwähnen.', 'Bu bağlamda önemli bir noktaya daha değinmek istiyorum.'],
        ['Stress steht oft in direktem Zusammenhang mit Schlafproblemen.', 'Stres genellikle uyku sorunlarıyla doğrudan bağlantılıdır.']
      ],
      syn: ['Verbindung', 'Kontext', 'Beziehung'], ant: ['Trennung'],
      uTip: 'B2 yazma ve sunum sınavında paragraf bağlarken "In diesem Zusammenhang..." ifadesi yüksek puan getirir.'
    }),

    noun({
      w: 'Voraussetzung', art: 'die', lvl: 'B2', pron: 'for-AUS-zet-sung',
      tr: 'ön koşul, gereklilik', other: ['şart'],
      pl: 'die Voraussetzungen', gen: 'der Voraussetzung',
      tip: '-ung son ekli → "die".',
      cols: [
        ['eine Voraussetzung erfüllen', 'bir ön koşulu sağlamak', 'erfüllen', 'En yaygın kalıp'],
        ['eine Voraussetzung schaffen', 'gerekli şartı oluşturmak', 'schaffen', 'B2 dili'],
        ['unter der Voraussetzung, dass ...', '... şartıyla', 'unter', 'Resmi']
      ],
      rek: [['Voraussetzung für + Akkusativ', '... için ön koşul']],
      ex: [
        ['Gute Deutschkenntnisse sind eine Voraussetzung für diesen Job.', 'İyi Almanca bilgisi bu iş için bir ön koşuldur.'],
        ['Ich erfülle fast alle Voraussetzungen in der Stellenanzeige.', 'İş ilanındaki ön koşulların neredeyse hepsini karşılıyorum.']
      ],
      syn: ['Bedingung', 'Anforderung'], ant: [],
      uTip: 'İş ilanlarında çok çıkar: "Voraussetzungen" = Aranan Nitelikler.'
    }),

    noun({
      w: 'Risiko', art: 'das', lvl: 'B2', pron: 'Rİ-zi-ko',
      tr: 'risk, tehlike', other: ['göze alınan tehlike'],
      pl: 'die Risiken', gen: 'des Risikos',
      tip: '-o ile biten yabancı kökenli isimlerin çoğu (das Risiko, das Konto, das Büro) "das" alır.',
      cols: [
        ['ein Risiko eingehen', 'risk almak / göze almak', 'eingehen', 'En kritik B2 kalıbı!'],
        ['das Risiko minimieren / senken', 'riski azaltmak', 'senken', 'İş / tıp'],
        ['auf eigenes Risiko', 'kendi sorumluluğunda / riski kendine ait', 'eigen', 'Günlük']
      ],
      rek: [['Risiko für + Akkusativ', '... için risk']],
      ex: [
        ['Wer ein eigenes Unternehmen gründet, muss ein gewisses Risiko eingehen.', 'Kendi işini kuran kişi belli bir riski göze almak zorundadır.'],
        ['Bei diesem Vertrag ist mir das Risiko einfach zu hoch.', 'Bu sözleşmede risk benim için fazla yüksek.']
      ],
      syn: ['Gefahr', 'Wagnis'], ant: ['Sicherheit'],
      uTip: 'Çoğuluna dikkat: "die Risikos" değil, "die Risiken"! Ve "risk almak" = "ein Risiko eingehen".'
    }),

    noun({
      w: 'Absicht', art: 'die', lvl: 'B2', pron: 'AP-ziht',
      tr: 'niyet, kasıt, maksat', other: ['amaç'],
      pl: 'die Absichten', gen: 'der Absicht',
      tip: '"die Sicht" dişil olduğu için "die Absicht" de "die" alır.',
      cols: [
        ['die Absicht haben, zu ...', '... niyetinde olmak', 'haben', 'Çok yaygın'],
        ['mit Absicht', 'bilerek, kasten', 'mit', 'Günlük konuşma!'],
        ['ohne Absicht', 'istemeden, kasıtsız', 'ohne', 'Günlük konuşma!']
      ],
      rek: [['in der Absicht, zu + Infinitiv', '... maksadıyla']],
      ex: [
        ['Entschuldigung, das habe ich wirklich nicht mit Absicht gemacht!', 'Özür dilerim, bunu gerçekten bilerek yapmadım!'],
        ['Ich habe die Absicht, nächstes Jahr in Deutschland zu arbeiten.', 'Gelecek yıl Almanya\'da çalışma niyetindeyim.']
      ],
      syn: ['Vorhaben', 'Plan', 'Ziel'], ant: ['Zufall'],
      uTip: 'Günlük hayatta en sık duyacağın kalıp: "Das war keine Absicht!" (Kasten olmadı!)'
    }),

    noun({
      w: 'Wert', art: 'der', lvl: 'B2', pron: 'vert',
      tr: 'değer, kıymet', other: ['ölçüm değeri (kan değeri vb.)'],
      pl: 'die Werte', gen: 'des Wertes',
      tip: 'Tek heceli eril isim: "der Wert".',
      cols: [
        ['Wert legen auf + Akkusativ', 'bir şeye önem/değer vermek', 'legen', 'En önemli B2 kalıbı!'],
        ['an Wert gewinnen / verlieren', 'değer kazanmak / kaybetmek', 'verlieren', 'Ekonomi / günlük'],
        ['großen Wert auf Qualität legen', 'kaliteye büyük önem vermek', 'legen', 'İş / günlük']
      ],
      rek: [['Wert legen auf + Akkusativ', '... önem vermek']],
      ex: [
        ['Ich lege großen Wert auf Pünktlichkeit und Ehrlichkeit.', 'Dakikliğe ve dürüstlüğe büyük önem veririm.'],
        ['Dieses alte Haus hat für unsere Familie einen hohen emotionalen Wert.', 'Bu eski evin ailemiz için yüksek bir manevi değeri var.']
      ],
      syn: ['Bedeutung', 'Preis'], ant: ['Wertlosigkeit'],
      uTip: '"Önem vermek" için "geben" değil "Wert legen auf + Akk." kullanılır!'
    }),

    noun({
      w: 'Rolle', art: 'die', lvl: 'B2', pron: 'ROL-le',
      tr: 'rol, görev', other: ['rulo'],
      pl: 'die Rollen', gen: 'der Rolle',
      tip: '-e ile biten dişil isim: "die Rolle".',
      cols: [
        ['eine große / wichtige Rolle spielen', 'büyük / önemli bir rol oynamak', 'spielen', 'Çok yaygın!'],
        ['keine Rolle spielen', 'hiç önemli olmamak / fark etmemek', 'spielen', 'Günlük konuşma!'],
        ['eine Rolle übernehmen', 'bir rol üstlenmek', 'übernehmen', 'B2']
      ],
      rek: [['eine Rolle spielen bei + Dat. / für + Akk.', '... konusunda rol oynamak']],
      ex: [
        ['Geld spielt für mich nicht die wichtigste Rolle, sondern Zufriedenheit.', 'Benim için para en önemli rolü oynamıyor, memnuniyet önemli.'],
        ['Es spielt keine Rolle, wie alt man ist, wenn man Neues lernen will.', 'Yeni bir şey öğrenmek istiyorsan kaç yaşında olduğun fark etmez.']
      ],
      syn: ['Bedeutung', 'Funktion'], ant: [],
      uTip: '"Hiç fark etmez / önemi yok" demek için "Das spielt keine Rolle" günlük dilde harikadır!'
    }),

    noun({
      w: 'Mühe', art: 'die', lvl: 'B2', pron: 'MÜ-he',
      tr: 'çaba, zahmet, emek', other: ['gayret'],
      pl: 'die Mühen', gen: 'der Mühe',
      tip: '-e ile biten dişil isim: "die Mühe".',
      cols: [
        ['sich (Dat.) Mühe geben', 'çaba göstermek, özen göstermek', 'geben', 'En yaygın kalıp!'],
        ['sich die Mühe machen', 'zahmete girmek', 'machen', 'Günlük'],
        ['der Mühe wert sein', 'emeğe / zahmete değmek', 'sein', 'B2']
      ],
      rek: [['sich Mühe geben bei + Dativ / mit + Dativ', '... konusunda çaba göstermek']],
      ex: [
        ['Ich gebe mir wirklich viel Mühe, jeden Tag Deutsch zu üben.', 'Her gün Almanca pratik yapmak için gerçekten çok çaba gösteriyorum.'],
        ['Danke, dass du dir so viel Mühe für mein Geburtstagsessen gemacht hast!', 'Doğum günü yemeğim için bu kadar zahmete girdiğin için teşekkürler!']
      ],
      syn: ['Anstrengung', 'Aufwand'], ant: ['Leichtigkeit'],
      uTip: '"sich Mühe geben" yapısında zamir Dativ\'dir: Ich gebe MIR Mühe, du gibst DIR Mühe!'
    }),

    noun({
      w: 'Kompromiss', art: 'der', lvl: 'B2', pron: 'kom-pro-MİS',
      tr: 'uzlaşma, orta yol', other: ['taviz'],
      pl: 'die Kompromisse', gen: 'des Kompromisses',
      tip: 'Eril isim: "der Kompromiss".',
      cols: [
        ['einen Kompromiss eingehen', 'uzlaşmaya varmak / orta yol bulmak', 'eingehen', 'En doğal B2 kalıbı'],
        ['einen Kompromiss finden / schließen', 'uzlaşma sağlamak', 'finden', 'Çok yaygın'],
        ['zu Kompromissen bereit sein', 'uzlaşmaya açık olmak', 'bereit', 'Tartışma dili']
      ],
      rek: [['Kompromiss zwischen + Dativ', '... arasında uzlaşma']],
      ex: [
        ['In einer Beziehung muss man manchmal einen Kompromiss eingehen.', 'Bir ilişkide bazen orta yolu bulmak gerekir.'],
        ['Am Ende haben wir einen guten Kompromiss für alle gefunden.', 'Sonunda herkes için iyi bir uzlaşma bulduk.']
      ],
      syn: ['Einigung', 'Ausgleich'], ant: ['Konflikt'],
      uTip: '"Uzlaşmak" için "einen Kompromiss eingehen" veya "finden" kullanılır.'
    }),

    // ===================== GOETHE B1 VERBS =====================
    verb({
      w: 'treffen', lvl: 'B1', pron: 'TREF-fın',
      tr: 'buluşmak, rastlamak; (karar/önlem) almak', other: ['isabet etmek', 'etkilemek'],
      pr: ['treffe', 'triffst', 'trifft', 'treffen', 'trefft', 'treffen'],
      pt: ['traf', 'trafst', 'traf', 'trafen', 'traft', 'trafen'],
      aux: 'haben', p2: 'getroffen',
      imp: ['Triff!', 'Trefft!', 'Treffen Sie!'],
      flags: ['düzensiz (unregelmäßig)', 'e → i değişimi'],
      cols: [
        ['eine Entscheidung treffen', 'karar vermek', 'Entscheidung', 'Nomen-Verb kalıbı'],
        ['Maßnahmen treffen', 'önlem almak', 'Maßnahme', 'B2 kalıbı'],
        ['Vorbereitungen treffen', 'hazırlık yapmak', 'Vorbereitung', 'Çok yaygın'],
        ['einen Freund treffen', 'bir arkadaşla buluşmak', 'Freund', 'Günlük']
      ],
      rek: [
        ['jemanden treffen (+ Akk.)', 'biriyle buluşmak / karşılaşmak'],
        ['sich mit jemandem treffen (+ Dat.)', 'biriyle randevulaşıp buluşmak']
      ],
      ex: [
        ['Gestern habe ich zufällig meinen alten Nachbarn in der Stadt getroffen.', 'Dün şehirde tesadüfen eski komşumla karşılaştım.'],
        ['Wollen wir uns heute Abend um sieben im Café treffen?', 'Bu akşam yedide kafede buluşalım mı?']
      ],
      syn: ['begegnen', 'fällen'], ant: ['verfehlen'],
      uTip: 'du triffst, er/sie/es trifft çekimlerinde e → i değişimini unutma!'
    }),

    verb({
      w: 'warten', lvl: 'B1', pron: 'VAR-tın',
      tr: 'beklemek', other: ['bakım yapmak (makine)'],
      pr: ['warte', 'wartest', 'wartet', 'warten', 'wartet', 'warten'],
      pt: ['wartete', 'wartetest', 'wartete', 'warteten', 'wartetet', 'warteten'],
      aux: 'haben', p2: 'gewartet',
      imp: ['Warte!', 'Wartet!', 'Warten Sie!'],
      flags: ['düzenli (regelmäßig)', '-t kök bitimi (-e- alır)'],
      cols: [
        ['auf den Bus / Zug warten', 'otobüsü / treni beklemek', 'Bus', 'Günlük'],
        ['auf eine Antwort warten', 'cevap beklemek', 'Antwort', 'İş / günlük']
      ],
      rek: [['warten auf + Akkusativ', 'birini / bir şeyi beklemek']],
      ex: [
        ['Ich warte schon seit zwanzig Minuten auf den Bus.', 'Yirmi dakikadır otobüsü bekliyorum.'],
        ['Warte kurz auf mich, ich ziehe nur schnell meine Jacke an!', 'Kısaca beni bekle, hemen ceketimi giyiyorum!']
      ],
      syn: ['abwarten'], ant: ['weitergehen'],
      uTip: '"Seni bekliyorum" derken mutlaka "auf" kullan: "Ich warte auf dich."'
    }),

    verb({
      w: 'sich freuen', lvl: 'B1', pron: 'zih FROY-ın', refl: true,
      tr: 'sevinmek; dört gözle beklemek', other: ['memnun olmak'],
      pr: ['freue mich', 'freust dich', 'freut sich', 'freuen uns', 'freut euch', 'freuen sich'],
      pt: ['freute mich', 'freutest dich', 'freute sich', 'freuten uns', 'freutet euch', 'freuten sich'],
      aux: 'haben', p2: 'gefreut',
      imp: ['Freu dich!', 'Freut euch!', 'Freuen Sie sich!'],
      flags: ['düzenli (regelmäßig)', 'dönüşlü (reflexiv)'],
      cols: [
        ['sich auf den Urlaub freuen', 'tatili dört gözle beklemek (gelecek)', 'Urlaub', 'auf = gelecek'],
        ['sich über das Geschenk freuen', 'hediyeye sevinmek (şimdi/geçmiş)', 'Geschenk', 'über = olmuş/olan']
      ],
      rek: [
        ['sich freuen auf + Akkusativ', 'gelecek bir şeyi dört gözle beklemek'],
        ['sich freuen über + Akkusativ', 'olmuş / olan bir şeye sevinmek']
      ],
      ex: [
        ['Ich freue mich riesig auf unser Treffen am Wochenende!', 'Hafta sonundaki buluşmamızı dört gözle bekliyorum!'],
        ['Er hat sich sehr über deine liebe Nachricht gefreut.', 'Güzel mesajına çok sevindi.']
      ],
      syn: ['froh sein'], ant: ['sich ärgern'],
      uTip: 'Altın kural: Gelecekse "auf", olmuşsa/oluyorsa "über"!'
    }),

    verb({
      w: 'teilnehmen', lvl: 'B1', pron: 'TAYL-ne-men',
      tr: 'katılmak, iştirak etmek', other: ['yer almak'],
      pr: ['nehme teil', 'nimmst teil', 'nimmt teil', 'nehmen teil', 'nehmt teil', 'nehmen teil'],
      pt: ['nahm teil', 'nahmst teil', 'nahm teil', 'nahmen teil', 'nahmt teil', 'nahmen teil'],
      aux: 'haben', p2: 'teilgenommen',
      imp: ['Nimm teil!', 'Nehmt teil!', 'Nehmen Sie teil!'],
      flags: ['ayrılabilir (trennbar)', 'düzensiz (unregelmäßig)'],
      cols: [
        ['an einem Kurs teilnehmen', 'bir kursa katılmak', 'Kurs', 'Çok yaygın'],
        ['an einer Besprechung teilnehmen', 'toplantıya katılmak', 'Besprechung', 'İş dili'],
        ['an einer Prüfung teilnehmen', 'sınava katılmak', 'Prüfung', 'Goethe sınavı']
      ],
      rek: [['teilnehmen an + Dativ', 'bir şeye katılmak']],
      ex: [
        ['Nimmst du nächste Woche auch an dem Deutschkurs teil?', 'Gelecek hafta sen de Almanca kursuna katılıyor musun?'],
        ['Über fünfzig Personen haben an dem Online-Seminar teilgenommen.', 'Çevrimiçi seminere elliden fazla kişi katıldı.']
      ],
      syn: ['mitmachen', 'dabei sein'], ant: ['fehlen', 'absagen'],
      uTip: 'Ayrılabilir fiildir ("Ich nehme ... teil") ve her zaman "an + Dativ" alır!'
    }),

    verb({
      w: 'stattfinden', lvl: 'B1', pron: 'ŞTAT-fin-dın',
      tr: 'gerçekleşmek, yapılmak, düzenlenmek', other: ['vuku bulmak'],
      pr: ['finde statt', 'findest statt', 'findet statt', 'finden statt', 'findet statt', 'finden statt'],
      pt: ['fand statt', 'fandst statt', 'fand statt', 'fanden statt', 'fandet statt', 'fanden statt'],
      aux: 'haben', p2: 'stattgefunden',
      imp: ['—', '—', '—'],
      flags: ['ayrılabilir (trennbar)', 'düzensiz (unregelmäßig)', 'genelde 3. tekil/çoğul'],
      cols: [
        ['die Prüfung findet statt', 'sınav gerçekleşiyor / yapılıyor', 'Prüfung', 'Çok yaygın'],
        ['das Konzert findet im Park statt', 'konser parkta yapılıyor', 'Konzert', 'Günlük']
      ],
      rek: [['stattfinden in / am / um', 'bir yerde / tarihte gerçekleşmek']],
      ex: [
        ['Wann und wo findet das Meeting morgen statt?', 'Yarınki toplantı ne zaman ve nerede yapılacak?'],
        ['Wegen des Regens hat das Fest drinnen stattgefunden.', 'Yağmur nedeniyle şenlik içeride gerçekleşti.']
      ],
      syn: ['passieren', 'erfolgen'], ant: ['ausfallen'],
      uTip: 'Etkinlikler, toplantılar, sınavlar için kullanılır ve ayrılır: "findet ... statt".'
    }),

    verb({
      w: 'vorschlagen', lvl: 'B1', pron: 'FOR-şla-gen',
      tr: 'önermek, teklif etmek', other: ['tavsiye etmek'],
      pr: ['schlage vor', 'schlägst vor', 'schlägt vor', 'schlagen vor', 'schlagt vor', 'schlagen vor'],
      pt: ['schlug vor', 'schlugst vor', 'schlug vor', 'schlugen vor', 'schlugt vor', 'schlugen vor'],
      aux: 'haben', p2: 'vorgeschlagen',
      imp: ['Schlag vor!', 'Schlagt vor!', 'Schlagen Sie vor!'],
      flags: ['ayrılabilir (trennbar)', 'düzensiz (a → ä)'],
      cols: [
        ['einen Termin vorschlagen', 'bir randevu/tarih önermek', 'Termin', 'Günlük & iş'],
        ['etwas Neues vorschlagen', 'yeni bir şey önermek', 'Vorschlag', 'Günlük']
      ],
      rek: [['jemandem (Dat.) etwas (Akk.) vorschlagen', 'birine bir şey önermek']],
      ex: [
        ['Ich schlage vor, dass wir erst essen und danach lernen.', 'Önce yemek yememizi, sonra çalışmamızı öneriyorum.'],
        ['Er hat ein tolles Restaurant in der Innenstadt vorgeschlagen.', 'Şehir merkezinde harika bir restoran önerdi.']
      ],
      syn: ['empfehlen', 'anregen'], ant: ['ablehnen'],
      uTip: 'İsim hali: "der Vorschlag". Ayrılabilir fiildir ve Perfekt\'te "hat vorgeschlagen" olur.'
    }),

    verb({
      w: 'entscheiden', lvl: 'B1', pron: 'ent-ŞAY-dın',
      tr: 'karar vermek', other: ['sonuçlandırmak'],
      pr: ['entscheide', 'entscheidest', 'entscheidet', 'entscheiden', 'entscheidet', 'entscheiden'],
      pt: ['entschied', 'entschiedst', 'entschied', 'entschieden', 'entschiedet', 'entschieden'],
      aux: 'haben', p2: 'entschieden',
      imp: ['Entscheide (dich)!', 'Entscheidet (euch)!', 'Entscheiden Sie (sich)!'],
      flags: ['ayrılamaz (untrennbar)', 'düzensiz (unregelmäßig)'],
      cols: [
        ['sich für / gegen etwas entscheiden', 'bir şeyden yana / karşı karar vermek', 'Entscheidung', 'En yaygın!'],
        ['spontan entscheiden', 'anlık karar vermek', 'spontan', 'Günlük']
      ],
      rek: [
        ['sich entscheiden für / gegen + Akk.', '... lehine / aleyhine karar vermek'],
        ['entscheiden über + Akk.', '... hakkında karar vermek']
      ],
      ex: [
        ['Ich kann mich einfach nicht entscheiden, welches Handy ich kaufen soll.', 'Hangi telefonu alacağıma bir türlü karar veremiyorum.'],
        ['Am Ende haben wir uns für die günstigere Wohnung entschieden.', 'Sonunda daha uygun fiyatlı daireye karar verdik.']
      ],
      syn: ['beschließen', 'wählen'], ant: ['zögern'],
      uTip: 'Ayrılamaz ön ek (ent-) olduğu için Partizip II\'de "ge-" almaz: "hat entschieden"!'
    }),

    verb({
      w: 'empfehlen', lvl: 'B1', pron: 'emp-FE-len',
      tr: 'tavsiye etmek, önermek', other: ['salık vermek'],
      pr: ['empfehle', 'empfiehlst', 'empfiehlt', 'empfehlen', 'empfehlt', 'empfehlen'],
      pt: ['empfahl', 'empfahlst', 'empfahl', 'empfahlen', 'empfahlt', 'empfahlen'],
      aux: 'haben', p2: 'empfohlen',
      imp: ['Empfiehl!', 'Empfehlt!', 'Empfehlen Sie!'],
      flags: ['ayrılamaz (untrennbar)', 'düzensiz (e → ie)'],
      cols: [
        ['ein Buch / einen Film empfehlen', 'kitap / film tavsiye etmek', 'Buch', 'Günlük'],
        ['wärmstens empfehlen', 'şiddetle / gönül rahatlığıyla tavsiye etmek', 'warm', 'Doğal ifade']
      ],
      rek: [['jemandem (Dat.) etwas (Akk.) empfehlen', 'birine bir şey tavsiye etmek']],
      ex: [
        ['Kannst du mir eine gute App zum Deutschlernen empfehlen?', 'Bana Almanca öğrenmek için iyi bir uygulama tavsiye edebilir misin?'],
        ['Der Arzt hat mir empfohlen, mehr Wasser zu trinken.', 'Doktor bana daha fazla su içmemi tavsiye etti.']
      ],
      syn: ['raten', 'vorschlagen'], ant: ['abraten'],
      uTip: 'Ayrılamaz (emp-) olduğu için "ge-" yok: "hat empfohlen".'
    }),

    verb({
      w: 'sich bewerben', lvl: 'B1', pron: 'zih be-VER-bın', refl: true,
      tr: 'iş / pozisyon / burs için başvurmak', other: ['talip olmak'],
      pr: ['bewerbe mich', 'bewirbst dich', 'bewirbt sich', 'bewerben uns', 'bewerbt euch', 'bewerben sich'],
      pt: ['bewarb mich', 'bewarbst dich', 'bewarb sich', 'bewarben uns', 'bewarbt euch', 'bewarben sich'],
      aux: 'haben', p2: 'beworben',
      imp: ['Bewirb dich!', 'Bewerbt euch!', 'Bewerben Sie sich!'],
      flags: ['ayrılamaz (untrennbar)', 'düzensiz (e → i)', 'dönüşlü (reflexiv)'],
      cols: [
        ['sich um eine Stelle bewerben', 'bir iş ilanına başvurmak', 'Stelle', 'En yaygın!'],
        ['sich bei einer Firma bewerben', 'bir şirkete başvurmak', 'Firma', 'İş arama']
      ],
      rek: [
        ['sich bewerben um + Akkusativ', 'bir iş/pozisyon/burs için başvurmak'],
        ['sich bewerben bei + Dativ', 'bir şirkete/kuruma başvurmak']
      ],
      ex: [
        ['Ich habe mich gestern um eine Stelle als Ingenieur beworben.', 'Dün mühendis pozisyonu için başvurdum.'],
        ['Bei wie vielen Firmen hast du dich schon beworben?', 'Şimdiye kadar kaç şirkete başvurdun?']
      ],
      syn: ['einen Antrag stellen'], ant: ['kündigen'],
      uTip: 'Şirket için "bei + Dativ", pozisyon için "um + Akkusativ" kullanılır!'
    }),

    verb({
      w: 'sich kümmern', lvl: 'B1', pron: 'zih KÜM-mern', refl: true,
      tr: 'ilgilenmek, bakmak, üstlenmek', other: ['özen göstermek'],
      pr: ['kümmere mich', 'kümmerst dich', 'kümmert sich', 'kümmern uns', 'kümmert euch', 'kümmern sich'],
      pt: ['kümmerte mich', 'kümmertest dich', 'kümmerte sich', 'kümmerten uns', 'kümmertet euch', 'kümmerten sich'],
      aux: 'haben', p2: 'gekümmert',
      imp: ['Kümmere dich!', 'Kümmert euch!', 'Kümmern Sie sich!'],
      flags: ['düzenli (regelmäßig)', 'dönüşlü (reflexiv)'],
      cols: [
        ['sich um die Kinder kümmern', 'çocuklarla ilgilenmek', 'Kind', 'Günlük'],
        ['sich um ein Problem kümmern', 'bir sorunla ilgilenmek / halletmek', 'Problem', 'İş / günlük']
      ],
      rek: [['sich kümmern um + Akkusativ', 'biriyle / bir şeyle ilgilenmek']],
      ex: [
        ['Mach dir keine Sorgen, ich kümmere mich sofort darum!', 'Merak etme, hemen ilgileniyorum (hallediyorum)!'],
        ['Während unseres Urlaubs kümmert sich unsere Nachbarin um die Blumen.', 'Tatilimiz boyunca çiçeklerle komşumuz ilgileniyor.']
      ],
      syn: ['sorgen für', 'betreuen'], ant: ['vernachlässigen'],
      uTip: 'Her zaman "um + Akkusativ" alır: "Ich kümmere mich um dich / darum."'
    }),

    // ===================== GOETHE B2 VERBS =====================
    verb({
      w: 'abschließen', lvl: 'B2', pron: 'AP-şli-sın',
      tr: 'kilitlemek; (sözleşme) yapmak; (okul/proje) bitirmek', other: ['tamamlamak'],
      pr: ['schließe ab', 'schließt ab', 'schließt ab', 'schließen ab', 'schließt ab', 'schließen ab'],
      pt: ['schloss ab', 'schlossest ab', 'schloss ab', 'schlossen ab', 'schlosst ab', 'schlossen ab'],
      aux: 'haben', p2: 'abgeschlossen',
      imp: ['Schließ ab!', 'Schließt ab!', 'Schließen Sie ab!'],
      flags: ['ayrılabilir (trennbar)', 'düzensiz (unregelmäßig)'],
      cols: [
        ['einen Vertrag abschließen', 'sözleşme imzalamak / yapmak', 'Vertrag', 'Çok yaygın B2!'],
        ['eine Versicherung abschließen', 'sigorta yaptırmak', 'Versicherung', 'Almanya günlük yaşam'],
        ['das Studium abschließen', 'üniversiteyi bitirmek', 'Studium', 'Eğitim'],
        ['die Tür abschließen', 'kapıyı kilitlemek', 'Tür', 'Günlük']
      ],
      rek: [['etwas abschließen (+ Akk.)', 'bir şeyi tamamlamak / imzalamak / kilitlemek']],
      ex: [
        ['Hast du die Haustür richtig abgeschlossen?', 'Dış kapıyı düzgünce kilitledin mi?'],
        ['Letztes Jahr habe ich mein Studium erfolgreich abgeschlossen.', 'Geçen yıl üniversite eğitimimi başarıyla tamamladım.']
      ],
      syn: ['beenden', 'zusperren'], ant: ['aufschließen', 'anfangen'],
      uTip: 'Almanya\'da "sigorta / telefon hattı / sözleşme yaptırmak" için hep "abschließen" kullanılır.'
    }),

    verb({
      w: 'übernehmen', lvl: 'B2', pron: 'ü-ber-NE-men',
      tr: 'devralmak, üstlenmek, karşılamak (masraf)', other: ['kabul etmek'],
      pr: ['übernehme', 'übernimmst', 'übernimmt', 'übernehmen', 'übernehmt', 'übernehmen'],
      pt: ['übernahm', 'übernahmst', 'übernahm', 'übernahmen', 'übernahmt', 'übernahmen'],
      aux: 'haben', p2: 'übernommen',
      imp: ['Übernimm!', 'Übernehmt!', 'Übernehmen Sie!'],
      flags: ['ayrılamaz (untrennbar)', 'düzensiz (e → i)'],
      cols: [
        ['Verantwortung übernehmen', 'sorumluluk üstlenmek', 'Verantwortung', 'B2 favorisi!'],
        ['die Kosten übernehmen', 'masrafları karşılamak', 'Kosten', 'Çok yaygın'],
        ['eine Aufgabe übernehmen', 'bir görevi devralmak', 'Aufgabe', 'İş dili']
      ],
      rek: [['etwas übernehmen (+ Akk.)', 'bir şeyi üstlenmek / devralmak']],
      ex: [
        ['Die Krankenkasse übernimmt leider nicht alle Kosten.', 'Sağlık sigortası maalesef tüm masrafları karşılamıyor.'],
        ['Kannst du heute meine Schicht übernehmen?', 'Bugün benim vardiyamı devralabilir misin?']
      ],
      syn: ['tragen', 'bezahlen'], ant: ['abgeben'],
      uTip: 'Ayrılamazdır! Partizip II\'de "ge-" yok: "hat übernommen".'
    }),

    verb({
      w: 'vermeiden', lvl: 'B2', pron: 'fer-MAY-dın',
      tr: 'kaçınmak, önlemek, sakınmak', other: ['uzak durmak'],
      pr: ['vermeide', 'vermeidest', 'vermeidet', 'vermeiden', 'vermeidet', 'vermeiden'],
      pt: ['vermied', 'vermiedst', 'vermied', 'vermieden', 'vermiedet', 'vermieden'],
      aux: 'haben', p2: 'vermieden',
      imp: ['Vermeide!', 'Vermeidet!', 'Vermeiden Sie!'],
      flags: ['ayrılamaz (untrennbar)', 'düzensiz (unregelmäßig)'],
      cols: [
        ['Fehler vermeiden', 'hatalardan kaçınmak', 'Fehler', 'Çok yaygın'],
        ['Stress / Streit vermeiden', 'stresten / kavgadan kaçınmak', 'Stress', 'Günlük'],
        ['Plastikmüll vermeiden', 'plastik atığı önlemek', 'Müll', 'Goethe B2 çevre konusu']
      ],
      rek: [['etwas vermeiden (+ Akkusativ)', 'bir şeyden kaçınmak']],
      ex: [
        ['Ich versuche, abends Kaffee zu vermeiden, damit ich besser schlafe.', 'Daha iyi uyumak için akşamları kahveden kaçınmaya çalışıyorum.'],
        ['Durch gute Planung lassen sich viele Missverständnisse vermeiden.', 'İyi bir planlamayla birçok yanlış anlaşılma önlenebilir.']
      ],
      syn: ['umgehen', 'verhindern'], ant: ['riskieren'],
      uTip: 'Türkçede "...-den kaçınmak" (von gibi düşünülür) ama Almancada doğrudan Akkusativ alır: "Stress vermeiden"!'
    }),

    verb({
      w: 'beachten', lvl: 'B2', pron: 'be-AH-tın',
      tr: 'dikkate almak, uymak (kurala)', other: ['göz önünde bulundurmak'],
      pr: ['beachte', 'beachtest', 'beachtet', 'beachten', 'beachtet', 'beachten'],
      pt: ['beachtete', 'beachtetest', 'beachtete', 'beachteten', 'beachtetet', 'beachteten'],
      aux: 'haben', p2: 'beachtet',
      imp: ['Beachte!', 'Beachtet!', 'Beachten Sie!'],
      flags: ['ayrılamaz (untrennbar)', 'düzenli (regelmäßig)'],
      cols: [
        ['Regeln / Vorschriften beachten', 'kurallara uymak', 'Regel', 'Resmi & günlük'],
        ['Hinweise beachten', 'uyarıları dikkate almak', 'Hinweis', 'Tabela / duyuru'],
        ['eine Frist beachten', 'son teslim tarihine dikkat etmek', 'Frist', 'İş / resmi']
      ],
      rek: [['etwas beachten (+ Akkusativ)', 'bir şeyi dikkate almak']],
      ex: [
        ['Bitte beachten Sie die Öffnungszeiten am Wochenende.', 'Lütfen hafta sonu açılış saatlerini dikkate alınız.'],
        ['Wenn man ein paar einfache Tipps beachtet, spart man viel Strom.', 'Birkaç basit ipucuna dikkat edilirse çok elektrik tasarrufu yapılır.']
      ],
      syn: ['berücksichtigen', 'befolgen'], ant: ['ignorieren'],
      uTip: 'Ayrılamaz (be-) olduğu için "hat beachtet" (ge- yok!). "achten auf" ile karıştırma: beachten edatsız Akkusativ alır.'
    }),

    verb({
      w: 'ablehnen', lvl: 'B2', pron: 'AP-le-nen',
      tr: 'reddetmek, geri çevirmek', other: ['kabul etmemek'],
      pr: ['lehne ab', 'lehnst ab', 'lehnt ab', 'lehnen ab', 'lehnt ab', 'lehnen ab'],
      pt: ['lehnte ab', 'lehntest ab', 'lehnte ab', 'lehnten ab', 'lehntet ab', 'lehnten ab'],
      aux: 'haben', p2: 'abgelehnt',
      imp: ['Lehne ab!', 'Lehnt ab!', 'Lehnen Sie ab!'],
      flags: ['ayrılabilir (trennbar)', 'düzenli (regelmäßig)'],
      cols: [
        ['einen Antrag ablehnen', 'başvuruyu reddetmek', 'Antrag', 'Resmi'],
        ['ein Angebot ablehnen', 'teklifi geri çevirmek', 'Angebot', 'İş / günlük'],
        ['eine Einladung ablehnen', 'daveti reddetmek', 'Einladung', 'Günlük']
      ],
      rek: [['etwas ablehnen (+ Akkusativ)', 'bir şeyi reddetmek']],
      ex: [
        ['Ich musste das Jobangebot leider ablehnen, weil der Arbeitsweg zu lang war.', 'Yol çok uzun olduğu için iş teklifini maalesef reddetmek zorunda kaldım.'],
        ['Mein Urlaubsantrag wurde abgelehnt.', 'İzin başvurum reddedildi.']
      ],
      syn: ['absagen', 'zurückweisen'], ant: ['annehmen', 'zustimmen'],
      uTip: 'Ayrılabilir fiildir: "Ich lehne das ab." Zıttı: "annehmen".'
    }),

    verb({
      w: 'beitragen', lvl: 'B2', pron: 'BAY-tra-gen',
      tr: 'katkıda bulunmak, katkı sağlamak', other: ['destek olmak'],
      pr: ['trage bei', 'trägst bei', 'trägt bei', 'tragen bei', 'tragt bei', 'tragen bei'],
      pt: ['trug bei', 'trugst bei', 'trug bei', 'trugen bei', 'trugt bei', 'trugen bei'],
      aux: 'haben', p2: 'beigetragen',
      imp: ['Trag bei!', 'Tragt bei!', 'Tragen Sie bei!'],
      flags: ['ayrılabilir (trennbar)', 'düzensiz (a → ä)'],
      cols: [
        ['zum Umweltschutz beitragen', 'çevre korumasına katkıda bulunmak', 'Umwelt', 'B2 favorisi'],
        ['zum Erfolg beitragen', 'başarıya katkı sağlamak', 'Erfolg', 'İş dili'],
        ['dazu beitragen, dass ...', '... olmasına katkıda bulunmak', 'dazu', 'B2 yazma']
      ],
      rek: [['beitragen zu + Dativ', 'bir şeye katkıda bulunmak']],
      ex: [
        ['Jeder kann im Alltag etwas zum Klimaschutz beitragen.', 'Herkes günlük hayatta iklim korumasına biraz katkıda bulunabilir.'],
        ['Regelmäßiger Sport trägt viel zu einer guten Gesundheit bei.', 'Düzenli spor iyi bir sağlığa büyük katkı sağlar.']
      ],
      syn: ['helfen', 'mitwirken'], ant: ['schaden'],
      uTip: 'Daima "zu + Dativ" alır ve ayrılır: "trägt zu ... bei".'
    }),

    verb({
      w: 'feststellen', lvl: 'B2', pron: 'FEST-ştel-len',
      tr: 'tespit etmek, fark etmek, belirlemek', other: ['saptamak'],
      pr: ['stelle fest', 'stellst fest', 'stellt fest', 'stellen fest', 'stellt fest', 'stellen fest'],
      pt: ['stellte fest', 'stelltest fest', 'stellte fest', 'stellten fest', 'stelltet fest', 'stellten fest'],
      aux: 'haben', p2: 'festgestellt',
      imp: ['Stell fest!', 'Stellt fest!', 'Stellen Sie fest!'],
      flags: ['ayrılabilir (trennbar)', 'düzenli (regelmäßig)'],
      cols: [
        ['einen Fehler feststellen', 'bir hata tespit etmek', 'Fehler', 'İş / günlük'],
        ['einen Unterschied feststellen', 'bir fark görmek / tespit etmek', 'Unterschied', 'B2'],
        ['mit Überraschung feststellen', 'şaşkınlıkla fark etmek', 'Überraschung', 'Anlatım']
      ],
      rek: [['feststellen, dass ...', '... olduğunu tespit etmek / fark etmek']],
      ex: [
        ['Zu Hause habe ich festgestellt, dass ich meinen Schlüssel im Büro vergessen habe.', 'Evde anahtarımı ofiste unuttuğumu fark ettim.'],
        ['Der Arzt konnte zum Glück nichts Schlimmes feststellen.', 'Doktor neyse ki kötü bir şey tespit etmedi.']
      ],
      syn: ['bemerken', 'erkennen', 'ermitteln'], ant: ['übersehen'],
      uTip: 'B2\'de "bemerken" (fark etmek) yerine "feststellen" kullanmak anlatımını çok güçlendirir.'
    }),

    verb({
      w: 'überzeugen', lvl: 'B2', pron: 'ü-ber-TSOY-gen',
      tr: 'ikna etmek', other: ['inandırmak'],
      pr: ['überzeuge', 'überzeugst', 'überzeugt', 'überzeugen', 'überzeugt', 'überzeugen'],
      pt: ['überzeugte', 'überzeugtest', 'überzeugte', 'überzeugten', 'überzeugtet', 'überzeugten'],
      aux: 'haben', p2: 'überzeugt',
      imp: ['Überzeuge!', 'Überzeugt!', 'Überzeugen Sie!'],
      flags: ['ayrılamaz (untrennbar)', 'düzenli (regelmäßig)'],
      cols: [
        ['jemanden mit Argumenten überzeugen', 'birini argümanlarla ikna etmek', 'Argument', 'B2 tartışma'],
        ['sich selbst von etwas überzeugen', 'bizzat emin olmak / görmek', 'überzeugt', 'Günlük']
      ],
      rek: [['jemanden (Akk.) von + Dativ überzeugen', 'birini bir şeye ikna etmek']],
      ex: [
        ['Dein Argument hat mich wirklich überzeugt!', 'Argümanın beni gerçekten ikna etti!'],
        ['Ich konnte meine Eltern schließlich von meinem Plan überzeugen.', 'Sonunda ailemi planıma ikna edebildim.']
      ],
      syn: ['überreden'], ant: ['verunsichern'],
      uTip: 'Ayrılamazdır ("hat überzeugt") ve "von + Dativ" ile kullanılır.'
    }),

    verb({
      w: 'beeinflussen', lvl: 'B2', pron: 'be-AYN-flus-sın',
      tr: 'etkilemek, yönlendirmek', other: ['tesir etmek'],
      pr: ['beeinflusse', 'beeinflusst', 'beeinflusst', 'beeinflussen', 'beeinflusst', 'beeinflussen'],
      pt: ['beeinflusste', 'beeinflusstest', 'beeinflusste', 'beeinflussten', 'beeinflusstet', 'beeinflussten'],
      aux: 'haben', p2: 'beeinflusst',
      imp: ['Beeinflusse!', 'Beeinflusst!', 'Beeinflussen Sie!'],
      flags: ['ayrılamaz (untrennbar)', 'düzenli (regelmäßig)'],
      cols: [
        ['eine Entscheidung beeinflussen', 'bir kararı etkilemek', 'Entscheidung', 'B2 kalıbı'],
        ['das Wetter beeinflusst die Stimmung', 'hava durumu ruh halini etkiler', 'Stimmung', 'Günlük']
      ],
      rek: [['jemanden / etwas beeinflussen (+ Akk.)', 'birini / bir şeyi etkilemek']],
      ex: [
        ['Werbung beeinflusst unser Kaufverhalten oft unbewusst.', 'Reklamlar alışveriş alışkanlıklarımızı çoğu zaman farkında olmadan etkiler.'],
        ['Lass dich nicht von negativen Kommentaren beeinflussen!', 'Olumsuz yorumların seni etkilemesine izin verme!']
      ],
      syn: ['prägen', 'steuern'], ant: [],
      uTip: 'Ayrılamaz (be-) → "hat beeinflusst". İsim hali: "der Einfluss".'
    }),

    verb({
      w: 'sich verlassen', lvl: 'B2', pron: 'zih fer-LAS-sın', refl: true,
      tr: 'güvenmek, bel bağlamak', other: ['sırtını dayamak'],
      pr: ['verlasse mich', 'verlässt dich', 'verlässt sich', 'verlassen uns', 'verlasst euch', 'verlassen sich'],
      pt: ['verließ mich', 'verließt dich', 'verließ sich', 'verließen uns', 'verließt euch', 'verließen sich'],
      aux: 'haben', p2: 'verlassen',
      imp: ['Verlass dich!', 'Verlasst euch!', 'Verlassen Sie sich!'],
      flags: ['ayrılamaz (untrennbar)', 'düzensiz (a → ä)', 'dönüşlü (reflexiv)'],
      cols: [
        ['sich auf einen Freund verlassen', 'bir arkadaşa güvenmek', 'Freund', 'Günlük'],
        ['sich auf sein Bauchgefühl verlassen', 'içgüdüsüne güvenmek', 'Gefühl', 'Günlük deyim']
      ],
      rek: [['sich verlassen auf + Akkusativ', 'birine / bir şeye güvenmek']],
      ex: [
        ['Du kannst dich immer hundertprozentig auf mich verlassen.', 'Bana her zaman yüzde yüz güvenebilirsin.'],
        ['Auf das Wetter im April kann man sich nie verlassen.', 'Nisan ayındaki havaya asla güvenilmez.']
      ],
      syn: ['vertrauen auf'], ant: ['misstrauen'],
      uTip: 'Dönüşlü değilse (sich yoksa) "verlassen" = "terk etmek"! "sich verlassen auf" = "güvenmek".'
    }),

    // ===================== GOETHE B1 & B2 ADJECTIVES =====================
    adj({
      w: 'stolz', lvl: 'B1', pron: 'ştolts',
      tr: 'gururlu, iftihar eden', other: ['kibirli (olumsuz)'],
      komp: 'stolzer', sup: 'am stolzesten',
      cols: [
        ['stolz auf jemanden/etwas sein', 'biriyle / bir şeyle gurur duymak', 'sein', 'auf + Akk.'],
        ['ein stolzer Preis', 'tuzlu / yüksek fiyat', 'Preis', 'Mecazi']
      ],
      rek: [['stolz auf + Akkusativ', '... ile gurur duyan']],
      ex: [
        ['Ich bin richtig stolz auf dich, du hast die Prüfung super geschafft!', 'Seninle gerçekten gurur duyuyorum, sınavı harika geçtin!'],
        ['Sie ist sehr stolz auf ihre neue Wohnung.', 'Yeni eviyle çok gurur duyuyor.']
      ],
      syn: ['selbstbewusst'], ant: ['beschämt', 'bescheiden'],
      uTip: 'Türkçede "... ile" dediğimiz için "mit" deme — Almancada daima "stolz auf + Akk."!'
    }),

    adj({
      w: 'zufrieden', lvl: 'B1', pron: 'tsu-FRİ-dın',
      tr: 'memnun, hoşnut', other: ['tatmin olmuş'],
      komp: 'zufriedener', sup: 'am zufriedensten',
      cols: [
        ['mit dem Ergebnis zufrieden sein', 'sonuçtan memnun olmak', 'Ergebnis', 'mit + Dativ'],
        ['rundum zufrieden sein', 'her açıdan memnun olmak', 'sein', 'Günlük']
      ],
      rek: [['zufrieden mit + Dativ', '... konusunda memnun']],
      ex: [
        ['Bist du mit deinem neuen Handy zufrieden?', 'Yeni telefonundan memnun musun?'],
        ['Wir waren mit dem Service im Restaurant total zufrieden.', 'Restorandaki hizmetten son derece memnun kaldık.']
      ],
      syn: ['glücklich', 'einverstanden'], ant: ['unzufrieden', 'enttäuscht'],
      uTip: 'Her zaman "mit + Dativ" ile kullanılır: zufrieden mit der Arbeit.'
    }),

    adj({
      w: 'abhängig', lvl: 'B2', pron: 'AP-hen-gig',
      tr: 'bağlı, bağımlı', other: ['tiryaki'],
      komp: 'abhängiger', sup: 'am abhängigsten',
      cols: [
        ['vom Wetter abhängig sein', 'havaya bağlı olmak', 'Wetter', 'von + Dativ'],
        ['vom Smartphone abhängig sein', 'telefona bağımlı olmak', 'Smartphone', 'B2 teknoloji konusu']
      ],
      rek: [['abhängig von + Dativ', 'bir şeye bağlı / bağımlı']],
      ex: [
        ['Ob wir grillen können, ist völlig vom Wetter abhängig.', 'Mangal yapıp yapamayacağımız tamamen havaya bağlı.'],
        ['Viele Menschen sind heute stark von ihrem Handy abhängig.', 'Bugün birçok insan telefonuna ciddi ölçüde bağımlı.']
      ],
      syn: ['angewiesen auf'], ant: ['unabhängig'],
      uTip: 'Zıttı "unabhängig von + Dativ" (bağımsız) da B2 sınavlarında çok çıkar.'
    }),

    adj({
      w: 'verantwortlich', lvl: 'B1', pron: 'fer-ANT-vort-lih',
      tr: 'sorumlu, mesul', other: ['yetkili'],
      komp: 'verantwortlicher', sup: 'am verantwortlichsten',
      cols: [
        ['für ein Projekt verantwortlich sein', 'bir projeden sorumlu olmak', 'Projekt', 'für + Akk.'],
        ['jemanden verantwortlich machen', 'birini sorumlu tutmak', 'machen', 'B2']
      ],
      rek: [['verantwortlich für + Akkusativ', '... sorumlu']],
      ex: [
        ['Wer ist hier für die Organisation verantwortlich?', 'Burada organizasyondan kim sorumlu?'],
        ['Man kann nicht immer andere für seine eigenen Fehler verantwortlich machen.', 'Kendi hataları için her zaman başkalarını sorumlu tutamazsın.']
      ],
      syn: ['zuständig'], ant: ['unverantwortlich'],
      uTip: 'Daima "für + Akkusativ" ile kullanılır!'
    }),

    adj({
      w: 'interessiert', lvl: 'B1', pron: 'in-te-res-SİRT',
      tr: 'ilgili, meraklı', other: ['istekli'],
      komp: 'interessierter', sup: 'am interessiertesten',
      cols: [
        ['an etwas interessiert sein', 'bir şeyle ilgilenmek', 'Interesse', 'an + Dativ']
      ],
      rek: [['interessiert an + Dativ', '... ile ilgili']],
      ex: [
        ['Ich bin sehr an der ausgeschriebenen Stelle interessiert.', 'İlandaki pozisyonla çok ilgileniyorum.'],
        ['Er war sofort an unserer Idee interessiert.', 'Fikrimizle hemen ilgilendi.']
      ],
      syn: ['neugierig'], ant: ['desinteressiert'],
      uTip: 'İsim hali (das Interesse) gibi sıfat hali de "an + Dativ" alır!'
    }),

    adj({
      w: 'notwendig', lvl: 'B2', pron: 'NOT-ven-dig',
      tr: 'gerekli, zorunlu, şart', other: ['elzem'],
      komp: 'notwendiger', sup: 'am notwendigsten',
      cols: [
        ['es ist notwendig, zu ...', '... yapmak gerekiyor', 'sein', 'B2 yazma'],
        ['die notwendigen Schritte einleiten', 'gerekli adımları atmak', 'Schritt', 'Resmi']
      ],
      rek: [['notwendig für + Akkusativ', '... için gerekli']],
      ex: [
        ['Für diese Aufgabe ist viel Geduld notwendig.', 'Bu görev için çok sabır gerekiyor.'],
        ['Ist es wirklich notwendig, so früh aufzustehen?', 'Bu kadar erken kalkmak gerçekten gerekli mi?']
      ],
      syn: ['erforderlich', 'nötig', 'wichtig'], ant: ['unnötig', 'überflüssig'],
      uTip: 'B2 yazıda sürekli "wichtig" demek yerine "notwendig" veya "erforderlich" kullan!'
    }),

    adj({
      w: 'geeignet', lvl: 'B2', pron: 'ge-AYG-net',
      tr: 'uygun, elverişli', other: ['müsait'],
      komp: 'geeigneter', sup: 'am geeignetsten',
      cols: [
        ['für Anfänger geeignet sein', 'yeni başlayanlar için uygun olmak', 'Anfänger', 'für + Akk.'],
        ['einen geeigneten Zeitpunkt finden', 'uygun bir zaman bulmak', 'finden', 'Günlük']
      ],
      rek: [['geeignet für + Akkusativ', '... için uygun']],
      ex: [
        ['Diese App ist perfekt für das tägliche Üben unterwegs geeignet.', 'Bu uygulama yolda günlük pratik yapmak için mükemmel derecede uygun.'],
        ['Der Film ist nicht für kleine Kinder geeignet.', 'Film küçük çocuklar için uygun değil.']
      ],
      syn: ['passend', 'tauglich'], ant: ['ungeeignet'],
      uTip: 'Daima "für + Akkusativ" ile kullanılır.'
    }),

    adj({
      w: 'überzeugt', lvl: 'B2', pron: 'ü-ber-TSOYGT',
      tr: 'emin, ikna olmuş', other: ['inanmış'],
      komp: 'überzeugter', sup: 'am überzeugtesten',
      cols: [
        ['von etwas überzeugt sein', 'bir şeyden kesinlikle emin olmak', 'überzeugen', 'von + Dativ']
      ],
      rek: [['überzeugt von + Dativ', '... konusunda emin / ikna olmuş']],
      ex: [
        ['Ich bin fest davon überzeugt, dass du die Prüfung bestehst!', 'Sınavı geçeceğinden kesinlikle eminim!'],
        ['Sie ist von ihrer neuen Geschäftsidee total überzeugt.', 'Yeni iş fikrinden son derece emin.']
      ],
      syn: ['sicher', 'gewiss'], ant: ['skeptisch', 'unsicher'],
      uTip: '"Ich bin fest davon überzeugt, dass ..." B2 konuşma ve yazma sınavı için muhteşem bir cümle başlangıcıdır!'
    }),

    adj({
      w: 'enttäuscht', lvl: 'B1', pron: 'ent-TOYŞT',
      tr: 'hayal kırıklığına uğramış', other: ['üzgün'],
      komp: 'enttäuschter', sup: 'am enttäuschtesten',
      cols: [
        ['von jemandem/etwas enttäuscht sein', 'birinden/bir şeyden hayal kırıklığına uğramak', 'sein', 'von + Dativ']
      ],
      rek: [['enttäuscht von + Dativ / über + Akk.', '... yüzünden hayal kırıklığına uğramış']],
      ex: [
        ['Ich war ziemlich enttäuscht von dem Ende des Films.', 'Filmin sonu beni epey hayal kırıklığına uğrattı.'],
        ['Sei nicht enttäuscht, beim nächsten Mal klappt es bestimmt!', 'Hayal kırıklığına uğrama, bir dahaki sefere kesin olur!']
      ],
      syn: ['frustriert', 'traurig'], ant: ['begeistert', 'zufrieden'],
      uTip: 'İsim hali: "die Enttäuschung" (hayal kırıklığı).'
    }),

    adj({
      w: 'dankbar', lvl: 'B1', pron: 'DANK-bar',
      tr: 'minnettar, müteşekkir', other: ['şükran duyan'],
      komp: 'dankbarer', sup: 'am dankbarsten',
      cols: [
        ['jemandem für etwas dankbar sein', 'birine bir şey için minnettar olmak', 'sein', 'Dat. + für + Akk.']
      ],
      rek: [['dankbar für + Akkusativ (+ Dativ kişi)', 'birine bir şey için minnettar']],
      ex: [
        ['Ich bin dir wirklich sehr dankbar für deine schnelle Hilfe!', 'Hızlı yardımın için sana gerçekten çok minnettarım!'],
        ['Für jeden Tipp zur B2-Prüfung wäre ich sehr dankbar.', 'B2 sınavı için her türlü ipucuna çok minnettar olurum.']
      ],
      syn: ['erkenntlich'], ant: ['undankbar'],
      uTip: 'Kişi Dativ ("dir", "Ihnen"), sebep "für + Akkusativ" alır!'
    })
  ];

  WK.GOETHE_WORDS = GOETHE_WORDS;
})(window.WK = window.WK || {});
