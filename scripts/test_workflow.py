import urllib.request
import json

base_url = "http://127.0.0.1:8000/api/v1"

def test_api():
    print("--- 1. Testing Cash Transactions List ---")
    req = urllib.request.Request(f"{base_url}/branch-portal/cash-transactions?branch_id=1")
    with urllib.request.urlopen(req) as resp:
        data = json.loads(resp.read().decode())
        print("Existing transactions count:", len(data))

    print("\n--- 2. Creating a Test Cash Transaction ---")
    post_data = json.dumps({
        "branch_id": 1,
        "student_name": "إلياس بوقرة",
        "course_title": "اللغة الإنجليزية - B2",
        "cashier_name": "محمد بلماهدي",
        "amount": 18500.0,
        "payment_method": "cash",
        "type": "new_enrollment",
        "status": "verified"
    }).encode("utf-8")
    
    req = urllib.request.Request(
        f"{base_url}/branch-portal/cash-transactions", 
        data=post_data, 
        headers={"Content-Type": "application/json"}
    )
    with urllib.request.urlopen(req) as resp:
        res = json.loads(resp.read().decode())
        print("Create response:", res)

    # Get the created tx
    req = urllib.request.Request(f"{base_url}/branch-portal/cash-transactions?branch_id=1")
    with urllib.request.urlopen(req) as resp:
        data = json.loads(resp.read().decode())
        print("Updated transactions count:", len(data))
        tx = data[0]
        tx_id = tx["id"]
        rec_num = tx["receiptNumber"]
        print(f"Created Tx ID: {tx_id}, Receipt: {rec_num}")

    print("\n--- 3. Updating Cash Transaction ---")
    put_data = json.dumps({
        "student_name": "إلياس بوقرة (معدل)",
        "amount": 20000.0
    }).encode("utf-8")
    req = urllib.request.Request(
        f"{base_url}/branch-portal/cash-transactions/{tx_id}", 
        data=put_data, 
        headers={"Content-Type": "application/json"},
        method="PUT"
    )
    with urllib.request.urlopen(req) as resp:
        res = json.loads(resp.read().decode())
        print("Update response:", res)

    print("\n--- 4. Creating Approval Request for Sensitive Deletion ---")
    appr_data = json.dumps({
        "action_type": "حذف حركة مالية وإلغاء وصل قبض",
        "branch_name": "الشلف - فرع الشطية",
        "requested_by": "MOHAMED BELMAHDI (مدير الفرع المعتمد)",
        "target_item": f"وصل {rec_num} - للطالب إلياس بوقرة (معدل) بمبلغ 20000 دج",
        "details": f"طريقة الدفع: نقداً - أمين الصندوق: محمد بلماهدي [TX_ID:{tx_id}]",
        "reason": "خطأ في تسجيل الحركة المالية وطلب الإلغاء",
        "target_entity_type": "cash_transaction",
        "target_entity_id": str(tx_id)
    }).encode("utf-8")
    req = urllib.request.Request(
        f"{base_url}/approvals", 
        data=appr_data, 
        headers={"Content-Type": "application/json"}
    )
    with urllib.request.urlopen(req) as resp:
        res = json.loads(resp.read().decode())
        print("Approval create response:", res)

    # Get approval ID
    req = urllib.request.Request(f"{base_url}/approvals")
    with urllib.request.urlopen(req) as resp:
        apprs = json.loads(resp.read().decode())
        latest_appr = apprs[0]
        appr_id = latest_appr["id"]
        print(f"Latest approval ID: {appr_id}, status: {latest_appr['status']}")

    print("\n--- 5. General Director (Big Boss) Approving the Request ---")
    review_data = json.dumps({
        "status": "approved",
        "review_note": "موافق ومعتمد من قبل المدير العام (Big Boss).",
        "reviewed_by": "المدير العام (Big Boss)"
    }).encode("utf-8")
    req = urllib.request.Request(
        f"{base_url}/approvals/{appr_id}/action", 
        data=review_data, 
        headers={"Content-Type": "application/json"},
        method="PUT"
    )
    with urllib.request.urlopen(req) as resp:
        res = json.loads(resp.read().decode())
        print("Review response:", res)

    print("\n--- 6. Verifying that the Transaction was ACTUALLY DELETED from the Database ---")
    req = urllib.request.Request(f"{base_url}/branch-portal/cash-transactions?branch_id=1")
    with urllib.request.urlopen(req) as resp:
        final_txs = json.loads(resp.read().decode())
        ids = [t["id"] for t in final_txs]
        if str(tx_id) not in ids:
            print("SUCCESS! The sensitive cash transaction was DELETED from the database upon Big Boss approval! 🎉")
        else:
            print("FAILURE: Transaction still exists!")

    print("\n--- 7. Testing Fund Transfer (Handover & Central Deposit) ---")
    trf_data = json.dumps({
        "branch_id": 1,
        "branch_name": "الشلف - فرع الشطية",
        "sender_name": "محمد رضا (أمين الصباح)",
        "sender_role": "أمين الصباح",
        "receiver_name": "سفيان بن عمار (أمين المساء)",
        "receiver_role": "أمين المساء",
        "transfer_type": "handover",
        "handover_amount": 250000.0,
        "central_deposit_amount": 1000000.0,
        "motif": "تسليم واستلام العهدة اليومية وإيداع الخزينة الرئيسية لفرع الشلف"
    }).encode("utf-8")
    req = urllib.request.Request(
        f"{base_url}/branch-portal/fund-transfers", 
        data=trf_data, 
        headers={"Content-Type": "application/json"}
    )
    with urllib.request.urlopen(req) as resp:
        res = json.loads(resp.read().decode())
        print("Fund transfer create response:", res)

    req = urllib.request.Request(f"{base_url}/branch-portal/fund-transfers?branch_id=1")
    with urllib.request.urlopen(req) as resp:
        trfs = json.loads(resp.read().decode())
        print(f"Fund transfers count: {len(trfs)}, Latest Ref: {trfs[0]['referenceNum']}")

test_api()
