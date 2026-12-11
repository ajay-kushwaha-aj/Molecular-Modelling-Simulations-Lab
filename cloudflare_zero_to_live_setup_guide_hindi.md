# Cloudflare Pages + D1 Database Setup Guide (बिल्कुल आसान भाषा में)

यह गाइड उन लोगों के लिए बनाई गई है जिन्हें कोडिंग या सर्वर का **ज़ीरो नॉलेज** है। बस नीचे दिए गए **9 स्टेप्स** को एक-एक करके फॉलो करें—न कोई क्रेडिट कार्ड लगेगा, न कोई पैसा, और आपकी **MMS Lab** वेबसाइट (Frontend + Backend + SQL Database + Admin Panel) हमेशा के लिए फ्री में लाइव हो जाएगी।

---

## शुरू करने से पहले (बस ये 2 चीज़ें तैयार रखें)
1. **Antigravity IDE** में आपका पूरा कोड बन चुका हो (जिसमें `migrations/0001_initial_schema.sql` और `migrations/0002_security_hardening.sql` फाइलें मौजूद हों)।
2. आपका एक फ्री **GitHub Account** (`github.com`) और एक ईमेल आईडी हो।

---

## STEP 1: अपने प्रोजेक्ट का कोड GitHub पर अपलोड करें
Cloudflare आपकी वेबसाइट को सीधे GitHub से उठाकर लाइव करता है।

1. अपने ब्राउज़र में [github.com](https://github.com) खोलें और लॉगिन करें।
2. ऊपर दाईं तरफ **`+`** आइकन पर क्लिक करें → **New repository** चुनें।
3. **Repository name** में लिखें: `mms-lab-uoh`
4. नीचे **Private** चुनें (ताकि आपका कोड सिर्फ आपको दिखे) और **Create repository** बटन पर क्लिक कर दें।
5. अब आपको स्क्रीन पर एक लिंक दिखेगा, जैसे: `https://github.com/आपका-यूजरनेम/mms-lab-uoh.git` — इसे कॉपी कर लें।
6. अब **Antigravity IDE** में जाएं और चैट में बस इतना लिखकर भेज दें:
   > *"Initialize git, make sure `.env` and `.dev.vars` are in `.gitignore`, commit all files, and push this project to `https://github.com/आपका-यूजरनेम/mms-lab-uoh.git`"*
7. जब पुश पूरा हो जाए, तो GitHub का पेज रिफ्रेश करके देख लें—आपकी सारी फाइलें वहां दिखने लगेंगी।

---

## STEP 2: Cloudflare पर फ्री अकाउंट बनाएं
1. ब्राउज़र में [dash.cloudflare.com](https://dash.cloudflare.com) खोलें और **Sign Up** करके अपना फ्री अकाउंट बना लें। *(अगर कहीं कोई प्लान चुनने को कहे तो हमेशा **Free ($0)** चुनें, और अगर "Add a website/domain" पूछे तो उसे स्किप करके सीधे डैशबोर्ड पर आ जाएं।)*

---

## STEP 3: Cloudflare D1 Database बनाएं (आपका असली डेटाबेस)
यहीं पर आपकी वेबसाइट के सारे नोटिफिकेशन, टीम मेंबर्स, फोटो और पब्लिकेशन्स सेव होंगे।

1. Cloudflare डैशबोर्ड के बाईं तरफ (Left Menu) में **Storage & Databases** पर क्लिक करें → उसके अंदर **D1 SQL Database** चुनें।
2. नीले रंग के **Create** बटन पर क्लिक करें।
3. **Database name** में ठीक यही लिखें (छोटे अक्षरों में):
   ```text
   mms_lab_db
   ```
4. **Location** को **Automatic** (या **Asia-Pacific**) रहने दें और **Create** पर क्लिक कर दें।
5. 5 सेकंड में आपका डेटाबेस तैयार हो जाएगा!

---

## STEP 4: डेटाबेस के अंदर टेबल्स बनाएं (SQL Run करना)
अभी डेटाबेस खाली है। अब हम इसमें टेबल्स (जैसे नोटिफिकेशन की टेबल, टीम की टेबल, सिक्योरिटी लॉग की टेबल) डालेंगे।

1. अपने नए बने `mms_lab_db` डेटाबेस के अंदर ऊपर **Console** टैब पर क्लिक करें। (आपको एक खाली बॉक्स दिखेगा जहां कोड पेस्ट करना है)।
2. **पहली फाइल रन करें:**
   * Antigravity IDE में `migrations/0001_initial_schema.sql` फाइल खोलें।
   * उसका पूरा टेक्स्ट कॉपी करें (`Ctrl+A` फिर `Ctrl+C`)।
   * Cloudflare के **Console** बॉक्स में पेस्ट करें (`Ctrl+V`) और **Execute** बटन पर क्लिक करें।
   * नीचे हरे रंग में **"Executed successfully"** लिखा आ जाएगा।
3. **दूसरी (सिक्योरिटी) फाइल रन करें:**
   * Console बॉक्स से पुराना टेक्स्ट हटा दें।
   * अब Antigravity IDE में `migrations/0002_security_hardening.sql` फाइल खोलें और पूरा टेक्स्ट कॉपी करें।
   * Console बॉक्स में पेस्ट करें और फिर से **Execute** पर क्लिक करें।
4. **चेक करें:** अब ऊपर **Tables** टैब पर क्लिक करें। आपको वहां `announcements`, `team_members`, `publications`, `projects`, `activities`, `lab_settings`, `media_assets`, `login_attempts`, और `security_audit_logs` जैसी टेबल्स दिखनी चाहिए। अगर दिख रही हैं, तो आपका डेटाबेस 100% रेडी है!

---

## STEP 5: अपनी वेबसाइट को Cloudflare Pages पर Live करें
अब हम GitHub से आपकी वेबसाइट (Frontend + Backend API दोनों एक साथ) लाइव करेंगे।

1. Cloudflare के बाईं तरफ (Left Menu) में **Workers & Pages** पर क्लिक करें।
2. **Create** बटन पर क्लिक करें → ऊपर **Pages** टैब चुनें → **Connect to Git** पर क्लिक करें।
3. **Connect GitHub** पर क्लिक करके अपने GitHub अकाउंट को अनुमति (Authorize) दें।
4. अपनी रिपॉजिटरी **`mms-lab-uoh`** चुनें और **Begin setup** पर क्लिक करें।
5. अब सेटअप फॉर्म में ये 3 चीज़ें चेक करें:
   * **Project name:** `mms-lab-uoh` *(आपकी वेबसाइट का फ्री लिंक बनेगा: `https://mms-lab-uoh.pages.dev`)*
   * **Production branch:** `main` *(जो भी डिफ़ॉल्ट दिखे रहने दें)*
   * **Framework preset:** ड्रॉपडाउन से **Vite** चुन लें। *(इससे अपने आप Build command = `npm run build` और Build output directory = `dist` भर जाएगा। अगर न भरे तो खुद लिख दें।)*
6. नीचे **Save and Deploy** पर क्लिक कर दें।
7. 1 से 2 मिनट इंतज़ार करें—आपको स्क्रीन पर **"Success! Your site is live!"** लिखा दिख जाएगा।

> **ध्यान दें:** अभी वेबसाइट लाइव हो गई है, लेकिन वह आपके डेटाबेस से जुड़ी नहीं है। अगले 2 स्टेप्स में हम डेटाबेस और मैम का पासवर्ड जोड़ेंगे।

---

## STEP 6: वेबसाइट को D1 डेटाबेस से कनेक्ट करें (Binding)
यह सबसे ज़रूरी स्टेप है—यही आपके Frontend/Backend को डेटाबेस से जोड़ता है।

1. अपने **`mms-lab-uoh`** प्रोजेक्ट के अंदर ऊपर **Settings** टैब पर क्लिक करें।
2. बाईं तरफ **Bindings** (या **Functions** के अंदर **D1 database bindings**) पर क्लिक करें।
3. **Add** बटन पर क्लिक करें → लिस्ट में से **D1 database** चुनें।
4. अब ठीक ऐसे ही भरें:
   * **Variable name:** `DB` *(ध्यान दें: ठीक बड़े अक्षरों में **`DB`** ही लिखना है, कुछ और नहीं!)*
   * **D1 database:** ड्रॉपडाउन से अपना **`mms_lab_db`** चुनें।
5. **Save** पर क्लिक कर दें।

---

## STEP 7: मैम का Admin Email, Password और Security Key सेट करें
अब हम सर्वर को बताएंगे कि `/admin` में लॉगिन करने का असली ईमेल और पासवर्ड क्या है।

1. **Settings** टैब के अंदर ही **Variables and Secrets** (या **Environment Variables**) पर क्लिक करें।
2. **Production** सेक्शन के नीचे **Add** पर क्लिक करके एक-एक करके ये **3 वेरिएबल** जोड़ें *(जहाँ **Encrypt / Secret** का ऑप्शन दिखे, उसे ऑन कर दें)*:

| Variable Name (ठीक यही नाम लिखें) | Value (क्या डालें) |
| :--- | :--- |
| `ADMIN_EMAIL` | `moumitasaharay@uohyd.ac.in` *(या जो ईमेल मैम लॉगिन के लिए यूज़ करेंगी)* |
| `ADMIN_PASSWORD` | कोई मज़बूत पासवर्ड बनाएं, जैसे: `MMSLab@UoH2026#` *(इसे डायरी में नोट कर लें)* |
| `JWT_SECRET` | कोई भी 35–40 अक्षरों का रैंडम टेक्स्ट, जैसे: `k9P2mX7vQ4nL8wR1tY6zB3cF5hJ0dS9aE2uG7iO4` |

3. तीनों भरने के बाद **Save** पर क्लिक कर दें।

*(सरल भाषा में: `JWT_SECRET` एक डिजिटल ताले की मास्टर चाबी है, जिससे लॉगिन करने के बाद कोई हैकर नकली सेशन नहीं बना सकता।)*

---

## STEP 8: वेबसाइट को एक बार Redeploy करें (बहुत ज़रूरी!)
जब भी आप नया डेटाबेस (`DB`) या पासवर्ड (`Environment Variables`) जोड़ते हैं, तो वे तभी चालू होते हैं जब आप वेबसाइट को एक बार **Redeploy** करते हैं।

1. अपने प्रोजेक्ट के ऊपर **Deployments** टैब पर क्लिक करें।
2. सबसे ऊपर वाली (Latest) डिप्लॉयमेंट के दाईं तरफ 3 डॉट्स (**`...`**) पर क्लिक करें।
3. **Retry deployment** पर क्लिक कर दें और 1 मिनट इंतज़ार करें।

---

## STEP 9: कनेक्शन चेक करें और डेटा Live करें!
अब आपकी पूरी वेबसाइट, बैकएंड और डेटाबेस आपस में जुड़ चुके हैं। आइए 30 सेकंड में टेस्ट कर लें:

1. **कनेक्शन टेस्ट:** ब्राउज़र में खोलें:
   `https://mms-lab-uoh.pages.dev/api/health`
   * अगर स्क्रीन पर `{"ok":true,"mode":"cloudflare-d1","hasDb":true}` लिखा आ जाए — **बधाई हो! आपका Frontend, Backend और Cloudflare D1 Database 100% कनेक्ट हो चुका है!**
2. **Admin Panel में लॉगिन करें:** अब ब्राउज़र में खोलें:
   `https://mms-lab-uoh.pages.dev/admin`
   * यहाँ वही `ADMIN_EMAIL` और `ADMIN_PASSWORD` डालें जो आपने Step 7 में सेट किया था।
   * लॉगिन होते ही ऊपर बार में **`Cloudflare D1 Edge`** लिखा दिखेगा।
3. **1-Click में सारा CV डेटा भरें:**
   * Overview टैब में **"Seed Default CV Data to Cloudflare D1"** बटन पर एक बार क्लिक करें।
   * इससे मैम का सारा CV डेटा (पब्लिकेशन्स, CSIR/IoE प्रोजेक्ट्स, पीएचडी स्कॉलर्स और लैब इन्फो) एक क्लिक में डेटाबेस में सेव हो जाएगा।
4. **फाइनल टेस्ट:** अब अपनी मेन वेबसाइट `https://mms-lab-uoh.pages.dev` खोलें—सब कुछ लाइव दिखने लगेगा! अब आप `/admin` से कोई भी नया नोटिफिकेशन डालकर या स्टूडेंट की फोटो अपलोड करके देखें, वह तुरंत मेन वेबसाइट पर दिखने लगेगा।

---

## अगर कभी कोई छोटी दिक्कत आए (Quick Troubleshooting)

* **एडमिन पैनल में "Local Preview Mode" दिख रहा है ("Cloudflare D1 Edge" नहीं):**
  * इसका मतलब या तो **Step 6** में `DB` नाम की Binding सही से सेव नहीं हुई, या आपने **Step 8 (Retry deployment)** नहीं किया। दोनों चेक करके एक बार Retry deployment कर दें।
* **सही पासवर्ड डालने पर भी लॉगिन नहीं हो रहा:**
  * **Step 7** में `ADMIN_EMAIL`, `ADMIN_PASSWORD` और `JWT_SECRET` की स्पेलिंग चेक करें (आगे-पीछे कोई एक्स्ट्रा स्पेस न हो) और **Step 8 (Retry deployment)** करें।
* **वेबसाइट या एडमिन में "500 Internal Server Error" आ रहा है:**
  * इसका मतलब **Step 4** में `0001_initial_schema.sql` या `0002_security_hardening.sql` डेटाबेस Console में रन नहीं हुई हैं। वापस `mms_lab_db` → **Console** में जाकर दोनों को Execute कर दें।
* **भविष्य में अगर आप कोई कस्टम डोमेन (जैसे `mmslab.in`) जोड़ें:**
  * Cloudflare डैशबोर्ड के **Security → Bots** में जाकर **Bot Fight Mode** को **ON** कर दें (यह फ्री है और फालतू बॉट्स को रोकता है)। `.pages.dev` पर HTTPS सिक्योरिटी पहले से ऑटोमैटिक ऑन रहती है।