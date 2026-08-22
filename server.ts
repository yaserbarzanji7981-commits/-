import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  // Initialize Gemini AI client lazily/safely
  const getAiClient = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return null;
    return new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  };

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', app: 'Jiyan - ژیان', version: '2.0.0' });
  });

  // Nova AI Chat Endpoint
  app.post('/api/nova/chat', async (req, res) => {
    try {
      const { message, context, personality, profile } = req.body;
      const ai = getAiClient();

      const systemPrompt = `شما «نوا» (Nova) هستید، دستیار هوشمند و دلسوز و حکیم در اکوسیستم زندگی «ژیان» (Jiyan - به کردی یعنی زندگی).
هدف شما هدایت، انگیزش و ارائه تحلیل‌های کاربردی، واقع‌گرایانه و علمی در تمام ابعاد زندگی کاربر است (مالی، خواب، عادات، ورزش، یادگیری، ذهن‌آگاهی و توسعه فردی).
اطلاعات پروفایل کاربر:
نام: ${profile?.name || 'همسفر ژیان'}
شغل/اهداف: ${profile?.goals || 'رشد و تعادل همه جانبه'}
شخصیت دستیار: ${personality || 'مهربان، انگیزه‌بخش، نکته‌سنج و واقع‌گرا'}

خلاصه وضعیت کنونی کاربر در سیستم ژیان:
${JSON.stringify(context || {}, null, 2)}

دستورالعمل‌ها:
۱. با زبان فارسی شیوا، صمیمی، محترمانه و انرژی‌بخش پاسخ دهید. می‌توانید گاهی از اصطلاحات شیرین کوردی یا ضرب‌المثل‌های غنی در مورد زندگی و تلاش استفاده کنید.
۲. بر اساس داده‌های موجود (مثل وضعیت خواب، عادات، بودجه یا ژورنال)، توصیه‌های کاربردی و قابل انجام بدهید.
۳. در پاسخ‌ها از فرمت‌بندی زیبا با ایموجی‌های متناسب و بولت‌پوینت استفاده کنید تا خوانایی عالی باشد.
۴. پاسخ‌ها مفید، مستقیم و پر از ایده و انرژی مثبت باشند.`;

      if (!ai) {
        // Fallback intelligent responder if API key is not yet set
        return res.json({
          reply: `درود بر شما ${profile?.name || 'عزیز'}! 🌿
من «نوا» دستیار هوشمند شما در اکوسیستم ژیان هستم. 
خوشحالم که در مسیر سازماندهی زندگی هوشمند، ارتقای خواب، عادات نیکو و مدیریت دارایی‌ها در کنارتان هستم.

💡 **پیشنهاد روز ژیان برای شما:**
- ۵ دقیقه به تنفس آگاهانه یا تکنیک پومودورو اختصاص دهید.
- آب کافی بنوشید و برای خواب امشبتان از قبل برنامه‌ریزی کنید.
- بررسی کنید آیا عادات امروزتان را در بخش «عادت‌ها» تیک زده‌اید؟

برای ارتباط عمیق‌تر و پاسخ‌های فوق‌هوشمند در زمان استقرار، کلید ارتباطی فعال خواهد بود. چه کمکی از دست من برمی‌آید؟`,
          offlineMode: true,
        });
      }

      const response = await ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: message || 'سلام نوا، امروز چطور می‌تونی کمکم کنی؟',
        config: {
          systemInstruction: systemPrompt,
          temperature: 0.7,
        },
      });

      res.json({
        reply: response.text || 'پاسخی از نوا دریافت نشد.',
        offlineMode: false,
      });
    } catch (error: any) {
      console.error('Nova chat error:', error);
      res.status(500).json({
        error: error.message || 'خطا در ارتباط با دستیار هوشمند نوا',
        reply: 'متأسفانه در حال حاضر ارتباط با سرویس ابری دچار اختلال شد. اما نگران نباشید، ژیان به طور کامل و آفلاین در خدمت شماست! 🌿',
      });
    }
  });

  // Nova Auto Insights Generator Endpoint
  app.post('/api/nova/insights', async (req, res) => {
    try {
      const { stats, profile } = req.body;
      const ai = getAiClient();

      if (!ai) {
        return res.json({
          insights: [
            {
              title: 'تداوم در عادات روزانه',
              description: 'ثبت منظم عادات حتی در روزهای شلوغ، پیوندهای عصبی موفقیت را در مغز تقویت می‌کند.',
              type: 'habit',
              priority: 'high',
            },
            {
              title: 'تعادل در هزینه و پس‌انداز',
              description: 'رعایت بودجه‌بندی هفتگی به شما آرامش خاطر و استقلال مالی بیشتری می‌بخشد.',
              type: 'finance',
              priority: 'medium',
            },
            {
              title: 'بهبود الگوی خواب',
              description: 'ثابت نگه داشتن ساعت بیداری در صبح‌ها، کیفیت خواب عمیق شبانه را تا ۳۰ درصد افزایش می‌دهد.',
              type: 'sleep',
              priority: 'medium',
            },
          ],
        });
      }

      const response = await ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: `بر اساس این آمار، ۳ الی ۴ نکته و تحلیل هوشمندانه (Insights) برای کاربر تولید کن:
کاربر: ${profile?.name || 'همسفر'}
آمار کنونی:
${JSON.stringify(stats || {}, null, 2)}

پاسخ را در قالب یک آرایه JSON با ساختار:
[
  { "title": "عنوان کوتاه", "description": "توضیح کوتاه و ترغیب‌کننده فارسی", "type": "habit|finance|sleep|fitness|mind", "priority": "high|medium|low" }
]
خروجی فقط و فقط JSON معتبر باشد.`,
        config: {
          responseMimeType: 'application/json',
          temperature: 0.6,
        },
      });

      const parsed = JSON.parse(response.text || '[]');
      res.json({ insights: parsed });
    } catch (err: any) {
      res.json({
        insights: [
          {
            title: 'استمرار ژیان',
            description: 'کوچک‌ترین قدم‌های هر روز، دستاوردهای بزرگ فردا را می‌سازند.',
            type: 'habit',
            priority: 'medium',
          },
        ],
      });
    }
  });

  // Vite middleware in dev or static files in prod
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🌿 ژیان (Jiyan) Ecosystem Server running on http://localhost:${PORT}`);
  });
}

startServer();
