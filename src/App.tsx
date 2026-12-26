import { computed, For, signal, type Context } from "underreact";
import { Icon } from "underreact/x/icon";
import { Dialog } from "underreact/x/ui/dialog";
import { Tabs } from "underreact/x/ui/tabs";
import rawProjects from "../projects.json";
import { ArrowUpRightIcon, CodeIcon, SearchIcon, XIcon } from "./icons";

type Category = "all" | "frameworks" | "desktop" | "web" | "writing";

interface Project {
  id: string;
  name: string;
  label: string;
  category: Exclude<Category, "all">;
  tagline: string;
  description: string;
  stack: string[];
  color: string;
  demo: string;
  demoLabel?: string;
  github: string;
}

const PROJECTS = rawProjects as Project[];

const CATEGORY_TABS = [
  { value: "all" as const, label: "All" },
  { value: "frameworks" as const, label: "Frameworks" },
  { value: "desktop" as const, label: "Desktop" },
  { value: "web" as const, label: "Web" },
  { value: "writing" as const, label: "Writing" },
];

export function App(_props: Record<string, never>, ctx: Context) {
  const category = signal<Category>("all");
  const selected = signal<Project | null>(null);
  const paletteOpen = signal(false);
  const query = signal("");
  const activeIndex = signal(0);

  const visibleProjects = computed(() => {
    const cat = category.get();
    if (cat === "all") return PROJECTS;
    return PROJECTS.filter((p) => p.category === cat);
  });

  const paletteMatches = computed(() => {
    const q = query.get().trim().toLowerCase();
    if (!q) return PROJECTS;
    return PROJECTS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.tagline.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.stack.some((s) => s.toLowerCase().includes(q)),
    );
  });

  const openPalette = () => {
    query.set("");
    activeIndex.set(0);
    paletteOpen.set(true);
  };

  const openProject = (proj: Project) => {
    paletteOpen.set(false);
    selected.set(proj);
  };

  const onGlobalKeyDown = (e: KeyboardEvent) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (paletteOpen.get()) {
        paletteOpen.set(false);
      } else {
        openPalette();
      }
      return;
    }
    if (
      e.key === "/" &&
      !paletteOpen.get() &&
      selected.get() === null &&
      !(e.target instanceof HTMLInputElement) &&
      !(e.target instanceof HTMLTextAreaElement)
    ) {
      e.preventDefault();
      openPalette();
    }
  };

  window.addEventListener("keydown", onGlobalKeyDown);
  ctx.defer(() => window.removeEventListener("keydown", onGlobalKeyDown));

  return (
    <div class="studio-shell">
      <header class="studio-header">
        <div class="studio-brand">
          <h1 class="studio-title">roy2100 studio</h1>
          <span class="studio-sub">Open-source works</span>
        </div>
        <button
          type="button"
          class="cmd-trigger"
          aria-label="Search projects"
          onClick={openPalette}
        >
          <Icon icon={SearchIcon} size={14} />
          <span>Quick jump</span>
          <span class="kbd">⌘K</span>
        </button>
      </header>

      <main class="studio-main">
        <Tabs
          value={category}
          onValueChange={(v) => category.set(v)}
          options={CATEGORY_TABS}
          class="cat-tabs"
          tabClass="cat-tab"
          aria-label="Filter projects by category"
        />

        <div class="apps" role="list">
          <For each={visibleProjects} key={(p) => p.id}>
            {(item) => (
              <div class="app" role="listitem">
                <button
                  type="button"
                  class="icon-btn"
                  aria-label={() => `Inspect ${item.get().name}`}
                  onClick={() => openProject(item.get())}
                >
                  <div
                    class="icon"
                    style={() => ({ backgroundColor: item.get().color })}
                  >
                    {() => item.get().label}
                  </div>
                  <span class="app-name">{() => item.get().name}</span>
                </button>
                <a
                  class="gh-link"
                  href={() => item.get().github}
                  target="_blank"
                  rel="noreferrer"
                >
                  GitHub
                </a>
              </div>
            )}
          </For>
        </div>
      </main>

      <footer class="studio-footer">
        <span>roy2100 studio</span>
        {" — Built with "}
        <a
          href="https://roy2100.github.io/underreact/"
          target="_blank"
          rel="noreferrer"
        >
          underreact
        </a>
      </footer>

      <Dialog
        open={() => selected.get() !== null}
        onClose={() => selected.set(null)}
        overlayClass="sheet-overlay"
        contentClass="sheet-content"
        aria-label="Project details"
      >
        <>
          {() => {
            const proj = selected.get();
            if (!proj) return null;
            return (
              <>
                <div class="sheet-head">
                  <div class="sheet-identity">
                    <div
                      class="sheet-icon"
                      style={{ backgroundColor: proj.color }}
                    >
                      {proj.label}
                    </div>
                    <div>
                      <h2 class="sheet-title">{proj.name}</h2>
                      <div class="sheet-tagline">{proj.tagline}</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    class="close-btn"
                    aria-label="Close project details"
                    onClick={() => selected.set(null)}
                  >
                    <Icon icon={XIcon} size={16} />
                  </button>
                </div>

                <div class="sheet-body">
                  <p class="sheet-desc">{proj.description}</p>
                  <div class="stack-list">
                    {proj.stack.map((tech) => (
                      <span class="stack-pill">{tech}</span>
                    ))}
                  </div>
                </div>

                <div class="sheet-actions">
                  <a
                    class="action-btn action-btn-primary"
                    href={proj.demo}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <span>{proj.demoLabel ?? "Open"}</span>
                    <Icon icon={ArrowUpRightIcon} size={15} />
                  </a>
                  <a
                    class="action-btn"
                    href={proj.github}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Icon icon={CodeIcon} size={15} />
                    <span>GitHub</span>
                  </a>
                </div>
              </>
            );
          }}
        </>
      </Dialog>

      <Dialog
        open={paletteOpen}
        onClose={() => paletteOpen.set(false)}
        overlayClass="sheet-overlay"
        contentClass="palette-content"
        aria-label="Quick jump to project"
      >
        {(_api, portalCtx) => {
          let inputEl: HTMLInputElement | null = null;
          portalCtx.onMount(() => {
            inputEl?.focus();
          });

          const onInputKeyDown = (e: KeyboardEvent) => {
            const matches = paletteMatches.get();
            if (matches.length === 0) return;
            if (e.key === "ArrowDown") {
              e.preventDefault();
              activeIndex.update((i) => (i + 1) % matches.length);
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              activeIndex.update((i) => (i - 1 + matches.length) % matches.length);
            } else if (e.key === "Enter") {
              e.preventDefault();
              const target = matches[activeIndex.get()] ?? matches[0];
              if (target) {
                if (e.metaKey || e.ctrlKey) {
                  window.open(target.demo, "_blank", "noreferrer");
                  paletteOpen.set(false);
                } else {
                  openProject(target);
                }
              }
            }
          };

          return (
            <>
              <div class="palette-input-row">
                <Icon icon={SearchIcon} size={16} />
                <input
                  ref={(el) => {
                    inputEl = el;
                  }}
                  type="text"
                  class="palette-input"
                  placeholder="Jump to a project or stack…"
                  aria-label="Search projects"
                  value={query}
                  onInput={(e) => {
                    query.set((e.currentTarget as HTMLInputElement).value);
                    activeIndex.set(0);
                  }}
                  onKeyDown={onInputKeyDown}
                />
                <span class="kbd">ESC</span>
              </div>

              <div class="palette-list" role="listbox" aria-label="Matching projects">
                {() => {
                  const matches = paletteMatches.get();
                  if (matches.length === 0) {
                    return <div class="palette-empty">No matching projects.</div>;
                  }
                  return matches.map((proj, idx) => (
                    <button
                      type="button"
                      class="palette-item"
                      data-highlighted={() =>
                        activeIndex.get() === idx ? "" : undefined
                      }
                      onMouseEnter={() => activeIndex.set(idx)}
                      onClick={() => openProject(proj)}
                    >
                      <div class="palette-left">
                        <span
                          class="palette-badge"
                          style={{ backgroundColor: proj.color }}
                        >
                          {proj.label}
                        </span>
                        <div>
                          <div class="palette-name">{proj.name}</div>
                          <div class="palette-tag">{proj.tagline}</div>
                        </div>
                      </div>
                      <span class="kbd">↵</span>
                    </button>
                  ));
                }}
              </div>
            </>
          );
        }}
      </Dialog>
    </div>
  );
}
