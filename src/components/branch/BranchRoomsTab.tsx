"use client";

import React, { useState, useEffect, useCallback } from "react";
import { 
  DoorOpen, 
  Plus, 
  Search, 
  CheckCircle2, 
  Users, 
  Edit3, 
  Trash2, 
  Layers, 
  Tv, 
  ShieldAlert, 
  X, 
  Save, 
  Building2,
  Sparkles,
  Check
} from "lucide-react";
import { useBranchContext } from "@/lib/useBranchContext";
import { getAuthHeaders } from "@/lib/security";

export interface BranchRoom {
  id: number;
  branch_id: number;
  name: string;
  capacity: number;
  room_code: string;
  floor: string;
  equipment: string;
  created_at?: string;
}

export const BranchRoomsTab: React.FC = () => {
  const { branch, branchId, isDirector, isSupervisor, roleLabel } = useBranchContext();
  const [rooms, setRooms] = useState<BranchRoom[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Modals state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<BranchRoom | null>(null);

  // Add Form State
  const [newName, setNewName] = useState("");
  const [newCapacity, setNewCapacity] = useState<number>(18);
  const [newRoomCode, setNewRoomCode] = useState("");
  const [newFloor, setNewFloor] = useState("الطابق الأرضي");
  const [newEquipment, setNewEquipment] = useState("مجهزة بشاشة تفاعلية ذكية ومكيف هواء");

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const fetchRooms = useCallback(async () => {
    if (!branchId) return;
    try {
      setLoading(true);
      const res = await fetch(`/api/v1/branch-portal/rooms?branch_id=${branchId}`, {
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        const data = await res.json();
        setRooms(data);
      }
    } catch {
      showToast("تعذر تحميل قاعات الفرع من الخادم.");
    } finally {
      setLoading(false);
    }
  }, [branchId]);

  useEffect(() => {
    fetchRooms();
  }, [fetchRooms]);

  const handleCreateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;

    try {
      const res = await fetch("/api/v1/branch-portal/rooms", {
        method: "POST",
        headers: getAuthHeaders(true),
        body: JSON.stringify({
          branch_id: branchId,
          name: newName.trim(),
          capacity: Number(newCapacity) || 16,
          room_code: newRoomCode.trim() || undefined,
          floor: newFloor.trim(),
          equipment: newEquipment.trim(),
        }),
      });

      if (res.ok) {
        showToast(`تمت إضافة القاعة "${newName}" بنجاح وتثبيتها في داتابايز الفرع! 🏢`);
        setIsAddModalOpen(false);
        setNewName("");
        setNewCapacity(18);
        setNewRoomCode("");
        fetchRooms();
      } else {
        const err = await res.json().catch(() => null);
        showToast(err?.detail || "تعذر إضافة القاعة.");
      }
    } catch {
      showToast("خطأ في الاتصال بالخادم لحفظ القاعة.");
    }
  };

  const handleUpdateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRoom) return;

    try {
      const res = await fetch(`/api/v1/branch-portal/rooms/${editingRoom.id}`, {
        method: "PUT",
        headers: getAuthHeaders(true),
        body: JSON.stringify({
          name: editingRoom.name.trim(),
          capacity: Number(editingRoom.capacity) || 16,
          room_code: editingRoom.room_code?.trim(),
          floor: editingRoom.floor?.trim(),
          equipment: editingRoom.equipment?.trim(),
        }),
      });

      if (res.ok) {
        showToast(`تم تحديث بيانات القاعة "${editingRoom.name}" في قاعدة البيانات!`);
        setEditingRoom(null);
        fetchRooms();
      } else {
        showToast("تعذر تحديث بيانات القاعة.");
      }
    } catch {
      showToast("خطأ في الاتصال بالخادم.");
    }
  };

  const handleDeleteRoom = async (roomId: number, roomName: string) => {
    if (!isDirector) {
      alert("عذراً، حذف القاعات الدراسية صلاحية حصرية لمدير الفرع العام (المشرف الإداري لديه حق المعاينة فقط).");
      return;
    }

    if (!confirm(`هل أنت متأكد من حذف وأرشفة القاعة "${roomName}" من فرع ${branch?.name}؟`)) return;

    try {
      const res = await fetch(`/api/v1/branch-portal/rooms/${roomId}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        showToast(`تم حذف وأرشفة القاعة "${roomName}" بنجاح.`);
        fetchRooms();
      } else {
        showToast("تعذر حذف القاعة.");
      }
    } catch {
      showToast("خطأ في الاتصال بالخادم.");
    }
  };

  const filteredRooms = rooms.filter((r) =>
    r.name.toLowerCase().includes(searchQuery.toLowerCase().trim()) ||
    (r.room_code && r.room_code.toLowerCase().includes(searchQuery.toLowerCase().trim())) ||
    (r.equipment && r.equipment.includes(searchQuery.trim()))
  );

  const totalCapacity = rooms.reduce((acc, r) => acc + (r.capacity || 0), 0);

  return (
    <div className="space-y-6">
      
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 px-6 py-3.5 rounded-2xl bg-[#2D0C4E] text-white text-xs sm:text-sm font-bold shadow-2xl flex items-center gap-2.5 border border-[#F6CF57] animate-in fade-in slide-in-from-top-4">
          <CheckCircle2 className="w-5 h-5 text-[#F6CF57]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 1. Header Banner */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-purple-100 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <span className="px-3 py-1 rounded-full bg-purple-100 text-[#2D0C4E] text-xs font-black flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-purple-700" />
              <span>{branch?.name || "فرع المعهد المعتمد"}</span>
            </span>
            <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-bold">
              مربوط حصرياً بقاعدة بيانات هذا الفرع
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-[11px] font-black">
              {roleLabel}
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-black text-[#2D0C4E]">
            إدارة وتوزيع القاعات الدراسية والمخابر (Classrooms & Labs)
          </h2>
          <p className="text-xs sm:text-sm text-gray-500 font-medium mt-1">
            إضافة، تعديل وتخصيص قاعات التدريس والمخابر الصوتية الخاصة بهذا الفرع فقط دون أي تداخل مع باقي الفروع.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setNewName("");
            setNewCapacity(18);
            setNewRoomCode(`RM-0${rooms.length + 1}`);
            setIsAddModalOpen(true);
          }}
          className="px-5 py-2.5 rounded-xl bg-[#2D0C4E] hover:bg-[#3e1269] text-[#F6CF57] font-black text-xs shadow-md cursor-pointer flex items-center gap-2 self-start sm:self-auto transition-all"
        >
          <Plus className="w-4 h-4 text-[#F6CF57]" />
          <span>إضافة قاعة جديدة للفرع +</span>
        </button>
      </div>

      {/* 2. Top Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-3xl p-5 border border-purple-100 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] text-gray-500 font-bold block mb-1">إجمالي قاعات الفرع</span>
            <span className="text-2xl font-black text-[#2D0C4E] font-mono">{rooms.length} قاعة</span>
            <span className="text-[10px] text-purple-700 font-bold block mt-0.5">جاهزة لاستقبال الأفواج</span>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-purple-50 text-[#2D0C4E] flex items-center justify-center">
            <DoorOpen className="w-5 h-5 text-purple-700" />
          </div>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-purple-100 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] text-gray-500 font-bold block mb-1">الطاقة الاستيعابية الإجمالية</span>
            <span className="text-2xl font-black text-emerald-700 font-mono">{totalCapacity} مقعد</span>
            <span className="text-[10px] text-emerald-600 font-bold block mt-0.5">سعة المقاعد بالقاعات</span>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
            <Users className="w-5 h-5 text-emerald-600" />
          </div>
        </div>

        <div className="bg-white rounded-3xl p-5 border border-purple-100 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[11px] text-gray-500 font-bold block mb-1">المستوى التقني والتجهيز</span>
            <span className="text-sm font-black text-[#2D0C4E] block mt-1">100% مكيفة ومجهزة</span>
            <span className="text-[10px] text-purple-600 font-bold block mt-0.5">شاشات ذكية ومخابر لغات</span>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-amber-50 text-amber-900 flex items-center justify-center">
            <Tv className="w-5 h-5 text-amber-700" />
          </div>
        </div>
      </div>

      {/* 3. Search and Actions Bar */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-purple-100 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-gray-400 absolute top-1/2 right-3 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="بحث عن قاعة بالاسم أو الرمز أو التجهيز..."
            className="w-full pl-3 pr-9 py-2.5 rounded-xl bg-gray-50/70 border border-gray-200 text-xs font-medium outline-none focus:ring-2 focus:ring-[#2D0C4E]"
          />
        </div>

        <div className="flex items-center gap-2 text-xs font-bold text-gray-500 self-end sm:self-auto">
          <span>عدد القاعات المطابقة:</span>
          <span className="font-mono text-[#2D0C4E] font-black">{filteredRooms.length}</span>
        </div>
      </div>

      {/* 4. Rooms Cards Grid */}
      {loading ? (
        <div className="p-12 text-center text-sm font-bold text-purple-900 bg-white rounded-3xl border border-purple-100">
          جاري تحميل قاعات فرع {branch?.name}...
        </div>
      ) : filteredRooms.length === 0 ? (
        <div className="bg-white rounded-3xl p-10 text-center border border-purple-100 space-y-3">
          <DoorOpen className="w-12 h-12 text-gray-300 mx-auto" />
          <h4 className="font-black text-[#2D0C4E] text-base">لا توجد قاعات مطابقة للبحث</h4>
          <p className="text-xs text-gray-500 max-w-sm mx-auto">
            يمكنك إضافة قاعة جديدة وتثبيتها في داتابايز هذا الفرع بنقرة زر.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-5">
          {filteredRooms.map((room) => (
            <div
              key={room.id}
              className="bg-white rounded-3xl p-6 border border-purple-100 shadow-sm hover:border-purple-300 transition-all flex flex-col justify-between space-y-4"
            >
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-purple-50">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-2xl bg-purple-100 text-[#2D0C4E] flex items-center justify-center font-black text-sm">
                      <DoorOpen className="w-5 h-5 text-purple-800" />
                    </div>
                    <div>
                      <h3 className="font-black text-[#2D0C4E] text-base">{room.name}</h3>
                      <div className="text-[11px] font-mono text-gray-400 font-bold">
                        كود: {room.room_code || `RM-${room.id}`}
                      </div>
                    </div>
                  </div>

                  <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-black flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span>جاهزة للاستغلال</span>
                  </span>
                </div>

                <div className="pt-3.5 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-500 font-bold">الطاقة الاستيعابية:</span>
                    <span className="font-mono font-black text-[#2D0C4E] text-sm bg-purple-50 px-2.5 py-0.5 rounded-lg border border-purple-100">
                      {room.capacity} مقعد
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-gray-500 font-bold">الموقع في المبنى:</span>
                    <span className="font-bold text-purple-900">{room.floor || "الطابق الأرضي"}</span>
                  </div>

                  <div className="bg-[#FAF5FC] p-3 rounded-2xl border border-purple-50 mt-2">
                    <span className="text-[11px] font-black text-[#2D0C4E] block mb-1">
                      🛠️ التجهيزات والوسائل:
                    </span>
                    <p className="text-[11px] text-gray-600 font-medium leading-relaxed">
                      {room.equipment || "مجهزة بمكيف هواء ومكتب أستاذ وشاشة عرض."}
                    </p>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-purple-50 flex items-center justify-between text-xs">
                <span className="text-[10px] text-gray-400 font-mono">
                  فرع #{room.branch_id} • {branch?.city || "الجزائر"}
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingRoom(room)}
                    className="px-3.5 py-1.5 rounded-xl bg-purple-100 hover:bg-purple-200 text-[#2D0C4E] font-bold text-xs flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>تعديل</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteRoom(room.id, room.name)}
                    disabled={!isDirector}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors ${
                      isDirector
                        ? "bg-rose-100 hover:bg-rose-200 text-rose-900"
                        : "bg-gray-100 text-gray-400 cursor-not-allowed"
                    }`}
                    title={!isDirector ? "حذف القاعات محجوز لمدير الفرع فقط" : "حذف القاعة"}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>حذف</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 5. Modal: Add New Room */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-purple-100 space-y-4 animate-in fade-in">
            <div className="flex items-center justify-between pb-3 border-b border-purple-100">
              <h4 className="text-base font-black text-[#2D0C4E] flex items-center gap-2">
                <DoorOpen className="w-5 h-5 text-purple-700" />
                <span>إضافة قاعة دراسية جديدة • {branch?.name}</span>
              </h4>
              <button onClick={() => setIsAddModalOpen(false)} className="text-gray-400 hover:text-gray-700 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateRoom} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-black text-gray-700 mb-1">اسم القاعة أو التسمية:</label>
                <input
                  type="text"
                  required
                  placeholder="مثال: قاعة 5 (ابن بطوطة) أو مخبر اللغات 1"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white font-bold outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-black text-gray-700 mb-1">رمز القاعة (Code):</label>
                  <input
                    type="text"
                    placeholder="مثال: RM-05"
                    value={newRoomCode}
                    onChange={(e) => setNewRoomCode(e.target.value.toUpperCase())}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white font-mono font-bold outline-none uppercase"
                  />
                </div>

                <div>
                  <label className="block font-black text-gray-700 mb-1">السعة (المقاعد):</label>
                  <input
                    type="number"
                    min={4}
                    max={60}
                    required
                    value={newCapacity}
                    onChange={(e) => setNewCapacity(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white font-mono font-bold outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-black text-gray-700 mb-1">الموقع / الطابق:</label>
                <select
                  value={newFloor}
                  onChange={(e) => setNewFloor(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white font-bold outline-none"
                >
                  <option value="الطابق الأرضي">الطابق الأرضي (RDC)</option>
                  <option value="الطابق الأول">الطابق الأول (1er Étage)</option>
                  <option value="الطابق الثاني">الطابق الثاني (2ème Étage)</option>
                  <option value="الطابق الثالث">الطابق الثالث (3ème Étage)</option>
                </select>
              </div>

              <div>
                <label className="block font-black text-gray-700 mb-1">التجهيزات المتوفرة في القاعة:</label>
                <textarea
                  rows={2}
                  value={newEquipment}
                  onChange={(e) => setNewEquipment(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-purple-200 bg-white font-medium outline-none"
                  placeholder="مجهزة بشاشة تلفزيون ذكية، مكيف هواء، مخبر صوتيات..."
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#2D0C4E] hover:bg-[#3e1269] text-[#F6CF57] font-black shadow-md cursor-pointer flex items-center gap-1.5"
                >
                  <DoorOpen className="w-4 h-4 text-[#F6CF57]" />
                  <span>تثبيت وإضافة القاعة</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 6. Modal: Edit Room */}
      {editingRoom && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-7 shadow-2xl border border-purple-100 space-y-4 animate-in fade-in">
            <div className="flex items-center justify-between pb-3 border-b border-purple-100">
              <h4 className="text-base font-black text-[#2D0C4E] flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-purple-700" />
                <span>تعديل بيانات القاعة • {editingRoom.name}</span>
              </h4>
              <button onClick={() => setEditingRoom(null)} className="text-gray-400 hover:text-gray-700 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateRoom} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-black text-gray-700 mb-1">اسم القاعة:</label>
                <input
                  type="text"
                  required
                  value={editingRoom.name}
                  onChange={(e) => setEditingRoom({ ...editingRoom, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white font-bold outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-black text-gray-700 mb-1">رمز القاعة:</label>
                  <input
                    type="text"
                    value={editingRoom.room_code || ""}
                    onChange={(e) => setEditingRoom({ ...editingRoom, room_code: e.target.value.toUpperCase() })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white font-mono font-bold outline-none uppercase"
                  />
                </div>

                <div>
                  <label className="block font-black text-gray-700 mb-1">السعة (المقاعد):</label>
                  <input
                    type="number"
                    min={4}
                    max={80}
                    required
                    value={editingRoom.capacity}
                    onChange={(e) => setEditingRoom({ ...editingRoom, capacity: Number(e.target.value) })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white font-mono font-bold outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-black text-gray-700 mb-1">الموقع / الطابق:</label>
                <input
                  type="text"
                  value={editingRoom.floor || "الطابق الأرضي"}
                  onChange={(e) => setEditingRoom({ ...editingRoom, floor: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-purple-200 bg-white font-bold outline-none"
                />
              </div>

              <div>
                <label className="block font-black text-gray-700 mb-1">التجهيزات والوسائل:</label>
                <textarea
                  rows={2}
                  value={editingRoom.equipment || ""}
                  onChange={(e) => setEditingRoom({ ...editingRoom, equipment: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-purple-200 bg-white font-medium outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingRoom(null)}
                  className="px-4 py-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold cursor-pointer"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#2D0C4E] hover:bg-[#3e1269] text-[#F6CF57] font-black shadow-md cursor-pointer flex items-center gap-1.5"
                >
                  <Save className="w-4 h-4 text-[#F6CF57]" />
                  <span>تحديث وحفظ التعديلات</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
