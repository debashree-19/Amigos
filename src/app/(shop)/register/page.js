import { Suspense } from "react";
import AuthCard from "@/components/shop/AuthCard";
import RegisterForm from "./RegisterForm";

export const metadata = { title: "Create account" };

export default function RegisterPage() {
  return (
    <AuthCard
      title="Create account"
      subtitle="Order instruments with GST invoices and track every order."
    >
      <Suspense>
        <RegisterForm />
      </Suspense>
    </AuthCard>
  );
}
