'use client'

import Link from "next/link"

interface CustomerCareItem {
  label: string
  href: string
}

const customerCareItems: CustomerCareItem[] = [
  { label: "FAQs", href: "/faqs" },
  { label: "Contact Us", href: "/contact" },
  { label: "Return and Refund Policy", href: "/return-policy" },
  { label: "Terms of Service", href: "/terms-of-service" },
]

export default function CustomerCare() {
  return (
    <div className="w-full max-w-md mx-auto pl-4">
      <h2 className="text-lg font-semibold mb-4">Customer Care</h2>
      <ul className="space-y-1 ml-4">
        {customerCareItems.map((item, index) => (
          <li key={index}>
            <Link
              href={item.href}
              className="block py-2 px-3 text-sm text-gray-700 hover:bg-gray-100 hover:text-primary rounded-md transition-colors hover:text-primaryGreen"
            >
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
