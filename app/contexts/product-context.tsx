"use client"

import { createContext, useContext, ReactNode } from "react"
import { ProductData } from "@/app/types/product"

const ProductContext = createContext<ProductData | undefined>(undefined)

export function ProductProvider({ 
  children, 
  product 
}: { 
  children: ReactNode
  product: ProductData 
}) {
  return (
    <ProductContext.Provider value={product}>
      {children}
    </ProductContext.Provider>
  )
}

export function useProduct() {
  const context = useContext(ProductContext)
  if (context === undefined) {
    throw new Error("useProduct must be used within a ProductProvider")
  }
  return context
}
