/**
 * LeseKontext — PDF Sayfa İşleme (PDF.js) ve Kitap Fotoğrafı Hazırlama
 */
window.LesePDF = (function () {
  let pdfjsLoaded = false;
  let pdfjsLoadingPromise = null;
  let currentPdfDoc = null;
  let currentPdfFile = null;

  const CDN_SOURCES = [
    {
      lib: 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js',
      worker: 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'
    },
    {
      lib: 'https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.min.js',
      worker: 'https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.worker.min.js'
    }
  ];

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = src;
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => reject(new Error('Script yüklenemedi: ' + src));
      document.head.appendChild(s);
    });
  }

  async function ensurePdfJs() {
    if (pdfjsLoaded && window.pdfjsLib) return window.pdfjsLib;
    if (pdfjsLoadingPromise) return pdfjsLoadingPromise;

    pdfjsLoadingPromise = (async () => {
      for (const src of CDN_SOURCES) {
        try {
          await loadScript(src.lib);
          if (window.pdfjsLib) {
            window.pdfjsLib.GlobalWorkerOptions.workerSrc = src.worker;
            pdfjsLoaded = true;
            return window.pdfjsLib;
          }
        } catch (err) {
          console.warn(err.message);
        }
      }
      throw new Error('PDF.js kütüphanesi yüklenemedi (internet bağlantınızı kontrol edin).');
    })();

    return pdfjsLoadingPromise;
  }

  async function openPdfFile(file) {
    currentPdfFile = file;
    const pdfjsLib = await ensurePdfJs();
    const arrayBuffer = await file.arrayBuffer();
    currentPdfDoc = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    return {
      numPages: currentPdfDoc.numPages,
      fileName: file.name.replace(/\.pdf$/i, '')
    };
  }

  async function renderPageToCanvas(pageNum, canvas, scale = 1.4) {
    if (!currentPdfDoc) throw new Error('Açık bir PDF bulunamadı.');
    const safePage = Math.max(1, Math.min(currentPdfDoc.numPages, pageNum));
    const page = await currentPdfDoc.getPage(safePage);
    const viewport = page.getViewport({ scale });
    const ctx = canvas.getContext('2d');
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    await page.render({ canvasContext: ctx, viewport }).promise;
    return { pageNum: safePage, width: viewport.width, height: viewport.height };
  }

  /**
   * Dijital PDF sayfasındaki gömülü metni çıkarır, Almanca tire bölünmelerini ve paragrafları düzeltir
   */
  async function extractEmbeddedText(pageNum) {
    if (!currentPdfDoc) throw new Error('Açık bir PDF bulunamadı.');
    const page = await currentPdfDoc.getPage(pageNum);
    const content = await page.getTextContent();

    if (!content.items || !content.items.length) return '';

    // Satırları Y koordinatına göre grupla
    const lines = [];
    let currentLine = null;
    const yTolerance = 4;

    for (const item of content.items) {
      if (!item.str) continue;
      const y = item.transform ? item.transform[5] : 0;
      const x = item.transform ? item.transform[4] : 0;
      const height = item.height || (item.transform ? Math.abs(item.transform[0]) : 12);

      if (!currentLine || Math.abs(currentLine.y - y) > yTolerance) {
        currentLine = { y, height, parts: [{ x, str: item.str }] };
        lines.push(currentLine);
      } else {
        currentLine.parts.push({ x, str: item.str });
      }
    }

    // Her satırı soldan sağa sırala ve birleştir
    const textLines = lines
      .map((line) => {
        line.parts.sort((a, b) => a.x - b.x);
        const text = line.parts.map((p) => p.str).join(' ').replace(/\s{2,}/g, ' ').trim();
        return { y: line.y, height: line.height, text };
      })
      .filter((l) => l.text.length > 0);

    // Basit üst/alt sayfa numarası filtresi
    if (textLines.length > 2) {
      if (/^\d{1,4}$/.test(textLines[0].text)) textLines.shift();
      if (textLines.length > 1 && /^\d{1,4}$/.test(textLines[textLines.length - 1].text)) {
        textLines.pop();
      }
    }

    // Paragrafları yeniden oluştur ve Almanca tireli satır sonlarını birleştir
    const paragraphs = [];
    let buffer = '';

    for (let i = 0; i < textLines.length; i++) {
      const curr = textLines[i];
      const prev = i > 0 ? textLines[i - 1] : null;
      const gap = prev ? Math.abs(prev.y - curr.y) : 0;
      const avgHeight = Math.max(10, curr.height || 12);
      const isParagraphBreak = prev && gap > avgHeight * 1.75;

      if (isParagraphBreak && buffer.trim()) {
        paragraphs.push(buffer.trim());
        buffer = curr.text;
      } else if (!buffer) {
        buffer = curr.text;
      } else if (/[a-zäöüß]-$/.test(buffer) && /^[a-zäöüß]/.test(curr.text)) {
        // Almanca satır sonu tire bölünmesi: "Herbst-" + "luft" -> "Herbstluft"
        buffer = buffer.slice(0, -1) + curr.text;
      } else {
        buffer += ' ' + curr.text;
      }
    }
    if (buffer.trim()) paragraphs.push(buffer.trim());

    return paragraphs.join('\n\n').replace(/\s+([,.;:!?»”])/g, '$1').trim();
  }

  /**
   * Taranmış PDF sayfasını Vision OCR için yüksek kaliteli JPEG base64'e çevirir
   */
  async function renderPageToBase64Jpeg(pageNum, scale = 2.0) {
    const offscreen = document.createElement('canvas');
    await renderPageToCanvas(pageNum, offscreen, scale);
    const dataUrl = offscreen.toDataURL('image/jpeg', 0.88);
    return dataUrl.split(',')[1];
  }

  /**
   * Telefon kamerası / galeri fotoğrafını OCR için ideal boyuta sıkıştırıp base64 döndürür
   */
  function preparePhotoForOCR(file, maxDim = 1700) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Fotoğraf okunamadı.'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Geçersiz görsel dosyası.'));
        img.onload = () => {
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            const ratio = Math.min(maxDim / width, maxDim / height);
            width = Math.round(width * ratio);
            height = Math.round(height * ratio);
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.86);
          resolve({
            dataUrl,
            base64: dataUrl.split(',')[1],
            mimeType: 'image/jpeg',
            width,
            height
          });
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function fileToBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Dosya okunamadı.'));
      reader.onload = () => resolve(String(reader.result).split(',')[1]);
      reader.readAsDataURL(file);
    });
  }

  return {
    openPdfFile,
    renderPageToCanvas,
    extractEmbeddedText,
    renderPageToBase64Jpeg,
    preparePhotoForOCR,
    fileToBase64,
    getCurrentPdfFile: () => currentPdfFile,
    getPageCount: () => (currentPdfDoc ? currentPdfDoc.numPages : 0),
    resetPdf: () => {
      currentPdfDoc = null;
      currentPdfFile = null;
    }
  };
})();
