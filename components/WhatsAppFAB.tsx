import { MessageCircle } from "lucide-react";

const WHATSAPP_NUMBER = "919877419210";
const PRESET_MESSAGE = "Hi Campus Success, I'd like to know more about your services.";

export default function WhatsAppFAB() {
  const href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(PRESET_MESSAGE)}`;
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer noopener"
      aria-label="Chat with Campus Success on WhatsApp"
      className="group fixed bottom-6 right-6 z-40 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-900/20 transition hover:bg-[#1FB955] hover:shadow-xl"
    >
      <span className="relative flex h-6 w-6 items-center justify-center">
        <span className="absolute inset-0 animate-ping rounded-full bg-white/40" aria-hidden />
        <MessageCircle size={18} strokeWidth={2.2} />
      </span>
      <span className="hidden sm:inline">Chat with us</span>
    </a>
  );
}
