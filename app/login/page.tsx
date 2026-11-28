import type { Metadata } from "next";
import LoginForm from "@/components/auth/LoginForm";

export const metadata: Metadata = {
  title: "Log in — WishNest",
  description: "Sign in to manage and share your WishNest wishlist.",
};

interface LoginPageProps {
  searchParams: {
    error?: string;
    next?: string;
  };
}

export default function LoginPage({ searchParams }: LoginPageProps) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-border bg-card shadow-2xl">
        {/* Warm orange-to-red brand header inside the centered card */}
        <div className="bg-header-gradient px-6 py-7 text-center">
          <h1 className="font-display text-4xl tracking-wider text-white">
            WISHNEST
          </h1>
          <p className="mt-1.5 text-sm text-white/90">
            Save every wish. Share with the people who matter.
          </p>
        </div>

        {/* Auth controls */}
        <div className="p-6 sm:p-8">
          <LoginForm
            initialError={searchParams.error}
            nextPath={searchParams.next}
          />
        </div>
      </div>
    </main>
  );
}
