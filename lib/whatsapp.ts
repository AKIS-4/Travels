export function getWhatsAppNumber(): string {
  return (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "").replace(/\D/g, "");
}

export function buildWhatsAppUrl(message: string): string {
  const phone = getWhatsAppNumber();
  const text = encodeURIComponent(message);
  if (!phone) {
    return `https://wa.me/?text=${text}`;
  }
  return `https://wa.me/${phone}?text=${text}`;
}

