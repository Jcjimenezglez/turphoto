import Link from "next/link";
import { HOME_TOOL_PICKER } from "@/lib/seo/problem-hero-copy";
import { HOME_SECTION, HOME_SHELL } from "@/lib/landing-home";

export function LandingToolPicker() {
  return (
    <section id="tools" className={HOME_SECTION.bandPlain} aria-labelledby="home-tool-picker-title">
      <div className={HOME_SHELL}>
        <div className={HOME_SECTION.header}>
          <p className={HOME_SECTION.eyebrow}>{HOME_TOOL_PICKER.kicker}</p>
          <h2 id="home-tool-picker-title" className={HOME_SECTION.title}>
            {HOME_TOOL_PICKER.title}
          </h2>
          <p className={HOME_SECTION.body}>{HOME_TOOL_PICKER.description}</p>
        </div>
        <div className="grid gap-8 md:grid-cols-3">
          {HOME_TOOL_PICKER.columns.map((column) => (
            <div key={column.title}>
              <h3 className="text-sm font-medium uppercase tracking-[0.14em] text-muted-foreground">
                {column.title}
              </h3>
              <ul className="mt-4 space-y-3">
                {column.items.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="group block rounded-xl border border-transparent px-0 py-1 transition-colors hover:border-black/[0.06] hover:bg-[#F6F5F2]/80 hover:px-3"
                    >
                      <span className="text-[15px] font-medium text-foreground group-hover:underline group-hover:underline-offset-4">
                        {item.label}
                      </span>
                      <span className="mt-0.5 block text-sm text-muted-foreground">
                        {item.description}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="mt-8 text-sm text-muted-foreground">
          <Link href="/tools" className="font-medium text-foreground underline underline-offset-4">
            Browse the full AI photo editor
          </Link>
          {" · "}
          <Link
            href="/tools/category/background-editing"
            className="font-medium text-foreground underline underline-offset-4"
          >
            Background editing
          </Link>
          {" · "}
          <Link
            href="/tools/category/photo-enhancement"
            className="font-medium text-foreground underline underline-offset-4"
          >
            Photo enhancement
          </Link>
        </p>
      </div>
    </section>
  );
}
