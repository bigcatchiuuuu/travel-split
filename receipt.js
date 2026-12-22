// 收據判讀：Firebase AI Logic（Gemini）+ App Check。第一次拍收據時才載入。
import {initializeApp} from './vendor/firebase-app.js';
import {initializeAppCheck, ReCaptchaEnterpriseProvider} from './vendor/firebase-app-check.js';
import {getAI, getGenerativeModel, GoogleAIBackend, Schema} from './vendor/firebase-ai.js';

let model;
function getModel({model: name, siteKey}, currencies, categories) {
  if (model) return model;
  // 獨立的 app 實例，App Check 出問題時不影響記帳同步
  const app = initializeApp(window.FIREBASE_CONFIG, 'receipt');
  initializeAppCheck(app, {provider: new ReCaptchaEnterpriseProvider(siteKey), isTokenAutoRefreshEnabled: false});
  const s = o => Schema.string({nullable: true, ...o});
  return model = getGenerativeModel(getAI(app, {backend: new GoogleAIBackend()}), {
    model: name,
    generationConfig: {
      responseMimeType: 'application/json',
      responseSchema: Schema.object({properties: {
        receipt: Schema.boolean(),
        amount: Schema.number({nullable: true}),
        currency: Schema.enumString({enum: currencies, nullable: true}),
        category: Schema.enumString({enum: categories}),
        title: s(),
        date: s()
      }, optionalProperties: ['amount', 'currency', 'category', 'title', 'date']})
    }
  }, {timeout: 60000});
}

export async function readReceipt(config, currencies, categories, blob, prompt) {
  const data = await new Promise((ok, no) => {
    const r = new FileReader();
    r.onload = () => ok(r.result.split(',')[1]);
    r.onerror = no;
    r.readAsDataURL(blob);
  });
  const res = await getModel(config, currencies, categories).generateContent([{inlineData: {mimeType: blob.type, data}}, prompt]);
  return JSON.parse(res.response.text());
}
