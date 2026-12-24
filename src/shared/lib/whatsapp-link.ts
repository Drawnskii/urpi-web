// Opens a WhatsApp chat with a number, written any way ("+593 99 …"), and a message ready to send
export function whatsappLink(phone: string, message?: string) {
  const chat = `https://wa.me/${phone.replace(/\D/g, '')}`
  return message ? `${chat}?text=${encodeURIComponent(message)}` : chat
}
