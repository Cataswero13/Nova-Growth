"use client";

import QRCode from "qrcode";
import { DownloadIcon } from "@/components/icons";

function download(href: string, filename: string) {
  const a = document.createElement("a");
  a.href = href;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

export function QrDownloads({ url, slug }: { url: string; slug: string }) {
  const options = { margin: 2, errorCorrectionLevel: "M" as const, color: { dark: "#1c1410", light: "#ffffff" } };
  return (
    <div className="grid grid-cols-2 gap-2">
      <button
        type="button"
        className="btn btn-primary"
        onClick={async () => download(await QRCode.toDataURL(url, { ...options, width: 1600 }), `qr-${slug}.png`)}
      >
        <DownloadIcon className="h-5 w-5" /> PNG
      </button>
      <button
        type="button"
        className="btn btn-secondary"
        onClick={async () => {
          const svg = await QRCode.toString(url, { ...options, type: "svg" });
          const href = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
          download(href, `qr-${slug}.svg`);
          setTimeout(() => URL.revokeObjectURL(href), 1000);
        }}
      >
        <DownloadIcon className="h-5 w-5" /> SVG (imprenta)
      </button>
    </div>
  );
}
