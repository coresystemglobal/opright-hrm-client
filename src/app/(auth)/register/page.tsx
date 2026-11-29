// Ported from Stitch screen "Create account"
import type { Metadata } from "next";
import { RegisterWizard } from "@/components/auth/RegisterWizard";
import "./styles.css";

export const metadata: Metadata = { title: "Create account" };

export default function CreateAccountPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-margin-mobile">
      <RegisterWizard />
    </div>
  );
}
