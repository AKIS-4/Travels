export function getWhatsAppNumber(): string {
  return (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "").replace(/\D/g, "");
}

/** Public-site chat with the office number. */
export function buildWhatsAppUrl(message: string): string {
  const phone = getWhatsAppNumber();
  const text = encodeURIComponent(message);
  if (!phone) {
    return `https://wa.me/?text=${text}`;
  }
  return `https://wa.me/${phone}?text=${text}`;
}

/**
 * Desk → customer chat. Returns null when the phone cannot be used on wa.me.
 * Strips a leading 0 and adds 91 for 10-digit Indian mobiles.
 */
export function customerWhatsAppUrl(
  phone: string,
  message: string
): string | null {
  let digits = (phone || "").replace(/\D/g, "");
  if (!digits) return null;
  if (digits.startsWith("00")) digits = digits.slice(2);
  if (digits.startsWith("0") && digits.length === 11) digits = digits.slice(1);
  if (digits.length === 10) digits = `91${digits}`;
  if (digits.length < 11 || digits.length > 15) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
