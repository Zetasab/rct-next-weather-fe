import { Dialog } from "@base-ui/react/dialog";
import { cn } from "cn";
import { ChevronRightIcon, MenuIcon, XIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { SITE_NAME } from "@/lib/site";
import styles from "./MobileMenu.module.css";
import { NAV_LINKS } from "./navLinks";
import SiteIcon from "./SiteIcon";

// El mismo ancho que en SiteNav.module.css
const DESKTOP_QUERY = "(width > 45rem)";

export default function MobileMenu({ className }: { className: string }) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  // Al girar el móvil puede caber el nav de escritorio, y el panel se quedaría abierto sin su botón
  useEffect(() => {
    const desktop = window.matchMedia(DESKTOP_QUERY);
    const close = () => setIsOpen(false);
    desktop.addEventListener("change", close);
    return () => desktop.removeEventListener("change", close);
  }, []);

  return (
    <Dialog.Root open={isOpen} onOpenChange={setIsOpen}>
      <Dialog.Trigger aria-label="Abrir menú" className={className}>
        <MenuIcon aria-hidden="true" className="size-5.5" />
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className={styles.backdrop} />
        <Dialog.Popup className={styles.panel}>
          <div className="flex items-center justify-between">
            <Dialog.Title className="flex items-center gap-3 font-heading text-2xl font-bold">
              <SiteIcon className="size-9" />
              {SITE_NAME}
            </Dialog.Title>
            <Dialog.Close aria-label="Cerrar menú" className={styles.close}>
              <XIcon aria-hidden="true" className="size-5.5" />
            </Dialog.Close>
          </div>
          <nav aria-label="Páginas" className="mt-8">
            <ul className="grid gap-1.5">
              {NAV_LINKS.map(({ href, label, Icon, motion }, index) => (
                <li key={href} className={styles.item} style={{ animationDelay: `${80 + index * 45}ms` }}>
                  <Link
                    href={href}
                    aria-current={pathname === href ? "page" : undefined}
                    onClick={() => setIsOpen(false)}
                    className={styles.link}
                  >
                    <span className={styles.icon}>
                      <Icon aria-hidden="true" className={cn("size-5.5", motion)} />
                    </span>
                    {label}
                    <ChevronRightIcon aria-hidden="true" className={styles.arrow} />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
