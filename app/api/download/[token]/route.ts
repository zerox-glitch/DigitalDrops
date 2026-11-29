import { NextResponse } from "next/server";
import fs from "node:fs/promises";
import { resolveDownload } from "@/lib/store";
import { readProductFile } from "@/lib/storage";

export async function GET(_request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const result = await resolveDownload(token);
  if ("error" in result) {
    const message =
      result.error === "expired"
        ? "This download link has expired. Open your library to fetch a fresh one."
        : "We couldn't find that download link.";
    return new NextResponse(message, { status: result.error === "expired" ? 410 : 404 });
  }

  const { product } = result;
  const fileName = product.file_path || "";
  const downloadName = `${product.slug}.${(product.file_format || "pdf").toLowerCase().replace(/[^a-z0-9]/g, "") || "pdf"}`;

  if (fileName) {
    try {
      const buffer = await readProductFile(fileName);
      return new NextResponse(new Uint8Array(buffer), {
        headers: {
          "Content-Type": "application/octet-stream",
          "Content-Disposition": `attachment; filename="${downloadName}"`,
          "Cache-Control": "no-store",
          "X-Content-Type-Options": "nosniff",
        },
      });
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    }
  }

  // No uploaded file yet (demo seed): hand back a small, valid PDF receipt so
  // the link always resolves to something real.
  const pdf = buildPlaceholderPdf(product.title, product.description, product.file_format);
  return new NextResponse(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${downloadName.endsWith(".pdf") ? downloadName : downloadName + ".pdf"}"`,
      "Cache-Control": "no-store",
    },
  });
}

function escapePdf(text: string) {
  return text.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
}

function buildPlaceholderPdf(title: string, description: string, format: string) {
  const lines: string[] = [
    title.slice(0, 70),
    "",
    `${format || "PDF"} sample delivered by Digital Drops`,
    "",
    ...wrap(description.replace(/\n+/g, " ").slice(0, 900), 78).slice(0, 14),
    "",
    "This is a sample document. Upload the real product file in /admin.",
  ];
  const content =
    "BT /F1 20 Tf 56 760 Td (" + escapePdf(lines[0]) + ") Tj ET\n" +
    "BT /F1 11 Tf 56 720 Td " +
    lines
      .slice(1)
      .map((line, i) => `${i === 0 ? "" : "0 -22 Td "}(${escapePdf(line)}) Tj`)
      .join(" ") +
    " ET";

  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>",
    `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
  ];

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [];
  objects.forEach((obj, i) => {
    offsets.push(pdf.length);
    pdf += `${i + 1} 0 obj\n${obj}\nendobj\n`;
  });
  const xrefStart = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (const offset of offsets) pdf += `${String(offset).padStart(10, "0")} 00000 n \n`;
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;
  return Buffer.from(pdf, "latin1");
}

function wrap(text: string, width: number) {
  const words = text.split(/\s+/);
  const out: string[] = [];
  let line = "";
  for (const word of words) {
    if ((line + " " + word).trim().length > width) {
      out.push(line.trim());
      line = word;
    } else {
      line += " " + word;
    }
  }
  if (line.trim()) out.push(line.trim());
  return out;
}

void fs;
