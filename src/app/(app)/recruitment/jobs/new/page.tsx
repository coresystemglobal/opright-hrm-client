import type { Metadata } from "next";
import { serverApi } from "@/lib/server/api";
import type { Department } from "@/lib/types";
import { Page, PageHeader } from "@/components/ui/kit";
import { JobForm } from "@/components/recruitment/JobForm";

export const metadata: Metadata = { title: "New job" };

export default async function NewJobPage() {
  const departments = await serverApi<Department[]>("api/v1/departments");
  return (
    <Page>
      <PageHeader title="New Job" subtitle="Saved as a draft. Publish it from the job page when it's ready." />
      <section className="max-w-[48rem] rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-lg card-shadow">
        <JobForm departments={departments.map((d) => d.name)} />
      </section>
    </Page>
  );
}
