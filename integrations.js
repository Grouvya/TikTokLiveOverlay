const { MsEdgeTTS, OUTPUT_FORMAT } = require('msedge-tts');

const GEORGIAN_MAP = {
  'ა': 'a', 'ბ': 'b', 'გ': 'g', 'დ': 'd', 'ე': 'e', 'ვ': 'v', 'ზ': 'z', 'თ': 't',
  'ი': 'i', 'კ': 'k', 'ლ': 'l', 'მ': 'm', 'ნ': 'n', 'ო': 'o', 'პ': 'p', 'ჟ': 'zh',
  'რ': 'r', 'ს': 's', 'ტ': 't', 'უ': 'u', 'ფ': 'p', 'ქ': 'k', 'ღ': 'gh', 'ყ': 'q',
  'შ': 'sh', 'ჩ': 'ch', 'ც': 'ts', 'ძ': 'dz', 'წ': 'ts', 'ჭ': 'ch', 'ხ': 'kh', 'ჯ': 'j', 'ჰ': 'h',
};

function transliterateGeorgian(text) {
  return String(text || '').replace(/[\u10D0-\u10F0]/g, (ch) => GEORGIAN_MAP[ch] || ch);
}

const MAX_TTS_CACHE = 40;
const ttsCache = new Map();

function getCachedTts(key) {
  if (!ttsCache.has(key)) return null;
  const val = ttsCache.get(key);
  // Refresh LRU order
  ttsCache.delete(key);
  ttsCache.set(key, val);
  return val;
}

function setCachedTts(key, dataUrl) {
  if (ttsCache.has(key)) ttsCache.delete(key);
  ttsCache.set(key, dataUrl);
  while (ttsCache.size > MAX_TTS_CACHE) {
    ttsCache.delete(ttsCache.keys().next().value);
  }
}

async function synthesizeEdgeTts(text, voice = 'ka-GE-EkaNeural', rate = 1.0, timeoutMs = 8000) {
  const cleanText = String(text || '').trim().slice(0, 260);
  if (!cleanText) return { ok: false, error: 'Empty text' };

  const targetVoice = voice || 'ka-GE-EkaNeural';
  const pct = Math.round(((Number(rate) || 1.0) - 1) * 100);
  const rateStr = `${pct >= 0 ? '+' : ''}${Math.max(-40, Math.min(80, pct))}%`;
  const cacheKey = `${targetVoice}|${rateStr}|${cleanText}`;

  const cached = getCachedTts(cacheKey);
  if (cached) return { ok: true, dataUrl: cached, cached: true };

  const tts = new MsEdgeTTS();
  let timer = null;
  let timedOut = false;

  const runSynthesis = async () => {
    await tts.setMetadata(targetVoice, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
    if (timedOut) throw new Error('TTS timeout');
    const { audioStream } = tts.toStream(cleanText, { rate: rateStr });
    const chunks = [];
    for await (const chunk of audioStream) {
      if (timedOut) {
        if (typeof audioStream.destroy === 'function') audioStream.destroy();
        throw new Error('TTS timeout');
      }
      chunks.push(chunk);
    }
    const buf = Buffer.concat(chunks);
    if (buf.length === 0) return { ok: false, error: 'Empty audio' };
    const dataUrl = `data:audio/mpeg;base64,${buf.toString('base64')}`;
    if (buf.length <= 120 * 1024) setCachedTts(cacheKey, dataUrl);
    return { ok: true, dataUrl };
  };

  const timeoutPromise = new Promise((_, reject) => {
    timer = setTimeout(() => {
      timedOut = true;
      try { tts.close(); } catch (e) {}
      reject(new Error('TTS timeout'));
    }, timeoutMs);
  });

  try {
    const result = await Promise.race([runSynthesis(), timeoutPromise]);
    return result;
  } catch (err) {
    return { ok: false, error: err?.message || String(err), fallbackText: transliterateGeorgian(cleanText) };
  } finally {
    if (timer) clearTimeout(timer);
    try { tts.close(); } catch (e) {}
  }
}

module.exports = { synthesizeEdgeTts, transliterateGeorgian };
