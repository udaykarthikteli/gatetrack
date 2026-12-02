import {createClient} from '@supabase/supabase-js'
const url=process.env.NEXT_PUBLIC_SUPABASE_URL
const key=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
if(typeof window!=='undefined'&&(!url||!key))console.error('Missing Supabase env vars')
export const supabase=createClient(url||'http://localhost:54321',key||'anon')
export const inp='w-full rounded-xl border border-white/10 bg-white/5 text-zinc-100 placeholder-zinc-500 px-3 py-2 outline-none transition focus:border-cyan-400 focus:shadow-[0_0_0_3px_rgb(var(--c400)_/_0.2)]'
export const card='neon rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur-md p-4'
