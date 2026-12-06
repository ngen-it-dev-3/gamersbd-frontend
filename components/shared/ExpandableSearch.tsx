import { Search } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { getStorefrontTheme } from '@/config/storefrontThemes';

const ExpandableSearch = () => {
  const theme = getStorefrontTheme(usePathname());
  const routeThemed = theme.route !== "/";

  return (
    <div>
      <Link href={"/search"}
        className="flex h-10 w-10 items-center justify-center bg-transparent border border-gray-700 text-orange-500 hover:text-[var(--storefront-accent)] hover:border-[var(--storefront-accent)] rounded-lg hover:bg-gray-800/50 transition-all duration-200"
        style={
          routeThemed
            ? {
                color: theme.accent,
                borderColor: `${theme.accent}70`,
              }
            : undefined
        }
        aria-label="Open search"
      >
        <Search className="h-5 w-5" />
      </Link>
    </div>
  );
};

export default ExpandableSearch;