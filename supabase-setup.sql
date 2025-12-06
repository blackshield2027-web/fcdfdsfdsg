-- إنشاء جدول الفيديوهات
CREATE TABLE IF NOT EXISTS videos (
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

