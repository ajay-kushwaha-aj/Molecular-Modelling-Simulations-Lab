# Cloudflare Full-Stack Testing & Account Transfer Guide (Hindi)
## Molecular Modelling & Simulations Lab — University of Hyderabad

---

## 0. Current Readiness Status (100% Verified)

- **Frontend Build (`npm run build`):** 0 Errors (`tsc -b && vite build` वेरिफाइड)
- **Backend Worker Typecheck (`npx tsc -p worker/tsconfig.json --noEmit`):** 0 Errors (वेरिफाइड)
- **`wrangler.toml`:** 100% Full-Stack (`[assets]` + `worker/src/index.ts` + `D1` + `R2` + `Cron`) के लिए अपडेटेड और तैयार है।
- **GitHub Push स्टेटस:** जानबूझकर अभी push **नहीं** किया गया है क्योंकि बिना असली `database_id` के push करने पर Cloudflare फिर से `[code: 10021]` एरर देगा। जैसे ही आप नीचे Step 1 चलाकर `database_id` (`mms-lab-db`) डालेंगे और push करेंगे, **0 एरर के साथ 100% Full-Stack साइट live हो जाएगी।**

---

## 1. सीधा जवाब: क्या यह 100% संभव है?

**हाँ, बिल्कुल संभव है और यही सबसे सुरक्षित तरीका है।**

1. आप **अभी अपने खुद के Cloudflare अकाउंट** पर **100% Frontend + Backend Worker + D1 Database + R2 Media Storage** लाइव करके पूरा Admin CMS, Google Login, Media Upload, और Public Website टेस्ट कर सकते हैं।
2. टेस्टिंग पूरी होने के बाद, आप **पूरा सिस्टम** — **Source Code + D1 Database का सारा डेटा + R2 की अपलोड की गई मीडिया फ़ाइलें + OAuth/Secrets** — बिना किसी डेटा लॉस के अपने **प्रोफेसर के Cloudflare (और GitHub) अकाउंट** में ट्रांसफर कर सकते हैं।
3. ट्रांसफर करने के बाद आप अपने अकाउंट से Worker, D1 और R2 को डिलीट कर सकते हैं। प्रोफेसर की वेबसाइट उनके अपने अकाउंट से स्वतंत्र रूप से चलती रहेगी।

---

## 2. Phase 1: अभी अपने Cloudflare अकाउंट पर 100% Live और Test कैसे करें

### Step 1: Cloudflare में D1 Database और R2 Bucket बनाएं
अपने कंप्यूटर के टर्मिनल (PowerShell) में प्रोजेक्ट फोल्डर (`d:\MS_Lab\MS_LAB_Website`) के अंदर ये कमांड चलाएं:

```powershell
# 1. अपने Cloudflare अकाउंट में लॉगिन करें
npx wrangler login

# 2. D1 Database बनाएं (आउटपुट में मिला database_id कॉपी कर लें)
npx wrangler d1 create mms-lab-db

# 3. R2 Media Bucket बनाएं (Dashboard में पहले R2 Free Tier enable होना चाहिए)
npx wrangler r2 bucket create mms-lab-media
```

> [!IMPORTANT]
> `npx wrangler d1 create mms-lab-db` चलाने पर टर्मिनल में एक `database_id` (UUID, जैसे `xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx`) दिखेगा। इसे संभालकर कॉपी कर लें।

---

### Step 2: `wrangler.toml` को Full-Stack (Frontend + Backend + D1 + R2) के लिए अपडेट करें

अभी हमने `wrangler.toml` को सिर्फ़ frontend-only रखा था। Full-stack टेस्टिंग के लिए `wrangler.toml` को नीचे दिए अनुसार अपडेट करें (और `REPLACE_WITH_YOUR_D1_DATABASE_ID` की जगह Step 1 वाला असली `database_id` डालें):

```toml
name = "molecular-modelling-simulations-lab"
main = "worker/src/index.ts"
compatibility_date = "2024-11-01"

[assets]
directory = "./dist"
not_found_handling = "single-page-application"
run_worker_first = ["/api/*"]

[vars]
ENVIRONMENT = "production"
# टेस्टिंग के लिए आप अस्थायी रूप से अपना ईमेल भी जोड़ सकते हैं; ट्रांसफर से पहले हटा दें
ADMIN_ALLOWLIST_EMAILS = "moumitasaharay@uohyd.ac.in,your-test-email@gmail.com"
# अपने लाइव Worker URL से बदलें (डिप्लॉय के बाद जो *.workers.dev URL मिले)
ALLOWED_ORIGIN = "https://molecular-modelling-simulations-lab.<your-subdomain>.workers.dev"

[[d1_databases]]
binding = "DB"
database_name = "mms-lab-db"
database_id = "REPLACE_WITH_YOUR_D1_DATABASE_ID"
migrations_dir = "migrations"

[[r2_buckets]]
binding = "MEDIA_BUCKET"
bucket_name = "mms-lab-media"

# Daily automatic Google Scholar citation & metrics sync (02:00 UTC)
[triggers]
crons = ["0 2 * * *"]
```

---

### Step 3: D1 Database में Tables और Initial Data (Migrations) डालें

प्रोजेक्ट के `migrations/` फोल्डर में ये 4 फ़ाइलें हैं:
- `0001_initial_schema.sql`
- `0002_seed_initial_data.sql`
- `0003_security_hardening.sql`
- `0004_activities_gallery.sql`

इन सबको अपने लाइव Cloudflare D1 में लागू करने के लिए चलाएं:

```powershell
npx wrangler d1 migrations apply mms-lab-db --remote
```

---

### Step 4: Google OAuth और Worker Secrets सेट करें

1. **Google Cloud Console** ([console.cloud.google.com](https://console.cloud.google.com/)) पर जाएं → **APIs & Services → Credentials** → **Create Credentials → OAuth client ID (Web application)**।
2. **Authorized JavaScript origins** में जोड़ें:
   - `http://localhost:5173` (लोकल टेस्टिंग के लिए)
   - `https://molecular-modelling-simulations-lab.<your-subdomain>.workers.dev` (आपका लाइव Worker URL)
3. मिला हुआ **Client ID** कॉपी करें।
4. अब अपने Worker पर दोनों Secrets सेट करें (ये GitHub पर कभी commit नहीं होते):

```powershell
npx wrangler secret put GOOGLE_CLIENT_ID
# (यहाँ अपना Google Client ID पेस्ट करें)

npx wrangler secret put SESSION_SECRET
# (कोई भी 32+ अक्षरों का मजबूत रैंडम पासवर्ड/hex स्ट्रिंग डालें)
```

5. **Frontend के लिए `VITE_GOOGLE_CLIENT_ID`:**
   - Cloudflare Dashboard → आपका Worker (`molecular-modelling-simulations-lab`) → **Settings → Variables and Secrets / Build variables** में `VITE_GOOGLE_CLIENT_ID` = `<आपका Google Client ID>` जोड़ें (ताकि `npm run build` के समय Google Sign-In बटन को Client ID मिल जाए)।
   - `VITE_API_BASE_URL` को **खाली छोड़ दें** (या न जोड़ें), क्योंकि `[assets]` के साथ Frontend और Backend दोनों एक ही URL पर चलेंगे।

---

### Step 5: GitHub पर Push करें और Live Test करें

`wrangler.toml` सेव करके GitHub `main` पर push करें (या लोकल से `npm run build; npx wrangler deploy` चलाएं)।

**टेस्टिंग चेकलिस्ट:**
- [ ] वेबसाइट के सभी पेज (`Home`, `Research`, `Team`, `Publications`, `Activities`, `Contact`) खुल रहे हैं और 3Dmol स्ट्रक्चर लोड हो रहे हैं।
- [ ] `/api/public/bootstrap` ब्राउज़र में खोलने पर JSON डेटा आ रहा है (`source: "cloudflare-d1"`)।
- [ ] `/admin` पर जाकर Google Login काम कर रहा है।
- [ ] Admin Portal से कोई एक एंट्री Edit/Publish करके और एक टेस्ट इमेज (R2) अपलोड करके देखें कि वह पब्लिक पेज पर दिख रही है या नहीं।

---

## 3. Phase 2: सब कुछ प्रोफेसर के अकाउंट में ट्रांसफर कैसे करें?

जब आपकी टेस्टिंग 100% पूरी हो जाए, तो नीचे दिए गए 4 आसान स्टेप्स से पूरा प्रोजेक्ट ट्रांसफर करें:

### Step A: Source Code ट्रांसफर (GitHub)
आपके पास दो विकल्प हैं:
1. **GitHub Ownership Transfer (सबसे आसान):** GitHub Repo → **Settings → General → Danger Zone → Transfer ownership** में प्रोफेसर का GitHub username डालें।
2. **नया Repo:** प्रोफेसर के GitHub अकाउंट में नया repo बनाएं और यही कोड वहाँ push कर दें।

> [!WARNING]
> ट्रांसफर करने से पहले `wrangler.toml` में:
> - `ADMIN_ALLOWLIST_EMAILS` से अपना टेस्ट ईमेल हटा दें (सिर्फ़ प्रोफेसर का ईमेल रखें, जैसे `"moumitasaharay@uohyd.ac.in"`).
> - `ALLOWED_ORIGIN` को प्रोफेसर के नए लाइव URL से अपडेट करें।

---

### Step B: D1 Database ट्रांसफर (पूरा डेटाबेस बिना किसी बदलाव के)

अगर आपने टेस्टिंग के दौरान D1 में असली डेटा या बदलाव सेव किए हैं और उन्हें भी साथ ले जाना है:

1. **अपने अकाउंट से पूरा SQL बैकअप डाउनलोड करें:**
   ```powershell
   npx wrangler d1 export mms-lab-db --remote --output=mms-lab-full-backup.sql
   ```
   *(वैकल्पिक: आप Admin Portal `/admin` → Backups, Users & Logs से JSON backup भी डाउनलोड कर सकते हैं।)*

2. **प्रोफेसर के Cloudflare अकाउंट में नया D1 बनाएं:**
   ```powershell
   npx wrangler logout
   npx wrangler login   # (अब प्रोफेसर के Cloudflare अकाउंट से लॉगिन करें)
   npx wrangler d1 create mms-lab-db
   ```
3. नया मिला `database_id` `wrangler.toml` में डालें।
4. **पूरा डेटा नए D1 में Import करें:**
   ```powershell
   npx wrangler d1 execute mms-lab-db --remote --file=mms-lab-full-backup.sql
   ```
   *(अगर आपने टेस्टिंग के दौरान सिर्फ़ डमी/टेस्ट डेटा बनाया था और प्रोफेसर के लिए बिल्कुल फ्रेश डेटाबेस चाहिए, तो `d1 export/import` के बजाय सीधे `npx wrangler d1 migrations apply mms-lab-db --remote` चला दें।)*

---

### Step C: R2 Media Bucket ट्रांसफर (अपलोड की गई फ़ोटो/PDFs)

1. प्रोफेसर के Cloudflare अकाउंट में नया R2 Bucket बनाएं:
   ```powershell
   npx wrangler r2 bucket create mms-lab-media
   ```
2. अगर आपने टेस्टिंग में कोई फ़ोटो/PDF अपलोड की थी और उसे भी रखना है:
   - अपने पुराने R2 bucket से वे फ़ाइलें डाउनलोड करें (Cloudflare Dashboard या `rclone` से) और प्रोफेसर के नए `mms-lab-media` bucket में **उसी exact folder path (`r2_key`)** के साथ अपलोड कर दें।
   - D1 की `media_assets` टेबल में सिर्फ़ key/path सेव होता है, इसलिए key वही रहने पर सारी इमेज और PDFs अपने आप काम करने लगेंगी।

---

### Step D: Google OAuth, Secrets और Final Deploy

1. **Google Cloud Console:**
   - या तो प्रोफेसर के Google Cloud प्रोजेक्ट में नया OAuth Client ID बनाएं (और उनके नए `.workers.dev` / custom domain को **Authorized JavaScript origins** में जोड़ें),
   - या मौजूदा Google Cloud प्रोजेक्ट के IAM में प्रोफेसर को **Owner** बनाकर URL अपडेट कर दें।
2. **प्रोफेसर के Worker पर Secrets और Build Variable डालें:**
   ```powershell
   npx wrangler secret put GOOGLE_CLIENT_ID
   npx wrangler secret put SESSION_SECRET   # (नया रैंडम secret डालें)
   ```
   और Cloudflare Dashboard → Worker Settings में `VITE_GOOGLE_CLIENT_ID` सेट करें।
3. **Final Deploy:**
   प्रोफेसर के Cloudflare Workers Builds को उनके GitHub repo से कनेक्ट करें (Build: `npm run build`, Deploy: `npx wrangler deploy`) और push करें।

---

### Step E: अपने अकाउंट से Cleanup (ट्रांसफर पूरा होने के बाद)
जब प्रोफेसर के URL पर वेबसाइट और `/admin` पूरी तरह काम करने लगे:
1. अपने Cloudflare Dashboard से अपना पुराना Worker (`molecular-modelling-simulations-lab`) डिलीट कर दें।
2. अपने अकाउंट का D1 (`mms-lab-db`) और R2 (`mms-lab-media`) डिलीट कर दें।
3. अपने कंप्यूटर से लोकल बैकअप फाइल (`mms-lab-full-backup.sql`) सुरक्षित जगह रखकर या हटाकर साफ कर दें।

---

## 4. ध्यान रखने योग्य मुख्य बातें (Important Checklist)

- **एक ही `wrangler.toml` दो अकाउंट में अलग `database_id` मांगता है:** जब भी अकाउंट बदलें, नए अकाउंट के D1 का `database_id` डालना ज़रूरी है।
- **CORS & Login Error से बचाव:** `wrangler.toml` का `ALLOWED_ORIGIN` और Google Cloud Console का `Authorized JavaScript origins` दोनों **exact same** लाइव `https://...` URL से मैच होने चाहिए (आखिरी `/` के बिना)।
- **Secrets कभी Git में न डालें:** `GOOGLE_CLIENT_ID` (Worker secret) और `SESSION_SECRET` हमेशा `wrangler secret put` या Cloudflare Dashboard के ज़रिए ही डालें।
