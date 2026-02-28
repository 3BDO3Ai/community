"use client";

import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useStudentWishlist } from "./useStudentDashboard";
import { initCart, addToCart, removeFromCart, clearCart } from "@/store/slices/cart.slice";
import type { RootState, AppDispatch } from "@/store";
import type { WishlistCourse } from "@/types/student/dashboard.types";

export const useCart = () => {
  const dispatch = useDispatch<AppDispatch>();
  const itemIds = useSelector((state: RootState) => state.cart.itemIds);

  // Fetch wishlist page 1 for course details (API source of truth for pricing)
  const { data, isLoading, isError, refetch } = useStudentWishlist(1);

  // Hydrate cart from localStorage on mount
  useEffect(() => {
    dispatch(initCart());
  }, [dispatch]);

  const allWishlistCourses: WishlistCourse[] = data?.courses ?? [];

  // Cart items = wishlist courses whose IDs are in cart
  const cartItems: WishlistCourse[] = allWishlistCourses.filter((course) =>
    itemIds.includes(course.id)
  );

  const subtotal = cartItems.reduce((sum, c) => sum + (c.price ?? 0), 0);
  const originalTotal = cartItems.reduce(
    (sum, c) => sum + (c.original_price ?? c.price ?? 0),
    0
  );
  const savedAmount = originalTotal - subtotal;

  return {
    itemIds,
    cartItems,
    allWishlistCourses,
    cartCount: itemIds.length,
    subtotal,
    originalTotal,
    savedAmount,
    isLoading,
    isError,
    refetch,
    addItem: (id: number) => dispatch(addToCart(id)),
    removeItem: (id: number) => dispatch(removeFromCart(id)),
    clearAll: () => dispatch(clearCart()),
    isInCart: (id: number) => itemIds.includes(id),
  };
};
