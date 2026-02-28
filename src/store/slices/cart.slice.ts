import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface CartState {
  itemIds: number[];
}

const loadFromStorage = (): number[] => {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem("student_cart");
    return raw ? (JSON.parse(raw) as number[]) : [];
  } catch {
    return [];
  }
};

const saveToStorage = (ids: number[]) => {
  if (typeof window !== "undefined") {
    localStorage.setItem("student_cart", JSON.stringify(ids));
  }
};

const cartSlice = createSlice({
  name: "cart",
  initialState: { itemIds: [] } as CartState,
  reducers: {
    initCart(state) {
      state.itemIds = loadFromStorage();
    },
    addToCart(state, action: PayloadAction<number>) {
      if (!state.itemIds.includes(action.payload)) {
        state.itemIds = [...state.itemIds, action.payload];
        saveToStorage(state.itemIds);
      }
    },
    removeFromCart(state, action: PayloadAction<number>) {
      state.itemIds = state.itemIds.filter((id) => id !== action.payload);
      saveToStorage(state.itemIds);
    },
    clearCart(state) {
      state.itemIds = [];
      if (typeof window !== "undefined") {
        localStorage.removeItem("student_cart");
      }
    },
  },
});

export const { initCart, addToCart, removeFromCart, clearCart } =
  cartSlice.actions;
export default cartSlice.reducer;
