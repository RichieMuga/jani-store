import { createSlice, type PayloadAction } from "@reduxjs/toolkit"

export interface CartItemCustom {
  id: string
  cartId: string
  productId: string
  quantity: number
  product: {
    id: string
    storeId: string
    productName: string
    price: string
    categoryId: string
    description: string
    isDigital: boolean
    SKU: string | null
    stockQuantity: number
    lowStockThreshold: number
    createdAt: string
    updatedAt: string
    brandId: string | null
    images: Array<{
      id: string
      productId: string
      imageUrl: string
      caption: string
      orderIndex: number
      isCover: boolean
      createdAt: string
      updatedAt: string
    }>
    store: {
      id: string
      storeName: string
    }
    brand: { id: string; name: string } | null
  }
  createdAt: string
  updatedAt: string
}

export interface CartStateCustom {
  cartId: string | null
  items: CartItemCustom[]
  itemCount: number
  subtotal: string
  loading: boolean
  error: string | null
}

const initialState: CartStateCustom = {
  cartId: null,
  items: [],
  itemCount: 0,
  subtotal: "0.00",
  loading: false,
  error: null,
}

const cartSliceCustom = createSlice({
  name: "cart",
  initialState,
  reducers: {
    setCart: (state, action: PayloadAction<any>) => {
      state.cartId = action.payload.id
      state.items = action.payload.cartItems
      state.itemCount = action.payload.summary.itemCount
      state.subtotal = action.payload.summary.subtotal
      state.error = null
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload
    },
    incrementItemCount: (state, action: PayloadAction<number>) => {
      // Increment item count by the quantity added (default 1)
      state.itemCount += action.payload
    },
    updateQuantity: (state, action: PayloadAction<{ cartItemId: string; quantity: number }>) => {
      const item = state.items.find((i) => i.id === action.payload.cartItemId)
      if (item) {
        item.quantity = action.payload.quantity
        // Recalculate totals
        state.itemCount = state.items.reduce((sum, i) => sum + i.quantity, 0)
        state.subtotal = state.items.reduce((sum, i) => sum + Number(i.product.price) * i.quantity, 0).toFixed(2)
      }
    },
    removeItem: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((i) => i.id !== action.payload)
      state.itemCount = state.items.reduce((sum, i) => sum + i.quantity, 0)
      state.subtotal = state.items.reduce((sum, i) => sum + Number(i.product.price) * i.quantity, 0).toFixed(2)
    },
    clearCart: (state) => {
      state.cartId = null
      state.items = []
      state.itemCount = 0
      state.subtotal = "0.00"
      state.error = null
    },
  },
})

export const { setCart, setLoading, setError, incrementItemCount, updateQuantity, removeItem, clearCart } = cartSliceCustom.actions
export default cartSliceCustom.reducer
