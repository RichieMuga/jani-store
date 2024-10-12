import Image from "next/image"

import SearchWebNavbar from "@/app/components/search/searchWebNavbar"
import AccountDropdown from "@/app/components/dropdowns/accounts-nav-dropdown"
import HelpDropdown from "@/app/components/dropdowns/help-nav-dropdown"
import Cart from "@/app/components/ui/cart"
import WebNavBarHelper from "@/app/components/navbars/webNavbar-helper"

export default function WebNavbar() {
  return (
    <nav>
      <div className="flex hidden lg:flex justify-between items-center px-8">
        <Image src="/jani_logo.svg" alt="jani store" width={132} height={36} />
        <SearchWebNavbar />
        <div className="flex justify-between gap-4 items-center">
          <AccountDropdown />
          <HelpDropdown />
          <Cart />
        </div>
      </div>
      <WebNavBarHelper />
    </nav>
  )
}
