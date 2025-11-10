import { createClient } from '@supabase/supabase-js'

// استبدل القيم التالية بما هو موجود في حسابك على Supabase
const supabaseUrl = "https://lbykokxjwvscjlhzjtov.supabase.co"
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxieWtva3hqd3ZzY2psaHpqdG92Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI0NTcxNjMsImV4cCI6MjA3ODAzMzE2M30.XPmnhGOQDH5r-Sv0qpnb7VU8XMLb8JKBZ4Buf3Kk5lw"

export const supabase = createClient(supabaseUrl, supabaseKey)
