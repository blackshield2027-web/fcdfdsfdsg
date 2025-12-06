# منصة بث الفيديو 🎬

منصة حديثة وسريعة لمشاهدة الفيديوهات مع لوحة إدارة متكاملة.

## المميزات

- ✅ مشاهدة الفيديوهات بدون تسجيل دخول
- ✅ لوحة إدارة محمية للمدير فقط
- ✅ تصميم متجاوب مع جميع الأجهزة
- ✅ واجهة مستخدم حديثة وسريعة
- ✅ ربط كامل مع Supabase

## التقنيات المستخدمة

- **Next.js 14** - إطار عمل React الحديث
- **TypeScript** - للبرمجة الآمنة
- **Supabase** - قاعدة البيانات والمصادقة
- **Tailwind CSS** - للتصميم المتجاوب
- **React Player** - لمشغل الفيديو

## الإعداد والتثبيت

### 1. تثبيت المكتبات

```bash
npm install
```

### 2. إعداد Supabase

1. أنشئ مشروع جديد على [Supabase](https://supabase.com)
2. انسخ `Project URL` و `anon/public key`
3. أنشئ ملف `.env.local` واملأه بالبيانات التالية:

```env
NEXT_PUBLIC_SUPABASE_URL=your_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```

### 3. إنشاء جدول الفيديوهات في Supabase

افتح SQL Editor في Supabase وقم بتنفيذ الاستعلام التالي:

```sql
-- إنشاء جدول الفيديوهات
CREATE TABLE videos (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  video_url TEXT NOT NULL,
  thumbnail_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- تفعيل Row Level Security
ALTER TABLE videos ENABLE ROW LEVEL SECURITY;

-- السماح للجميع بقراءة الفيديوهات
CREATE POLICY "Anyone can view videos" ON videos
  FOR SELECT USING (true);

-- السماح للمدير فقط بإضافة/تعديل/حذف الفيديوهات
-- (سيتم إعداد هذا بعد إنشاء حساب المدير)
```

### 4. إنشاء حساب المدير

1. اذهب إلى Authentication > Users في Supabase
2. أنشئ مستخدم جديد بالبريد الإلكتروني: `ifokj2002@gmail.com`
3. قم بتعيين كلمة مرور قوية

### 5. إعداد سياسات الأمان (RLS)

بعد إنشاء حساب المدير، قم بتحديث سياسات الأمان:

```sql
-- السماح للمدير فقط بإضافة الفيديوهات
CREATE POLICY "Only admin can insert videos" ON videos
  FOR INSERT WITH CHECK (
    auth.jwt() ->> 'email' = 'ifokj2002@gmail.com'
  );

-- السماح للمدير فقط بتحديث الفيديوهات
CREATE POLICY "Only admin can update videos" ON videos
  FOR UPDATE USING (
    auth.jwt() ->> 'email' = 'ifokj2002@gmail.com'
  );

-- السماح للمدير فقط بحذف الفيديوهات
CREATE POLICY "Only admin can delete videos" ON videos
  FOR DELETE USING (
    auth.jwt() ->> 'email' = 'ifokj2002@gmail.com'
  );
```

### 6. تشغيل المشروع

```bash
npm run dev
```

افتح [http://localhost:3000](http://localhost:3000) في المتصفح.

## الاستخدام

### للمستخدمين العاديين

- تصفح الفيديوهات من الصفحة الرئيسية
- اضغط على أي فيديو لمشاهدته
- لا حاجة لتسجيل الدخول

### للمدير

1. اضغط على "تسجيل الدخول" في الصفحة الرئيسية
2. سجل الدخول باستخدام: `ifokj2002@gmail.com`
3. بعد تسجيل الدخول، ستظهر لك "لوحة الإدارة"
4. من لوحة الإدارة يمكنك:
   - إضافة فيديوهات جديدة
   - تعديل الفيديوهات الموجودة
   - حذف الفيديوهات

## ملاحظات مهمة

- تأكد من أن روابط الفيديوهات قابلة للوصول (CORS)
- يمكن استخدام روابط YouTube أو Vimeo أو أي رابط فيديو مباشر
- الصور المصغرة اختيارية ولكنها تحسن تجربة المستخدم

## الدعم

للمساعدة أو الاستفسارات، يرجى فتح issue في المستودع.

