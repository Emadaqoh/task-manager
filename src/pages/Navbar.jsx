import { useEffect, useState } from 'react';
import { supabase } from '../supabaseClient';
import { useNavigate, useLocation } from 'react-router-dom';

export default function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  
  const [user, setUser] = useState(null); // 🆕 حالة لتخزين بيانات المستخدم في شريط التنقل

  // 🔄 الاستماع إلى حالة المصادقة عند تحميل المكون
  useEffect(() => {
    // 💡 جلب الجلسة الحالية أولاً
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    // 💡 ثم الاشتراك في التغييرات
    const { data: authListener } = supabase.auth.onAuthStateChange(
      (event, session) => {
        // يتم تحديث حالة المستخدم عند تسجيل الدخول أو الخروج
        setUser(session?.user ?? null);
      }
    );

    // 🧹 دالة التنظيف لإلغاء الاشتراك عند إزالة المكون
    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []); // يعمل لمرة واحدة عند تحميل المكون

  // 🚪 دالة تسجيل الخروج (تبقى كما هي)
  async function handleLogout() {
    const isConfirmed = window.confirm("هل أنت متأكد من تسجيل الخروج؟");
    if (!isConfirmed) return;

    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error("خطأ في تسجيل الخروج:", error);
      alert("حدث خطأ أثناء تسجيل الخروج.");
    } else {
      // ⚠️ بعد تسجيل الخروج، يجب أن يتم تحديث user إلى null تلقائياً بواسطة authListener
      navigate('/', { replace: true });
    }
  }

  // إذا لم يكن هناك مستخدم، نعرض شريط تنقل مبسط
  if (!user && location.pathname !== '/tasks') {
    // يمكنك هنا إرجاع شريط تنقل لا يحتوي على زر الخروج
    // أو تركه فارغاً إذا كنت تظهره فقط في صفحة المهام
  }

  return (
    <nav className="bg-white shadow-md p-4 sticky top-0 z-10">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        
        {/* 🏠 شعار التطبيق / اسم */}
        <div 
          // عند الضغط على الشعار، نذهب إلى صفحة المهام. لا حاجة لتمرير state الآن.
          onClick={() => navigate('/tasks')} 
          className="text-2xl font-bold text-indigo-700 cursor-pointer hover:text-indigo-900 transition duration-150"
        >
          مدير المهام
        </div>
        
        {/* 👤 معلومات المستخدم وأزرار التحكم */}
        <div className="flex items-center space-x-4 rtl:space-x-reverse">
          {/* ✅ الآن نستخدم حالة (user) التي يتم تحديثها تلقائياً */}
          {user && (
            <span className="text-gray-600 text-sm font-medium hidden sm:block">
              مرحباً، {user.email}
            </span>
          )}

          {/* 📝 زر المهام */}
          {user && location.pathname !== '/tasks' && (
            <button
                onClick={() => navigate('/tasks')}
                className="bg-indigo-500 hover:bg-indigo-600 text-white font-semibold py-2 px-3 rounded-lg transition duration-150 text-sm"
            >
                مهامي
            </button>
          )}

          {/* 🚪 زر تسجيل الخروج */}
          {user && ( // 💡 نعرض زر الخروج فقط إذا كان هناك مستخدم
              <button
                onClick={handleLogout}
                className="bg-red-500 hover:bg-red-600 text-white font-semibold py-2 px-3 rounded-lg transition duration-150 text-sm"
              >
                تسجيل الخروج
              </button>
          )}

        </div>
      </div>
    </nav>
  );
}