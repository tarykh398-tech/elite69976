طرب | TARAB — إصدار تسجيل Google ولوحة أدمن

مهم: هذا المشروع يحتاج إعداد Firebase مرة واحدة قبل أن يعمل تسجيل الدخول أو تحميل الأغاني. لا يمكن تشغيل Google Login فعلياً من دون مشروع Firebase تابع لك.

الخطوة 1 — إنشاء Firebase:
1) افتح https://console.firebase.google.com/
2) أنشئ مشروعاً باسم tarab-music (أو أي اسم).
3) من Authentication > Get started > Sign-in method فعّل Google.
4) من Authentication > Settings > Authorized domains تأكد أن دومين موقعك مضاف.
5) من Project settings > General > Your apps أضف تطبيق Web (أيقونة </>) وانسخ firebaseConfig.

الخطوة 2 — إعداد المفاتيح:
1) افتح firebase-config.js.
2) استبدل القيم التجريبية بالقيم التي نسختها من Firebase.
3) استبدل ADMIN_EMAIL ببريد Google الخاص بك.
4) افتح firestore.rules واستبدل "ضع_بريدك_هنا@gmail.com" ببريدك نفسه.
5) افتح storage.rules واستبدل البريد بنفس البريد.

الخطوة 3 — تفعيل الخدمات:
1) Firestore Database > Create database.
2) Storage > Get started.
3) من صفحة Firestore > Rules الصق محتوى firestore.rules ثم Publish.
4) من Storage > Rules الصق محتوى storage.rules ثم Publish.

الخطوة 4 — التشغيل:
- لا تعتمد على فتح index.html مباشرة مع تسجيل الدخول؛ شغّل الموقع من استضافة HTTPS مثل Firebase Hosting أو Netlify.
- للاختبار المحلي يمكنك استخدام Firebase Hosting emulator أو Live Server مع دومين localhost وإضافته إلى Authorized domains.
- الملفات: index.html, style.css, app.js, firebase-config.js, firestore.rules, storage.rules.

الصلاحيات:
- أي زائر يستطيع قراءة الأغاني المنشورة.
- المستخدم يسجل الدخول بجوجل ويحفظ المفضلة وقوائم التشغيل الخاصة به.
- حساب البريد المحدد في ADMIN_EMAIL فقط تظهر له لوحة الإدارة، وقواعد Firebase تمنع غيره من تعديل/رفع الأغاني.
- لا تشارك إعدادات حسابك أو كلمات المرور.

ملاحظات النسخة:
- زر قوائم التشغيل يفتح عرض القوائم؛ لإنشاء قائمة اضغط مرتين على "قوائم التشغيل" (يمكن تطوير واجهة زر الإنشاء لاحقاً).
- حذف الأغنية يحذف سجلها من Firestore؛ ملفات الصوت والصورة القديمة في Storage قد تحتاج حذفاً من Firebase Console.
- استعمل ملفات صوتية تملك حقوقها أو لديك إذن بنشرها.
