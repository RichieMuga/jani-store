"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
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
  MdBarChart,
} from "react-icons/md";
import { BiUserCircle } from "react-icons/bi";
import Logo from "@/public/jani_logo_no_name.svg";
import { clearUser, setUser } from "@/lib/frontend/features/user/userSlice";
import { useDispatch, useSelector } from "react-redux";
import { RootState } from "@/lib/frontend/store";

// ── Cache helpers ──────────────────────────────────────────────
const USER_CACHE_KEY = "jani_cached_user";
const USER_CACHE_TTL_MS = 5 * 60 * 1000; // 5 minutes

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
  } catch {
    // localStorage unavailable (SSR, private mode, etc.) — silently skip
  }
}

export function clearCachedUser() {
  try {
    localStorage.removeItem(USER_CACHE_KEY);
  } catch {
    // ignore
  }
}
// ──────────────────────────────────────────────────────────────

interface NavbarProps {
  name?: string;
}

interface MenuItem {
  label: string;
  icon: React.ReactNode;
  href?: string;
  subItems?: { label: string; href: string }[];
}

export default function Navbar({ name }: NavbarProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [expandedMenus, setExpandedMenus] = useState<string[]>([]);
  const pathname = usePathname();
  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.user);

  const displayName =
    user.firstName ||
    user.name ||
    (user.email ? user.email.split("@")[0] : null);

  useEffect(() => {
    // 1. Hydrate from Redux first — already authenticated, nothing to do.
    if (user.isAuthenticated) return;

    // 2. Try the localStorage cache before hitting the network.
    const cached = getCachedUser();
    if (cached) {
      dispatch(setUser(cached));
      return;
    }

    // 3. Cache miss — fetch once and store the result.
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
        }
      } catch (error) {
        console.error("Error fetching user:", error);
        dispatch(clearUser());
      }
    };

    fetchUser();
  }, [dispatch, user.isAuthenticated]);

  const menuItems: MenuItem[] = [
    {
      label: "Dashboard",
      icon: <IoHomeOutline size={20} />,
      href: "/seller/dashboard",
    },
    {
      label: "Product Management",
      icon: <MdOutlineShoppingBag size={20} />,
      subItems: [
        { label: "Products", href: "/seller/products" },
        { label: "Inventory / Stock", href: "/seller/inventory" },
      ],
    },
    {
      label: "Orders Management",
      icon: <FaBoxOpen size={20} />,
      subItems: [
        { label: "Orders", href: "/seller/orders" },
        { label: "Returns / Refunds", href: "/seller/orders/returns" },
        { label: "Shipments", href: "/seller/orders/shipments" },
      ],
    },
    {
      label: "Sales & Marketing",
      icon: <FaTag size={20} />,
      subItems: [
        { label: "Discounts / Coupons", href: "/seller/marketing/discounts" },
        { label: "Promotions", href: "/seller/marketing/promotions" },
      ],
    },
    {
      label: "Analytics / Reports",
      icon: <MdBarChart size={20} />,
      href: "/analytics",
    },
    {
      label: "Settings",
      icon: <IoSettingsOutline size={20} />,
      subItems: [{ label: "Store Settings", href: "/settings/store" }],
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
              <a href="/seller/dashboard">
                <Image src={Logo} alt="Jani logo" />
              </a>
              {name && (
                <span className="text-lg font-semibold text-primaryGreen">
                  {name}
                </span>
              )}
            </div>
          </div>

          {/* Top-right: greeting + profile link */}
          <div className="flex items-center gap-4">
            {user.isAuthenticated && displayName && (
              <span className="text-sm text-gray-700">
                Hi, <span className="font-semibold">{displayName}</span>
              </span>
            )}
            <a
              href={user.isAuthenticated ? "/profile" : "/login"}
              className="flex items-center gap-2 px-4 py-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              {!user.isAuthenticated && (
                <span className="text-sm font-medium text-gray-700">
                  Sign in
                </span>
              )}
              <MdKeyboardArrowRight size={20} className="text-gray-600" />
              <FaRegUser size={22} className="text-gray-700" />
            </a>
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
                <a href="/seller/dashboard">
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

          {/* User Profile Section */}
          <div className="border-t border-gray-200 p-4">
            <a
              href="/seller/dashboard"
              className="flex items-center gap-3 px-4 py-3 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <BiUserCircle size={32} className="text-gray-600" />
              <div>
                <p className="font-medium text-sm text-gray-800">
                  {displayName ?? "Admin User"}
                </p>
                <p className="text-xs text-gray-500">{user.email ?? ""}</p>
              </div>
            </a>
          </div>
        </div>
      </aside>

      {/* Spacer for fixed navbar */}
      <div className="h-16" />
    </>
  );
}
