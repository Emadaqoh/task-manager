import { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";
import { useParams, useNavigate } from "react-router-dom";

// 💡 دالة مساعدة لتحويل التوقيت العالمي إلى تنسيق input type="datetime-local"
const formatToInputDateTime = (dateString) => {
  if (!dateString) return '';
  // Supabase stores UTC, we need local format for the input
  const date = new Date(dateString);
  // Get time zone offset in minutes
  const offset = date.getTimezoneOffset();
  // Adjust to local time
  const localDate = new Date(date.getTime() - (offset * 60 * 1000));
  // Format to 'YYYY-MM-DDThh:mm'
  return localDate.toISOString().slice(0, 16);
};

export default function EditTask() {
  const { taskId } = useParams(); // ⬅️ جلب معرّف المهمة من المسار
  const navigate = useNavigate();
  
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [isCompleted, setIsCompleted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // 🔄 جلب بيانات المهمة الحالية عند تحميل المكون
  useEffect(() => {
    async function fetchTask() {
      if (!taskId) return;
      
      const { data, error } = await supabase
        .from("tasks")
        .select("*")
        .eq("id", taskId)
        .single(); // 💡 استخدام single لجلب سجل واحد

      if (error) {
        console.error("خطأ في جلب المهمة:", error);
        setError("لا يمكن العثور على المهمة أو ليس لديك صلاحية الوصول.");
        setLoading(false);
      } else {
        // ✅ تعبئة الحالة بالبيانات المسترجعة
        setTitle(data.title || "");
        setCategory(data.category || "شخصي");
        setIsCompleted(data.is_completed || false);
        setDueDate(formatToInputDateTime(data.due_date));
        setLoading(false);
      }
    }
    fetchTask();
  }, [taskId]);

  // 💾 دالة حفظ التحديثات
  async function handleUpdate(e) {
    e.preventDefault();
    setLoading(true);

    const updatedTaskData = {
      title,
      category,
      is_completed: isCompleted,
      // 💡 تحويل التاريخ إلى ISO String، أو null إذا كان فارغاً
      due_date: dueDate ? new Date(dueDate).toISOString() : null, 
    };
    
    // 💾 استخدام .update() لتحديث سجل موجود
    const { error } = await supabase
      .from("tasks")
      .update(updatedTaskData)
      .eq("id", taskId);

    if (error) {
      console.error("خطأ في تحديث المهمة:", error);
      alert("فشل تحديث المهمة.");
    } else {
        // ✅ العودة إلى صفحة المهام بعد الحفظ بنجاح
        alert("تم تحديث المهمة بنجاح!");
        // 💡 مجرد التنقل إلى المسار بدون تمرير state
        navigate("/tasks");
    }
    setLoading(false);
  }

  if (loading) return <p className="text-center mt-10 text-indigo-500">جاري تحميل بيانات المهمة...</p>;
  if (error) return <p className="text-center mt-10 text-red-500">🚫 خطأ: {error}</p>;


  return (
    <div className="p-6 max-w-xl mx-auto">
      <h1 className="text-3xl font-extrabold mb-8 text-indigo-700">تحرير المهمة: {title}</h1>
      
      <form onSubmit={handleUpdate} className="bg-white p-8 rounded-xl shadow-lg space-y-5">
        
        {/* حقل عنوان المهمة */}
        <div>
            <label className="block text-gray-700 font-semibold mb-2">عنوان المهمة</label>
            <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                required
            />
        </div>

        {/* حقل التصنيف */}
        <div>
            <label className="block text-gray-700 font-semibold mb-2">التصنيف</label>
            <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 bg-white"
            >
                <option value="شخصي">شخصي 🏡</option>
                <option value="عمل">عمل 💼</option>
                <option value="دراسة">دراسة 📚</option>
                <option value="أخرى">أخرى 💡</option>
            </select>
        </div>
        
        {/* حقل تاريخ ووقت الاستحقاق */}
        <div>
            <label className="block text-gray-700 font-semibold mb-2">تاريخ الاستحقاق</label>
            <input
                type="datetime-local"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
            />
        </div>
        
        {/* حقل حالة الإكمال */}
        <div className="flex items-center">
            <input
                type="checkbox"
                checked={isCompleted}
                onChange={(e) => setIsCompleted(e.target.checked)}
                id="isCompleted"
                className="w-5 h-5 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
            />
            <label htmlFor="isCompleted" className="ml-3 text-lg font-medium text-gray-900">
                تم إكمال المهمة
            </label>
        </div>

        {/* أزرار الإجراء */}
        <div className="flex gap-4 pt-4">
            <button
                type="submit"
                disabled={loading}
                className="flex-grow bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-4 rounded-lg transition duration-150 disabled:opacity-50"
            >
                {loading ? "جاري الحفظ..." : "حفظ التغييرات"}
            </button>
            <button
                type="button"
                onClick={() => navigate('/tasks')}
                className="bg-gray-400 hover:bg-gray-500 text-white font-semibold py-3 px-4 rounded-lg transition duration-150"
            >
                إلغاء
            </button>
        </div>
      </form>
    </div>
  );
}