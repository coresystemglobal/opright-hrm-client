import { redirect } from "next/navigation";

/** The interactive tour now runs over the real app (see components/onboarding/ProductTour). */
export default function InteractiveTourPage() {
  redirect("/dashboard/employee?tour=1");
}
