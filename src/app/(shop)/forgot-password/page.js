import AuthCard from "@/components/shop/AuthCard";
import ForgotPasswordForm from "./ForgotPasswordForm";

export const metadata = { title: "Forgot Password", robots: { index: false } };

export default function ForgotPasswordPage() {
  return (
    <AuthCard
      title="Forgot Password"
      subtitle="Enter the email you registered with and we'll send you a link to choose a new password."
    >
      <ForgotPasswordForm />
    </AuthCard>
  );
}
