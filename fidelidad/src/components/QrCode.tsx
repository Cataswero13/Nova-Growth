import QRCode from "qrcode";

/** QR en SVG generado en el servidor (nítido a cualquier tamaño). */
export async function QrCode({ value, className, label }: { value: string; className?: string; label: string }) {
  const svg = await QRCode.toString(value, {
    type: "svg",
    margin: 1,
    errorCorrectionLevel: "M",
    color: { dark: "#1c1410", light: "#ffffff" },
  });
  return (
    <div
      role="img"
      aria-label={label}
      className={`[&>svg]:h-full [&>svg]:w-full ${className ?? ""}`}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
