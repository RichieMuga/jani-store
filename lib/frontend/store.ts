import { configureStore } from "@reduxjs/toolkit";

import mobileModalSlice from "@/lib/frontend/features/modals/mobileModalSlice";
import accountSlice from "@/lib/frontend/features/dropdowns/accountsSlice";
import reviewSlice from "@/lib/frontend/features/dropdowns/reviewsSlice";
import categoryFilterSlice from "@/lib/frontend/features/dropdowns/categoryFilterSlice";
import helpDropdownSlice from "@/lib/frontend/features/dropdowns/helpSlice";
import cartSlice from "@/lib/frontend/features/buttons/cartSliceButton";
import quantitySlice from "@/lib/frontend/features/dropdowns/quantitySlice";
import filterModalSlice from "@/lib/frontend/features/modals/filterModalSlice";
import inventoryModal from "@/lib/frontend/features/modals/inventoryModal";
import categoryModalSlice from "@/lib/frontend/features/modals/categoryModalSlice";
import sizeModalSlice from "@/lib/frontend/features/modals/sizeModalSlice";
import shipmentModalSlice from "@/lib/frontend/features/modals/shipmentModalSlice";
import customerModalSlice from "@/lib/frontend/features/modals/customerModalSlice";
import promoModalSlice from "@/lib/frontend/features/modals/promoModalSlice";
import refundModalSlice from "@/lib/frontend/features/modals/rerfundsModalSlice";
import loginModalSlice from "@/lib/frontend/features/modals/loginModalSlice";
import sellerLoginModalSlice from "@/lib/frontend/features/modals/sellerLoginModalSlice";
import adminLoginModalSlice from "./features/modals/adminLoginModalSlice";
import cartSliceCustom from "@/lib/frontend/features/custom/cartSlice";
import userSlice from "@/lib/frontend/features/user/userSlice";
import colorModalSlice from "@/lib/frontend/features/modals/colorModalSlice";

export const makeStore = () => {
  return configureStore({
    reducer: {
      // modals
      mobileModal: mobileModalSlice,
      filterModal: filterModalSlice,
      inventoryModal: inventoryModal,
      categoryModal: categoryModalSlice,
      sizeModal: sizeModalSlice,
      colorModal: colorModalSlice,
      shipments: shipmentModalSlice,
      customerModal: customerModalSlice,
      promoModals: promoModalSlice,
      refundModals: refundModalSlice,
      loginModal: loginModalSlice,
      sellerLoginModal: sellerLoginModalSlice,
      adminLoginModal: adminLoginModalSlice,
      // dropdwons
      account: accountSlice,
      review: reviewSlice,
      category: categoryFilterSlice,
      help: helpDropdownSlice,
      quantity: quantitySlice,
      // buttons
      cart: cartSlice,
      // user
      user: userSlice,
      // custom
      cartCustom: cartSliceCustom,
    },
  });
};

// Infer the type of makeStore
export type AppStore = ReturnType<typeof makeStore>;
// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
