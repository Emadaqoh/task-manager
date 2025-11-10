import { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";
import {  useNavigate } from "react-router-dom"; // 💡 إضافة useNavigate
import Navbar from "./Navbar";


// 💡 دالة مساعدة لتنسيق التاريخ
// تنسق التوقيت العالمي UTC إلى تنسيق محلي مقروء
const formatDate = (dateString) => {
  if (!dateString) return "لا يوجد";
  const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
  return new Date(dateString).toLocaleDateString("ar-EG", options);
};

export default function Tasks() {
  const [user, setUser] = useState(null); // 🆕 حالة لتخزين بيانات المستخدم
  const navigate = useNavigate(); // 🆕 تعريف الدالة
  
  // 🆕 حالات جديدة لتخزين بيانات المهام
  const [tasks, setTasks] = useState([]);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskCategory, setNewTaskCategory] = useState("شخصي"); // 🆕 قيمة افتراضية للتصنيف
  const [newTaskDueDate, setNewTaskDueDate] = useState(""); // 🆕 حالة لتاريخ الاستحقاق
  
  const [loading, setLoading] = useState(false); 

  // ... (دالة fetchTasks تبقى كما هي)
  useEffect(() => {
    // 🔄 دالة جديدة لجلب الجلسة الحالية
    async function getUserSession() {
      const { data: { session }, error } = await supabase.auth.getSession();
      
      if (error || !session) {
        // إذا لم يكن هناك جلسة، نبقى على user=null
        setUser(null);
        setLoading(false);
      } else {
        // ✅ إذا كانت هناك جلسة، نحفظ بيانات المستخدم
        setUser(session.user);
        // 💡 نحتاج لانتظار تحميل المستخدم قبل جلب المهام
      }
    }
    
    // 💡 نستدعي الدالة لمرة واحدة
    getUserSession();
  }, []); 

  // 💡 useEffect منفصل يعتمد على حالة المستخدم
  useEffect(() => {
    if (user) {
        fetchTasks(user);
    } else if (user === null) {
        // إذا تأكدنا أنه لا يوجد مستخدم، نوقف التحميل
        setLoading(false); 
    }
  }, [user]);

  // 🔄 دالة جلب المهام (تعديل بسيط لاستقبال المستخدم كبارامتر)
  async function fetchTasks(currentUser) { // 💡 تستقبل بيانات المستخدم
    setLoading(true);
    const { data, error } = await supabase
      .from("tasks")
      .select("*")
      .eq("user_id", currentUser.id) // 💡 نستخدم البارامتر
      .order("created_at", { ascending: false });

    if (error) console.error(error);
    else setTasks(data);
    setLoading(false);
  }

  // ➕ تحديث دالة إضافة مهمة جديدة
  async function addTask(e) {
    e.preventDefault();
    if (!newTaskTitle.trim() || !user) return;

    setLoading(true);
    const taskData = {
      title: newTaskTitle.trim(),
      user_id: user?.id,
      is_completed: false,
      category: newTaskCategory, // 🆕 إضافة التصنيف
      // 🆕 إذا كان حقل التاريخ غير فارغ، أرسله
      due_date: newTaskDueDate ? new Date(newTaskDueDate).toISOString() : null, 
    };

    const { data, error } = await supabase
      .from("tasks")
      .insert([taskData])
      .select();

    if (error) {
      console.error("خطأ في الإضافة:", error);
    } else {
      setTasks([data[0], ...tasks]);
      setNewTaskTitle(""); // مسح حقل الإدخال
      setNewTaskDueDate(""); // مسح تاريخ الاستحقاق
      setNewTaskCategory("شخصي"); // إعادة التصنيف للقيمة الافتراضية
    }
    setLoading(false);
  }

  // ... (دالتا toggleTaskCompletion و deleteTask تبقى كما هي)
  
  async function toggleTaskCompletion(taskId, currentState) {
    const { error } = await supabase
      .from("tasks")
      .update({ is_completed: !currentState })
      .eq("id", taskId);

    if (error) {
      console.error("خطأ في التحديث:", error);
    } else {
      setTasks(
        tasks.map((task) =>
          task.id === taskId
            ? { ...task, is_completed: !currentState }
            : task
        )
      );
    }
  }

  async function deleteTask(taskId) {
    const isConfirmed = window.confirm("هل أنت متأكد من حذف هذه المهمة؟");
    if (!isConfirmed) return;

    const { error } = await supabase.from("tasks").delete().eq("id", taskId);

    if (error) {
      console.error("خطأ في الحذف:", error);
    } else {
      setTasks(tasks.filter((task) => task.id !== taskId));
    }
  }
  
  // ⛔ تعديل شرط عرض رسالة عدم تسجيل الدخول:
  if (loading) return <p className="text-center mt-10 text-indigo-500">جاري التحميل...</p>;

  return (
    <>
        <Navbar/>
        <div className="p-6 max-w-3xl mx-auto">
            {/* <Navbar/> */}
            <h1 className="text-3xl font-extrabold mb-6 text-indigo-700">مهامي اليومية 📝</h1>

            {/* ⚠️ رسالة عدم تسجيل الدخول */}
            {!user && (
                <p className="text-red-600 bg-red-100 p-3 rounded-lg border border-red-300">
                ⚠️ **لم يتم تسجيل الدخول**. يرجى العودة إلى صفحة الدخول.
                </p>
            )}

            {user && (
                <>
                {/* ➕ نموذج إضافة مهمة جديدة - تم تعديله */}
                <form onSubmit={addTask} className="mb-8 p-5 bg-gray-50 rounded-xl shadow-inner">
                    <h2 className="text-xl font-semibold mb-4 text-gray-700">إضافة مهمة جديدة</h2>
                    
                    {/* حقل عنوان المهمة */}
                    <input
                    type="text"
                    placeholder="عنوان المهمة (مطلوب)"
                    value={newTaskTitle}
                    onChange={(e) => setNewTaskTitle(e.target.value)}
                    className="w-full p-3 mb-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                    disabled={loading}
                    required
                    />
                    
                    {/* حقول التصنيف وتاريخ الاستحقاق في صف واحد */}
                    <div className="flex flex-col md:flex-row gap-3 mb-4">
                    {/* حقل التصنيف */}
                    <select
                        value={newTaskCategory}
                        onChange={(e) => setNewTaskCategory(e.target.value)}
                        className="flex-grow p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 bg-white"
                        disabled={loading}
                    >
                        <option value="شخصي">شخصي 🏡</option>
                        <option value="عمل">عمل 💼</option>
                        <option value="دراسة">دراسة 📚</option>
                        <option value="أخرى">أخرى 💡</option>
                    </select>

                    {/* حقل تاريخ ووقت الاستحقاق */}
                    <input
                        type="datetime-local" // 💡 نوع الإدخال المناسب للتاريخ والوقت
                        value={newTaskDueDate}
                        onChange={(e) => setNewTaskDueDate(e.target.value)}
                        className="flex-grow p-3 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500"
                        disabled={loading}
                    />
                    </div>

                    {/* زر الإضافة */}
                    <button
                    type="submit"
                    disabled={loading || !newTaskTitle.trim()}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3 px-4 rounded-lg transition duration-150 ease-in-out disabled:opacity-50 mt-2"
                    >
                    {loading ? "إضافة..." : "أضف المهمة"}
                    </button>
                </form>

                {/* ⏳ رسالة التحميل والمهام */}
                {loading && tasks.length === 0 && (
                    <p className="text-center text-indigo-500 mt-8">جلب المهام... 🚀</p>
                )}

                {!loading && tasks.length === 0 ? (
                    <p className="text-center text-gray-500 p-10 bg-gray-50 rounded-lg">
                    لا توجد مهام بعد. **ابدأ بإضافة أول مهمة لك!** 🎉
                    </p>
                ) : (
                    <ul className="space-y-3">
                    {tasks.map((task) => (
                        <li
                        key={task.id}
                        className={`bg-white shadow-md p-4 rounded-xl flex flex-col md:flex-row md:items-center justify-between transition duration-200 ease-in-out ${
                            task.is_completed ? "opacity-60 border-l-4 border-green-500" : "border-l-4 border-yellow-500"
                        }`}
                        >
                        <div className="flex-grow mb-2 md:mb-0">
                            <span
                            className={`text-lg font-bold block ${
                                task.is_completed ? "line-through text-gray-500" : "text-gray-800"
                            }`}
                            >
                            {task.title}
                            </span>
                            {/* 🆕 عرض التصنيف وتاريخ الاستحقاق */}
                            <div className="text-sm text-gray-500 mt-1 flex gap-3">
                                <span className="font-semibold text-indigo-600">
                                {task.category}
                                </span>
                                |
                                <span>
                                    **الاستحقاق:** {formatDate(task.due_date)}
                                </span>
                            </div>
                        </div>

                        {/* 🕹️ أزرار التحكم */}
                        <div className="flex space-x-2 rtl:space-x-reverse ml-4 pt-2 md:pt-0 border-t md:border-t-0 border-gray-100 md:border-none">
                            {/* 🆕 زر التحرير */}
                            <button
                                onClick={() => navigate(`/tasks/edit/${task.id}`)} // ⬅️ الانتقال إلى مسار التحرير
                                className="bg-blue-500 text-white py-2 px-3 rounded-lg text-sm font-semibold hover:bg-blue-600 transition duration-150"
                                title="تحرير المهمة"
                            >
                                ✏️ تحرير
                            </button>
                            {/* زر تبديل الحالة */}
                            <button
                            onClick={() => toggleTaskCompletion(task.id, task.is_completed)}
                            className={`py-2 px-3 rounded-lg text-sm font-semibold transition duration-150 ${
                                task.is_completed
                                ? "bg-yellow-500 text-white hover:bg-yellow-600"
                                : "bg-green-500 text-white hover:bg-green-600"
                            }`}
                            title={task.is_completed ? "جعلها قيد التنفيذ" : "إكمال المهمة"}
                            >
                            {task.is_completed ? "↩️ تراجع" : "✅ إكمال"}
                            </button>

                            {/* زر الحذف */}
                            <button
                            onClick={() => deleteTask(task.id)}
                            className="bg-red-500 text-white py-2 px-3 rounded-lg text-sm font-semibold hover:bg-red-600 transition duration-150"
                            title="حذف المهمة"
                            >
                            🗑️ حذف
                            </button>
                        </div>
                        </li>
                    ))}
                    </ul>
                )}
                </>
            )}
        </div>
    
    </>
    
  );
}