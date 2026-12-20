/** Rows as CSV. Text that a spreadsheet could read as a formula is kept as text. */
export const csvOf = (rows: unknown[][]) =>
  rows
    .map((row) =>
      row
        .map((cell) => {
          const text = String(cell ?? "");
          const safe = /^[=+\-@\t]/.test(text) && isNaN(Number(text)) ? `'${text}` : text;
          return `"${safe.replace(/"/g, '""')}"`;
        })
        .join(",")
    )
    .join("\r\n");

export const saveFile = (name: string, text: string, type = "text/csv;charset=utf-8") => {
  // The mark at the start makes Excel show ₦ correctly
  const url = URL.createObjectURL(new Blob(["\uFEFF", text], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
