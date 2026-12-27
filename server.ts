import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function getCliArg(flag: string): string | undefined {
  const idx = process.argv.indexOf(flag);
  if (idx !== -1 && process.argv[idx + 1]) {
    return process.argv[idx + 1];
  }
  const eqPrefix = `${flag}=`;
  const match = process.argv.find((arg) => arg.startsWith(eqPrefix));
  return match ? match.slice(eqPrefix.length) : undefined;
}

const PORT = Number(getCliArg('--port') || process.env.PORT || 3000);
const HOST = getCliArg('--host') || '0.0.0.0';
const isProduction = process.env.NODE_ENV === 'production';

// Riyad Al-Khabra coordinates (verified administrative center)
const RIYAD_AL_KHABRA_LAT = 26.0614;
const RIYAD_AL_KHABRA_LNG = 43.5519;

const geminiApiKey = process.env.GEMINI_API_KEY;
const ai = geminiApiKey
  ? new GoogleGenAI({
      apiKey: geminiApiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

interface ChatMessageInput {
  role: 'user' | 'assistant';
  text: string;
}

interface WeatherPayload {
  source: 'google_weather' | 'open_meteo';
  sourceLabel: string;
  observedAt: string;
  temperatureC: number;
  feelsLikeC: number;
  humidityPercent: number;
  windKmh: number;
  uvIndex: number | null;
  conditionTextAr: string;
  conditionTextEn: string;
  conditionCode: string;
  isDaytime: boolean;
  dailyForecast: Array<{
    date: string;
    maxC: number;
    minC: number;
    conditionCode: string;
    conditionTextAr: string;
    conditionTextEn: string;
    precipitationChance: number | null;
  }>;
}

function mapWmoCode(code: number): { ar: string; en: string; kind: string } {
  if (code === 0) return { ar: 'صحو وصافٍ', en: 'Clear sky', kind: 'CLEAR' };
  if (code === 1 || code === 2) return { ar: 'غائم جزئياً', en: 'Partly cloudy', kind: 'PARTLY_CLOUDY' };
  if (code === 3) return { ar: 'غائم', en: 'Overcast', kind: 'CLOUDY' };
  if (code === 45 || code === 48) return { ar: 'ضباب خفيف', en: 'Foggy', kind: 'FOG' };
  if (code >= 51 && code <= 57) return { ar: 'رذاذ خفيف', en: 'Drizzle', kind: 'RAIN' };
  if (code >= 61 && code <= 67) return { ar: 'أمطار', en: 'Rain', kind: 'RAIN' };
  if (code >= 80 && code <= 82) return { ar: 'زخات مطر', en: 'Rain showers', kind: 'RAIN' };
  if (code >= 95) return { ar: 'عاصفة رعدية', en: 'Thunderstorm', kind: 'STORM' };
  return { ar: 'معتدل', en: 'Fair', kind: 'CLEAR' };
}

function translateGoogleCondition(type: string, fallback: string): { ar: string; en: string } {
  const dict: Record<string, { ar: string; en: string }> = {
    CLEAR: { ar: 'صحو وصافٍ', en: 'Clear' },
    MOSTLY_CLEAR: { ar: 'صحو غالباً', en: 'Mostly clear' },
    PARTLY_CLOUDY: { ar: 'غائم جزئياً', en: 'Partly cloudy' },
    MOSTLY_CLOUDY: { ar: 'غائم غالباً', en: 'Mostly cloudy' },
    CLOUDY: { ar: 'غائم', en: 'Cloudy' },
    WINDY: { ar: 'رياح نشطة', en: 'Windy' },
    RAIN: { ar: 'أمطار', en: 'Rain' },
    LIGHT_RAIN: { ar: 'أمطار خفيفة', en: 'Light rain' },
    RAIN_SHOWERS: { ar: 'زخات مطر', en: 'Rain showers' },
    SCATTERED_SHOWERS: { ar: 'زخات متفرقة', en: 'Scattered showers' },
    THUNDERSTORM: { ar: 'عاصفة رعدية', en: 'Thunderstorm' },
    HAZE: { ar: 'عوالق ترابية', en: 'Haze' },
    SANDSTORM: { ar: 'عاصفة رملية', en: 'Sandstorm' },
  };
  return dict[type] ?? { ar: fallback || 'معتدل', en: fallback || 'Clear' };
}

async function fetchGoogleWeather(apiKey: string): Promise<WeatherPayload | null> {
  const headers = { 'X-Goog-Maps-Solution-ID': 'gmp_mcp_codeassist_v1_aistudio' };
  const currentUrl = new URL('https://weather.googleapis.com/v1/currentConditions:lookup');
  currentUrl.searchParams.set('key', apiKey);
  currentUrl.searchParams.set('location.latitude', String(RIYAD_AL_KHABRA_LAT));
  currentUrl.searchParams.set('location.longitude', String(RIYAD_AL_KHABRA_LNG));
  currentUrl.searchParams.set('unitsSystem', 'METRIC');

  const forecastUrl = new URL('https://weather.googleapis.com/v1/forecast/days:lookup');
  forecastUrl.searchParams.set('key', apiKey);
  forecastUrl.searchParams.set('location.latitude', String(RIYAD_AL_KHABRA_LAT));
  forecastUrl.searchParams.set('location.longitude', String(RIYAD_AL_KHABRA_LNG));
  forecastUrl.searchParams.set('days', '5');
  forecastUrl.searchParams.set('unitsSystem', 'METRIC');

  const [currRes, fcRes] = await Promise.all([
    fetch(currentUrl.toString(), { headers, signal: AbortSignal.timeout(6000) }),
    fetch(forecastUrl.toString(), { headers, signal: AbortSignal.timeout(6000) }),
  ]);

  if (!currRes.ok) {
    return null;
  }

  const curr = (await currRes.json()) as {
    currentTime?: string;
    isDaytime?: boolean;
    temperature?: { degrees?: number };
    feelsLikeTemperature?: { degrees?: number };
    relativeHumidity?: number;
    uvIndex?: number;
    wind?: { speed?: { value?: number } };
    weatherCondition?: { type?: string; description?: { text?: string } };
  };

  if (typeof curr.temperature?.degrees !== 'number') {
    return null;
  }

  const condType = curr.weatherCondition?.type ?? 'CLEAR';
  const condDesc = curr.weatherCondition?.description?.text ?? 'Clear';
  const translated = translateGoogleCondition(condType, condDesc);

  const dailyForecast: WeatherPayload['dailyForecast'] = [];
  if (fcRes.ok) {
    const fc = (await fcRes.json()) as {
      forecastDays?: Array<{
        displayDate?: { year: number; month: number; day: number };
        maxTemperature?: { degrees?: number };
        minTemperature?: { degrees?: number };
        daytimeForecast?: {
          weatherCondition?: { type?: string; description?: { text?: string } };
          precipitation?: { probability?: { percent?: number } };
        };
      }>;
    };
    for (const day of fc.forecastDays ?? []) {
      const d = day.displayDate;
      if (!d) continue;
      const dateStr = `${d.year}-${String(d.month).padStart(2, '0')}-${String(d.day).padStart(2, '0')}`;
      const dayType = day.daytimeForecast?.weatherCondition?.type ?? 'CLEAR';
      const dayText = day.daytimeForecast?.weatherCondition?.description?.text ?? 'Clear';
      const tr = translateGoogleCondition(dayType, dayText);
      dailyForecast.push({
        date: dateStr,
        maxC: Math.round(day.maxTemperature?.degrees ?? 0),
        minC: Math.round(day.minTemperature?.degrees ?? 0),
        conditionCode: dayType,
        conditionTextAr: tr.ar,
        conditionTextEn: tr.en,
        precipitationChance: day.daytimeForecast?.precipitation?.probability?.percent ?? null,
      });
    }
  }

  return {
    source: 'google_weather',
    sourceLabel: 'Google Maps Platform Weather API',
    observedAt: curr.currentTime ?? new Date().toISOString(),
    temperatureC: Math.round(curr.temperature.degrees),
    feelsLikeC: Math.round(curr.feelsLikeTemperature?.degrees ?? curr.temperature.degrees),
    humidityPercent: Math.round(curr.relativeHumidity ?? 0),
    windKmh: Math.round(curr.wind?.speed?.value ?? 0),
    uvIndex: typeof curr.uvIndex === 'number' ? curr.uvIndex : null,
    conditionTextAr: translated.ar,
    conditionTextEn: translated.en,
    conditionCode: condType,
    isDaytime: curr.isDaytime ?? true,
    dailyForecast,
  };
}

async function fetchOpenMeteoWeather(): Promise<WeatherPayload> {
  const url = new URL('https://api.open-meteo.com/v1/forecast');
  url.searchParams.set('latitude', String(RIYAD_AL_KHABRA_LAT));
  url.searchParams.set('longitude', String(RIYAD_AL_KHABRA_LNG));
  url.searchParams.set(
    'current',
    'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m'
  );
  url.searchParams.set(
    'daily',
    'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max'
  );
  url.searchParams.set('timezone', 'Asia/Riyadh');
  url.searchParams.set('forecast_days', '5');

  const res = await fetch(url.toString(), { signal: AbortSignal.timeout(8000) });
  if (!res.ok) {
    throw new Error(`Open-Meteo HTTP ${res.status}`);
  }
  const data = (await res.json()) as {
    current: {
      time: string;
      temperature_2m: number;
      relative_humidity_2m: number;
      apparent_temperature: number;
      is_day: number;
      weather_code: number;
      wind_speed_10m: number;
    };
    daily: {
      time: string[];
      weather_code: number[];
      temperature_2m_max: number[];
      temperature_2m_min: number[];
      precipitation_probability_max: number[];
    };
  };

  const currCond = mapWmoCode(data.current.weather_code);
  const dailyForecast = data.daily.time.map((dateStr, idx) => {
    const dc = mapWmoCode(data.daily.weather_code[idx] ?? 0);
    return {
      date: dateStr,
      maxC: Math.round(data.daily.temperature_2m_max[idx] ?? 0),
      minC: Math.round(data.daily.temperature_2m_min[idx] ?? 0),
      conditionCode: dc.kind,
      conditionTextAr: dc.ar,
      conditionTextEn: dc.en,
      precipitationChance: data.daily.precipitation_probability_max?.[idx] ?? null,
    };
  });

  return {
    source: 'open_meteo',
    sourceLabel: 'Open-Meteo Live Weather',
    observedAt: data.current.time,
    temperatureC: Math.round(data.current.temperature_2m),
    feelsLikeC: Math.round(data.current.apparent_temperature),
    humidityPercent: Math.round(data.current.relative_humidity_2m),
    windKmh: Math.round(data.current.wind_speed_10m),
    uvIndex: null,
    conditionTextAr: currCond.ar,
    conditionTextEn: currCond.en,
    conditionCode: currCond.kind,
    isDaytime: data.current.is_day === 1,
    dailyForecast,
  };
}

let weatherCache: { payload: WeatherPayload; expiresAt: number } | null = null;

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'riyad-al-khabra-encyclopedia' });
  });

  app.get('/api/weather', async (_req, res) => {
    try {
      const now = Date.now();
      if (weatherCache && weatherCache.expiresAt > now) {
        return res.json(weatherCache.payload);
      }

      const mapsKey = process.env.VITE_GOOGLE_MAPS_API_KEY || process.env.GOOGLE_MAPS_API_KEY;
      let payload: WeatherPayload | null = null;
      if (mapsKey) {
        try {
          payload = await fetchGoogleWeather(mapsKey);
        } catch {
          payload = null;
        }
      }
      if (!payload) {
        payload = await fetchOpenMeteoWeather();
      }

      weatherCache = { payload, expiresAt: now + 10 * 60 * 1000 };
      return res.json(payload);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to fetch weather data';
      return res.status(502).json({ error: message });
    }
  });

  app.post('/api/assistant', async (req, res) => {
    if (!ai) {
      return res.status(503).json({
        error:
          'خدمة المساعد السياحي غير مفعلة حالياً لعدم توفر مفتاح Gemini في إعدادات الخادم (Settings > Secrets).',
      });
    }

    try {
      const body = req.body as {
        message?: string;
        history?: ChatMessageInput[];
        language?: string;
        context?: string;
        useSearch?: boolean;
      };

      const userMessage = typeof body.message === 'string' ? body.message.trim().slice(0, 1500) : '';
      if (!userMessage) {
        return res.status(400).json({ error: 'يرجى كتابة سؤالك أولاً.' });
      }

      const lang = typeof body.language === 'string' ? body.language.slice(0, 10) : 'ar';
      const context = typeof body.context === 'string' ? body.context.slice(0, 14000) : '';
      const history = Array.isArray(body.history) ? body.history.slice(-8) : [];
      const useSearch = Boolean(body.useSearch);

      const languageRule =
        lang === 'ar'
          ? 'أجب باللغة العربية الفصحى الواضحة والدافئة والمختصرة.'
          : lang === 'en'
          ? 'Respond in clear, warm, concise English.'
          : lang === 'fr'
          ? 'Répondez en français clair, chaleureux et concis.'
          : lang === 'ur'
          ? 'واضح اور شائستہ اردو میں جواب دیں۔'
          : lang === 'tr'
          ? 'Açık, sıcak ve özlü bir Türkçe ile yanıt verin.'
          : 'Jawab dalam Bahasa Indonesia yang jelas, ramah, dan ringkas.';

      const systemInstruction = [
        'أنت المساعد السياحي والتراثي الرسمي لموسوعة محافظة رياض الخبراء والخبراء في منطقة القصيم – المملكة العربية السعودية.',
        languageRule,
        'اعتمد بشكل أساسي على الحقائق الموثقة الواردة في سياق الموسوعة أدناه.',
        'لا تخترع تواريخ أو أسماء أو أحداث أو مطاعم أو مواقع غير موثقة. إذا لم تتوفر معلومة مؤكدة، وضّح ذلك بأمانة.',
        'ساعد الزوار في: الإجابة عن أسئلة التاريخ والتراث، اقتراح المعالم السياحية، إعداد جداول سياحية منظمة (نصف يوم / يوم كامل / نهاية أسبوع)، واقتراح الفعاليات الحالية أو القادمة.',
        'سياق الموسوعة الموثق:',
        context,
      ].join('\n');

      const inputItems: Array<
        | { type: 'user_input'; content: Array<{ type: 'text'; text: string }> }
        | { type: 'model_output'; content: Array<{ type: 'text'; text: string }> }
      > = [];

      for (const msg of history) {
        if (!msg || typeof msg.text !== 'string') continue;
        const cleanText = msg.text.trim().slice(0, 2000);
        if (!cleanText) continue;
        inputItems.push({
          type: msg.role === 'assistant' ? 'model_output' : 'user_input',
          content: [{ type: 'text', text: cleanText }],
        });
      }
      inputItems.push({
        type: 'user_input',
        content: [{ type: 'text', text: userMessage }],
      });

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        system_instruction: systemInstruction,
        input: inputItems,
        tools: useSearch ? [{ type: 'google_search' as const }] : undefined,
        store: false,
      });

      const sources: Array<{ url: string; title?: string }> = [];
      for (const step of interaction.steps ?? []) {
        if (step.type === 'model_output') {
          for (const block of step.content ?? []) {
            if (block.type === 'text') {
              for (const ann of block.annotations ?? []) {
                if (ann.type === 'url_citation' && ann.url) {
                  sources.push({ url: ann.url, title: ann.title });
                }
              }
            }
          }
        }
      }

      const reply = interaction.output_text?.trim() || 'لم أتمكن من توليد إجابة في هذه اللحظة.';
      return res.json({ reply, sources });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Assistant request failed';
      const status = msg.includes('RESOURCE_EXHAUSTED') || msg.includes('429') ? 429 : 500;
      return res.status(status).json({ error: msg });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR === 'true' ? false : undefined,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (req, res) => {
      if (req.path.startsWith('/api/')) {
        return res.status(404).json({ error: 'Not found' });
      }
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        return res.sendFile(indexFile);
      }
      return res.status(404).send('Build not found');
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`Riyad Al-Khabra Encyclopedia server running on http://${HOST}:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
