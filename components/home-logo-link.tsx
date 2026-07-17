"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function HomeLogoLink() {
  const pathname = usePathname();

  return (
    <Link
      href="/"
      onClick={(event) => {
        if (pathname === "/") {
          event.preventDefault();
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      }}
      className="flex items-center text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background rounded-[12px]"
      aria-label="Shoturo - Home"
    >
      <Image
        src="/logotipo.png?v=3"
        alt="Shoturo"
        width={110}
        height={35}
        className="h-[35px] w-[110px] object-contain object-left"
        priority
      />
    </Link>
  );
}
