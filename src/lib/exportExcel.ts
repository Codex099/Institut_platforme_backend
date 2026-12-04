/**
 * Utility for exporting data to Excel-compatible CSV with UTF-8 BOM
 * Supports Arabic characters and right-to-left text seamlessly in Microsoft Excel
 */
export function downloadCSV(
  filename: string, 
  headers: string[], 
  rows: (string | number | boolean | null | undefined)[][]
): void {
  // Prepend UTF-8 BOM (\uFEFF) so Excel interprets Arabic characters properly
  const csvContent = "\uFEFF" + [
    headers.map(h => `"${String(h).replace(/"/g, '""')}"`).join(","),
    ...rows.map(row => 
      row.map(cell => {
        const val = cell === null || cell === undefined ? "" : String(cell);
        return `"${val.replace(/"/g, '""')}"`;
      }).join(",")
    )
  ].join("\r\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  const cleanFilename = filename.endsWith(".csv") ? filename : `${filename}.csv`;
  link.setAttribute("download", cleanFilename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
