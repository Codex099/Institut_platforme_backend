import os

def update_branch_cash():
    path = "src/components/branch/BranchCashTab.tsx"
    with open(path, "rb") as f:
        content = f.read().decode("utf-8")
    
    # Check if UniversalPrintModal is already imported
    if "UniversalPrintModal" not in content:
        content = content.replace(
            'import { useBranchContext } from "@/lib/useBranchContext";',
            'import { useBranchContext } from "@/lib/useBranchContext";\r\nimport { UniversalPrintModal } from "@/components/print/UniversalPrintModal";'
        )
        if "UniversalPrintModal" not in content:
            content = content.replace(
                'import { useBranchContext } from "@/lib/useBranchContext";\n',
                'import { useBranchContext } from "@/lib/useBranchContext";\nimport { UniversalPrintModal } from "@/components/print/UniversalPrintModal";\n'
            )
    
    # Add isPrintModalOpen state
    if "isPrintModalOpen" not in content:
        target = "const [isDailyClosed, setIsDailyClosed] = useState(false);"
        replacement = target + "\r\n  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);"
        if target in content:
            content = content.replace(target, replacement)
        else:
            print("Target for isPrintModalOpen not found in BranchCashTab")

    # Replace window.print()
    content = content.replace(
        "onClick={() => window.print()}",
        "onClick={() => setIsPrintModalOpen(true)}"
    )

    # Insert UniversalPrintModal before closing </div>\n  );\n};
    if "<UniversalPrintModal" not in content:
        modal_code = """
      {/* Universal Institutional A4 Print Document */}
      <UniversalPrintModal
        isOpen={isPrintModalOpen}
        onClose={() => setIsPrintModalOpen(false)}
        templateType="cash_closing"
        data={{
          branchName: branch?.name || "فرع الشلف - الشطية",
          branchCity: branch?.city || "الشلف",
          date: new Date().toISOString().split("T")[0],
          initialBalance: 50000,
          totalIncome: transactions.reduce((acc, t) => acc + (t.type === 'income' ? t.amount : 0), 0),
          totalExpense: transactions.reduce((acc, t) => acc + (t.type === 'expense' ? t.amount : 0), 0),
          finalBalance: 50000 + transactions.reduce((acc, t) => acc + (t.type === 'income' ? t.amount : -t.amount), 0),
          transactions: transactions,
          supervisorName: userName || "مدير الفرع",
        }}
      />
"""
        # find the last </div>\r\n  );\r\n}; or </div>\n  );\n};
        if "    </div>\r\n  );\r\n};" in content:
            content = content.replace("    </div>\r\n  );\r\n};", modal_code + "\r\n    </div>\r\n  );\r\n};")
        elif "    </div>\n  );\n};" in content:
            content = content.replace("    </div>\n  );\n};", modal_code + "\n    </div>\n  );\n};")
        else:
            print("Closing tag not found in BranchCashTab")

    with open(path, "wb") as f:
        f.write(content.encode("utf-8"))
    print("BranchCashTab updated successfully!")

update_branch_cash()
