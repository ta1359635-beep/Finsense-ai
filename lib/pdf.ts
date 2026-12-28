export type Row = { date: string; description: string; amount: string };

const LINE =
  /^(\d{4}-\d{2}-\d{2}|\d{1,2}[\/-]\d{1,2}[\/-]\d{2,4}|\d{1,2}[ -][A-Za-z]{3}[ -]\d{2,4})\s+(.+?)\s+(?:PKR\s*|Rs\.?\s*)?(\d[\d,]*(?:\.\d{1,2})?)$/;

export async function readPdf(file: File) {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    "pdfjs-dist/build/pdf.worker.min.mjs",
    import.meta.url
  ).toString();

  const doc = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
  const rows: Row[] = [];
  let skipped = 0;

  for (let p = 1; p <= doc.numPages; p++) {
    const content = await (await doc.getPage(p)).getTextContent();
    const lines = new Map<number, { x: number; s: string }[]>();
    for (const item of content.items) {
      if (!("str" in item) || !item.str.trim()) continue;
      const y = Math.round(item.transform[5] / 3);
      lines.set(y, [...(lines.get(y) ?? []), { x: item.transform[4], s: item.str.trim() }]);
    }
    for (const [, parts] of [...lines].sort((a, b) => b[0] - a[0])) {
      const text = parts.sort((a, b) => a.x - b.x).map((i) => i.s).join(" ");
      const m = text.match(LINE);
      // A second money value means a balance column, which we can't read safely
      if (m && !/(\d,\d{3}|\.\d{2})$/.test(m[2]))
        rows.push({ date: m[1], description: m[2], amount: m[3].replace(/,/g, "") });
      else if (/^\d{1,4}[\/ -]/.test(text)) skipped++;
    }
  }
  return { rows, skipped };
}