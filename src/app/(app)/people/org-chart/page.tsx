// Stitch screen "Organization Chart", backed by /api/v1/employees/org-chart.
import type { Metadata } from "next";
import Link from "next/link";
import { serverApi } from "@/lib/server/api";
import { fullName } from "@/lib/format";
import type { OrgNode } from "@/lib/types";
import { Avatar } from "@/components/ui/Avatar";
import { EmptyState, Page, PageHeader } from "@/components/ui/kit";
import "./styles.css";

export const metadata: Metadata = { title: "Organization chart" };

function Node({ node, depth }: { node: OrgNode; depth: number }) {
  return (
    <li className="org-branch">
      <Link
        href={`/people/${node.id}`}
        className="org-node relative mx-auto flex w-[240px] items-center gap-md rounded-xl border border-outline-variant bg-surface-container-lowest p-md text-left shadow-sm"
      >
        <Avatar src={node.avatarUrl} firstName={node.firstName} lastName={node.lastName} size={44} />
        <span className="min-w-0">
          <span className="block truncate font-headline text-headline text-on-surface">{fullName(node)}</span>
          <span className="block truncate font-footnote text-footnote text-on-surface-variant">{node.jobTitle}</span>
          {node.department && <span className="block truncate font-footnote text-[11px] text-primary">{node.department.name}</span>}
        </span>
        {node.reports.length > 0 && (
          <span className="absolute -bottom-3 left-1/2 flex h-6 min-w-6 -translate-x-1/2 items-center justify-center rounded-full border border-outline-variant bg-surface-container-lowest px-1 font-footnote text-[11px] text-on-surface-variant">
            {node.reports.length}
          </span>
        )}
      </Link>
      {node.reports.length > 0 && depth < 6 && (
        <ul className="org-children">
          {node.reports.map((r) => (
            <Node key={r.id} node={r} depth={depth + 1} />
          ))}
        </ul>
      )}
    </li>
  );
}

export default async function OrgChartPage() {
  const roots = await serverApi<OrgNode[]>("api/v1/employees/org-chart");
  const count = (n: OrgNode): number => 1 + n.reports.reduce((s, r) => s + count(r), 0);
  const total = roots.reduce((s, r) => s + count(r), 0);

  return (
    <Page wide>
      <PageHeader title="Organization Chart" subtitle={`${total} people · reporting lines come from each employee's manager.`} />
      {roots.length ? (
        <div className="overflow-x-auto rounded-xl border border-outline-variant/50 bg-surface-container-low p-xl">
          <ul className="org-tree mx-auto w-max">
            {roots.map((r) => (
              <Node key={r.id} node={r} depth={0} />
            ))}
          </ul>
        </div>
      ) : (
        <EmptyState icon="account_tree" title="No reporting lines yet" body="Set a manager on employee profiles to build the chart." action={{ label: "Open directory", href: "/people" }} />
      )}
    </Page>
  );
}
