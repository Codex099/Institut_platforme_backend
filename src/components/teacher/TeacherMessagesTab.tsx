"use client";

import React, { useState } from "react";
import { 
  Mail, 
  Send, 
  Inbox, 
  FileText, 
  Download, 
  Paperclip, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  Calendar, 
  Archive, 
  CornerUpRight, 
  Forward, 
  Sparkles, 
  Search, 
  Plus, 
  Check, 
  X,
  ShieldCheck,
  Building,
  UserCheck,
  Trash2
} from "lucide-react";

interface MessageItem {
  id: string;
  senderName: string;
  senderRole: string;
  senderAvatar: string;
  subject: string;
  snippet: string;
  date: string;
  isUnread: boolean;
  priority: "high" | "normal";
  refNumber?: string;
  fullBody?: string;
  attachments?: { name: string; size: string }[];
}

const INBOX_MESSAGES: MessageItem[] = [];

export const TeacherMessagesTab: React.FC = () => {
  const [messages, setMessages] = useState<MessageItem[]>(INBOX_MESSAGES);
  const [selectedMessageId, setSelectedMessageId] = useState<string>("");
  const [isAlertDismissed, setIsAlertDismissed] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Quick Message Form State
  const [requestType, setRequestType] = useState("طلب دعم بيداغوجي");
  const [requestPriority, setRequestPriority] = useState("عاجل - البت خلال 24 ساعة");
  const [requestSubject, setRequestSubject] = useState("");
  const [requestBody, setRequestBody] = useState("");
  const [isUrgentCheckbox, setIsUrgentCheckbox] = useState(true);

  // Reply Modal
  const [showReplyModal, setShowReplyModal] = useState(false);
  const [replyText, setReplyText] = useState("");

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const selectedMessage = messages.find(m => m.id === selectedMessageId) || messages[0] || null;
  const unreadCount = messages.filter(m => m.isUnread).length;

  const handleSendQuickRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestSubject.trim() || !requestBody.trim()) {
      showToast("يرجى كتابة عنوان الموضوع ونص الرسالة قبل الإرسال.");
      return;
    }

    const newMsg: MessageItem = {
      id: `msg-${Date.now()}`,
      senderName: "أمانة المعهد المركزي",
      senderRole: "إدارة التسيير البيداغوجي",
      senderAvatar: "إ.م",
      subject: requestSubject.trim(),
      snippet: requestBody.trim().slice(0, 75) + "...",
      date: "اليوم • الآن",
      isUnread: false,
      priority: isUrgentCheckbox ? "high" : "normal",
      refNumber: `REQ-2025-${Math.floor(100 + Math.random() * 900)}`,
      fullBody: requestBody.trim()
    };

    setMessages(prev => [newMsg, ...prev]);
    setSelectedMessageId(newMsg.id);
    showToast("تم إرسال المراسلة الرسمية وتوثيقها في السجل بنجاح!");
    setRequestSubject("");
    setRequestBody("");
  };

  const handleSendReply = () => {
    if (!replyText.trim()) return;
    showToast("تم إرسال ردك الرسمي على الخطاب وتوثيقه في السجل!");
    setReplyText("");
    setShowReplyModal(false);
  };

  const handleDeleteMessage = (id: string) => {
    if (window.confirm("هل أنت متأكد من حذف هذه المراسلة؟")) {
      setMessages(prev => prev.filter(m => m.id !== id));
      if (selectedMessageId === id) {
        setSelectedMessageId("");
      }
      showToast("تم حذف المراسلة من الصندوق.");
    }
  };

  return (
    <div className="space-y-6 text-right" dir="rtl">
      
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-2xl bg-[#2D0C4E] text-white text-xs sm:text-sm font-bold shadow-2xl flex items-center gap-2 border border-[#F6CF57] animate-in fade-in slide-in-from-top-3">
          <CheckCircle2 className="w-4 h-4 text-[#F6CF57]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 1. Header with Counters and New Message Button */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-purple-100 shadow-sm flex flex-col md:flex-row md:items-center md:justify-between gap-5">
        <div>
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className="px-3 py-1 rounded-full bg-purple-100 text-[#2D0C4E] text-xs font-black">
              صندوق المراسلات الأكاديمية
            </span>
            <span className="px-3 py-1 rounded-full bg-rose-100 text-rose-800 text-xs font-black">
              {unreadCount} غير مقروءة
            </span>
            <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-black">
              نظام التشفير الإداري الموثق
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-black text-[#2D0C4E]">
            المراسلات البيداغوجية والإدارية
          </h2>
          <p className="text-xs sm:text-sm text-[#705886] font-medium mt-1">
            قنوات التنسيق مع الإدارة المركزية، مداولات الامتحانات والقرارات البيداغوجية العاجلة
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={() => {
              const el = document.getElementById("quick-message-form");
              el?.scrollIntoView({ behavior: "smooth" });
            }}
            className="px-4 py-2.5 rounded-full bg-[#F6CF57] hover:bg-[#e4be42] text-[#2D0C4E] text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer shadow-md active:scale-95"
          >
            <Send className="w-3.5 h-3.5" />
            <span>كتابة مراسلة جديدة</span>
          </button>
        </div>
      </div>

      {/* 2. Main Three-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* العمود الأيمن (5 أعمدة): المراسلة الرسمية الموثقة (Message Viewer) */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-6 sm:p-7 border border-purple-100 shadow-sm space-y-5 flex flex-col justify-between">
          {!selectedMessage ? (
            <div className="py-20 text-center space-y-3">
              <Inbox className="w-12 h-12 text-purple-300 mx-auto" />
              <h4 className="font-bold text-sm text-[#2D0C4E]">صندوق البريد فارغ حالياً (0 مراسلات)</h4>
              <p className="text-xs text-gray-500 max-w-xs mx-auto">
                لا توجد مراسلات واردة بعد. يمكنك إرسال طلب جديد للإدارة من خلال النموذج المقابل.
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-4">
                
                {/* Header of message */}
                <div className="pb-4 border-b border-purple-100 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="px-3 py-1 rounded-full bg-[#2D0C4E] text-[#F6CF57] font-mono text-[11px] font-black tracking-wider">
                      رقم القيد: {selectedMessage.refNumber}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-purple-100 text-[#2D0C4E] text-[10px] font-bold">
                      مستوى السرية: رسمي - تدريس
                    </span>
                  </div>

                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-[#2D0C4E] text-[#F6CF57] font-black text-sm flex items-center justify-center shadow-md">
                        {selectedMessage.senderAvatar}
                      </div>
                      <div>
                        <h3 className="font-black text-sm sm:text-base text-[#2D0C4E]">
                          {selectedMessage.senderName}
                        </h3>
                        <p className="text-[11px] text-gray-500 font-medium">
                          {selectedMessage.senderRole}
                        </p>
                      </div>
                    </div>
                    <span className="text-[11px] font-mono text-gray-400 font-bold whitespace-nowrap">
                      {selectedMessage.date}
                    </span>
                  </div>

                  <h4 className="font-black text-sm text-gray-900 pt-1 leading-snug">
                    {selectedMessage.subject}
                  </h4>
                </div>

                {/* Body */}
                <div className="bg-[#FAF5FC] rounded-2xl p-4 sm:p-5 border border-purple-100 text-xs sm:text-sm text-gray-800 leading-relaxed font-medium whitespace-pre-line">
                  {selectedMessage.fullBody}
                </div>

                {/* Attachments */}
                {selectedMessage.attachments && selectedMessage.attachments.length > 0 && (
                  <div className="space-y-2 pt-1">
                    <span className="text-xs font-black text-gray-700 block">
                      المرفقات الرسمية المعتمدة ({selectedMessage.attachments.length}):
                    </span>
                    <div className="grid grid-cols-1 gap-2">
                      {selectedMessage.attachments.map((att, idx) => (
                        <div
                          key={idx}
                          className="p-3 rounded-2xl bg-white border border-purple-200 flex items-center justify-between hover:bg-purple-50 transition-colors shadow-2xs"
                        >
                          <div className="flex items-center gap-2">
                            <FileText className="w-4 h-4 text-purple-600" />
                            <div>
                              <span className="font-black text-xs text-[#2D0C4E] block">
                                {att.name}
                              </span>
                              <span className="text-[10px] text-gray-400 font-mono">
                                {att.size}
                              </span>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => showToast(`تم تنزيل المرفق: ${att.name}`)}
                            className="p-1.5 rounded-lg text-purple-700 hover:bg-purple-100 transition-colors cursor-pointer"
                            title="تحميل الملف"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-purple-100 flex items-center justify-between gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => setShowReplyModal(true)}
                  className="px-5 py-2.5 rounded-full bg-[#2D0C4E] hover:bg-[#431475] text-white text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer shadow-md active:scale-95"
                >
                  <CornerUpRight className="w-3.5 h-3.5 text-[#F6CF57]" />
                  <span>الرد على الخطاب</span>
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleDeleteMessage(selectedMessage.id)}
                    className="p-2 rounded-full text-gray-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                    title="حذف المراسلة"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => showToast("تمت أرشفة المراسلة في السجل الأكاديمي.")}
                    className="p-2 rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
                    title="أرشفة"
                  >
                    <Archive className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </>
          )}

        </div>

        {/* العمود الأوسط (3 أعمدة): الوارد البيداغوجي (Inbox List) */}
        <div className="lg:col-span-3 bg-white rounded-3xl p-5 border border-purple-100 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-purple-100">
            <div className="flex items-center gap-2">
              <Inbox className="w-4 h-4 text-[#2D0C4E]" />
              <h3 className="font-black text-sm text-[#2D0C4E]">
                الوارد البيداغوجي
              </h3>
            </div>
            <span className="text-[11px] font-bold text-gray-400 font-mono">
              ({messages.length}) مراسلات
            </span>
          </div>

          {messages.length === 0 ? (
            <div className="py-12 text-center text-xs text-gray-400 font-bold">
              لا توجد مراسلات واردة (0)
            </div>
          ) : (
            <div className="space-y-2.5">
              {messages.map((item) => {
                const isSelected = selectedMessageId === item.id;
                return (
                  <div
                    key={item.id}
                    onClick={() => setSelectedMessageId(item.id)}
                    className={`p-3.5 rounded-2xl border transition-all cursor-pointer relative ${
                      isSelected
                        ? "bg-[#2D0C4E] text-white border-[#2D0C4E] shadow-md"
                        : "bg-gray-50/70 border-gray-100 hover:bg-purple-50/50 hover:border-purple-200 text-gray-800"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-black text-xs block">
                        {item.senderName}
                      </span>
                      <span className={`text-[10px] font-mono font-bold ${isSelected ? "text-purple-200" : "text-gray-400"}`}>
                        {item.date.split("•")[0]}
                      </span>
                    </div>

                    <h5 className={`font-bold text-[11px] line-clamp-1 mb-1 ${isSelected ? "text-[#F6CF57]" : "text-[#2D0C4E]"}`}>
                      {item.subject}
                    </h5>

                    <p className={`text-[10px] line-clamp-2 leading-relaxed ${isSelected ? "text-purple-200" : "text-gray-500"}`}>
                      {item.snippet}
                    </p>

                    {item.isUnread && (
                      <span className="absolute top-2 left-2 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white" />
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* العمود الأيسر (4 أعمدة): نموذج الإرسال السريع */}
        <div className="lg:col-span-4 space-y-6" id="quick-message-form">
          
          {/* Form Card: طلب ومراسلة سريعة للإدارة */}
          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-purple-100 shadow-sm space-y-4">
            <div className="flex items-center gap-2.5 pb-3 border-b border-purple-100">
              <Send className="w-4 h-4 text-[#2D0C4E]" />
              <h3 className="font-black text-sm text-[#2D0C4E]">
                طلب ومراسلة سريعة للإدارة
              </h3>
            </div>

            <form onSubmit={handleSendQuickRequest} className="space-y-3 text-xs">
              
              <div>
                <label className="font-bold text-gray-700 block mb-1">
                  نوع الإشعار أو الطلب:
                </label>
                <select
                  value={requestType}
                  onChange={(e) => setRequestType(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 font-bold text-gray-800 text-right text-xs"
                >
                  <option value="طلب دعم بيداغوجي">طلب دعم بيداغوجي أو استثنائي</option>
                  <option value="إرسال تقرير">إرسال تقرير مداولات دورية</option>
                  <option value="طلب حجز قاعة">طلب حجز قاعة إضافية أو ورشة</option>
                  <option value="تبرير تأخير">إشعار مسبق بتأخير أو تعويض حصة</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">
                  درجة الأهمية:
                </label>
                <select
                  value={requestPriority}
                  onChange={(e) => setRequestPriority(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 font-bold text-gray-800 text-right text-xs"
                >
                  <option value="عاجل - البت خلال 24 ساعة">عاجل • البت خلال 24 ساعة</option>
                  <option value="عادي - سياق المداولات">عادي • سياق المداولات الأسبوعية</option>
                  <option value="أمر طارئ - يوم الحصة">طارئ جداً • يوم الحصة</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">
                  عنوان الموضوع: *
                </label>
                <input
                  type="text"
                  required
                  value={requestSubject}
                  onChange={(e) => setRequestSubject(e.target.value)}
                  placeholder="مثال: إدخال درجات الفوج أو استبدال قاعة..."
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 text-right text-xs"
                />
              </div>

              <div>
                <label className="font-bold text-gray-700 block mb-1">
                  نص الطلب أو البيان: *
                </label>
                <textarea
                  rows={3}
                  required
                  value={requestBody}
                  onChange={(e) => setRequestBody(e.target.value)}
                  placeholder="اكتب التفاصيل والمبررات بوضوح..."
                  className="w-full p-2.5 rounded-xl border border-gray-200 bg-gray-50 text-right text-xs leading-relaxed"
                />
              </div>

              <label className="flex items-center gap-2 cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={isUrgentCheckbox}
                  onChange={(e) => setIsUrgentCheckbox(e.target.checked)}
                  className="rounded text-[#2D0C4E] focus:ring-[#2D0C4E]"
                />
                <span className="text-[11px] font-bold text-gray-600">
                  تصنيف الطلب كعاجل وطارئ للإدارة
                </span>
              </label>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#2D0C4E] hover:bg-[#431475] text-white text-xs font-black shadow-md transition-all cursor-pointer text-center"
              >
                إرسال الطلب للإدارة فوراً
              </button>
            </form>
          </div>

          {/* Card: المواعيد المفصلية القادمة */}
          <div className="bg-white rounded-3xl p-5 border border-purple-100 shadow-sm space-y-3 text-xs">
            <div className="flex items-center gap-2 pb-2 border-b border-purple-100">
              <Calendar className="w-4 h-4 text-[#8957BD]" />
              <h4 className="font-black text-xs text-[#2D0C4E]">
                المواعيد المفصلية القادمة
              </h4>
            </div>

            <div className="space-y-2.5">
              <div className="p-2.5 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-between">
                <div>
                  <span className="font-black text-gray-800 block">إغلاق دورة المراسلات السداسية</span>
                  <span className="text-[10px] text-gray-400">آخر أجل لتعديل العلامات</span>
                </div>
                <span className="px-2 py-0.5 rounded-lg bg-amber-100 text-amber-800 font-mono font-bold text-[10px]">
                  قيد التحديد
                </span>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* Reply Modal */}
      {showReplyModal && selectedMessage && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl border border-purple-200 animate-in fade-in zoom-in-95 text-right">
            
            <div className="flex items-center justify-between pb-4 border-b border-purple-100 mb-4">
              <div className="flex items-center gap-2">
                <CornerUpRight className="w-5 h-5 text-[#2D0C4E]" />
                <div>
                  <h3 className="font-black text-base text-[#2D0C4E]">
                    الرد الرسمي على الخطاب: {selectedMessage.refNumber}
                  </h3>
                  <p className="text-xs text-gray-500">
                    إلى: {selectedMessage.senderName} ({selectedMessage.senderRole})
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowReplyModal(false)}
                className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <textarea
              rows={5}
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="اكتب ردك الأكاديمي الرسمي هنا..."
              className="w-full p-3 rounded-2xl border border-gray-200 bg-gray-50 text-xs font-medium text-right leading-relaxed mb-4 focus:ring-2 focus:ring-[#2D0C4E]"
            />

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setShowReplyModal(false)}
                className="px-4 py-2 rounded-full bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold"
              >
                إلغاء
              </button>
              <button
                type="button"
                onClick={handleSendReply}
                className="px-5 py-2 rounded-full bg-[#2D0C4E] hover:bg-[#431475] text-white text-xs font-black shadow-md"
              >
                إرسال الرد الرسمي
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
