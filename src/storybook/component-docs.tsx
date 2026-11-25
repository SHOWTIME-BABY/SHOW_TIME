/// <reference types="vite/client" />
// Lives in src/ so Tailwind sees its classes (it scans src, not .storybook).
import { Primary, Stories, Unstyled, useOf } from "@storybook/addon-docs/blocks";
import type { ComponentMeta, PropDef } from "@/components/meta.types";

// The Docs page of every component, built from its .meta.ts (ADR 0011), so what people read
// here is exactly what coding agents read. Organised like IBM Carbon and Shopify Polaris: an
// overview with the live component, when to use it, variants, examples, do's and don'ts,
// accessibility, props, design tokens, related components and where each rule was decided.
// Stories without metadata (screens, review rounds) get the plain list of examples.

const metas = Object.values(import.meta.glob<{ default: ComponentMeta }>("../components/**/*.meta.ts", { eager: true })).map((m) => m.default);

const layerLabel: Record<ComponentMeta["component"]["layer"], string> = {
  primitive: "Primitive",
  showtime: "Showtime component",
  "screen-part": "Screen part",
};

export function ComponentDocs() {
  const { preparedMeta } = useOf("meta", ["meta"]);
  const meta = metas.find((m) => m.component.story === preparedMeta.title);

  if (!meta) {
    return (
      <Unstyled>
        <div className="flex flex-col gap-lg">
          <h1 className="text-display-sm font-title">{preparedMeta.title.split("/").at(-1)}</h1>
          <Stories title="" includePrimary />
        </div>
      </Unstyled>
    );
  }

  const { component: c, aiHints: hints, relationships: rel } = meta;
  const variantRows = Object.entries(meta.variants.purpose);
  const tokenGroups = Object.entries(meta.tokens).filter(([, v]) => v && Object.keys(v).length) as [string, Record<string, string>][];
  const related = [
    ["Requires", rel.requires],
    ["Goes inside", rel.mustBeChildOf],
    ["Contains", rel.mustBeParentOf],
    ["Often used with", rel.commonPartners],
    ["Can sit next to", rel.optionalSibling],
    ["Emits", rel.triggers],
    ["Shares with its children", rel.exposesState],
  ].filter(([, list]) => list && (list as string[]).length) as [string, string[]][];

  const sections = [
    ["overview", "Overview"],
    ["when-to-use", "When to use"],
    variantRows.length ? ["variants", "Variants"] : null,
    ["examples", "Examples"],
    ["best-practices", "Best practices"],
    ["accessibility", "Accessibility"],
    ["props", "Props"],
    tokenGroups.length ? ["tokens", "Design tokens"] : null,
    related.length || rel.blocksWhen?.length ? ["related", "Behaviour and related"] : null,
    ["sources", "Sources"],
  ].filter(Boolean) as [string, string][];

  return (
    <Unstyled>
      <div className="mx-auto grid max-w-300 gap-xl text-foreground xl:grid-cols-[minmax(0,1fr)_12rem]">
        <article className="flex min-w-0 flex-col gap-xl">
          <header id="overview" className="flex flex-col gap-md border-b pb-xl">
            <p className="text-label text-primary">{layerLabel[c.layer]}</p>
            <h1 className="text-display-sm font-title">{c.name}</h1>
            <p className="max-w-170 text-title-sm text-muted-foreground">{c.description}</p>
            <div className="flex flex-wrap gap-2 text-caption">
              <Chip>{c.category}</Chip>
              <Chip>{c.type}</Chip>
              <Chip>{hints.priority} priority</Chip>
            </div>
            <dl className="grid gap-x-lg gap-y-2 text-label sm:grid-cols-[auto_1fr]">
              <dt className="text-muted-foreground">Import</dt>
              <dd>
                <code className="rounded-sm bg-card px-2 py-1 font-mono text-caption">
                  import {"{ "}
                  {c.exports.join(", ")}
                  {" }"} from &quot;@/{c.path.replace(/^src\//, "").replace(/\.tsx?$/, "")}&quot;
                </code>
              </dd>
              {c.wonder?.length ? (
                <>
                  <dt className="text-muted-foreground">In Wonder</dt>
                  <dd>{c.wonder.join(" · ")}</dd>
                </>
              ) : null}
            </dl>
          </header>

          <div className="overflow-hidden rounded-card border">
            <Primary />
          </div>

          <Section id="when-to-use" title="When to use">
            <ul className="flex list-disc flex-col gap-2 pl-5 text-body">
              {hints.usage.useCases.map((u) => (
                <li key={u}>{u}</li>
              ))}
            </ul>
            {Object.keys(hints.selectionCriteria).length ? (
              <Table head={["If you need…", "Use"]} rows={Object.entries(hints.selectionCriteria)} />
            ) : null}
          </Section>

          {variantRows.length ? (
            <Section id="variants" title="Variants">
              <Table
                head={["Variant", "When to pick it"]}
                rows={variantRows.map(([key, purpose]) => {
                  const [axis, value] = key.split(".");
                  return [
                    <span key={key} className="flex flex-col">
                      <code className="font-mono text-label text-foreground">{value}</code>
                      <span className="text-caption text-muted-foreground">{axis}</span>
                    </span>,
                    purpose,
                  ];
                })}
              />
              {meta.variants.invalidCombinations?.length ? (
                <Callout tone="warning" title="Combinations not to use">
                  <ul className="flex flex-col gap-1">
                    {meta.variants.invalidCombinations.map((ic) => (
                      <li key={ic.reason}>
                        <code className="font-mono">{Object.entries(ic.axes).map(([a, v]) => `${a}=${v}`).join(" + ")}</code>: {ic.reason}
                      </li>
                    ))}
                  </ul>
                </Callout>
              ) : null}
            </Section>
          ) : null}

          <Section id="examples" title="Examples">
            <div className="[&_.docs-story]:rounded-card">
              <Stories title="" includePrimary={false} />
            </div>
          </Section>

          <Section id="best-practices" title="Best practices">
            {hints.usage.commonPatterns.length ? (
              <div className="flex flex-col gap-sm">
                <h3 className="text-title-sm font-title">Patterns</h3>
                <div className="grid gap-sm md:grid-cols-2">
                  {hints.usage.commonPatterns.map((p) => (
                    <div key={p.name} className="flex flex-col gap-1 rounded-card border p-inset-md">
                      <p className="text-label font-title">{p.name}</p>
                      <p className="text-label text-muted-foreground">{p.composition}</p>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
            {hints.usage.antiPatterns.length ? (
              <div className="flex flex-col gap-md">
                <h3 className="text-title-sm font-title">Do&apos;s and don&apos;ts</h3>
                {hints.usage.antiPatterns.map((ap) => (
                  <div key={ap.scenario} className="grid gap-sm md:grid-cols-2">
                    <DoDont kind="do" text={ap.alternative} />
                    <DoDont kind="dont" text={ap.scenario} why={ap.reason} />
                  </div>
                ))}
              </div>
            ) : null}
          </Section>

          <Section id="accessibility" title="Accessibility">
            <dl className="grid gap-sm">
              <A11y term="Role and structure" text={rel.role} />
              <A11y term="Keyboard" text={rel.keyboardSupport} />
              <A11y term="Screen readers" text={rel.screenReader} />
            </dl>
          </Section>

          <Section id="props" title="Props">
            <Table
              head={["Name", "Type", "Default", "Description"]}
              rows={Object.entries(meta.props).map(([name, p]: [string, PropDef]) => [
                <span key={name} className="flex flex-col gap-0.5">
                  <code className="font-mono text-label text-foreground">{name}</code>
                  {p.required ? <span className="text-caption text-primary">required</span> : null}
                </span>,
                <code key="t" className="font-mono text-caption break-words">{p.type}</code>,
                p.default ? <code key="d" className="font-mono text-caption">{p.default}</code> : <span key="d" className="text-muted-foreground">–</span>,
                p.description,
              ])}
            />
          </Section>

          {tokenGroups.length ? (
            <Section id="tokens" title="Design tokens">
              <p className="text-label text-muted-foreground">Tailwind utilities from the token build. Semantic tokens only: never raw colours or sizes (ADR 0008).</p>
              {tokenGroups.map(([group, entries]) => (
                <div key={group} className="flex flex-col gap-sm">
                  <h3 className="text-title-sm font-title capitalize">{group}</h3>
                  <Table
                    head={["Used for", "Token", ""]}
                    rows={Object.entries(entries).map(([role, utility]) => [
                      role,
                      <code key="u" className="font-mono text-caption">{utility}</code>,
                      <Swatch key="s" group={group} utility={utility} />,
                    ])}
                  />
                </div>
              ))}
            </Section>
          ) : null}

          {related.length || rel.blocksWhen?.length ? (
            <Section id="related" title="Behaviour and related">
              {rel.blocksWhen?.length ? (
                <Table head={["When", "What happens"]} rows={rel.blocksWhen.map((b) => [b.when, b.effect])} />
              ) : null}
              {related.length ? (
                <dl className="grid gap-x-lg gap-y-sm text-label sm:grid-cols-[12rem_1fr]">
                  {related.map(([term, list]) => (
                    <div key={term} className="contents">
                      <dt className="text-muted-foreground">{term}</dt>
                      <dd>{list.join(" · ")}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}
            </Section>
          ) : null}

          <Section id="sources" title="Sources">
            <p className="text-label text-muted-foreground">Where these rules were decided. Change the rule there first, then this page (it comes from {c.path.replace(/\.tsx?$/, ".meta.ts")}).</p>
            <ul className="flex flex-col gap-1 text-label">
              {meta.sources.map((s) => (
                <li key={s}>
                  <code className="font-mono text-caption">{s}</code>
                </li>
              ))}
            </ul>
            <p className="text-caption text-muted-foreground">Search words: {hints.keywords.join(", ")}</p>
          </Section>
        </article>

        <nav aria-label="On this page" className="sticky top-lg hidden h-fit flex-col gap-2 border-l pl-md xl:flex">
          <p className="text-caption font-title tracking-[0.3px] text-muted-foreground uppercase">On this page</p>
          {sections.map(([id, label]) => (
            <a key={id} href={`#${id}`} className="text-label text-muted-foreground hover:text-foreground">
              {label}
            </a>
          ))}
        </nav>
      </div>
    </Unstyled>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="flex scroll-mt-lg flex-col gap-md">
      <h2 id={`${id}-title`} className="border-b pb-sm text-title-md font-title">
        {title}
      </h2>
      {children}
    </section>
  );
}

function Chip({ children }: { children: React.ReactNode }) {
  return <span className="rounded-full border px-2.5 py-0.5 text-muted-foreground capitalize">{children}</span>;
}

function Table({ head, rows }: { head: string[]; rows: React.ReactNode[][] }) {
  return (
    <div className="overflow-x-auto rounded-card border">
      <table className="w-full border-collapse text-left text-label">
        <thead className="bg-card">
          <tr>
            {head.map((h, i) => (
              <th key={i} scope="col" className="border-b px-md py-sm text-caption font-title text-muted-foreground">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} className="border-b last:border-b-0">
              {row.map((cell, j) => (
                <td key={j} className="px-md py-sm align-top">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function DoDont({ kind, text, why }: { kind: "do" | "dont"; text: string; why?: string }) {
  const isDo = kind === "do";
  return (
    <div className={`flex flex-col gap-1 rounded-card border-t-4 bg-card p-inset-md ${isDo ? "border-t-success" : "border-t-error"}`}>
      <p className={`text-label font-title ${isDo ? "text-success" : "text-error"}`}>{isDo ? "Do" : "Don't"}</p>
      <p className="text-label">{text}</p>
      {why ? <p className="text-caption text-muted-foreground">Why: {why}</p> : null}
    </div>
  );
}

function A11y({ term, text }: { term: string; text: string }) {
  return (
    <div className="grid gap-1 rounded-card border p-inset-md sm:grid-cols-[12rem_1fr]">
      <dt className="text-label font-title">{term}</dt>
      <dd className="text-label text-muted-foreground">{text}</dd>
    </div>
  );
}

function Callout({ tone, title, children }: { tone: "warning"; title: string; children: React.ReactNode }) {
  return (
    <div className={`flex flex-col gap-1 rounded-card border p-inset-md text-label ${tone === "warning" ? "border-warning/40 bg-warning/10" : ""}`}>
      <p className="font-title">{title}</p>
      {children}
    </div>
  );
}

// A small preview of a token: a filled square for backgrounds, "Aa" for text and type, a box for borders and radius.
function Swatch({ group, utility }: { group: string; utility: string }) {
  const first = utility.split(/\s+/)[0];
  if (first.startsWith("bg-")) return <span aria-hidden className={`block size-6 rounded-sm border ${first}`} />;
  if (first.startsWith("border-") && group === "color") return <span aria-hidden className={`block size-6 rounded-sm border-2 ${first}`} />;
  if (first.startsWith("text-") || first.startsWith("font-")) return <span aria-hidden className={first}>Aa</span>;
  if (first.startsWith("rounded")) return <span aria-hidden className={`block size-10 border-2 border-muted-foreground ${first}`} />;
  return null;
}
