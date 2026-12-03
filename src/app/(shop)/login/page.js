import { Suspense } from "react";
import AuthCard from "@/components/shop/AuthCard";
import LoginForm from "./LoginForm";

export const metadata = { title: "Login" };

export default function LoginPage() {
  return (
    <AuthCard
      title="Login"
      subtitle="Sign in to track orders and check out faster."
    >
      <Suspense>
        <LoginForm />
      </Suspense>
    </AuthCard>
  );
}
