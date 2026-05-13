"use client";
import { useEffect, useState, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import Image from "next/image";
import {
  IoMenu,
  IoClose,
  IoHomeOutline,
  IoSettingsOutline,
} from "react-icons/io5";
import { FaRegUser, FaBoxOpen, FaTag } from "react-icons/fa";
import {
  MdKeyboardArrowRight,
  MdKeyboardArrowDown,
  MdOutlineShoppingBag,
  MdLogout,
  MdStorefront,
} from "react-icons/md";
import { BiUserCircle } from "react-icons/bi";
import Logo from "@/public/jani_logo_no_name.svg";
import { clearUser, setUser } from "@/lib/frontend/features/user/userSlice";
import { openAdminLoginModal } from "@/lib/frontend/features/modals/adminLoginModalSlice";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/lib/frontend/store";

// ── Cache helpers ──────────────────────────────────────────────
const USER_CACHE_KEY = "jani_cached_user";
const USER_CACHE_TTL_MS = 5 * 60 * 1000;

function getCachedUser() {
  try {
    const raw = localStorage.getItem(USER_CACHE_KEY);
    if (!raw) return null;
    const { data, cachedAt } = JSON.parse(raw);
    if (Date.now() - cachedAt > USER_CACHE_TTL_MS) {
      localStorage.removeItem(USER_CACHE_KEY);
      return null;
    }
    return data;
  } catch {
    return null;
  }
}

function setCachedUser(data: unknown) {
  try {
    localStorage.setItem(
      USER_CACHE_KEY,
      JSON.stringify({ data, cachedAt: Date.now() }),
    );
  } catch { }
}

export function clearCachedUser() {
  try {
    localStorage.removeItem(USER_CACHE_KEY);
  } catch { }
}
// ──────────────────────────────────────────────────────────────

const PAGE_NAMES: Record<string, string> = {
  "/admin/dashboard": "Dashboard",
  "/admin/products": "Products",
  "/admin/inventory": "Inventory / Stock",
  "/admin/orders": "Orders",
  "/admin/shipments": "Shipments",
  "/admin/promos-and-discounts": "Promos & Discounts",
  "/admin/store": "Store Settings",
  "/admin/banners": "Banners",
};

function getPageName(pathname: string): string {
  if (PAGE_NAMES[pathname]) return PAGE_NAMES[pathname];
  const segment = pathname.split("/").filter(Boolean).pop() ?? "";
  return segment.charAt(0).toUpperCase() + segment.slice(1).replace(/-/g, " ");
}

interface MenuItem {
  label: string;
  icon: React.ReactNode;
  href?: string;
  subItems?: { label: string; href: string }[];
}

export default function Navbar() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [expandedMenus, setExpandedMenus] = useState<string[]>([]);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  const profileDropdownRef = useRef<HTMLDivElement>(null);

  const pathname = usePathname();
  const pageName = getPageName(pathname);
  const router = useRouter();
  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.user);

  const displayName =
    user.firstName ||
    user.name ||
    (user.email ? user.email.split("@")[0] : null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        profileDropdownRef.current &&
        !profileDropdownRef.current.contains(e.target as Node)
      ) {
        setIsProfileDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (user.isAuthenticated) return;

    const cached = getCachedUser();
    if (cached) {
      dispatch(setUser(cached));
      return;
    }

    const fetchUser = async () => {
      try {
        const response = await fetch("/api/user/me");
        if (response.ok) {
          const { data } = await response.json();
          dispatch(setUser(data));
          setCachedUser(data);
        } else {
          dispatch(clearUser());
          clearCachedUser();
          dispatch(openAdminLoginModal());
        }
      } catch (error) {
        console.error("Error fetching user:", error);
        dispatch(clearUser());
      }
    };

    fetchUser();
  }, [dispatch, user.isAuthenticated]);

  const handleLogout = async () => {
    setIsProfileDropdownOpen(false);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } catch {
      // continue regardless
    }
    dispatch(clearUser());
    clearCachedUser();
    router.push("/admin/auth/login");
  };

  const handleStoreSettings = () => {
    setIsProfileDropdownOpen(false);
    router.push("/admin/store-settings");
  };

  const menuItems: MenuItem[] = [
    {
      label: "Dashboard",
      icon: <IoHomeOutline size={20} />,
      href: "/admin/dashboard",
    },
    {
      label: "Product Management",
      icon: <MdOutlineShoppingBag size={20} />,
      subItems: [
        { label: "Products", href: "/admin/products" },
        { label: "Inventory / Stock", href: "/admin/inventory" },
      ],
    },
    {
      label: "Orders Management",
      icon: <FaBoxOpen size={20} />,
      subItems: [
        { label: "Orders", href: "/admin/orders" },
        { label: "Shipments", href: "/admin/shipments" },
      ],
    },
    {
      label: "Sales & Marketing",
      icon: <FaTag size={20} />,
      subItems: [
        { label: "Promos & Discounts", href: "/admin/promos-and-discounts" },
        { label: "Banners", href: "/admin/banners" },
      ],
    },
    {
      label: "Settings",
      icon: <IoSettingsOutline size={20} />,
      subItems: [{ label: "Store Settings", href: "/admin/store-settings" }],
    },
  ];

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

  const toggleMenu = (label: string) => {
    setExpandedMenus((prev) =>
      prev.includes(label)
        ? prev.filter((item) => item !== label)
        : [...prev, label],
    );
  };

  const hideNavbarPaths = ["/checkout", "/signup", "/auth", "/payment"];
  const shouldHideNavbar = hideNavbarPaths.some((path) =>
    pathname.startsWith(path),
  );

  if (shouldHideNavbar) return null;

  return (
    <>
      {/* Navbar */}
      <nav className="bg-white shadow-md fixed top-0 left-0 right-0 z-40 mb-6">
        <div className="flex justify-between items-center px-4 py-4">
          <div className="flex items-center gap-4">
            <button
              onClick={toggleSidebar}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <IoMenu size={28} />
            </button>
            <div className="flex items-center gap-3">
              <a href="/admin/dashboard">
                <Image src={Logo} alt="Jani logo" />
              </a>
              {pageName && (
                <span className="text-lg font-semibold text-primaryGreen">
                  {pageName}
                </span>
              )}
            </div>
          </div>

          {/* Top-right */}
          <div className="flex items-center gap-4">
            {user.isAuthenticated && displayName && (
              <span className="text-sm text-gray-700">
                Hi, <span className="font-semibold">{displayName}</span>
              </span>
            )}

            {user.isAuthenticated ? (
              /* Profile button + dropdown */
              <div className="relative" ref={profileDropdownRef}>
                <button
                  onClick={() => setIsProfileDropdownOpen((o) => !o)}
                  className="flex items-center gap-2 px-4 py-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <FaRegUser size={22} className="text-gray-700" />
                  <MdKeyboardArrowDown
                    size={18}
                    className={`text-gray-500 transition-transform duration-200 ${isProfileDropdownOpen ? "rotate-180" : ""
                      }`}
                  />
                </button>

                {isProfileDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-52 bg-white rounded-lg shadow-lg border border-gray-100 py-1 z-50">
                    {/* User info header */}
                    <div className="px-4 py-3 border-b border-gray-100">
                      <p className="text-sm font-semibold text-gray-800 truncate">
                        {displayName ?? "Admin User"}
                      </p>
                      <p className="text-xs text-gray-500 truncate">
                        {user.email ?? ""}
                      </p>
                    </div>

                    {/* Store Settings */}
                    <button
                      onClick={handleStoreSettings}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      <MdStorefront size={18} className="text-gray-500" />
                      My Store
                    </button>

                    {/* Logout */}
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <MdLogout size={18} className="text-red-500" />
                      Log out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                onClick={() => dispatch(openAdminLoginModal())}
                className="flex items-center gap-2 px-4 py-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <span className="text-sm font-medium text-gray-700">
                  Sign in
                </span>
                <MdKeyboardArrowRight size={20} className="text-gray-600" />
                <FaRegUser size={22} className="text-gray-700" />
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* Overlay */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 transition-opacity"
          onClick={toggleSidebar}
        />
      )}

      {/* Sidebar */}
      <aside
        className={[
          "fixed top-0 left-0 h-full w-72 bg-white shadow-2xl z-50",
          "transform transition-transform duration-300 ease-in-out",
          isSidebarOpen ? "translate-x-0" : "-translate-x-full",
        ].join(" ")}
      >
        <div className="flex flex-col h-full">
          {/* Sidebar Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg flex items-center justify-center">
                <a href="/admin/dashboard">
                  <Image src={Logo} alt="Jani logo" />
                </a>
              </div>
              <span className="text-xl font-bold text-gray-800">
                Admin Panel
              </span>
            </div>
            <button
              onClick={toggleSidebar}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <IoClose size={24} />
            </button>
          </div>

          {/* Menu Items */}
          <div className="flex-1 overflow-y-auto py-4">
            <nav className="px-3">
              {menuItems.map((item) => (
                <div key={item.label} className="mb-1">
                  {item.subItems ? (
                    <>
                      <button
                        onClick={() => toggleMenu(item.label)}
                        className="w-full flex items-center justify-between px-4 py-3 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors group"
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-gray-600 group-hover:text-blue-600">
                            {item.icon}
                          </span>
                          <span className="font-medium text-sm">
                            {item.label}
                          </span>
                        </div>
                        <MdKeyboardArrowDown
                          size={20}
                          className={
                            expandedMenus.includes(item.label)
                              ? "text-gray-400 transition-transform rotate-180"
                              : "text-gray-400 transition-transform"
                          }
                        />
                      </button>
                      {expandedMenus.includes(item.label) && (
                        <div className="ml-8 mt-1 space-y-1">
                          {item.subItems.map((subItem) => (
                            <a
                              key={subItem.label}
                              href={subItem.href}
                              className="block px-4 py-2 text-sm text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            >
                              {subItem.label}
                            </a>
                          ))}
                        </div>
                      )}
                    </>
                  ) : (
                    <a
                      href={item.href}
                      className="flex items-center gap-3 px-4 py-3 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors group"
                    >
                      <span className="text-gray-600 group-hover:text-blue-600">
                        {item.icon}
                      </span>
                      <span className="font-medium text-sm">{item.label}</span>
                    </a>
                  )}
                </div>
              ))}
            </nav>
          </div>

          {/* Sidebar User Profile Section */}
          <div className="border-t border-gray-200 p-4">
            {user.isAuthenticated ? (
              <div className="space-y-1">
                <button
                  onClick={handleStoreSettings}
                  className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <BiUserCircle size={32} className="text-gray-600" />
                  <div className="text-left">
                    <p className="font-medium text-sm text-gray-800">
                      {displayName ?? "Admin User"}
                    </p>
                    <p className="text-xs text-gray-500">{user.email ?? ""}</p>
                  </div>
                </button>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <MdLogout size={18} className="text-red-500" />
                  Log out
                </button>
              </div>
            ) : (
              <button
                onClick={() => dispatch(openAdminLoginModal())}
                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <BiUserCircle size={32} className="text-gray-400" />
                <div className="text-left">
                  <p className="font-medium text-sm text-gray-800">
                    Not signed in
                  </p>
                  <p className="text-xs text-primaryGreen">
                    Sign in as admin →
                  </p>
                </div>
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Spacer for fixed navbar */}
      <div className="h-16" />
    </>
  );
}
