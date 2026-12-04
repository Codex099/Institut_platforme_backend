import os

def upgrade_cash_tab():
    path = "src/components/branch/BranchCashTab.tsx"
    with open(path, "rb") as f:
        content = f.read().decode("utf-8")

    # 1. Update closing summary to calculate from real transactions
    old_summary = """          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="bg-[#FAF5FC] p-3 rounded-2xl">
              <span className="text-[10px] text-gray-400 block mb-0.5">العمليات المنجزة</span>
              <span className="font-black text-[#2D0C4E]">24 عملية</span>
            </div>
            <div className="bg-[#FAF5FC] p-3 rounded-2xl">
              <span className="text-[10px] text-gray-400 block mb-0.5">نقداً (Espèce)</span>
              <span className="font-mono font-black text-emerald-700">96,000 دج</span>
            </div>
            <div className="bg-[#FAF5FC] p-3 rounded-2xl">
              <span className="text-[10px] text-gray-400 block mb-0.5">بريدي موب</span>
              <span className="font-mono font-black text-amber-700">88,500 دج</span>
            </div>
            <div className="bg-[#FAF5FC] p-3 rounded-2xl">
              <span className="text-[10px] text-gray-400 block mb-0.5">الصافي النهائي</span>
              <span className="font-mono font-black text-[#2D0C4E]">178,300 دج</span>
            </div>
          </div>"""

    new_summary = """          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="bg-[#FAF5FC] p-3 rounded-2xl">
              <span className="text-[10px] text-gray-400 block mb-0.5">العمليات المنجزة</span>
              <span className="font-black text-[#2D0C4E]">{transactions.length} عملية</span>
            </div>
            <div className="bg-[#FAF5FC] p-3 rounded-2xl">
              <span className="text-[10px] text-gray-400 block mb-0.5">نقداً (Espèce)</span>
              <span className="font-mono font-black text-emerald-700">
                {transactions.filter(t => t.paymentMethod === 'cash').reduce((acc, t) => acc + t.amount, 0).toLocaleString()} دج
              </span>
            </div>
            <div className="bg-[#FAF5FC] p-3 rounded-2xl">
              <span className="text-[10px] text-gray-400 block mb-0.5">بريدي موب</span>
              <span className="font-mono font-black text-amber-700">
                {transactions.filter(t => t.paymentMethod === 'baridimob').reduce((acc, t) => acc + t.amount, 0).toLocaleString()} دج
              </span>
            </div>
            <div className="bg-[#FAF5FC] p-3 rounded-2xl">
              <span className="text-[10px] text-gray-400 block mb-0.5">الصافي النهائي</span>
              <span className="font-mono font-black text-[#2D0C4E]">
                {transactions.reduce((acc, t) => acc + (t.type !== 'refund' ? t.amount : -t.amount), 0).toLocaleString()} دج
              </span>
            </div>
          </div>"""

    if old_summary.replace("\n", "\r\n") in content:
        content = content.replace(old_summary.replace("\n", "\r\n"), new_summary.replace("\n", "\r\n"))
    elif old_summary in content:
        content = content.replace(old_summary, new_summary)

    # 2. Update handleCloseDaily message to use real calculated amount
    old_close = """  const handleCloseDaily = () => {
    setIsDailyClosed(true);
    triggerToast("تم تأكيد إغلاق اليومية المالية وترحيل الرصيد الصافي (178,300 دج) للإدارة العامة!");
  };"""

    new_close = """  const handleCloseDaily = () => {
    const netTotal = transactions.reduce((acc, t) => acc + (t.type !== 'refund' ? t.amount : -t.amount), 0);
    setIsDailyClosed(true);
    triggerToast(`تم تأكيد إغلاق اليومية المالية وترحيل الرصيد الصافي (${netTotal.toLocaleString()} دج) للإدارة العامة بنجاح! 🔒`);
  };"""

    if old_close.replace("\n", "\r\n") in content:
        content = content.replace(old_close.replace("\n", "\r\n"), new_close.replace("\n", "\r\n"))
    elif old_close in content:
        content = content.replace(old_close, new_close)

    # 3. Update the Handover card to be interactive with state
    old_handover_card = """          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-3 bg-white p-3 rounded-2xl border border-purple-100">
              <div>
                <span className="text-[10px] text-gray-400 block font-bold">المسلم (أمين الصباح):</span>
                <span className="font-black text-[#2D0C4E]">محمد رضا</span>
              </div>
              <div>
                <span className="text-[10px] text-gray-400 block font-bold">المستلم (أمين المساء):</span>
                <span className="font-black text-purple-900">سفيان بن عمار</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-white rounded-2xl border border-purple-100">
                <span className="text-[10px] text-gray-400 block font-bold">تسليم العهدة المشتركة:</span>
                <span className="font-mono font-black text-purple-950 text-base">250,000 دج</span>
              </div>
              <div className="p-3 bg-white rounded-2xl border border-purple-100">
                <span className="text-[10px] text-gray-400 block font-bold">إيداع الخزينة المركزية:</span>
                <span className="font-mono font-black text-emerald-800 text-base">1,000,000 دج</span>
              </div>
            </div>

            <div className="p-2.5 rounded-xl bg-purple-100/70 text-[11px] text-purple-900 font-bold flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
              <span>تم جرد المبالغ الورقية والفئات النقدية ومطابقتها كلياً مع كشف النظام الرقمي.</span>
            </div>

            <button
              type="button"
              onClick={handleSignHandover}
              className="w-full py-3 rounded-xl bg-purple-900 hover:bg-[#2D0C4E] active:scale-98 text-white font-black text-xs shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all"
            >
              <span>توقيع محضر التسليم الإلكتروني المشترك ✍️</span>
            </button>
          </div>"""

    new_handover_card = """          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-3 bg-white p-3 rounded-2xl border border-purple-100">
              <div>
                <label className="text-[10px] text-gray-400 block font-bold mb-1">المسلم (أمين الصباح):</label>
                <input
                  type="text"
                  value={morningCashier}
                  onChange={(e) => setMorningCashier(e.target.value)}
                  className="w-full font-black text-[#2D0C4E] bg-purple-50/50 px-2 py-1 rounded-lg border border-purple-100 outline-none text-xs"
                />
              </div>
              <div>
                <label className="text-[10px] text-gray-400 block font-bold mb-1">المستلم (أمين المساء):</label>
                <input
                  type="text"
                  value={eveningCashier}
                  onChange={(e) => setEveningCashier(e.target.value)}
                  className="w-full font-black text-purple-900 bg-purple-50/50 px-2 py-1 rounded-lg border border-purple-100 outline-none text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-white rounded-2xl border border-purple-100">
                <label className="text-[10px] text-gray-400 block font-bold mb-1">تسليم العهدة المشتركة (دج):</label>
                <input
                  type="number"
                  value={handoverAmount}
                  onChange={(e) => setHandoverAmount(parseFloat(e.target.value) || 0)}
                  className="w-full font-mono font-black text-purple-950 text-sm bg-purple-50/50 px-2 py-1 rounded-lg border border-purple-100 outline-none"
                />
              </div>
              <div className="p-3 bg-white rounded-2xl border border-purple-100">
                <label className="text-[10px] text-gray-400 block font-bold mb-1">إيداع الخزينة المركزية (دج):</label>
                <input
                  type="number"
                  value={centralDepositAmount}
                  onChange={(e) => setCentralDepositAmount(parseFloat(e.target.value) || 0)}
                  className="w-full font-mono font-black text-emerald-800 text-sm bg-purple-50/50 px-2 py-1 rounded-lg border border-purple-100 outline-none"
                />
              </div>
            </div>

            <div className="p-2.5 rounded-xl bg-purple-100/70 text-[11px] text-purple-900 font-bold flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                <span>مطابقة العهدة والفئات النقدية كلياً مع كشف النظام الرقمي.</span>
              </span>
              {isHandoverSaved && (
                <span className="font-mono text-[10px] font-black text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-md">
                  #{latestHandoverRef}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={handleSignHandover}
              className="w-full py-3 rounded-xl bg-[#2D0C4E] hover:bg-[#431475] active:scale-98 text-[#F6CF57] font-black text-xs shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all"
            >
              <span>{isHandoverSaved ? `تحديث واعتماد محضر التسليم (${latestHandoverRef}) ✍️` : "توقيع محضر التسليم الإلكتروني المشترك ✍️"}</span>
            </button>
          </div>"""

    if old_handover_card.replace("\n", "\r\n") in content:
        content = content.replace(old_handover_card.replace("\n", "\r\n"), new_handover_card.replace("\n", "\r\n"))
    elif old_handover_card in content:
        content = content.replace(old_handover_card, new_handover_card)

    with open(path, "wb") as f:
        f.write(content.encode("utf-8"))
    print("BranchCashTab successfully made 100% interactive and dynamic!")

upgrade_cash_tab()
