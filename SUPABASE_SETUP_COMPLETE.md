# ✅ تم إعداد Supabase بنجاح!

## ما تم إنجازه:

✅ **تم إنشاء جدول الفيديوهات** مع جميع الأعمدة المطلوبة
✅ **تم تفعيل Row Level Security (RLS)**
✅ **تم إنشاء جميع السياسات الأمنية**:
   - الجميع يمكنهم قراءة الفيديوهات
   - المدير فقط يمكنه إضافة/تعديل/حذف الفيديوهات

## معلومات Supabase:

**Project URL:** `https://emiclzjjqdtfsqflzans.supabase.co`

**Anon Key:** `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVtaWNsempqcWR0ZnNxZmx6YW5zIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjUwNDY0NjcsImV4cCI6MjA4MDYyMjQ2N30.NeximmS5pE21p79HMqu-M9JvB-5qAAQJfF5QQfXb0d8`

## الخطوة الأخيرة المطلوبة:

### إنشاء ملف `.env.local`

أنشئ ملف `.env.local` في المجلد الرئيسي للمشروع وأضف:

```env
NEXT_PUBLIC_SUPABASE_URL=https://emiclzjjqdtfsqflzans.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVtaWNsempqcWR0ZnNxZmx6YW5zIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjUwNDY0NjcsImV4cCI6MjA4MDYyMjQ2N30.NeximmS5pE21p79HMqu-M9JvB-5qAAQJfF5QQfXb0d8
```

### إنشاء حساب المدير

1. اذهب إلى: https://emiclzjjqdtfsqflzans.supabase.co
2. سجل الدخول إلى لوحة التحكم
3. اذهب إلى **Authentication** > **Users**
4. اضغط **Add user** > **Create new user**
5. أدخل:
   - **Email:** `ifokj2002@gmail.com`
   - **Password:** (اختر كلمة مرور قوية)
6. احفظ كلمة المرور في مكان آمن!

## بعد إكمال الخطوات:

1. قم بتثبيت المكتبات:
   ```bash
   npm install
   ```

2. شغل المشروع:
   ```bash
   npm run dev
   ```

3. افتح http://localhost:3000

4. سجل دخول بحساب المدير من الصفحة الرئيسية

5. ابدأ بإضافة الفيديوهات من لوحة الإدارة!

## ملاحظة:

- تأكد من إنشاء ملف `.env.local` قبل تشغيل المشروع
- تأكد من إنشاء حساب المدير بالبريد الإلكتروني الصحيح: `ifokj2002@gmail.com`

