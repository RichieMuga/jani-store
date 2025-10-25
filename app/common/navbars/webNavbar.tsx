import Image from "next/image"

import SearchWebNavbar from "@/app/common/search/searchWebNavbar"
import AccountDropdown from "@/app/common/dropdowns/accounts-nav-dropdown"
import HelpDropdown from "@/app/common/dropdowns/help-nav-dropdown"
import Cart from "@/app/common/custom/cart"
import WebNavBarHelper from "@/app/common/navbars/webNavbar-helper"

export default function WebNavbar() {
  return (
    <nav>
      <div className="hidden lg:flex justify-between items-center px-8">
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
