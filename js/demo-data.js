/**
 * LeseKontext — Yerleşik Kitap: Kapitel 2 — Der Löwe von Münster (Sayfa 17–24)
 * Tüm 7 sayfa, sayfa seviye analizleri, bağlamsal kelime notları ve cümle çevirileriyle.
 */
window.LeseDemoData = (function () {
  const BOOK_PAGES = [
    {
      id: 'loewe-s17',
      bookId: 'loewe-von-muenster',
      bookTitle: 'Der Löwe von Münster (A2–B1)',
      title: 'Kapitel 2: Der Löwe von Münster (1)',
      author: 'Der Löwe von Münster',
      pageNumber: 'Sayfa 17',
      sourceType: 'pdf',
      createdAt: Date.now() - 700000,
      updatedAt: Date.now() - 700000,
      rawText: `Immer noch trifft Sophie jeden Tag die anderen Mädchen vom BDM, so wie Hans weiter zur Hitlerjugend geht. Aber jetzt glauben sie nicht mehr, dass die Nationalsozialisten ein neues, besseres Deutschland wollen.

Hans geht meistens mit seiner alten Jungengruppe wandern. Sie tragen die Uniformen der Hitlerjugend, aber sonst ist alles, wie es einmal gewesen war. Sie singen, was sie wollen und sie sagen, was sie denken.

„Die sind doch jetzt verboten, die alten Jungengruppen! Hast du keine Angst?“ fragt ihn eines Tages Sophie.

„Ach, mach dir keine Gedanken! Wir sind ja alle in der Hitlerjugend. Da sagen sie nichts.“

Doch da irrt er. Eines Morgens um sechs stehen drei Männer vor der Tür: „Gestapo!“ erklären sie kurz und kommen schon ins Haus.

„Wohnt hier Hans Scholl?“ Die Mutter antwortet nicht. Doch Hans hat die Männer gehört und kommt aus seinem Zimmer. „Der bin ich. Was gibt’s?“`,
      pageAnalysis: {
        cefrLevel: 'A2',
        cefrScore: 41,
        difficultySummary: 'Bu sayfa A2–B1 geçiş seviyesindedir. Çoğunlukla şimdiki zaman (Präsens) ve Perfekt ile akıcı bir anlatım kullanır; Genitiv zaman kalıpları ("eines Tages", "eines Morgens"), "dass" yan cümlesi ve konuşma dili kalıpları ("mach dir keine Gedanken", "Was gibt’s?") öne çıkar.',
        summaryTr: 'Sophie ve Hans hâlâ BDM ile Hitlerjugend’e gitse de artık Nasyonal Sosyalistlere inanmamaktadır. Hans eski gençlik grubuyla yürüyüşe çıkmaya devam eder; bir sabah saat altıda Gestapo kapılarına dayanır.',
        grammarFeatures: [
          'Zaman Bildiren Genitiv Kalıpları (eines Tages, eines Morgens)',
          'Yan Cümleler (dass ..., wie ..., was ...)',
          'Deyimsel Kalıplar (sich keine Gedanken machen, Was gibt’s?)',
          'Modal Partikeller (doch, ja, schon)'
        ],
        separableVerbs: [],
        idioms: [
          {
            phrase: 'mach dir keine Gedanken',
            literalTr: 'kendine düşünceler yapma',
            contextualTr: 'merak etme, kafana takma',
            note: 'sich (Dativ) Gedanken machen = endişelenmek, kafa yormak.'
          },
          {
            phrase: 'eines Tages / eines Morgens',
            literalTr: 'bir günün / bir sabahın',
            contextualTr: 'bir gün / bir sabah',
            note: 'Belirsiz zaman bildiren kalıplaşmış Genitiv ifadelerdir.'
          },
          {
            phrase: 'Was gibt’s?',
            literalTr: 'Ne var?',
            contextualTr: 'Ne oldu? / Buyurun, ne vardı?',
            note: 'Günlük dilde "Was gibt es?" kısaltmasıdır.'
          }
        ],
        keyVocabulary: [
          { word: 'Nationalsozialisten', lemma: 'Nationalsozialist', article: 'der', cefr: 'B1', meaningTr: 'Nasyonal Sosyalistler (Naziler)' },
          { word: 'Jungengruppe', lemma: 'Jungengruppe', article: 'die', cefr: 'A2', meaningTr: 'erkek gençlik grubu' },
          { word: 'wandern', lemma: 'wandern', article: null, cefr: 'A2', meaningTr: 'doğa yürüyüşü yapmak' },
          { word: 'verboten', lemma: 'verboten', article: null, cefr: 'A1', meaningTr: 'yasak, yasaklanmış' },
          { word: 'Gedanken', lemma: 'Gedanke', article: 'der', cefr: 'B1', meaningTr: 'düşünce, endişe' },
          { word: 'irrt', lemma: 'irren', article: null, cefr: 'B2', meaningTr: 'yanılmak' }
        ]
      },
      wordCache: {
        'trifft': {
          clickedWord: 'trifft',
          lemma: 'treffen',
          partOfSpeech: 'Verb',
          article: null,
          gender: null,
          plural: null,
          contextualMeaningTr: 'buluşuyor, görüşüyor',
          dictionaryMeaningsTr: 'buluşmak, karşılaşmak; isabet etmek',
          isSeparableVerb: false,
          separableFullVerb: null,
          separablePartnerWord: null,
          verbForms: 'treffen · traf · hat getroffen',
          grammarCaseOrForm: '3. Tekil Şahıs · Präsens (e → i değişimi)',
          grammarExplanationTr: '"treffen" kök ünlüsü değişen güçlü bir fiildir (du triffst, er/sie trifft). Burada Akkusativ nesne alır: die anderen Mädchen.',
          idiomMatch: null,
          cefrLevel: 'A1',
          nuanceOrTipTr: 'Birisiyle buluşmak için hem "jemanden treffen" hem "sich mit jemandem treffen" kullanılır.'
        },
        'gedanken': {
          clickedWord: 'Gedanken',
          lemma: 'Gedanke',
          partOfSpeech: 'Nomen (n-Deklination)',
          article: 'der',
          gender: 'maskulin',
          plural: 'die Gedanken',
          contextualMeaningTr: '(mach dir keine Gedanken) merak etme, endişelenme',
          dictionaryMeaningsTr: 'düşünce, fikir',
          isSeparableVerb: false,
          separableFullVerb: null,
          separablePartnerWord: null,
          verbForms: null,
          grammarCaseOrForm: 'Akkusativ Çoğul',
          grammarExplanationTr: '"sich (Dativ) keine Gedanken machen" kalıbında çoğul kullanılır: "Kafana takma, dert etme."',
          idiomMatch: 'sich keine Gedanken machen = merak etmemek, dert etmemek',
          cefrLevel: 'B1',
          nuanceOrTipTr: 'Tekil Genitiv hali özeldir: des Gedankens.'
        },
        'irrt': {
          clickedWord: 'irrt',
          lemma: 'irren',
          partOfSpeech: 'Verb',
          article: null,
          gender: null,
          plural: null,
          contextualMeaningTr: 'yanılıyor',
          dictionaryMeaningsTr: 'yanılmak, hata etmek',
          isSeparableVerb: false,
          separableFullVerb: null,
          separablePartnerWord: null,
          verbForms: 'irren · irrte · hat geirrt',
          grammarCaseOrForm: '3. Tekil Şahıs · Präsens',
          grammarExplanationTr: '"Doch da irrt er" = "Ama işte burada yanılıyor." Genellikle dönüşlü ("sich irren") veya böyle kısa edebi biçimde kullanılır.',
          idiomMatch: null,
          cefrLevel: 'B2',
          nuanceOrTipTr: '"der Irrtum" (yanılgı, hata) kelimesiyle aynı köktendir.'
        },
        'gewesen': {
          clickedWord: 'gewesen',
          lemma: 'sein',
          partOfSpeech: 'Verb (Partizip II)',
          article: null,
          gender: null,
          plural: null,
          contextualMeaningTr: 'olmuş (idi)',
          dictionaryMeaningsTr: 'olmak (sein fiilinin 3. hali)',
          isSeparableVerb: false,
          separableFullVerb: null,
          separablePartnerWord: null,
          verbForms: 'sein · war · ist gewesen',
          grammarCaseOrForm: 'Plusquamperfekt (gewesen war)',
          grammarExplanationTr: '"wie es einmal gewesen war" = "bir zamanlar olduğu gibi". "war + gewesen" geçmişin geçmişini (Plusquamperfekt) anlatır.',
          idiomMatch: null,
          cefrLevel: 'A1',
          nuanceOrTipTr: 'Perfekt: ist gewesen · Plusquamperfekt: war gewesen.'
        }
      },
      sentenceCache: {
        'Immer noch trifft Sophie jeden Tag die anderen Mädchen vom BDM, so wie Hans weiter zur Hitlerjugend geht.': {
          naturalTranslationTr: 'Sophie hâlâ her gün BDM’deki diğer kızlarla buluşuyor, tıpkı Hans’ın Hitlerjugend’e gitmeye devam ettiği gibi.',
          literalStructureTr: 'Immer noch [hâlâ] + trifft Sophie [Sophie buluşuyor] + jeden Tag [her gün] + die anderen Mädchen vom BDM [BDM’den diğer kızlarla] + so wie Hans weiter zur Hitlerjugend geht [tıpkı Hans’ın Hitlerjugend’e gitmeye devam ettiği gibi].',
          grammarBreakdown: ['vom = von + dem (Dativ)', 'zur = zu + der (Dativ, die Hitlerjugend)', 'jeden Tag: zaman bildiren Akkusativ']
        },
        'Aber jetzt glauben sie nicht mehr, dass die Nationalsozialisten ein neues, besseres Deutschland wollen.': {
          naturalTranslationTr: 'Ama artık Nasyonal Sosyalistlerin yeni, daha iyi bir Almanya istediğine inanmıyorlar.',
          literalStructureTr: 'Aber jetzt [ama artık] + glauben sie nicht mehr [artık inanmıyorlar] + dass ... wollen [yan cümle, fiil sonda].',
          grammarBreakdown: ['nicht mehr = artık ... değil', 'dass yan cümlesinde çekimli fiil (wollen) en sona gider.']
        },
        'Hans geht meistens mit seiner alten Jungengruppe wandern.': {
          naturalTranslationTr: 'Hans çoğunlukla eski erkek arkadaş grubuyla doğa yürüyüşüne çıkıyor.',
          literalStructureTr: 'Hans geht [gidiyor] + meistens [çoğunlukla] + mit seiner alten Jungengruppe [eski grubuyla - Dativ] + wandern [yürüyüş yapmaya].',
          grammarBreakdown: ['mit + Dativ (die Jungengruppe → seiner alten Jungengruppe)', 'gehen + Infinitiv (wandern gehen = yürüyüşe çıkmak)']
        },
        'Sie tragen die Uniformen der Hitlerjugend, aber sonst ist alles, wie es einmal gewesen war.': {
          naturalTranslationTr: 'Hitlerjugend üniformalarını giyiyorlar ama bunun dışında her şey eskiden olduğu gibi.',
          literalStructureTr: 'Sie tragen die Uniformen der Hitlerjugend [HJ üniformalarını giyiyorlar] + aber sonst ist alles [ama yoksa her şey] + wie es einmal gewesen war [bir zamanlar olduğu gibi].',
          grammarBreakdown: ['der Hitlerjugend: Genitiv (Hitlerjugend’in üniformaları)', 'gewesen war: Plusquamperfekt']
        },
        'Sie singen, was sie wollen und sie sagen, was sie denken.': {
          naturalTranslationTr: 'İstediklerini söylüyorlar (şarkı olarak) ve düşündüklerini dile getiriyorlar.',
          literalStructureTr: 'Sie singen, was sie wollen [istedikleri şarkıları söylüyorlar] + und sie sagen, was sie denken [ve düşündüklerini söylüyorlar].',
          grammarBreakdown: ['"was" ilgi zamiri yan cümle kurar, fiiller (wollen, denken) sona gider.']
        },
        '„Die sind doch jetzt verboten, die alten Jungengruppen!': {
          naturalTranslationTr: '„Ama onlar artık yasak, o eski gençlik grupları!',
          literalStructureTr: 'Die sind doch jetzt verboten [Onlar artık yasak ya!] + die alten Jungengruppen [eski gençlik grupları].',
          grammarBreakdown: ['"doch" burada şaşkınlık ve hatırlatma katan bir vurgu edatçığıdır (Modalpartikel).']
        },
        'Hast du keine Angst?“ fragt ihn eines Tages Sophie.': {
          naturalTranslationTr: 'Hiç korkmuyor musun?“ diye sorar ona bir gün Sophie.',
          literalStructureTr: 'Hast du keine Angst? [Korkun yok mu?] + fragt ihn [ona soruyor - Akk.] + eines Tages [bir gün - Genitiv] + Sophie.',
          grammarBreakdown: ['fragen + Akkusativ (ihn)', 'eines Tages: Genitiv zaman ifadesi']
        },
        '„Ach, mach dir keine Gedanken!': {
          naturalTranslationTr: '„Aman, hiç dert etme!',
          literalStructureTr: 'Ach [aman] + mach dir keine Gedanken [kendine düşünceler yapma — emir kipi].',
          grammarBreakdown: ['sich (Dativ: dir) keine Gedanken machen = endişelenmemek']
        },
        'Wir sind ja alle in der Hitlerjugend.': {
          naturalTranslationTr: 'Hepimiz Hitlerjugend’deyiz zaten.',
          literalStructureTr: 'Wir sind ja alle [biz hepimiz zaten ...iz] + in der Hitlerjugend [Hitlerjugend’in içinde - Dativ].',
          grammarBreakdown: ['"ja" burada "zaten biliyorsun" tonu katan Modalpartikel’dir.']
        },
        'Da sagen sie nichts.“': {
          naturalTranslationTr: 'Buna bir şey demezler.“',
          literalStructureTr: 'Da [bunun üzerine / orada] + sagen sie nichts [hiçbir şey söylemezler].',
          grammarBreakdown: ['Cümle başında "Da" olduğu için özne-fiil yer değiştirir (Inversion).']
        },
        'Doch da irrt er.': {
          naturalTranslationTr: 'Oysa işte orada yanılıyor.',
          literalStructureTr: 'Doch [oysa/ama] + da [orada/bu konuda] + irrt er [yanılıyor].',
          grammarBreakdown: ['irren = yanılmak']
        },
        'Eines Morgens um sechs stehen drei Männer vor der Tür: „Gestapo!“ erklären sie kurz und kommen schon ins Haus.': {
          naturalTranslationTr: 'Bir sabah saat altıda kapının önünde üç adam belirir: „Gestapo!“ diye kısaca açıklarlar ve hemen eve girerler.',
          literalStructureTr: 'Eines Morgens um sechs [bir sabah altıda] + stehen drei Männer vor der Tür [üç adam kapı önünde duruyor] + erklären sie kurz [kısaca açıklıyorlar] + und kommen schon ins Haus [ve hemen eve giriyorlar].',
          grammarBreakdown: ['vor der Tür: konum (Dativ)', 'ins Haus (in + das): yönelme (Akkusativ)']
        },
        '„Wohnt hier Hans Scholl?“ Die Mutter antwortet nicht.': {
          naturalTranslationTr: '„Hans Scholl burada mı oturuyor?“ Anne cevap vermez.',
          literalStructureTr: 'Wohnt hier Hans Scholl? [Hans Scholl burada mı oturuyor?] + Die Mutter antwortet nicht [Anne cevap vermiyor].',
          grammarBreakdown: ['Evet/hayır sorusunda fiil (Wohnt) 1. sıradadır.']
        },
        'Doch Hans hat die Männer gehört und kommt aus seinem Zimmer.': {
          naturalTranslationTr: 'Fakat Hans adamları duymuştur ve odasından çıkar.',
          literalStructureTr: 'Doch Hans hat die Männer gehört [Hans adamları duydu - Perfekt] + und kommt aus seinem Zimmer [ve odasından geliyor - Dativ].',
          grammarBreakdown: ['aus + Dativ (das Zimmer → seinem Zimmer)', 'hat gehört: Perfekt']
        },
        '„Der bin ich.': {
          naturalTranslationTr: '„O benim.',
          literalStructureTr: 'Der [o kişi] + bin ich [benim].',
          grammarBreakdown: ['Vurgu için işaret zamiri "Der" başa alınmıştır.']
        },
        'Was gibt’s?“': {
          naturalTranslationTr: 'Ne oldu? / Ne var?“',
          literalStructureTr: 'Was gibt’s? = Was gibt es? [Ne var?]',
          grammarBreakdown: ['Günlük konuşma kısaltması: gibt es → gibt’s.']
        }
      }
    },
    {
      id: 'loewe-s18',
      bookId: 'loewe-von-muenster',
      bookTitle: 'Der Löwe von Münster (A2–B1)',
      title: 'Kapitel 2: Der Löwe von Münster (2)',
      author: 'Der Löwe von Münster',
      pageNumber: 'Sayfa 18',
      sourceType: 'pdf',
      createdAt: Date.now() - 600000,
      updatedAt: Date.now() - 600000,
      rawText: `„Heil Hitler! Wir müssen Sie mitnehmen!“

„Aber ... warum denn?“

Die Männer antworten nicht. „Machen Sie kein Theater. Los, los, ziehen Sie sich an und kommen Sie mit!“ Fünf Minuten später fahren sie mit Hans weg.

Sophie ist sprachlos. Die Mutter weint. Der Vater telefoniert.

„Was? Eine große Aktion? .... Aha. Verstehe. Danke.“

„Große Aktion gegen die alten Jugendgruppen. Die haben in ganz Deutschland junge Männer verhaftet. Wird nicht so schlimm, denke ich.“

Doch Hans bleibt lange im Gefängnis. Sechs Monate. Sophie darf ihn da nicht besuchen. „Das ist nichts für dich, Kleine“, erklärt ihr die Mutter. Die darf einmal in der Woche zu ihrem Sohn.

Als Hans wieder zu Hause ist, geht er nicht mehr zur Hitlerjugend. Und er geht auch nur noch selten mit Freunden wandern. Und dann sind es immer nur zwei oder drei. „Wir müssen vorsichtig sein“, sagt er.

Manchmal liegen Flugblätter im Briefkasten.

„Hitler terrorisiert das Land!“ steht da, oder „Die Nazis müssen weg! Sie ruinieren das Land!“ Der Vater liest diese Blätter und wirft sie in den Kamin.

„Das wissen wir doch alles ... und?“

„Was sollen wir tun, Papa?“ fragt Sophie dann.

„Ich weiß es nicht“, ist die Antwort.

In der Schule sagt sie jetzt nicht mehr, was sie denkt.

In Geschichte lernt sie, warum Deutschland groß ist und die Juden böse sind.

In Deutsch, dass Juden dekadente Autoren sind.

In Französisch, dass die Franzosen keine Kultur haben.`,
      pageAnalysis: {
        cefrLevel: 'A2',
        cefrScore: 44,
        difficultySummary: 'Bu sayfada çok sayıda ayrılabilen fiil (mitnehmen, anziehen, mitkommen, wegfahren), emir kipi (Sie-Imperativ), modal fiiller (müssen, dürfen, sollen) ve günlük deyimler ("Machen Sie kein Theater") yoğun şekilde işlenir.',
        summaryTr: 'Gestapo Hans’ı tutuklayıp götürür; Hans altı ay hapiste kalır. Eve döndüğünde artık Hitlerjugend’e gitmez ve çok dikkatli davranır. Posta kutusuna rejim karşıtı el ilanları bırakılmaya başlar; Sophie okulda artık düşündüklerini söyleyemez.',
        grammarFeatures: [
          'Ayrılabilen Fiiller (ziehen ... an, kommen ... mit, fahren ... weg, mitnehmen)',
          'Resmî Emir Kipi (Machen Sie, ziehen Sie sich an, kommen Sie mit)',
          'Modal Fiiller (müssen, dürfen, sollen)',
          'Düzensiz Fiil Çekimleri (lesen → liest, werfen → wirft, wissen → weiß)'
        ],
        separableVerbs: [
          { verbInfinitive: 'mitnehmen', parts: ['mitnehmen'], meaningTr: 'yanına alıp götürmek', sentenceSnippet: 'Wir müssen Sie mitnehmen!' },
          { verbInfinitive: 'anziehen', parts: ['ziehen', 'an'], meaningTr: 'giyinmek (sich anziehen)', sentenceSnippet: 'ziehen Sie sich an' },
          { verbInfinitive: 'mitkommen', parts: ['kommen', 'mit'], meaningTr: 'birlikte gelmek', sentenceSnippet: 'kommen Sie mit!' },
          { verbInfinitive: 'wegfahren', parts: ['fahren', 'weg'], meaningTr: '(araçla) uzaklaşmak, götürmek', sentenceSnippet: 'fahren sie mit Hans weg' }
        ],
        idioms: [
          {
            phrase: 'Machen Sie kein Theater',
            literalTr: 'Tiyatro yapmayın',
            contextualTr: 'Olay çıkarmayın / Abartmayın',
            note: 'Birinin tepki göstermesini sertçe bastırmak için kullanılan günlük deyimdir.'
          },
          {
            phrase: 'Das ist nichts für dich',
            literalTr: 'Bu senin için hiçbir şey değil',
            contextualTr: 'Burası sana göre değil',
            note: 'Bir ortamın veya işin birine uygun olmadığını söylerken kullanılır.'
          }
        ],
        keyVocabulary: [
          { word: 'verhaftet', lemma: 'verhaften', article: null, cefr: 'B1', meaningTr: 'tutuklamak, gözaltına almak' },
          { word: 'sprachlos', lemma: 'sprachlos', article: null, cefr: 'B1', meaningTr: 'dili tutulmuş, nutku tutulmuş' },
          { word: 'Gefängnis', lemma: 'Gefängnis', article: 'das', cefr: 'B1', meaningTr: 'hapishane, cezaevi' },
          { word: 'Flugblätter', lemma: 'Flugblatt', article: 'das', cefr: 'B2', meaningTr: 'el ilanı, bildiri' },
          { word: 'Briefkasten', lemma: 'Briefkasten', article: 'der', cefr: 'B1', meaningTr: 'posta kutusu' },
          { word: 'wirft', lemma: 'werfen', article: null, cefr: 'A2', meaningTr: 'atmak, fırlatmak' },
          { word: 'dekadente', lemma: 'dekadent', article: null, cefr: 'C1', meaningTr: 'yozlaşmış, çöküş içindeki' }
        ]
      },
      wordCache: {
        'theater': {
          clickedWord: 'Theater',
          lemma: 'Theater',
          partOfSpeech: 'Nomen (Redewendung)',
          article: 'das',
          gender: 'neutrum',
          plural: 'die Theater',
          contextualMeaningTr: '(kein Theater machen) olay çıkarmamak, abartmamak',
          dictionaryMeaningsTr: 'tiyatro; (mecazi) gürültü patırtı, sahne',
          isSeparableVerb: false,
          separableFullVerb: null,
          separablePartnerWord: null,
          verbForms: null,
          grammarCaseOrForm: 'Akkusativ Tekil',
          grammarExplanationTr: '"Machen Sie kein Theater" = "Olay çıkarmayın / Boşuna tantana yapmayın."',
          idiomMatch: 'kein Theater machen = olay çıkarmamak, abartmamak',
          cefrLevel: 'A2',
          nuanceOrTipTr: 'Günlük Almancada "Mach kein Theater!" = "Abartma / Tantana yapma!"'
        },
        'ziehen': {
          clickedWord: 'ziehen',
          lemma: 'anziehen',
          partOfSpeech: 'Verb (Trennbares & Reflexives Verb)',
          article: null,
          gender: null,
          plural: null,
          contextualMeaningTr: '(ziehen Sie sich an) giyinin',
          dictionaryMeaningsTr: 'giyinmek (sich anziehen)',
          isSeparableVerb: true,
          separableFullVerb: 'sich anziehen',
          separablePartnerWord: 'an',
          verbForms: 'anziehen · zog an · hat angezogen',
          grammarCaseOrForm: 'Resmî Emir Kipi (Sie-Imperativ)',
          grammarExplanationTr: 'Ayrılabilen dönüşlü fiil: "sich anziehen". Emir kipinde kök "ziehen" başa, "an" öneki cümlenin sonuna gider.',
          idiomMatch: null,
          cefrLevel: 'A1',
          nuanceOrTipTr: 'Tersi: "sich ausziehen" (soyunmak / üzerindekini çıkarmak).'
        },
        'an': {
          clickedWord: 'an',
          lemma: 'anziehen',
          partOfSpeech: 'Verb-Präfix (Ayrılan Önek)',
          article: null,
          gender: null,
          plural: null,
          contextualMeaningTr: '(ziehen Sie sich an) giyinin',
          dictionaryMeaningsTr: 'fiil öneki (anziehen)',
          isSeparableVerb: true,
          separableFullVerb: 'sich anziehen',
          separablePartnerWord: 'ziehen',
          verbForms: 'anziehen · zog an · hat angezogen',
          grammarCaseOrForm: 'Ayrılabilen Fiil Öneki',
          grammarExplanationTr: 'Baştaki "ziehen" fiilini tamamlayarak "sich anziehen" (giyinmek) fiilini oluşturur.',
          idiomMatch: null,
          cefrLevel: 'A1',
          nuanceOrTipTr: null
        },
        'kommen': {
          clickedWord: 'kommen',
          lemma: 'mitkommen',
          partOfSpeech: 'Verb (Trennbares Verb)',
          article: null,
          gender: null,
          plural: null,
          contextualMeaningTr: '(kommen Sie mit) bizimle gelin',
          dictionaryMeaningsTr: 'birlikte gelmek',
          isSeparableVerb: true,
          separableFullVerb: 'mitkommen',
          separablePartnerWord: 'mit',
          verbForms: 'mitkommen · kam mit · ist mitgekommen',
          grammarCaseOrForm: 'Resmî Emir Kipi (Sie-Imperativ)',
          grammarExplanationTr: '"mitkommen" ayrılabilen bir fiildir: "kommen Sie mit!" = "Bizimle gelin!"',
          idiomMatch: null,
          cefrLevel: 'A1',
          nuanceOrTipTr: null
        },
        'fahren': {
          clickedWord: 'fahren',
          lemma: 'wegfahren',
          partOfSpeech: 'Verb (Trennbares Verb)',
          article: null,
          gender: null,
          plural: null,
          contextualMeaningTr: '(fahren ... weg) araçla uzaklaşıyorlar / götürüyorlar',
          dictionaryMeaningsTr: 'araçla uzaklaşmak, yola çıkıp gitmek',
          isSeparableVerb: true,
          separableFullVerb: 'wegfahren',
          separablePartnerWord: 'weg',
          verbForms: 'wegfahren · fuhr weg · ist weggefahren',
          grammarCaseOrForm: '3. Çoğul Şahıs · Präsens',
          grammarExplanationTr: 'Cümle sonundaki "weg" önekiyle birleşerek "wegfahren" (oradan ayrılıp gitmek) anlamını verir.',
          idiomMatch: null,
          cefrLevel: 'A2',
          nuanceOrTipTr: 'Aşağıdaki "Die Nazis müssen weg!" cümlesinde ise "weg" tek başına "gitmeli / defolmalı" anlamında zarftır.'
        },
        'flugblätter': {
          clickedWord: 'Flugblätter',
          lemma: 'Flugblatt',
          partOfSpeech: 'Nomen (Kitap Dipnotu 1)',
          article: 'das',
          gender: 'neutrum',
          plural: 'die Flugblätter',
          contextualMeaningTr: 'el ilanları, siyasi bildiriler',
          dictionaryMeaningsTr: 'el ilanı, bildiri (Kitap notu: Druckschriften für politische Propaganda oder Werbung)',
          isSeparableVerb: false,
          separableFullVerb: null,
          separablePartnerWord: null,
          verbForms: null,
          grammarCaseOrForm: 'Nominativ Çoğul',
          grammarExplanationTr: 'der Flug (uçuş) + das Blatt (yaprak/sayfa) = das Flugblatt. Çoğulunda Umlaut + -er alır: die Flugblätter.',
          idiomMatch: null,
          cefrLevel: 'B2',
          nuanceOrTipTr: 'Beyaz Gül (Die Weiße Rose) direniş hareketi sonradan tam olarak bu Flugblätter (bildiriler) ile tanınacaktır.'
        }
      },
      sentenceCache: {
        '„Machen Sie kein Theater.': {
          naturalTranslationTr: '„Olay çıkarmayın / Tantana yapmayın.',
          literalStructureTr: 'Machen Sie [yapın - Sie emir kipi] + kein Theater [hiç tiyatro].',
          grammarBreakdown: ['kein Theater machen = olay çıkarmamak, abartmamak']
        },
        'Los, los, ziehen Sie sich an und kommen Sie mit!“ Fünf Minuten später fahren sie mit Hans weg.': {
          naturalTranslationTr: 'Hadi, hadi, giyinin ve bizimle gelin!“ Beş dakika sonra Hans’ı alıp götürürler.',
          literalStructureTr: 'Los, los [hadi hadi] + ziehen Sie sich an [giyinin] + und kommen Sie mit [ve gelin] / Fünf Minuten später [beş dakika sonra] + fahren sie mit Hans weg [Hans’la uzaklaşırlar].',
          grammarBreakdown: ['sich anziehen, mitkommen, wegfahren: üçü de ayrılabilen fiildir.']
        },
        'Die haben in ganz Deutschland junge Männer verhaftet.': {
          naturalTranslationTr: 'Tüm Almanya’da genç erkekleri tutuklamışlar.',
          literalStructureTr: 'Die [onlar - günlük dilde işaret zamiri] + haben ... verhaftet [tutukladılar - Perfekt] + in ganz Deutschland [tüm Almanya’da] + junge Männer [genç erkekleri].',
          grammarBreakdown: ['"ver-" ayrılmaz önek olduğu için Partizip II "ge-" almaz: verhaftet.']
        },
        'Der Vater liest diese Blätter und wirft sie in den Kamin.': {
          naturalTranslationTr: 'Baba bu bildirileri okur ve şömineye atar.',
          literalStructureTr: 'Der Vater liest diese Blätter [Baba bu yaprakları okur] + und wirft sie in den Kamin [ve onları şömineye atar - Akk.].',
          grammarBreakdown: ['lesen → er liest, werfen → er wirft', 'in den Kamin: yönelme (wohin?) olduğu için Akkusativ.']
        }
      }
    },
    {
      id: 'loewe-s19',
      bookId: 'loewe-von-muenster',
      bookTitle: 'Der Löwe von Münster (A2–B1)',
      title: 'Kapitel 2: Der Löwe von Münster (3)',
      author: 'Der Löwe von Münster',
      pageNumber: 'Sayfa 19',
      sourceType: 'pdf',
      createdAt: Date.now() - 500000,
      updatedAt: Date.now() - 500000,
      rawText: `Dann gibt es jetzt ein neues Fach: Weltanschauungslehre. Dort hört Sophie, wie man Juden erkennt und dass Kranke und Schwache kein Recht zu leben haben. Soll sie mit dem nationalsozialistischen Lehrer darüber diskutieren? Das hat keinen Sinn. Sie sagt nichts.

Herr Brenzel ist nicht wiedergekommen. Dann beginnt der Krieg. Man sieht immer weniger Männer auf der Straße. Die Deutschen nehmen Polen ein, sie marschieren durch Paris und durch Kopenhagen. Viele Deutsche finden die Erfolge der deutschen Truppen großartig.

Sophie sagt nichts. Sie liest viel. Klassiker. Das sind keine Nazis, und verboten sind sie auch nicht.

Kirchenklassiker. Denn die Kirche von heute, die hat sich mit den Nazis arrangiert. Am liebsten mag sie Augustinus.

Eines Nachmittags hat Mama Besuch.

Es ist eine alte Freundin von ihr. Sie kommt nur selten, denn sie arbeitet in einer anderen Stadt, in einer Klinik für Kinder mit psychischen Problemen.

Sophie mag sie gern. Aber heute ist sie etwas anders als sonst.

Die beiden Frauen sprechen nicht weiter, als Sophie ins Zimmer kommt. Und heute will Mama nicht, dass Sophie sich zu ihnen setzt.

„Musst du nicht Hausaufgaben machen, Sophie?“ fragt sie.

„Nein, die habe ich schon gemacht.“

„Dann geh doch bitte einkaufen. Wir brauchen Brot und Milch!“

„Das kann ich doch später machen!“

„Sophie!“

„Schon gut. Ich gehe ja.“

Aber sie bleibt hinter der Tür stehen. Was haben die beiden Frauen?

„Und du denkst, die Kinder ...“ hört sie die Mama sagen.`,
      pageAnalysis: {
        cefrLevel: 'B1',
        cefrScore: 53,
        difficultySummary: 'Sayfa 19, B1 düzeyine yaklaşır: birleşik ideolojik terimler (Weltanschauungslehre, Kirchenklassiker), "zu + Infinitiv" yapısı ("kein Recht zu leben"), ayrılabilen fiiller ("nehmen ... ein", "sprechen ... weiter", "wiedergekommen") ve "bleiben + Infinitiv" ("bleibt stehen") kullanılır.',
        summaryTr: 'Okulda "Weltanschauungslehre" (dünya görüşü/ideoloji) dersi başlar ve savaş patlak verir. Sophie sessizce klasik ve kilise yazarlarını (özellikle Augustinus’u) okur. Bir öğleden sonra psikolojik sorunlu çocuklar kliniğinde çalışan annesinin arkadaşı gelir; annesi Sophie’yi odadan göndermek ister ama Sophie kapı arkasında dinler.',
        grammarFeatures: [
          'Ayrılabilen Fiiller (einnehmen, wiederkommen, weitersprechen, einkaufen)',
          'İsimleştirilmiş Sıfatlar (Kranke und Schwache, die Deutschen)',
          'bleiben + Infinitiv (hinter der Tür stehen bleiben)',
          'Süperlatif Tercih Kalıbı (am liebsten mögen)'
        ],
        separableVerbs: [
          { verbInfinitive: 'wiederkommen', parts: ['wiedergekommen'], meaningTr: 'geri dönmek', sentenceSnippet: 'Herr Brenzel ist nicht wiedergekommen.' },
          { verbInfinitive: 'einnehmen', parts: ['nehmen', 'ein'], meaningTr: 'işgal etmek, ele geçirmek', sentenceSnippet: 'Die Deutschen nehmen Polen ein' },
          { verbInfinitive: 'weitersprechen', parts: ['sprechen', 'weiter'], meaningTr: 'konuşmaya devam etmek', sentenceSnippet: 'Die beiden Frauen sprechen nicht weiter' }
        ],
        idioms: [
          {
            phrase: 'Das hat keinen Sinn',
            literalTr: 'Bunun anlamı yok',
            contextualTr: 'Bunun hiçbir faydası/anlamı yok',
            note: 'Boşuna uğraşmamak gerektiğini ifade eden çok yaygın bir kalıptır.'
          },
          {
            phrase: 'Schon gut',
            literalTr: 'Zaten iyi',
            contextualTr: 'Tamam, peki (uzatmayalım)',
            note: 'Razı olma veya yatıştırma ifadesi.'
          },
          {
            phrase: 'Was haben die beiden Frauen?',
            literalTr: 'İki kadının nesi var?',
            contextualTr: 'Bu iki kadına ne olmuş / Neleri var?',
            note: '"Was hat er/sie?" = "Nesi var, derdi ne?"'
          }
        ],
        keyVocabulary: [
          { word: 'Weltanschauungslehre', lemma: 'Weltanschauungslehre', article: 'die', cefr: 'C1', meaningTr: 'dünya görüşü / ideoloji dersi' },
          { word: 'erkennt', lemma: 'erkennen', article: null, cefr: 'B1', meaningTr: 'tanımak, ayırt etmek' },
          { word: 'Truppen', lemma: 'Truppe', article: 'die', cefr: 'B2', meaningTr: 'askerî birlikler' },
          { word: 'arrangiert', lemma: 'arrangieren', article: null, cefr: 'B2', meaningTr: 'uzlaşmak, anlaşmak (sich arrangieren)' },
          { word: 'psychischen', lemma: 'psychisch', article: null, cefr: 'B2', meaningTr: 'ruhsal, psikolojik' }
        ]
      },
      wordCache: {
        'weltanschauungslehre': {
          clickedWord: 'Weltanschauungslehre',
          lemma: 'Weltanschauungslehre',
          partOfSpeech: 'Nomen (Kompositum · Kitap Dipnotu 2)',
          article: 'die',
          gender: 'feminin',
          plural: '—',
          contextualMeaningTr: 'dünya görüşü / ideoloji dersi',
          dictionaryMeaningsTr: 'ideoloji öğretisi (Kitap notu: die Weltanschauung = Ideologie)',
          isSeparableVerb: false,
          separableFullVerb: null,
          separablePartnerWord: null,
          verbForms: null,
          grammarCaseOrForm: 'Nominativ Tekil',
          grammarExplanationTr: 'die Welt (dünya) + die Anschauung (bakış/görüş) + die Lehre (öğreti/ders). Nazi döneminde okullara konan ideoloji dersidir.',
          idiomMatch: null,
          cefrLevel: 'C1',
          nuanceOrTipTr: 'Son kelime "die Lehre" olduğu için artikeli "die"dir.'
        },
        'nehmen': {
          clickedWord: 'nehmen',
          lemma: 'einnehmen',
          partOfSpeech: 'Verb (Trennbares Verb)',
          article: null,
          gender: null,
          plural: null,
          contextualMeaningTr: '(nehmen ... ein) işgal ediyorlar, ele geçiriyorlar',
          dictionaryMeaningsTr: '(askerî) ele geçirmek, işgal etmek; (ilaç) almak',
          isSeparableVerb: true,
          separableFullVerb: 'einnehmen',
          separablePartnerWord: 'ein',
          verbForms: 'einnehmen · nahm ein · hat eingenommen',
          grammarCaseOrForm: '3. Çoğul Şahıs · Präsens',
          grammarExplanationTr: 'Bu bağlamda "einnehmen" ilaç almak değil, bir şehri/ülkeyi askerî olarak ele geçirmek (işgal etmek) demektir.',
          idiomMatch: null,
          cefrLevel: 'B2',
          nuanceOrTipTr: 'Bağlam farkı: "Tabletten einnehmen" = hap almak; "eine Stadt einnehmen" = bir şehri ele geçirmek.'
        },
        'ein': {
          clickedWord: 'ein',
          lemma: 'einnehmen',
          partOfSpeech: 'Verb-Präfix (Ayrılan Önek)',
          article: null,
          gender: null,
          plural: null,
          contextualMeaningTr: '(nehmen Polen ein) Polonya’yı işgal ediyorlar',
          dictionaryMeaningsTr: 'fiil öneki (einnehmen)',
          isSeparableVerb: true,
          separableFullVerb: 'einnehmen',
          separablePartnerWord: 'nehmen',
          verbForms: 'einnehmen · nahm ein · hat eingenommen',
          grammarCaseOrForm: 'Ayrılabilen Fiil Öneki',
          grammarExplanationTr: 'Bu cümledeki "ein", belirsiz artikel değil, "nehmen" fiilinin ayrılan önekidir (einnehmen = ele geçirmek).',
          idiomMatch: null,
          cefrLevel: 'B2',
          nuanceOrTipTr: null
        },
        'sprechen': {
          clickedWord: 'sprechen',
          lemma: 'weitersprechen',
          partOfSpeech: 'Verb (Trennbares Verb)',
          article: null,
          gender: null,
          plural: null,
          contextualMeaningTr: '(sprechen nicht weiter) konuşmaya devam etmiyorlar',
          dictionaryMeaningsTr: 'konuşmaya devam etmek',
          isSeparableVerb: true,
          separableFullVerb: 'weitersprechen',
          separablePartnerWord: 'weiter',
          verbForms: 'weitersprechen · sprach weiter · hat weitergesprochen',
          grammarCaseOrForm: '3. Çoğul Şahıs · Präsens',
          grammarExplanationTr: '"weiter-" öneki fiillere "devam etmek" anlamı katar (weiterlesen, weitergehen, weitersprechen).',
          idiomMatch: null,
          cefrLevel: 'A2',
          nuanceOrTipTr: null
        },
        'arrangiert': {
          clickedWord: 'arrangiert',
          lemma: 'arrangieren',
          partOfSpeech: 'Verb (Reflexiv · Partizip II)',
          article: null,
          gender: null,
          plural: null,
          contextualMeaningTr: '(hat sich arrangiert) uzlaşmış, anlaşmış, uyum sağlamış',
          dictionaryMeaningsTr: 'uzlaşmak (sich mit jemandem arrangieren); düzenlemek',
          isSeparableVerb: false,
          separableFullVerb: null,
          separablePartnerWord: null,
          verbForms: 'arrangieren · arrangierte · hat arrangiert',
          grammarCaseOrForm: 'Perfekt (sich mit + Dativ)',
          grammarExplanationTr: '"sich mit den Nazis arrangieren" = Nazilerle uzlaşıp yolunu bulmak, onlara ses çıkarmamak. "-ieren" fiilleri Partizip II’de "ge-" almaz.',
          idiomMatch: null,
          cefrLevel: 'B2',
          nuanceOrTipTr: 'Almancada "-ieren" ile biten tüm fiiller Partizip II’de "ge-" olmadan sadece "-t" alır (studiert, telefoniert, arrangiert).'
        }
      },
      sentenceCache: {
        'Dort hört Sophie, wie man Juden erkennt und dass Kranke und Schwache kein Recht zu leben haben.': {
          naturalTranslationTr: 'Sophie orada Yahudilerin nasıl tanınacağını ve hastalarla güçsüzlerin yaşama hakkı olmadığını duyar.',
          literalStructureTr: 'Dort hört Sophie [Orada Sophie duyar] + wie man Juden erkennt [Yahudilerin nasıl tanındığını] + und dass Kranke und Schwache kein Recht zu leben haben [ve hastalarla zayıfların yaşama hakkı olmadığını].',
          grammarBreakdown: ['Kranke und Schwache: isimleştirilmiş sıfatlar (büyük harfle yazılır)', 'kein Recht zu leben = yaşama hakkı yok']
        },
        'Die Deutschen nehmen Polen ein, sie marschieren durch Paris und durch Kopenhagen.': {
          naturalTranslationTr: 'Almanlar Polonya’yı işgal eder, Paris’ten ve Kopenhag’dan yürüyerek geçerler.',
          literalStructureTr: 'Die Deutschen nehmen Polen ein [Almanlar Polonya’yı ele geçirir] + sie marschieren durch Paris und durch Kopenhagen [Paris ve Kopenhag boyunca yürürler].',
          grammarBreakdown: ['einnehmen (nehmen ... ein) = işgal etmek', 'durch + Akkusativ']
        },
        'Denn die Kirche von heute, die hat sich mit den Nazis arrangiert.': {
          naturalTranslationTr: 'Çünkü günümüz kilisesi, o Nazilerle uzlaşmıştır.',
          literalStructureTr: 'Denn [çünkü - düz sıra] + die Kirche von heute, die [bugünün kilisesi, o] + hat sich mit den Nazis arrangiert [Nazilerle anlaşmıştır].',
          grammarBreakdown: ['Konuşma/vurgu dilinde özne "die" zamiriyle tekrarlanır.', 'sich mit jemandem arrangieren = biriyle uzlaşmak.']
        },
        'Aber sie bleibt hinter der Tür stehen.': {
          naturalTranslationTr: 'Ama kapının arkasında durup kalır (dinler).',
          literalStructureTr: 'Aber sie bleibt [ama o kalır] + hinter der Tür [kapının arkasında - Dativ] + stehen [ayakta durarak].',
          grammarBreakdown: ['stehen bleiben = olduğu yerde durmak, durup beklemek', 'hinter der Tür: konum (wo?) → Dativ']
        }
      }
    },
    {
      id: 'loewe-s20',
      bookId: 'loewe-von-muenster',
      bookTitle: 'Der Löwe von Münster (A2–B1)',
      title: 'Kapitel 2: Der Löwe von Münster (4)',
      author: 'Der Löwe von Münster',
      pageNumber: 'Sayfa 20',
      sourceType: 'pdf',
      createdAt: Date.now() - 400000,
      updatedAt: Date.now() - 400000,
      rawText: `„Das ist sicher. Die haben sie vergast.“

Sophie hört die Freundin der Mutter weinen.

„Alle tot. Die haben sie umgebracht! Diese ...“

Sophie hat schon verstanden. In der Schule hatte sie es ja auch gehört.

„Mongoloide! Schizophrene! Schwachsinnige! Die haben kein Recht, auf Kosten des deutschen Volkes zu leben! Und wenn die Kinder bekommen! Die müssen weg!“ Weg? So war das also zu verstehen.

Ein paar Tage später liegt wieder ein Flugblatt im Briefkasten.

Es ist anders als die anderen. Es ist eine Predigt.

Bernhard von Galen, der Bischof von Münster, spricht über die Aktionen der Nazis. Aktionen gegen Jesuiten. Und dies:

„Seit Monaten bringt man aus unserem Heime für psychisch Kranke die Patienten in Bussen weg. Sie kommen nicht wieder. Kurze Zeit später erfährt die Familie, dass ihr Kranker tot ist, plötzlich gestorben. Das kann doch nur eins heißen: diese Kranken, diese Alten und Kinder hat man ermordet! Kann ein Christ so etwas hinnehmen? So etwas darf die Regierung nicht tun!“

„Hat der keine Angst?“ fragt Sophie.

„Sicher, aber er ist Bischof, da können auch die Nazis nicht viel tun!“

„Und warum sagen die anderen Bischöfe nichts?“

„Nicht alle sind wie der Löwe von Münster.“

„Aber Recht hat er: was die Nazis tun, das darf kein Christ hinnehmen.“`,
      pageAnalysis: {
        cefrLevel: 'B1',
        cefrScore: 58,
        difficultySummary: 'Bölümün doruk noktası olan bu sayfa B1–B2 kelime dağarcığı içerir: tarihsel/etik kavramlar (Predigt, Bischof, Regierung, ermorden, hinnehmen), Genitiv kalıbı ("auf Kosten des deutschen Volkes") ve "sein + zu + Infinitiv" edilgen anlamı ("So war das also zu verstehen").',
        summaryTr: 'Sophie, annesinin arkadaşından engelli ve hasta çocukların öldürüldüğünü öğrenir. Birkaç gün sonra posta kutusuna Münster Piskoposu von Galen’in (Münster Aslanı) bu cinayetleri açıkça kınayan vaazının el ilanı gelir. Sophie onun haklı olduğunu ve hiçbir Hristiyanın buna sessiz kalamayacağını söyler.',
        grammarFeatures: [
          'Ayrılabilen Fiiller (umbringen, wegbringen, wiederkommen, hinnehmen)',
          'Genitiv Deyimi (auf Kosten des deutschen Volkes = Alman halkının sırtından/pahasına)',
          'sein + zu + Infinitiv (So war das zu verstehen = Demek bu böyle anlaşılmalıymış)',
          'Eski/Edebi Dativ -e eki ("aus unserem Heime" — 1941 vaazından doğrudan alıntı)'
        ],
        separableVerbs: [
          { verbInfinitive: 'umbringen', parts: ['umgebracht'], meaningTr: 'öldürmek', sentenceSnippet: 'Die haben sie umgebracht!' },
          { verbInfinitive: 'wegbringen', parts: ['bringt', 'weg'], meaningTr: 'alıp götürmek, uzaklaştırmak', sentenceSnippet: 'bringt man ... die Patienten in Bussen weg' },
          { verbInfinitive: 'wiederkommen', parts: ['kommen', 'wieder'], meaningTr: 'geri dönmek', sentenceSnippet: 'Sie kommen nicht wieder.' },
          { verbInfinitive: 'hinnehmen', parts: ['hinnehmen'], meaningTr: 'kabullenmek, sineye çekmek', sentenceSnippet: 'Kann ein Christ so etwas hinnehmen?' }
        ],
        idioms: [
          {
            phrase: 'auf Kosten des deutschen Volkes',
            literalTr: 'Alman halkının masrafı/maliyeti üzerine',
            contextualTr: 'Alman halkının sırtından / pahasına',
            note: 'auf Kosten + Genitiv = birinin pahasına, birinin zararına/sırtından.'
          },
          {
            phrase: 'Recht haben',
            literalTr: 'Hakka sahip olmak',
            contextualTr: 'Haklı olmak',
            note: '"Aber Recht hat er" = "Ama haklı!" (Vurgu için Recht başa alınmış).'
          }
        ],
        keyVocabulary: [
          { word: 'vergast', lemma: 'vergasen', article: null, cefr: 'C1', meaningTr: 'gazla öldürmek (tarihsel)' },
          { word: 'umgebracht', lemma: 'umbringen', article: null, cefr: 'B1', meaningTr: 'öldürmek' },
          { word: 'Predigt', lemma: 'Predigt', article: 'die', cefr: 'B2', meaningTr: 'vaaz' },
          { word: 'Bischof', lemma: 'Bischof', article: 'der', cefr: 'B2', meaningTr: 'piskopos' },
          { word: 'erfährt', lemma: 'erfahren', article: null, cefr: 'B1', meaningTr: 'öğrenmek, haberdar olmak' },
          { word: 'ermordet', lemma: 'ermorden', article: null, cefr: 'B2', meaningTr: 'katletmek, cinayet işlemek' },
          { word: 'hinnehmen', lemma: 'hinnehmen', article: null, cefr: 'B2', meaningTr: 'kabullenmek, ses çıkarmadan kabul etmek' },
          { word: 'Regierung', lemma: 'Regierung', article: 'die', cefr: 'B1', meaningTr: 'hükûmet' }
        ]
      },
      wordCache: {
        'vergast': {
          clickedWord: 'vergast',
          lemma: 'vergasen',
          partOfSpeech: 'Verb (Partizip II · Kitap Dipnotu 3)',
          article: null,
          gender: null,
          plural: null,
          contextualMeaningTr: 'gazla öldürmüşler',
          dictionaryMeaningsTr: 'gazla öldürmek (Kitap notu: mit Gas ermorden)',
          isSeparableVerb: false,
          separableFullVerb: null,
          separablePartnerWord: null,
          verbForms: 'vergasen · vergaste · hat vergast',
          grammarCaseOrForm: 'Perfekt (haben ... vergast)',
          grammarExplanationTr: '"ver-" ayrılmaz önek olduğu için "ge-" almaz. Nazi dönemindeki T4 ötanazi/gaz odası cinayetlerine atıfta bulunur.',
          idiomMatch: null,
          cefrLevel: 'C1',
          nuanceOrTipTr: null
        },
        'schwachsinnige': {
          clickedWord: 'Schwachsinnige',
          lemma: 'Schwachsinnige',
          partOfSpeech: 'Nomen (Kitap Dipnotu 4)',
          article: 'der',
          gender: 'maskulin',
          plural: 'die Schwachsinnigen',
          contextualMeaningTr: 'zihinsel engelli / akıl zayıflığı olanlar (dönemin propaganda ifadesi)',
          dictionaryMeaningsTr: 'Kitap notu: Leute, die von Natur aus nicht sehr intelligent sind',
          isSeparableVerb: false,
          separableFullVerb: null,
          separablePartnerWord: null,
          verbForms: null,
          grammarCaseOrForm: 'Nominativ Çoğul (İsimleştirilmiş sıfat)',
          grammarExplanationTr: 'schwach (zayıf) + der Sinn (akıl/duyu). Günümüzde aşağılayıcı/eski bir terimdir; burada okul propagandasından alıntı olarak geçer.',
          idiomMatch: null,
          cefrLevel: 'C1',
          nuanceOrTipTr: null
        },
        'bringt': {
          clickedWord: 'bringt',
          lemma: 'wegbringen',
          partOfSpeech: 'Verb (Trennbares Verb)',
          article: null,
          gender: null,
          plural: null,
          contextualMeaningTr: '(bringt ... weg) alıp götürüyorlar',
          dictionaryMeaningsTr: 'alıp götürmek, bir yerden uzaklaştırmak',
          isSeparableVerb: true,
          separableFullVerb: 'wegbringen',
          separablePartnerWord: 'weg',
          verbForms: 'wegbringen · brachte weg · hat weggebracht',
          grammarCaseOrForm: '3. Tekil Şahıs (man) · Präsens',
          grammarExplanationTr: 'Cümle sonundaki "weg" önekiyle birleşerek "wegbringen" (uzaklaştırıp götürmek) fiilini oluşturur.',
          idiomMatch: null,
          cefrLevel: 'A2',
          nuanceOrTipTr: null
        },
        'heime': {
          clickedWord: 'Heime',
          lemma: 'Heim',
          partOfSpeech: 'Nomen',
          article: 'das',
          gender: 'neutrum',
          plural: 'die Heime',
          contextualMeaningTr: 'bakımevimizden / yurdumuzdan',
          dictionaryMeaningsTr: 'bakımevi, yurt, yuva',
          isSeparableVerb: false,
          separableFullVerb: null,
          separablePartnerWord: null,
          verbForms: null,
          grammarCaseOrForm: 'Dativ Tekil (eski/edebi -e eki)',
          grammarExplanationTr: '"aus unserem Heime": Tekil nötr isimlerde eski ve yüksek Almancada Dativ sonuna "-e" eklenebiliyordu (im Hause, zu Hause, aus unserem Heime).',
          idiomMatch: null,
          cefrLevel: 'B1',
          nuanceOrTipTr: 'Piskopos von Galen’in 1941’deki gerçek vaazının üslubunu yansıtır.'
        },
        'hinnehmen': {
          clickedWord: 'hinnehmen',
          lemma: 'hinnehmen',
          partOfSpeech: 'Verb (Trennbares Verb · Kitap Dipnotu 5)',
          article: null,
          gender: null,
          plural: null,
          contextualMeaningTr: 'kabullenmek, ses çıkarmadan sineye çekmek',
          dictionaryMeaningsTr: 'kabullenmek, razı olmak (Kitap notu: akzeptieren)',
          isSeparableVerb: true,
          separableFullVerb: 'hinnehmen',
          separablePartnerWord: null,
          verbForms: 'hinnehmen · nahm hin · hat hingenommen',
          grammarCaseOrForm: 'Infinitiv (Modal fiil "kann/darf" ile)',
          grammarExplanationTr: 'Hoş olmayan, haksız bir durumu itiraz etmeden kabullenmek anlamındadır. Modal fiille kullanıldığı için cümle sonunda birleşik kalır.',
          idiomMatch: null,
          cefrLevel: 'B2',
          nuanceOrTipTr: 'B2/C1 metinlerinde çok sık çıkar: "Das kann ich nicht einfach so hinnehmen!"'
        }
      },
      sentenceCache: {
        'Die haben kein Recht, auf Kosten des deutschen Volkes zu leben!': {
          naturalTranslationTr: 'Alman halkının sırtından yaşamaya hakları yok!',
          literalStructureTr: 'Die haben kein Recht [hakları yok] + auf Kosten des deutschen Volkes [Alman halkının pahasına - Genitiv] + zu leben [yaşamaya].',
          grammarBreakdown: ['auf Kosten + Genitiv (das deutsche Volk → des deutschen Volkes)', 'Recht haben, etwas zu tun']
        },
        'So war das also zu verstehen.': {
          naturalTranslationTr: 'Demek ki bu böyle anlaşılmalıymış / Demek kastettikleri buymuş.',
          literalStructureTr: 'So [böyle] + war das also [demek bu ... idi] + zu verstehen [anlaşılacak].',
          grammarBreakdown: ['sein + zu + Infinitiv: edilgen zorunluluk/olanak anlamı (anlaşılabilirdi / anlaşılmalıydı).']
        },
        'Seit Monaten bringt man aus unserem Heime für psychisch Kranke die Patienten in Bussen weg.': {
          naturalTranslationTr: 'Aylardır ruhsal hastalar bakımevimizden hastaları otobüslerle alıp götürüyorlar.',
          literalStructureTr: 'Seit Monaten [aylardır - Dativ] + bringt man ... weg [götürülüyor] + aus unserem Heime für psychisch Kranke [ruhsal hastalar yurdumuzdan] + die Patienten in Bussen [hastaları otobüslerle].',
          grammarBreakdown: ['wegbringen (bringt ... weg) = alıp götürmek', 'seit + Dativ (Monaten)', 'in Bussen: Dativ Çoğul (-n eki)']
        },
        '„Aber Recht hat er: was die Nazis tun, das darf kein Christ hinnehmen.“': {
          naturalTranslationTr: '„Ama haklı: Nazilerin yaptıklarını hiçbir Hristiyan kabullenemez.“',
          literalStructureTr: 'Aber Recht hat er [ama o haklı] + was die Nazis tun [Nazilerin yaptığı şeyi] + das darf kein Christ hinnehmen [onu hiçbir Hristiyan kabul edemez].',
          grammarBreakdown: ['Recht haben = haklı olmak', 'hinnehmen = sineye çekmek, kabullenmek']
        }
      }
    },
    {
      id: 'loewe-s22',
      bookId: 'loewe-von-muenster',
      bookTitle: 'Der Löwe von Münster (A2–B1)',
      pageType: 'exercise',
      title: 'Aktivitäten: Leseverständnis (1–6)',
      author: 'Der Löwe von Münster · Alıştırmalar',
      pageNumber: 'Sayfa 22',
      sourceType: 'pdf',
      createdAt: Date.now() - 300000,
      updatedAt: Date.now() - 300000,
      rawText: `Was steht im Text? Leseverständnis — Was ist richtig?

1. Hans ist jetzt gegen die Nazis,
a) aber er geht immer noch gern zur Hitlerjugend.
b) aber er denkt, er bekommt keine Probleme, weil er bei der Hitlerjugend ist.
c) aber er denkt, er kann etwas gegen sie tun.

2. Die Gestapo verhaftet Hans,
a) weil er Geld gestohlen hat.
b) weil er mit seiner alten Jungengruppe zusammen geblieben ist.
c) weil er nicht in der Hitlerjugend mitmacht.

3. Nach den sechs Monaten im Gefängnis geht er
a) nur noch selten wandern.
b) nicht mehr wandern.
c) jeden Tag zur Hitlerjugend.

4. Auf Flugblättern lesen Sophie und ihr Vater
a) dass Hitler schlecht für Deutschland ist.
b) dass es zu viele Arbeitslose gibt.
c) dass die Wirtschaftskrise bald zu Ende ist.

5. Von einer Freundin erfährt die Mutter
a) dass die Nazis mit behinderten Kindern Ausflüge machen.
b) dass die Nazis behinderte Kinder ins Konzentrationslager schicken.
c) dass die Nazis behinderte Kinder ermorden.

6. In einer Predigt hat Bischof Galen in Münster gesagt,
a) dass die Nazis Kranke ermorden.
b) dass die Nazis Juden ermorden.
c) dass die Nazis niemanden ermorden.`,
      pageAnalysis: {
        cefrLevel: 'A2',
        cefrScore: 42,
        difficultySummary: 'Metni anlama (Leseverständnis) soruları A2–B1 seviyesindedir. "weil" (çünkü) ve "dass" (-diğini) yan cümle bağlaçlarının pratik kullanımını pekiştirir.',
        summaryTr: 'Bölüm 2 metnine ait ilk 6 çoktan seçmeli okuduğunu anlama sorusu. (Doğru cevap anahtarı: 1-b, 2-b, 3-a, 4-a, 5-c, 6-a.)',
        grammarFeatures: [
          'weil (sebep) ve dass (aktarım) yan cümleleri',
          'Perfekt fiiller (gestohlen hat, zusammen geblieben ist, gesagt hat)',
          'Dativ Çoğul sıfat çekimi (mit behinderten Kindern, Nach den sechs Monaten)'
        ],
        separableVerbs: [
          { verbInfinitive: 'mitmachen', parts: ['mitmacht'], meaningTr: 'katılmak, yer almak (yan cümlede birleşik)', sentenceSnippet: 'weil er nicht in der Hitlerjugend mitmacht' }
        ],
        idioms: [
          {
            phrase: 'zu Ende sein',
            literalTr: 'sonda olmak',
            contextualTr: 'bitmiş / sona ermiş olmak',
            note: 'Örn. "Die Krise ist bald zu Ende."'
          }
        ],
        keyVocabulary: [
          { word: 'Leseverständnis', lemma: 'Leseverständnis', article: 'das', cefr: 'B1', meaningTr: 'okuduğunu anlama' },
          { word: 'gestohlen', lemma: 'stehlen', article: null, cefr: 'B1', meaningTr: 'çalmak (Partizip II)' },
          { word: 'Arbeitslose', lemma: 'Arbeitslose', article: 'der', cefr: 'B1', meaningTr: 'işsiz (kişi)' },
          { word: 'Wirtschaftskrise', lemma: 'Wirtschaftskrise', article: 'die', cefr: 'B2', meaningTr: 'ekonomik kriz' },
          { word: 'behinderten', lemma: 'behindert', article: null, cefr: 'B1', meaningTr: 'engelli' },
          { word: 'Konzentrationslager', lemma: 'Konzentrationslager', article: 'das', cefr: 'B2', meaningTr: 'toplama kampı' }
        ]
      },
      wordCache: {},
      sentenceCache: {
        'Was steht im Text?': {
          naturalTranslationTr: 'Metinde ne yazıyor / ne geçiyor?',
          literalStructureTr: 'Was [ne] + steht [duruyor/yazıyor] + im Text [metinde - Dativ].',
          grammarBreakdown: ['Almancada yazılı metinlerde "ne yazıyor" demek için "stehen" kullanılır (Was steht da?).']
        }
      }
    },
    {
      id: 'loewe-s23',
      bookId: 'loewe-von-muenster',
      bookTitle: 'Der Löwe von Münster (A2–B1)',
      pageType: 'exercise',
      title: 'Aktivitäten: Leseverständnis (7–8) & Futur',
      author: 'Der Löwe von Münster · Alıştırmalar',
      pageNumber: 'Sayfa 23',
      sourceType: 'pdf',
      createdAt: Date.now() - 200000,
      updatedAt: Date.now() - 200000,
      rawText: `7. Sophie meint,
a) als Christ muss man etwas tun.
b) als Christ findet man gut, was die Nazis machen.
c) als Christ interessiert man sich nicht für Politik.

8. Ihr Vater sagt,
a) man muss etwas gegen die Nazis tun.
b) er weiß nicht, was man tun kann.
c) er tut schon etwas.

Grammatik — Was nicht heute geschieht, sondern morgen oder übermorgen, das können wir mit dem Futur sagen. Die Form ist einfach: man konjugiert „werden“ und setzt das Verb im Infinitiv ans Ende des Satzes.

Beispiel: Ich werde nach Amerika fahren. Setze die folgenden Sätze ins Futur:

1. Ich treffe sie endlich.
2. Wir arbeiten für eine deutsche Firma.
3. Die Leute lieben dich.
4. Wir kennen uns.
5. Er besucht seine Tante.
6. Sie steht früh auf.
7. Er sieht sie endlich wieder.
8. Ich gebe es dir zurück.`,
      pageAnalysis: {
        cefrLevel: 'A2',
        cefrScore: 38,
        difficultySummary: 'Bu sayfa okuduğunu anlamanın son 2 sorusunu ve Almanca Gelecek Zaman (Futur I: werden + Infinitiv) kuralını öğretir. Özellikle 6, 7 ve 8. alıştırmalarda ayrılabilen fiillerin Futur’da tekrar birleştiğine dikkat edilir (aufstehen, wiedersehen, zurückgeben).',
        summaryTr: 'Leseverständnis cevapları: 7-a, 8-b. Futur I alıştırmasında "werden" çekimlenir ve ana fiil mastar (Infinitiv) olarak cümlenin sonuna gider (örn. "Sie wird früh aufstehen", "Ich werde es dir zurückgeben").',
        grammarFeatures: [
          'Futur I: werden (çekimli) + Infinitiv (cümle sonunda)',
          'Ayrılabilen fiiller Futur’da birleşir: steht auf → wird aufstehen; sieht wieder → wird wiedersehen; gebe zurück → werde zurückgeben',
          'sich interessieren für + Akkusativ (bir şeyle ilgilenmek)'
        ],
        separableVerbs: [
          { verbInfinitive: 'aufstehen', parts: ['steht', 'auf'], meaningTr: 'kalkmak, uyanıp doğrulmak', sentenceSnippet: 'Sie steht früh auf.' },
          { verbInfinitive: 'wiedersehen', parts: ['sieht', 'wieder'], meaningTr: 'tekrar görmek', sentenceSnippet: 'Er sieht sie endlich wieder.' },
          { verbInfinitive: 'zurückgeben', parts: ['gebe', 'zurück'], meaningTr: 'geri vermek, iade etmek', sentenceSnippet: 'Ich gebe es dir zurück.' }
        ],
        idioms: [],
        keyVocabulary: [
          { word: 'geschieht', lemma: 'geschehen', article: null, cefr: 'B1', meaningTr: 'olmak, meydana gelmek' },
          { word: 'übermorgen', lemma: 'übermorgen', article: null, cefr: 'A2', meaningTr: 'öbür gün, yarından sonraki gün' },
          { word: 'konjugiert', lemma: 'konjugieren', article: null, cefr: 'B1', meaningTr: 'fiil çekimlemek' },
          { word: 'endlich', lemma: 'endlich', article: null, cefr: 'A2', meaningTr: 'sonunda, nihayet' },
          { word: 'zurück', lemma: 'zurückgeben', article: null, cefr: 'A2', meaningTr: 'geri (vermek)' }
        ]
      },
      wordCache: {
        'steht': {
          clickedWord: 'steht',
          lemma: 'aufstehen',
          partOfSpeech: 'Verb (Trennbares Verb)',
          article: null,
          gender: null,
          plural: null,
          contextualMeaningTr: '(steht früh auf) erken kalkıyor',
          dictionaryMeaningsTr: 'kalkmak (yataktan/yerinden)',
          isSeparableVerb: true,
          separableFullVerb: 'aufstehen',
          separablePartnerWord: 'auf',
          verbForms: 'aufstehen · stand auf · ist aufgestanden',
          grammarCaseOrForm: '3. Tekil Şahıs · Präsens',
          grammarExplanationTr: 'Futur I’e çevrilince birleşir: "Sie wird früh aufstehen."',
          idiomMatch: null,
          cefrLevel: 'A1',
          nuanceOrTipTr: null
        },
        'sieht': {
          clickedWord: 'sieht',
          lemma: 'wiedersehen',
          partOfSpeech: 'Verb (Trennbares Verb)',
          article: null,
          gender: null,
          plural: null,
          contextualMeaningTr: '(sieht ... wieder) tekrar görüyor',
          dictionaryMeaningsTr: 'yeniden görmek, kavuşmak',
          isSeparableVerb: true,
          separableFullVerb: 'wiedersehen',
          separablePartnerWord: 'wieder',
          verbForms: 'wiedersehen · sah wieder · hat wiedergesehen',
          grammarCaseOrForm: '3. Tekil Şahıs · Präsens',
          grammarExplanationTr: 'Futur I’e çevrilince birleşir: "Er wird sie endlich wiedersehen."',
          idiomMatch: null,
          cefrLevel: 'A2',
          nuanceOrTipTr: null
        },
        'gebe': {
          clickedWord: 'gebe',
          lemma: 'zurückgeben',
          partOfSpeech: 'Verb (Trennbares Verb)',
          article: null,
          gender: null,
          plural: null,
          contextualMeaningTr: '(gebe ... zurück) geri veriyorum',
          dictionaryMeaningsTr: 'geri vermek, iade etmek',
          isSeparableVerb: true,
          separableFullVerb: 'zurückgeben',
          separablePartnerWord: 'zurück',
          verbForms: 'zurückgeben · gab zurück · hat zurückgegeben',
          grammarCaseOrForm: '1. Tekil Şahıs · Präsens',
          grammarExplanationTr: 'Futur I’e çevrilince birleşir: "Ich werde es dir zurückgeben."',
          idiomMatch: null,
          cefrLevel: 'A2',
          nuanceOrTipTr: null
        }
      },
      sentenceCache: {
        'Was nicht heute geschieht, sondern morgen oder übermorgen, das können wir mit dem Futur sagen.': {
          naturalTranslationTr: 'Bugün değil, yarın ya da öbür gün olacak şeyleri Futur (gelecek zaman) ile söyleyebiliriz.',
          literalStructureTr: 'Was nicht heute geschieht [bugün olmayan şey] + sondern morgen oder übermorgen [bilakis yarın veya öbür gün] + das können wir mit dem Futur sagen [bunu Futur ile söyleyebiliriz].',
          grammarBreakdown: ['nicht ... sondern = ... değil, aksine ...', 'geschehen → er/es geschieht']
        }
      }
    },
    {
      id: 'loewe-s24',
      bookId: 'loewe-von-muenster',
      bookTitle: 'Der Löwe von Münster (A2–B1)',
      pageType: 'exercise',
      title: 'Aktivitäten: Wortschatz, Sprechen & Schreiben',
      author: 'Der Löwe von Münster · Alıştırmalar',
      pageNumber: 'Sayfa 24',
      sourceType: 'pdf',
      createdAt: Date.now() - 100000,
      updatedAt: Date.now() - 100000,
      rawText: `Wortschatz — Setze das passende Wort in der richtigen Form ein: ermorden, festnehmen, Gefängnis, Gestapo, hinrichten, Konzentrationslager, Strafe, vergasen, Wächter.

1. Da kommt die Polizei und nimmt ihn fest.
2. Kritische Leute nimmt die Gestapo fest.
3. Wer etwas stiehlt oder jemanden ermordet, kommt ins Gefängnis.
4. Wer politische Probleme macht, kommt ins Konzentrationslager.
5. Wer etwas Falsches tut, bekommt eine Strafe.
6. Im Gefängnis bringt dir der Wächter das Essen.
7. Die Nazis vergasen psychisch Kranke.
8. Er ermordet seine Tante, weil er ihr Geld will.
9. Jemand hat ihn denunziert und am frühen Morgen kommt die Gestapo.
10. Er hat Radio London gehört und jetzt wollen sie ihn hinrichten.

Sprich dich aus — Du bist zu kritisch und sollst ins Gefängnis. Hast du etwas zu deiner Verteidigung zu sagen? Warum soll der Richter dich freilassen? Bist du ein guter Mensch? Oder brauchen dich die anderen?

Schreib’s auf — Ein paar Monate im Gefängnis, du hast viel Zeit Briefe zu schreiben. Schreibe deinem deutschen Freund oder deiner deutschen Freundin über dein Leben im Gefängnis.`,
      pageAnalysis: {
        cefrLevel: 'B1',
        cefrScore: 52,
        difficultySummary: 'Kelime bilgisi (Wortschatz), konuşma ve yazma alıştırmaları B1 seviyesindedir. Hukuk/ceza ve direniş temalı temel kelimeleri (festnehmen, hinrichten, denunzieren, Verteidigung, Richter, freilassen) öğretir. (Not: Boşluk doldurma cümleleri okuma kolaylığı için doğru kelimelerle tamamlanmış halde verilmiştir.)',
        summaryTr: 'Sayfa 24, metindeki hukuk ve tarih kelimelerinin boşluk doldurma alıştırmalarını, hâkim karşısında savunma konuşması görevini (Sprich dich aus) ve hapishaneden mektup yazma çalışmasını (Schreib’s auf) içerir.',
        grammarFeatures: [
          'Ayrılabilen Fiiller (einsetzen, festnehmen, hinrichten, aussprechen, freilassen, aufschreiben)',
          'Relativpronomen "wer" (Wer etwas stiehlt ... = Kim bir şey çalarsa ...)',
          'haben + zu + Infinitiv (Hast du etwas zu sagen? = Söyleyecek bir şeyin var mı?)'
        ],
        separableVerbs: [
          { verbInfinitive: 'einsetzen', parts: ['Setze', 'ein'], meaningTr: 'yerleştirmek (boşluğa)', sentenceSnippet: 'Setze das passende Wort ... ein' },
          { verbInfinitive: 'festnehmen', parts: ['nimmt', 'fest'], meaningTr: 'tutuklamak, yakalayıp gözaltına almak', sentenceSnippet: 'nimmt ihn fest' },
          { verbInfinitive: 'aussprechen', parts: ['Sprich', 'aus'], meaningTr: 'içini dökmek, açıkça konuşmak (sich aussprechen)', sentenceSnippet: 'Sprich dich aus' },
          { verbInfinitive: 'aufschreiben', parts: ['Schreib’s', 'auf'], meaningTr: 'yazıya dökmek, not etmek', sentenceSnippet: 'Schreib’s auf' },
          { verbInfinitive: 'freilassen', parts: ['freilassen'], meaningTr: 'serbest bırakmak', sentenceSnippet: 'Warum soll der Richter dich freilassen?' },
          { verbInfinitive: 'hinrichten', parts: ['hinrichten'], meaningTr: 'idam etmek', sentenceSnippet: 'jetzt wollen sie ihn hinrichten' }
        ],
        idioms: [
          {
            phrase: 'Sprich dich aus',
            literalTr: 'Kendini dışa konuş',
            contextualTr: 'İçini dök / Fikrini açıkça söyle',
            note: 'sich aussprechen = aklından geçeni açıkça ifade etmek.'
          }
        ],
        keyVocabulary: [
          { word: 'festnehmen', lemma: 'festnehmen', article: null, cefr: 'B2', meaningTr: 'gözaltına almak, tutuklamak' },
          { word: 'hinrichten', lemma: 'hinrichten', article: null, cefr: 'C1', meaningTr: 'idam etmek' },
          { word: 'Strafe', lemma: 'Strafe', article: 'die', cefr: 'B1', meaningTr: 'ceza' },
          { word: 'Wächter', lemma: 'Wächter', article: 'der', cefr: 'B2', meaningTr: 'gardiyan, bekçi' },
          { word: 'denunziert', lemma: 'denunzieren', article: null, cefr: 'C1', meaningTr: 'ihbar etmek, ispiyonlamak' },
          { word: 'Verteidigung', lemma: 'Verteidigung', article: 'die', cefr: 'B2', meaningTr: 'savunma' },
          { word: 'Richter', lemma: 'Richter', article: 'der', cefr: 'B1', meaningTr: 'hâkim, yargıç' },
          { word: 'freilassen', lemma: 'freilassen', article: null, cefr: 'B2', meaningTr: 'serbest bırakmak' }
        ]
      },
      wordCache: {
        'nimmt': {
          clickedWord: 'nimmt',
          lemma: 'festnehmen',
          partOfSpeech: 'Verb (Trennbares Verb)',
          article: null,
          gender: null,
          plural: null,
          contextualMeaningTr: '(nimmt ... fest) gözaltına alıyor / tutukluyor',
          dictionaryMeaningsTr: 'tutuklamak, gözaltına almak',
          isSeparableVerb: true,
          separableFullVerb: 'festnehmen',
          separablePartnerWord: 'fest',
          verbForms: 'festnehmen · nahm fest · hat festgenommen',
          grammarCaseOrForm: '3. Tekil Şahıs · Präsens',
          grammarExplanationTr: '"festnehmen" ayrılabilen fiildir: "Die Polizei nimmt ihn fest." (Polis onu gözaltına alıyor.)',
          idiomMatch: null,
          cefrLevel: 'B2',
          nuanceOrTipTr: 'Eş anlamlısı: "verhaften".'
        },
        'denunziert': {
          clickedWord: 'denunziert',
          lemma: 'denunzieren',
          partOfSpeech: 'Verb (Partizip II)',
          article: null,
          gender: null,
          plural: null,
          contextualMeaningTr: 'ihbar etmiş, ispiyonlamış',
          dictionaryMeaningsTr: 'ihbar etmek, gammazlamak',
          isSeparableVerb: false,
          separableFullVerb: null,
          separablePartnerWord: null,
          verbForms: 'denunzieren · denunzierte · hat denunziert',
          grammarCaseOrForm: 'Perfekt (hat ihn denunziert)',
          grammarExplanationTr: 'Birini kişisel çıkar veya ideolojik nedenlerle polise/yetkililere ihbar etmeyi anlatır. "-ieren" fiili olduğu için "ge-" almaz.',
          idiomMatch: null,
          cefrLevel: 'C1',
          nuanceOrTipTr: null
        },
        'hinrichten': {
          clickedWord: 'hinrichten',
          lemma: 'hinrichten',
          partOfSpeech: 'Verb (Trennbares Verb)',
          article: null,
          gender: null,
          plural: null,
          contextualMeaningTr: 'idam etmek',
          dictionaryMeaningsTr: 'idam etmek, ölüm cezasını infaz etmek',
          isSeparableVerb: true,
          separableFullVerb: 'hinrichten',
          separablePartnerWord: null,
          verbForms: 'hinrichten · richtete hin · hat hingerichtet',
          grammarCaseOrForm: 'Infinitiv (wollen + hinrichten)',
          grammarExplanationTr: '"wollen sie ihn hinrichten" = "onu idam etmek istiyorlar". İsim hali: die Hinrichtung (idam).',
          idiomMatch: null,
          cefrLevel: 'C1',
          nuanceOrTipTr: null
        }
      },
      sentenceCache: {
        'Hast du etwas zu deiner Verteidigung zu sagen?': {
          naturalTranslationTr: 'Savunman için söyleyecek bir şeyin var mı?',
          literalStructureTr: 'Hast du etwas [bir şeyin var mı] + zu deiner Verteidigung [savunman için - Dativ] + zu sagen [söyleyecek].',
          grammarBreakdown: ['etwas zu sagen haben = söyleyecek bir şeyi olmak', 'zu + Dativ (die Verteidigung → deiner Verteidigung)']
        },
        'Warum soll der Richter dich freilassen?': {
          naturalTranslationTr: 'Hâkim seni neden serbest bıraksın?',
          literalStructureTr: 'Warum [neden] + soll der Richter [hâkim ...meli] + dich [seni - Akk.] + freilassen [serbest bırakmak].',
          grammarBreakdown: ['freilassen = serbest bırakmak (ayrılabilen fiil, modal fiille sonda birleşik)']
        }
      }
    }
  ];

  return {
    getDemoPages: function () {
      const mogPages =
        window.LeseBooks && Array.isArray(window.LeseBooks.MOG_PAGES)
          ? window.LeseBooks.MOG_PAGES
          : [];
      return JSON.parse(JSON.stringify([...mogPages, ...BOOK_PAGES]));
    }
  };
})();
