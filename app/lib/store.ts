import { configureStore } from "@reduxjs/toolkit";

import mobileModalSlice from "@/app/lib/features/modals/mobileModalSlice";
import accountSlice from "@/app/lib/features/dropdowns/accountsSlice";
import reviewSlice from "@/app/lib/features/dropdowns/reviewsSlice";
import categoryFilterSlice from "@/app/lib/features/dropdowns/categoryFilterSlice";
import helpDropdownSlice from "@/app/lib/features/dropdowns/helpSlice";
import cartSlice from "@/app/lib/features/buttons/cartSlice";
import quantitySlice from "@/app/lib/features/dropdowns/quantitySlice";
import filterModalSlice from "@/app/lib/features/modals/filterModalSlice";
import inventoryModal from "@/app/lib/features/modals/inventoryModal";
import categoryModalSlice from "@/app/lib/features/modals/categoryModalSlice";
import sizeModalSlice from "@/app/lib/features/modals/sizeModalSlice";
import shipmentModalSlice from "@/app/lib/features/modals/shipmentModalSlice"
import customerModalSlice from "@/app/lib/features/modals/customerModalSlice"
import promoModalSlice from "@/app/lib/features/modals/promoModalSlice"
import refundModalSlice from "@/app/lib/features/modals/rerfundsModalSlice"

export const makeStore = () => {
  return configureStore({
    reducer: {
      // modals
      mobileModal: mobileModalSlice,
      filterModal: filterModalSlice,
      inventoryModal: inventoryModal,
      categoryModal: categoryModalSlice,
      sizeModal: sizeModalSlice,
      shipments: shipmentModalSlice,
      customerModal: customerModalSlice,
      promoModals: promoModalSlice,
      refundModals: refundModalSlice,
      // dropdwons
      account: accountSlice,
      review: reviewSlice,
      category: categoryFilterSlice,
      help: helpDropdownSlice,
      quantity: quantitySlice,
      // buttons
      cart: cartSlice,
    },
  });
};

// Infer the type of makeStore
export type AppStore = ReturnType<typeof makeStore>;
// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
