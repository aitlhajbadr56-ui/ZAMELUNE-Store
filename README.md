# ZAMELUNE — النسخة الأولى

متجر عربي RTL بتصميم Luxury Romantic. هذه نسخة تأسيسية وليست جاهزة للبيع قبل ربط Google Apps Script واختبار الطلبات فعلياً.

## محتويات المشروع
- `index.html` الواجهة الرئيسية ونموذج الطلب.
- `styles.css` الهوية البصرية المتجاوبة.
- `app.js` عرض المنتجات وإرسال الطلبات.
- `functions/api/[[path]].js` وسيط Cloudflare Pages Functions.
- `apps-script/Code.gs` واجهة Google Sheets.

## 1) إنشاء Google Sheet
1. أنشئ Google Spreadsheet جديداً.
2. افتح Extensions → Apps Script.
3. انسخ محتوى `apps-script/Code.gs`.
4. من Project Settings → Script Properties أضف:
   - `SPREADSHEET_ID`: الجزء الموجود بين `/d/` و`/edit` في رابط الشيت.
   - `API_SECRET`: قيمة طويلة وعشوائية لا تشاركها.
5. شغّل الدالة `setupSheets` مرة واحدة ووافق على الصلاحيات.

## 2) نشر Apps Script
1. Deploy → New deployment → Web app.
2. Execute as: Me.
3. Who has access: Anyone (التحقق يتم بمفتاح سري).
4. انسخ رابط Web App الذي ينتهي بـ `/exec`.

**مهم:** الوسيط يرسل المفتاح السري إلى Apps Script كـ query parameter لأن Apps Script لا يتيح قراءة ترويسات الطلب المخصصة هنا بشكل موثوق. المفتاح لا يظهر في الواجهة الأمامية. لا تشارك رابط Apps Script أو قيمة السر.

## 3) نشر Cloudflare Pages
1. ارفع محتويات هذا المجلد إلى GitHub repository.
2. Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git.
3. Framework preset: None. Build command: اتركه فارغاً. Build output directory: `/`.
4. في Settings → Variables and Secrets أضف:
   - `GAS_URL`: رابط Apps Script `/exec`.
   - `API_SECRET`: نفس السر الذي وضعته في Script Properties.
5. أعد النشر.

## 4) اختبار ما قبل الإطلاق
- افتح `/api/products` وتأكد من ظهور المنتجات.
- جرّب طلباً ببيانات اختبار وتأكد من ظهوره في Orders.
- جرّب رقماً غير صحيح وكمية أكبر من المخزون.
- اختبر الهاتف، اللغة واتجاه RTL، وسرعة الصور.
- لا تضف بيانات زبائن حقيقية قبل إكمال الحماية ومراجعة سياسة الخصوصية.

## ملاحظات مهمة
- المنتجات التجريبية في الواجهة تظهر تلقائياً إذا لم تتوفر API. لا يعني ذلك أن الطلبات تعمل.
- لا يوجد خصم تلقائي للمخزون ولا لوحة إدارة بعد.
- أضف صور المنتجات الحقيقية وروابط WhatsApp وسياسة التوصيل والإرجاع قبل الإطلاق.
- Apps Script قد يطبق حصص استخدام وحدوداً؛ راقبها مع نمو الطلبات.
