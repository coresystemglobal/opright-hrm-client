// Stitch screen "Employee Profile" overview, backed by /api/v1/employees/:id.
import type { Metadata } from "next";
import Link from "next/link";
import { loadProfile } from "@/lib/server/profile";
import { fmtDate, fullName, titleCase } from "@/lib/format";
import { Avatar } from "@/components/ui/Avatar";
import { Card, Page } from "@/components/ui/kit";
import { ProfileHeader } from "@/components/people/ProfileHeader";

export const metadata: Metadata = { title: "Employee profile" };

function Row({ label, value, href }: { label: string; value?: React.ReactNode; href?: string }) {
  return (
    <div>
      <dt className="font-footnote text-footnote text-on-surface-variant">{label}</dt>
      <dd className="font-body text-body text-on-surface">{value ? href ? <a href={href} className="text-primary hover:underline">{value}</a> : value : <span className="text-on-surface-variant">—</span>}</dd>
    </div>
  );
}

export default async function EmployeeProfilePage({ params }: PageProps<"/people/[id]">) {
  const { id } = await params;
  const p = await loadProfile(id);
  const e = p.employee;
  const address = [e.address?.line1, e.address?.city, e.address?.country].filter(Boolean).join(", ");

  return (
    <Page>
      <ProfileHeader employee={e} tab="overview" canHr={p.canHr} isSelf={p.isSelf} departments={p.departments} jobTitles={p.jobTitles} managers={p.managers} />
      <div className="grid grid-cols-1 gap-gutter lg:grid-cols-3">
        <div className="flex flex-col gap-gutter lg:col-span-2">
          <Card title="Contact Information">
            <dl className="grid grid-cols-1 gap-md p-md sm:grid-cols-2">
              <Row label="Email Address" value={e.email} href={`mailto:${e.email}`} />
              <Row label="Phone Number" value={e.phone} href={e.phone ? `tel:${e.phone}` : undefined} />
              {p.canSeePrivate && <Row label="Home Address" value={address} />}
              <Row label="Work mode" value={e.workMode ? titleCase(e.workMode) : undefined} />
            </dl>
          </Card>

          <Card title="Skills & Expertise">
            <div className="flex flex-wrap gap-sm p-md">
              {e.skills.length ? (
                e.skills.map((s) => (
                  <span key={s} className="rounded-full bg-surface-container-high px-md py-1 font-body text-footnote text-on-surface">
                    {s}
                  </span>
                ))
              ) : (
                <p className="font-body text-body text-on-surface-variant">{p.isSelf ? "Add your skills with “Edit my details”." : "No skills listed yet."}</p>
              )}
            </div>
          </Card>
        </div>

        <div className="flex flex-col gap-gutter">
          {p.canSeePrivate && (
            <Card title="Emergency Contact">
              <div className="flex items-center gap-md p-md">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-error-container/40 text-error">
                  <span className="material-symbols-outlined">favorite</span>
                </span>
                {e.emergencyContact?.name ? (
                  <div>
                    <p className="font-headline text-headline text-on-surface">{e.emergencyContact.name}</p>
                    <p className="font-footnote text-footnote text-on-surface-variant">{e.emergencyContact.relationship}</p>
                    <p className="font-body text-footnote text-on-surface">{e.emergencyContact.phone}</p>
                  </div>
                ) : (
                  <p className="font-body text-body text-on-surface-variant">Not provided</p>
                )}
              </div>
            </Card>
          )}

          <Card title="Reporting" action={<Link href="/people/org-chart" className="font-footnote text-footnote text-primary hover:underline">Org chart</Link>}>
            <div className="flex flex-col gap-md p-md">
              {e.manager ? (
                <Link href={`/people/${e.manager.id}`} className="flex items-center gap-md rounded-lg p-xs hover:bg-surface-container-low">
                  <Avatar src={e.manager.avatarUrl} firstName={e.manager.firstName} lastName={e.manager.lastName} size={36} />
                  <div>
                    <p className="font-headline text-footnote text-on-surface">{fullName(e.manager)}</p>
                    <p className="font-footnote text-[12px] text-on-surface-variant">Manager · {e.manager.jobTitle}</p>
                  </div>
                </Link>
              ) : (
                <p className="font-footnote text-footnote text-on-surface-variant">No manager assigned.</p>
              )}
              {e.directReports.length > 0 && (
                <div>
                  <p className="mb-xs font-footnote text-footnote text-on-surface-variant">Direct reports ({e.directReports.length})</p>
                  <ul className="flex flex-col gap-xs border-l border-outline-variant/60 pl-md">
                    {e.directReports.map((r) => (
                      <li key={r.id}>
                        <Link href={`/people/${r.id}`} className="flex items-center gap-sm rounded-lg p-xs hover:bg-surface-container-low">
                          <Avatar src={r.avatarUrl} firstName={r.firstName} lastName={r.lastName} size={28} />
                          <span className="font-body text-footnote text-on-surface">{fullName(r)}</span>
                          <span className="truncate font-footnote text-[12px] text-on-surface-variant">{r.jobTitle}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              <p className="font-footnote text-footnote text-on-surface-variant">Joined {fmtDate(e.hireDate)}</p>
            </div>
          </Card>
        </div>
      </div>
    </Page>
  );
}
