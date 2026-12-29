import { Facebook, Instagram, MessageCircle, Music2, Youtube } from "lucide-react";
import { SITE } from "@/lib/site";
import { cn } from "@/lib/utils";

const ITEMS = [
  { href: SITE.youtube, label: "YouTube", Icon: Youtube },
  { href: SITE.instagram, label: "Instagram", Icon: Instagram },
  { href: SITE.facebook, label: "Facebook", Icon: Facebook },
  { href: SITE.spotify, label: "Spotify", Icon: Music2 },
  { href: SITE.whatsapp, label: "WhatsApp", Icon: MessageCircle },
];

export function SocialLinks({ className }: { className?: string }) {
  return (
    <div className={cn("flex flex-wrap gap-3", className)}>
      {ITEMS.map(({ href, label, Icon }) => (
        <a
          key={label}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={label}
          className="grid h-10 w-10 place-items-center rounded-full border border-gold/50 text-gold transition-all duration-300 hover:-translate-y-1 hover:bg-gold hover:text-secondary"
        >
          <Icon className="h-4 w-4" />
        </a>
      ))}
    </div>
  );
}
