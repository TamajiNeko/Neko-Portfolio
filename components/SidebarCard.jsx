"use client";

import Link from "next/link";

const DOT_STYLES = {
  active: "bg-success",
  acquired: "bg-link",
  archived: "bg-muted-foreground",
};

export function SidebarCard({
  icon: Icon,
  iconSrc,
  text,
  linkedpage,
  dot,
  active = false,
  onClick,
  rightSlot,
}) {
  const classes = `flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-all duration-150 active:scale-[0.99] cursor-pointer ${
    active
      ? "bg-muted text-foreground"
      : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
  }`;

  const content = (
    <>
      <span className="flex items-center gap-2.5 min-w-0">
        {iconSrc ? (
          <img
            src={iconSrc}
            alt=""
            className="h-3.5 w-3.5 shrink-0 object-contain"
          />
        ) : (
          Icon && <Icon className="h-3.5 w-3.5 shrink-0" />
        )}
        <span className="truncate">{text}</span>
      </span>
      <span className="flex items-center gap-2 shrink-0">
        {rightSlot}
        {dot && (
          <span className="flex w-3 items-center justify-center">
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                DOT_STYLES[dot] || "bg-muted-foreground"
              }`}
            />
          </span>
        )}
      </span>
    </>
  );

  if (linkedpage) {
    return (
      <Link href={linkedpage} onClick={onClick} className={classes}>
        {content}
      </Link>
    );
  }

  return (
    <button type="button" onClick={onClick} className={classes}>
      {content}
    </button>
  );
}
