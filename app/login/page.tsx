'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [mounted, setMounted] = useState(false)
  const router = useRouter()

  useEffect(() => {
    setMounted(true)
  }, [])

  const getSupabaseClient = () => {
    if (!mounted) return null
    try {
      return createClient()
    } catch (e) {
      return null
    }
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    const supabase = getSupabaseClient()
    if (!supabase) {
      setError('خطأ في الاتصال. يرجى المحاولة مرة أخرى.')
      setLoading(false)
      return
    }

    const { data, error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (signInError) {
      setError('البريد الإلكتروني أو كلمة المرور غير صحيحة')
      setLoading(false)
      return
    }

    if (data.user?.email === 'ifokj2002@gmail.com') {
      router.push('/admin')
      router.refresh()
    } else {
      setError('ليس لديك صلاحية للوصول إلى لوحة الإدارة')
      const supabaseClient = getSupabaseClient()
      if (supabaseClient) {
        await supabaseClient.auth.signOut()
      }
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen bg-primary flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="text-text-secondary hover:text-gold-primary transition-colors flex items-center gap-2 mb-8"
        >
          <ArrowRight className="w-5 h-5" />
          <span>العودة للصفحة الرئيسية</span>
        </Link>

        <div className="bg-secondary rounded-xl p-8 shadow-2xl border border-border">
          <div className="flex items-center gap-3 mb-6 pb-4 border-b border-border">
            <div className="w-1 h-8 bg-gradient-to-b from-gold-primary to-gold-soft rounded-full" />
            <h1 className="text-3xl font-bold text-primary">
              تسجيل الدخول
            </h1>
          </div>
          <p className="text-text-secondary text-center mb-8">
            للمديرين فقط - الوصول إلى لوحة الإدارة
          </p>

          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-text-secondary mb-2"
              >
                البريد الإلكتروني
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-3 bg-primary border border-border rounded-lg text-primary placeholder-text-secondary/50 focus:outline-none focus:border-gold-soft focus:gold-glow transition-all"
                placeholder="example@email.com"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-text-secondary mb-2"
              >
                كلمة المرور
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-4 py-3 bg-primary border border-border rounded-lg text-primary placeholder-text-secondary/50 focus:outline-none focus:border-gold-soft focus:gold-glow transition-all"
                placeholder="••••••••"
              />
            </div>

            {error && (
              <div className="bg-error/10 border border-error text-error px-4 py-3 rounded-lg text-sm flex items-center gap-2">
                <span>⚠</span>
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full gold-gradient text-primary font-semibold py-3 rounded-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed gold-glow hover:gold-glow-strong hover:scale-105 disabled:hover:scale-100"
            >
              {loading ? 'جاري تسجيل الدخول...' : 'تسجيل الدخول'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

