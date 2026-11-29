// Stitch screen "Help Center", backed by /api/v1/help.
import type { Metadata } from "next";
import Link from "next/link";
import { serverApi, serverApiOr } from "@/lib/server/api";
import { fmtDate } from "@/lib/format";
import { Markdown } from "@/components/assistant/Markdown";
import { ArticleFeedback } from "@/components/help/ArticleFeedback";
import { EmptyState, Page } from "@/components/ui/kit";

export const metadata: Metadata = { title: "Help center" };

type ArticleSummary = { id: string; slug: string; title: string; summary: string; category: string; views: number };
type Category = { key: string; name: string; description: string; icon: string; articleCount: number };
type Article = ArticleSummary & { body: string; updatedAt: string; related: ArticleSummary[] };
type Status = { status: string; components: Record<string, string>; checkedAt: string };

export default async function HelpCenterPage({ searchParams }: PageProps<"/help">) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q : "";
  const category = typeof sp.category === "string" ? sp.category : "";
  const slug = typeof sp.article === "string" ? sp.article : "";

  const [categories, articles, status, article] = await Promise.all([
    serverApi<Category[]>("api/v1/help/categories"),
    serverApi<ArticleSummary[]>(`api/v1/help/articles?${new URLSearchParams({ ...(q && { search: q }), ...(category && { category }) })}`),
    serverApiOr<Status | null>("api/v1/help/status", null),
    slug ? serverApiOr<Article | null>(`api/v1/help/articles/${slug}`, null) : Promise.resolve(null),
  ]);
  const catName = (k: string) => categories.find((c) => c.key === k)?.name ?? k;

  return (
    <Page>
      <section className="mb-xl rounded-2xl bg-gradient-to-br from-primary-fixed/60 via-surface-container-low to-secondary-fixed/40 px-md py-2xl text-center">
        <h1 className="font-title-1 text-title-1 text-on-surface md:font-display md:text-display">How can we help you today?</h1>
        <p className="mb-lg mt-xs font-body text-body text-on-surface-variant">Find answers, how-tos and company policies.</p>
        <form action="/help" className="mx-auto flex max-w-[36rem] gap-xs rounded-xl bg-surface-container-lowest p-xs shadow-level-2">
          <span className="material-symbols-outlined self-center pl-sm text-on-surface-variant">search</span>
          <input name="q" defaultValue={q} placeholder="Search for articles, features, or topics…" aria-label="Search help" className="flex-1 border-0 bg-transparent font-body text-body text-on-surface focus:ring-0" />
          <button type="submit" className="rounded-lg bg-primary-container px-md py-2 font-headline text-footnote text-on-primary-container">Search</button>
        </form>
      </section>

      {article ? (
        <div className="grid grid-cols-1 gap-lg lg:grid-cols-[1fr_18rem]">
          <article className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-lg card-shadow">
            <Link href={`/help?category=${article.category}`} className="mb-sm inline-flex items-center gap-xs font-footnote text-footnote text-primary hover:underline">
              <span className="material-symbols-outlined text-[16px]">arrow_back</span>
              {catName(article.category)}
            </Link>
            <h2 className="font-title-1 text-title-1 text-on-surface">{article.title}</h2>
            <p className="mb-lg font-footnote text-footnote text-on-surface-variant">Updated {fmtDate(article.updatedAt)} · {article.views.toLocaleString()} views</p>
            <div className="font-body text-body text-on-surface">
              <Markdown text={article.body} />
            </div>
            <div className="mt-lg border-t border-outline-variant/40 pt-md">
              <ArticleFeedback articleId={article.id} />
            </div>
          </article>
          <aside className="flex flex-col gap-md">
            <section className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-md card-shadow">
              <h3 className="mb-sm font-headline text-headline text-on-surface">Related</h3>
              <ul className="flex flex-col gap-sm">
                {article.related.map((r) => (
                  <li key={r.id}><Link href={`/help?article=${r.slug}`} className="font-body text-footnote text-primary hover:underline">{r.title}</Link></li>
                ))}
                {!article.related.length && <li className="font-footnote text-footnote text-on-surface-variant">No related articles.</li>}
              </ul>
            </section>
            <Link href="/assistant" className="flex items-center gap-sm rounded-xl bg-primary-container p-md font-headline text-footnote text-on-primary-container">
              <span className="material-symbols-outlined fill">auto_awesome</span>Still stuck? Ask the AI assistant
            </Link>
          </aside>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-lg lg:grid-cols-[1fr_20rem]">
          <div>
            {q || category ? (
              <>
                <div className="mb-md flex items-center justify-between">
                  <h2 className="font-title-3 text-title-3 text-on-surface">{q ? `Results for “${q}”` : catName(category)}</h2>
                  <Link href="/help" className="font-footnote text-footnote text-primary hover:underline">All topics</Link>
                </div>
                {articles.length ? (
                  <ul className="flex flex-col gap-sm">
                    {articles.map((a) => (
                      <li key={a.id}>
                        <Link href={`/help?article=${a.slug}`} className="block rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-md card-shadow hover:border-primary-container/50">
                          <p className="font-headline text-headline text-on-surface">{a.title}</p>
                          <p className="font-body text-footnote text-on-surface-variant">{a.summary}</p>
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <EmptyState icon="search_off" title="No articles found" body="Try different words, or ask the AI assistant." action={{ label: "Ask the assistant", href: "/assistant" }} />
                )}
              </>
            ) : (
              <>
                <h2 className="mb-md font-title-3 text-title-3 text-on-surface">Browse by Category</h2>
                <div className="grid grid-cols-1 gap-gutter sm:grid-cols-2">
                  {categories.map((c) => (
                    <Link key={c.key} href={`/help?category=${c.key}`} className="group rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-md card-shadow hover:border-primary-container/50">
                      <span className="mb-sm flex h-10 w-10 items-center justify-center rounded-lg bg-primary-fixed text-primary transition-transform group-hover:scale-110">
                        <span className="material-symbols-outlined">{c.icon}</span>
                      </span>
                      <p className="font-headline text-headline text-on-surface">{c.name}</p>
                      <p className="font-body text-footnote text-on-surface-variant">{c.description}</p>
                      <p className="mt-xs font-footnote text-[12px] text-on-surface-variant">{c.articleCount} article{c.articleCount === 1 ? "" : "s"}</p>
                    </Link>
                  ))}
                </div>
              </>
            )}
          </div>
          <aside className="flex flex-col gap-md">
            <section className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-md card-shadow">
              <h3 className="mb-sm font-headline text-headline text-on-surface">Popular Articles</h3>
              <ul className="flex flex-col divide-y divide-outline-variant/40">
                {[...articles].sort((a, b) => b.views - a.views).slice(0, 5).map((a) => (
                  <li key={a.id} className="py-xs">
                    <Link href={`/help?article=${a.slug}`} className="font-body text-footnote text-on-surface hover:text-primary">{a.title}</Link>
                    <p className="flex items-center gap-1 font-footnote text-[11px] text-on-surface-variant"><span className="material-symbols-outlined text-[14px]">visibility</span>{a.views.toLocaleString()} views</p>
                  </li>
                ))}
              </ul>
            </section>
            {status && (
              <section className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-md card-shadow">
                <h3 className="mb-sm flex items-center gap-xs font-headline text-headline text-on-surface">
                  <span className={`h-2.5 w-2.5 rounded-full ${status.status === "operational" ? "bg-success" : "bg-warning"}`} />
                  System Status
                </h3>
                <ul className="flex flex-col gap-xs font-footnote text-footnote">
                  {Object.entries(status.components).map(([k, v]) => (
                    <li key={k} className="flex justify-between"><span className="capitalize text-on-surface-variant">{k}</span><span className={v === "operational" ? "text-success" : "text-error"}>{v}</span></li>
                  ))}
                </ul>
              </section>
            )}
          </aside>
        </div>
      )}
    </Page>
  );
}
