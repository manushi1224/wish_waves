import { redirect } from "next/navigation";

// Logged-in users landing on "/" go straight to their wishlist at "/list".
// Logged-out users are already redirected to "/login" by middleware.
export default function RootPage() {
  redirect("/list");
}
