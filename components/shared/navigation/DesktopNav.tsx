"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown } from "lucide-react";
import type { StorefrontTheme } from "@/config/storefrontThemes";

interface NavLinkProps {
  href: string;
  children: React.ReactNode;
  className?: string;
  isActive?: boolean;
  theme: StorefrontTheme;
}

const UNDERLINE_CLASSES =
  "after:absolute after:left-0 after:-bottom-1 after:h-[2px] after:w-full " +
  "after:bg-current " +
  "after:origin-center after:transition-transform after:duration-200";

const NavLink = ({
  href,
  children,
  className = "",
  isActive,
  theme,
}: NavLinkProps) => {
  const pathname = usePathname();
  const active = isActive !== undefined ? isActive : pathname === href;

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      style={{ color: active ? theme.accent : theme.headerText }}
      className={`relative inline-flex items-center font-medium font-lato text-sm tracking-wide transition-all duration-200 cursor-pointer rounded-none py-1.5 px-2 hover:opacity-75 focus:outline-none ${
        active ? "after:scale-x-100" : "after:scale-x-0 hover:after:scale-x-100"
      } ${UNDERLINE_CLASSES} ${className}`}
    >
      {children}
    </Link>
  );
};

interface DropdownNavItem {
  id: "specialized" | "offers";
  label: string;
}

const DROPDOWN_ITEMS: DropdownNavItem[] = [
  { id: "specialized", label: "SPECIALIZED" },
  { id: "offers", label: "OFFERS" },
];

interface DesktopNavProps {
  storeHref: string;
  activeDropdown: string | null;
  onMouseEnter: (dropdown: string) => void;
  onMouseLeave: () => void;
  onToggleDropdown?: (dropdown: string) => void;
  theme: StorefrontTheme;
}

const DesktopNav = ({
  storeHref,
  activeDropdown,
  onMouseEnter,
  onMouseLeave,
  onToggleDropdown,
  theme,
}: DesktopNavProps) => {
  const handleTriggerClick = (
    e: React.MouseEvent<HTMLButtonElement>,
    id: string
  ) => {
    e.preventDefault();
    if (onToggleDropdown) {
      onToggleDropdown(id);
    } else {
      onMouseEnter(id);
    }
  };

  return (
    <nav aria-label="Main navigation">
      <ul className="flex items-center gap-1 px-1 2xl:gap-4">
        <li>
          <NavLink href={storeHref} theme={theme}>STORE</NavLink>
        </li>

        {DROPDOWN_ITEMS.map((item) => {
          const isOpen = activeDropdown === item.id;

          return (
            <li
              key={item.id}
              className="relative"
              onMouseEnter={() => onMouseEnter(item.id)}
              onMouseLeave={onMouseLeave}
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={(e) => handleTriggerClick(e, item.id)}
                style={{ color: isOpen ? theme.accent : theme.headerText }}
                className={`relative inline-flex items-center gap-1 font-medium font-lato text-sm tracking-wide transition-all duration-200 cursor-pointer rounded-none py-1.5 px-2 hover:opacity-75 focus:outline-none ${
                  isOpen
                    ? "after:scale-x-100"
                    : "after:scale-x-0 hover:after:scale-x-100"
                } ${UNDERLINE_CLASSES}`}
              >
                <span>{item.label}</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${isOpen ? "rotate-180 text-current" : ""
                    }`}
                />
              </button>
            </li>
          );
        })}

        {/* <li className="hidden 2xl:block">
          <NavLink href="/contact" theme={theme}>CONTACT</NavLink>
        </li>

        <li className="hidden 2xl:block">
          <NavLink href="/news" theme={theme}>NEWS</NavLink>
        </li> */}
      </ul>
    </nav>
  );
};

export default DesktopNav;