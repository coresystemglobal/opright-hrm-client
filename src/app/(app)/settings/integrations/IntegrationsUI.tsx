"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api";
import { fmtDate, timeAgo } from "@/lib/format";
import { useToast } from "@/components/ui/Toast";
import { ActionButton } from "@/components/ui/ActionButton";
import { Dialog, Field, FormError } from "@/components/ui/Dialog";
import { StatusChip, ghostButton, inputClass, primaryButton, secondaryButton } from "@/components/ui/kit";

type Connection = { id: string; status: string; events: string[]; lastError: string | null; lastDeliveredAt: string | null; connectedAt: string };
type App = { provider: string; name: string; category: string; available: boolean; description: string; connection: Connection | null };
type Directory = { apps: App[]; events: string[] };
type ApiKey = { id: string; name: string; prefix: string; scopes: string[]; lastUsedAt: string | null; expiresAt: string | null; revokedAt: string | null; createdAt: string };
type Delivery = { id: string; event: string; statusCode: number | null; success: boolean; error: string | null; durationMs: number; createdAt: string };
type Webhook = { id: string; url: string; description: string | null; events: string[]; isActive: boolean; secretHint: string; lastDelivery: Delivery | null; createdAt: string };

const APP_ICON: Record<string, string> = { slack: "tag", teams: "groups", xero: "account_balance", quickbooks: "receipt_long", google_drive: "add_to_drive", dropbox: "cloud" };
const HOOK_HINT: Record<string, string> = {
  slack: "Slack → Apps → Incoming Webhooks → Add to a channel, then paste the URL (https://hooks.slack.com/…).",
  teams: "In the Teams channel, add a Workflow “Post to a channel when a webhook request is received” (or an Incoming Webhook connector) and paste its URL.",
};

function EventPicker({ events, selected, onChange }: { events: string[]; selected: string[]; onChange: (e: string[]) => void }) {
  return (
    <div className="grid grid-cols-1 gap-xs sm:grid-cols-2">
      {events.map((e) => (
        <label key={e} className="flex items-center gap-xs font-footnote text-footnote text-on-surface">
          <input type="checkbox" checked={selected.includes(e)} onChange={(ev) => onChange(ev.target.checked ? [...selected, e] : selected.filter((x) => x !== e))} className="rounded border-outline-variant text-primary" />
          <code className="text-[12px]">{e}</code>
        </label>
      ))}
    </div>
  );
}

/** App directory (Slack/Teams - static), API keys and signed webhooks via /api/v1/settings. */
export default function IntegrationsUI({ initialDirectory, initialApiKeys, initialWebhooks }: { initialDirectory: Directory; initialApiKeys: ApiKey[]; initialWebhooks: Webhook[] }) {
  const router = useRouter();
  const toast = useToast();
  const [tab, setTab] = useState<"directory" | "keys" | "webhooks">("directory");
  const dir = initialDirectory;
  const [connecting, setConnecting] = useState<App | null>(null);
  const [hookUrl, setHookUrl] = useState("");
  const [appEvents, setAppEvents] = useState<string[]>([]);
  const [newKey, setNewKey] = useState<{ name: string; write: boolean }>({ name: "", write: false });
  const [createdSecret, setCreatedSecret] = useState<{ label: string; value: string } | null>(null);
  const [addingHook, setAddingHook] = useState(false);
  const [hook, setHook] = useState<{ url: string; description: string; events: string[] }>({ url: "", description: "", events: [] });
  const [deliveries, setDeliveries] = useState<{ hook: Webhook; items: Delivery[] } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(fn: () => Promise<void>) {
    setBusy(true);
    setError(null);
    try {
      await fn();
      router.refresh();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const openConnect = (app: App) => {
    setConnecting(app);
    setHookUrl("");
    setAppEvents(app.connection?.events ?? dir.events);
    setError(null);
  };

  const copy = async (text: string) => {
    await navigator.clipboard.writeText(text).catch(() => undefined);
    toast("Copied to clipboard", "success");
  };

  const tabs: [typeof tab, string][] = [["directory", "App Directory"], ["keys", "API Keys"], ["webhooks", "Webhooks"]];

  return (
    <div className="mx-auto w-full max-w-7xl px-margin-mobile py-lg md:px-margin-desktop">
      <div className="mb-lg">
        <h1 className="mb-xs font-display-mobile text-display-mobile text-on-surface md:font-display md:text-display">Integrations</h1>
        <p className="mb-lg font-body text-body text-on-surface-variant">Connect Opright HRM with your favorite tools to streamline your workflow.</p>
        <div role="tablist" className="hide-scrollbar flex overflow-x-auto border-b border-outline-variant/30">
          {tabs.map(([key, label]) => (
            <button key={key} type="button" role="tab" aria-selected={tab === key} onClick={() => setTab(key)} className={`relative whitespace-nowrap px-md py-sm font-headline text-headline transition-colors ${tab === key ? "text-primary" : "text-on-surface-variant hover:text-on-surface"}`}>
              {label}
              {tab === key && <span className="absolute inset-x-0 -bottom-px h-[2px] rounded-full bg-primary" />}
            </button>
          ))}
        </div>
      </div>

      {tab === "directory" && (
        <div className="grid grid-cols-1 gap-gutter md:grid-cols-2 xl:grid-cols-3">
          {dir.apps.map((app) => (
            <article key={app.provider} className="flex flex-col rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-lg card-shadow">
              <div className="mb-md flex items-start gap-md">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-surface-container-high text-primary">
                  <span className="material-symbols-outlined text-[26px]">{APP_ICON[app.provider] ?? "extension"}</span>
                </span>
                <div>
                  <h2 className="font-title-3 text-title-3 text-on-surface">{app.name}</h2>
                  <p className="font-footnote text-footnote text-on-surface-variant">{app.category}</p>
                  {app.connection && <div className="mt-1"><StatusChip status={app.connection.status} /></div>}
                </div>
              </div>
              <p className="mb-md flex-1 font-body text-footnote text-on-surface-variant">{app.description}</p>
              {app.connection?.lastError && <p className="mb-sm rounded-lg bg-error-container/40 p-xs font-footnote text-[12px] text-on-error-container">{app.connection.lastError}</p>}
              {app.connection?.lastDeliveredAt && <p className="mb-sm font-footnote text-[12px] text-on-surface-variant">Last message {timeAgo(app.connection.lastDeliveredAt)}</p>}
              {app.connection ? (
                <div className="grid grid-cols-3 gap-xs">
                  <button type="button" onClick={() => openConnect(app)} className={`${secondaryButton} px-sm`}>Settings</button>
                  <span className="text-xs text-on-surface-variant self-center">Test: not implemented</span>
                  <span className="text-xs text-on-surface-variant self-center">Disconnect: not implemented</span>
                </div>
              ) : (
                <button type="button" disabled={!app.available} onClick={() => openConnect(app)} className={`${primaryButton} w-full disabled:cursor-not-allowed`}>
                  {app.available ? "Connect" : "Coming soon"}
                </button>
              )}
            </article>
          ))}
        </div>
      )}

      {tab === "keys" && (
        <div className="flex flex-col gap-lg">
          <section className="rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-lg card-shadow">
            <h2 className="mb-xs font-title-3 text-title-3 text-on-surface">Generate API key</h2>
            <p className="mb-md font-footnote text-footnote text-on-surface-variant">
              Keys are generated and stored securely, and shown only once. Authenticating API requests with a key (the <code>x-api-key</code> header) is not enabled yet, so a key does not grant access today. Only admins can create keys.
            </p>
            <form
              className="flex flex-col gap-sm sm:flex-row sm:items-center"
              onSubmit={(e) => {
                e.preventDefault();
                run(async () => {
                  const res = await api<ApiKey & { key: string }>("api/v1/settings/api-keys", { method: "POST", json: { name: newKey.name } });
                  setCreatedSecret({ label: `API key “${res.name}”`, value: res.key });
                  setNewKey({ name: "", write: false });
                });
              }}
            >
              <input value={newKey.name} onChange={(e) => setNewKey((k) => ({ ...k, name: e.target.value }))} required minLength={2} placeholder="Key name (e.g. Payroll export job)" className={`${inputClass} flex-1`} />
              <label className="flex items-center gap-xs font-footnote text-footnote text-on-surface">
                <input type="checkbox" checked={newKey.write} onChange={(e) => setNewKey((k) => ({ ...k, write: e.target.checked }))} className="rounded border-outline-variant text-primary" />
                Allow writes
              </label>
              <button type="submit" disabled={busy || !newKey.name.trim()} className={primaryButton}>Generate</button>
            </form>
            {tab === "keys" && <FormError message={error} />}
          </section>

          <section className="overflow-hidden rounded-xl border border-outline-variant/50 bg-surface-container-lowest card-shadow">
            <table className="w-full text-left">
              <thead className="bg-surface-container-low font-footnote text-footnote text-on-surface-variant">
                <tr>
                  <th className="px-md py-sm font-semibold">Name</th>
                  <th className="px-md py-sm font-semibold">Key</th>
                  <th className="px-md py-sm font-semibold">Access</th>
                  <th className="px-md py-sm font-semibold">Last used</th>
                  <th className="px-md py-sm" />
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/40 font-body text-footnote text-on-surface">
                {initialApiKeys.length === 0 && (
                  <tr><td colSpan={5} className="px-md py-lg text-center text-on-surface-variant">No API keys yet.</td></tr>
                )}
                {initialApiKeys.map((k) => (
                  <tr key={k.id} className={k.revokedAt ? "opacity-50" : ""}>
                    <td className="px-md py-sm font-headline">{k.name}<span className="block font-footnote text-[12px] font-normal text-on-surface-variant">Created {fmtDate(k.createdAt)}</span></td>
                    <td className="px-md py-sm font-mono text-[13px] text-on-surface-variant">{k.prefix}…</td>
                    <td className="px-md py-sm">{k.scopes.includes("write") ? "Read & write" : "Read only"}</td>
                    <td className="px-md py-sm text-on-surface-variant">{k.lastUsedAt ? timeAgo(k.lastUsedAt) : "Never"}</td>
                    <td className="px-md py-sm text-right">
                      {k.revokedAt ? (
                        <StatusChip status="DISCONNECTED" label="Revoked" dot={false} />
                      ) : (
                        <ActionButton path={`api/v1/settings/api-keys/${k.id}`} method="DELETE" confirm="Revoke this key?" success="Key revoked" className={`${ghostButton} text-error`}>Revoke</ActionButton>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </div>
      )}

      {tab === "webhooks" && (
        <div className="flex flex-col gap-lg">
          <section className="flex flex-col items-start justify-between gap-md rounded-xl border border-outline-variant/50 bg-surface-container-lowest p-lg card-shadow sm:flex-row sm:items-center">
            <div>
              <h2 className="font-title-3 text-title-3 text-on-surface">Webhooks</h2>
              <p className="font-footnote text-footnote text-on-surface-variant">
                We POST JSON to your endpoint for the events you choose. Verify the <code>X-Opright-Signature</code> header: <code>t=&lt;unix&gt;,v1=HMAC-SHA256(secret, &quot;t.body&quot;)</code>.
              </p>
            </div>
            <button type="button" onClick={() => (setAddingHook(true), setError(null), setHook({ url: "", description: "", events: [] }))} className={primaryButton}>
              <span className="material-symbols-outlined">add</span>Add endpoint
            </button>
          </section>
          <section className="overflow-hidden rounded-xl border border-outline-variant/50 bg-surface-container-lowest card-shadow">
            <table className="w-full text-left">
              <thead className="bg-surface-container-low font-footnote text-footnote text-on-surface-variant">
                <tr>
                  <th className="px-md py-sm font-semibold">Endpoint</th>
                  <th className="px-md py-sm font-semibold">Events</th>
                  <th className="px-md py-sm font-semibold">Last delivery</th>
                  <th className="px-md py-sm" />
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/40 font-body text-footnote text-on-surface">
                {initialWebhooks.length === 0 && <tr><td colSpan={4} className="px-md py-lg text-center text-on-surface-variant">No webhooks configured.</td></tr>}
                {initialWebhooks.map((w) => (
                  <tr key={w.id}>
                    <td className="max-w-[20rem] px-md py-sm">
                      <span className="block truncate font-mono text-[13px]">{w.url}</span>
                      <span className="block font-footnote text-[12px] text-on-surface-variant">{w.description ?? "No description"} · secret {w.secretHint}</span>
                    </td>
                    <td className="px-md py-sm">{w.events.includes("*") ? "All events" : `${w.events.length} event${w.events.length === 1 ? "" : "s"}`}</td>
                    <td className="px-md py-sm">
                      {w.lastDelivery ? (
                        <span className="flex items-center gap-xs">
                          <StatusChip status={w.lastDelivery.success ? "ACTIVE" : "ERROR"} label={w.lastDelivery.statusCode ? String(w.lastDelivery.statusCode) : w.lastDelivery.success ? "OK" : "Failed"} />
                          <span className="font-footnote text-[12px] text-on-surface-variant">{timeAgo(w.lastDelivery.createdAt)}</span>
                        </span>
                      ) : (
                        <span className="text-on-surface-variant">None yet</span>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-md py-sm text-right">
                      <span className="text-xs text-on-surface-variant mr-sm">Ping: not implemented</span>
                      <span className="text-xs text-on-surface-variant mr-sm">Log: not implemented</span>
                      <ActionButton path={`api/v1/settings/webhooks/${w.id}`} method="DELETE" confirm="Delete?" success="Webhook deleted" className={`${ghostButton} text-error`}>Delete</ActionButton>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </div>
      )}

      <Dialog open={Boolean(connecting)} onClose={() => setConnecting(null)} title={connecting?.connection ? `${connecting.name} settings` : `Connect ${connecting?.name ?? ""}`}>
        {connecting && (
          <form
            className="flex flex-col gap-md"
            onSubmit={(e) => {
              e.preventDefault();
              run(async () => {
                // Backend endpoint not implemented yet
                toast(`${connecting.name} integration not yet implemented in backend.`, "info");
                setConnecting(null);
              });
            }}
          >
            <Field label="Incoming webhook URL" hint={HOOK_HINT[connecting.provider]}>
              <input type="url" required value={hookUrl} onChange={(e) => setHookUrl(e.target.value)} placeholder={connecting.provider === "slack" ? "https://hooks.slack.com/services/…" : "https://…"} className={inputClass} />
            </Field>
            <div>
              <p className="mb-xs font-headline text-footnote text-on-surface">Post these events</p>
              <EventPicker events={dir.events} selected={appEvents} onChange={setAppEvents} />
              <p className="mt-xs font-footnote text-[12px] text-on-surface-variant">Messages never include pay amounts or personal details.</p>
            </div>
            <FormError message={error} />
            <div className="flex justify-end gap-sm">
              <button type="button" onClick={() => setConnecting(null)} className={secondaryButton}>Cancel</button>
              <button type="submit" disabled={busy} className={primaryButton}>{busy ? "Testing…" : "Save & send test"}</button>
            </div>
          </form>
        )}
      </Dialog>

      <Dialog open={addingHook} onClose={() => setAddingHook(false)} title="Add webhook endpoint">
        <form
          className="flex flex-col gap-md"
          onSubmit={(e) => {
            e.preventDefault();
            run(async () => {
              const created = await api<{ secret: string }>("api/v1/settings/webhooks", { method: "POST", json: { url: hook.url, description: hook.description || undefined, events: hook.events.length ? hook.events : ["*"] } });
              setAddingHook(false);
              setCreatedSecret({ label: "Webhook signing secret", value: created.secret });
            });
          }}
        >
          <Field label="Endpoint URL" hint="Must be HTTPS."><input type="url" required value={hook.url} onChange={(e) => setHook((h) => ({ ...h, url: e.target.value }))} placeholder="https://example.com/hooks/opright" className={inputClass} /></Field>
          <Field label="Description (optional)"><input value={hook.description} onChange={(e) => setHook((h) => ({ ...h, description: e.target.value }))} className={inputClass} /></Field>
          <div>
            <p className="mb-xs font-headline text-footnote text-on-surface">Events <span className="font-normal text-on-surface-variant">(none selected = all)</span></p>
            <EventPicker events={dir.events} selected={hook.events} onChange={(events) => setHook((h) => ({ ...h, events }))} />
          </div>
          <FormError message={error} />
          <div className="flex justify-end gap-sm">
            <button type="button" onClick={() => setAddingHook(false)} className={secondaryButton}>Cancel</button>
            <button type="submit" disabled={busy} className={primaryButton}>Add endpoint</button>
          </div>
        </form>
      </Dialog>

      <Dialog open={Boolean(createdSecret)} onClose={() => setCreatedSecret(null)} title="Copy it now">
        {createdSecret && (
          <div className="flex flex-col gap-md">
            <p className="font-body text-footnote text-on-surface-variant">This is the only time the {createdSecret.label.toLowerCase()} is shown. Store it somewhere safe.</p>
            <code className="select-all break-all rounded-lg border border-outline-variant bg-surface-container-low p-sm font-mono text-[13px] text-on-surface">{createdSecret.value}</code>
            <div className="flex justify-end gap-sm">
              <button type="button" onClick={() => copy(createdSecret.value)} className={secondaryButton}><span className="material-symbols-outlined text-[18px]">content_copy</span>Copy</button>
              <button type="button" onClick={() => setCreatedSecret(null)} className={primaryButton}>Done</button>
            </div>
          </div>
        )}
      </Dialog>

      <Dialog open={Boolean(deliveries)} onClose={() => setDeliveries(null)} title="Recent deliveries" wide>
        {deliveries && (
          <ul className="flex flex-col divide-y divide-outline-variant/40">
            {deliveries.items.map((d) => (
              <li key={d.id} className="flex items-center gap-md py-xs font-footnote text-footnote">
                <StatusChip status={d.success ? "ACTIVE" : "ERROR"} label={d.statusCode ? String(d.statusCode) : d.success ? "OK" : "Error"} />
                <code className="flex-1">{d.event}</code>
                <span className="text-on-surface-variant">{d.durationMs} ms</span>
                <span className="text-on-surface-variant">{timeAgo(d.createdAt)}</span>
                {!d.success && (
                    <span className="text-xs text-on-surface-variant">Redelivery not available</span>
                  )}
              </li>
            ))}
            {!deliveries.items.length && <li className="py-md text-center text-on-surface-variant">No deliveries yet.</li>}
          </ul>
        )}
      </Dialog>
    </div>
  );
}
