import type { ReactNode } from "react";

/**
 * App header shown before setup is finished (the first screen a new user sees):
 * the full Draft360 logo, ark and document symbol plus wordmark, as crisp vector
 * art. Once signed in, the compact app bar shows the symbol alone.
 */
export function Header({ right }: { right?: ReactNode }) {
  return (
    <header className="app-header">
      <img
        src="/assets/brand/draft360-logo-horizontal.svg"
        alt="Draft360"
        height={28}
        width={149}
        className="app-header__logo"
      />
      {right}
    </header>
  );
}
