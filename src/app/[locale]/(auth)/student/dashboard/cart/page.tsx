import CartView from "@/components/student/cart/CartView";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Shopping Cart - Delveng",
  description: "Review your selected courses and proceed to checkout",
};

export default function CartPage() {
  return <CartView />;
}
