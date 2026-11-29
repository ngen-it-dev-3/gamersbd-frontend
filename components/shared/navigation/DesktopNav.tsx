"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown } from "lucide-react";

interface NavLinkProps {
  href: string;
  children: React.ReactNode;
  className?: string;
  isActive?: boolean;
}

const UNDERLINE_CLASSES =
  "after:absolute after:left-0 after:-bottom-1 after:h-[2px] after:w-full " +
  "after:bg-gradient-to-r after:from-transparent after:via-orange-500 after:to-transparent " +
  "after:origin-center after:transition-transform after:duration-200";

const NavLink = ({
  href,
  children,
  className = "",
  isActive,
}: NavLinkProps) => {
  const pathname = usePathname();
  const active = isActive !== undefined ? isActive : pathname === href;

  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`relative inline-flex items-center font-medium font-lato text-sm tracking-wide transition-colors duration-200 cursor-pointer rounded-none py-1.5 px-2 focus:outline-none ${active
          ? "text-orange-500 after:scale-x-100"
          : "text-white dark:text-gray-900 hover:text-orange-500 dark:hover:text-orange-500 after:scale-x-0 hover:after:scale-x-100"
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
  activeDropdown: string | null;
  onMouseEnter: (dropdown: string) => void;
  onMouseLeave: () => void;
  onToggleDropdown?: (dropdown: string) => void;
}

const DesktopNav = ({
  activeDropdown,
  onMouseEnter,
  onMouseLeave,
  onToggleDropdown,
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
      <ul className="flex items-center gap-2 lg:gap-4 px-1">
        <li>
          <NavLink href="/shop">SHOP</NavLink>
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
                className={`relative inline-flex items-center gap-1 font-medium font-lato text-sm tracking-wide transition-colors duration-200 cursor-pointer rounded-none py-1.5 px-2 focus:outline-none ${isOpen
                    ? "text-orange-500 after:scale-x-100"
                    : "text-white dark:text-gray-900 hover:text-orange-500 dark:hover:text-orange-500 after:scale-x-0 hover:after:scale-x-100"
                  } ${UNDERLINE_CLASSES}`}
              >
                <span>{item.label}</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${isOpen ? "rotate-180 text-orange-500" : ""
                    }`}
                />
              </button>
            </li>
          );
        })}

        <li>
          <NavLink href="/contact">CONTACT</NavLink>
        </li>

        <li>
          <NavLink href="/news">NEWS</NavLink>
        </li>
      </ul>
    </nav>
  );
};

export default DesktopNav;