import { computed, For, signal, type Context } from "underreact";
import { Icon } from "underreact/x/icon";
import { Dialog } from "underreact/x/ui/dialog";
import { Tabs } from "underreact/x/ui/tabs";
import rawProjects from "../projects.json";
import { ArrowUpRightIcon, CodeIcon, SearchIcon } from "./icons";

type Category = "all" | "frameworks" | "desktop" | "web" | "writing";

interface ProjectSpec {
  label: string;
  value: string;
}

interface Project {
  id: string;
  name: string;
  shortTag: string;
  category: Exclude<Category, "all">;
  tagline: string;
  description: string;
  specs: ProjectSpec[];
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
  const selectedId = signal<string>(PROJECTS[0]?.id ?? "");
  const paletteOpen = signal(false);
  const query = signal("");
  const paletteIndex = signal(0);

  const visibleProjects = computed(() => {
    const cat = category.get();
    if (cat === "all") return PROJECTS;
    return PROJECTS.filter((p) => p.category === cat);
  });

  const activeProject = computed<Project>(() => {
    const list = visibleProjects.get();
    const id = selectedId.get();
    return list.find((p) => p.id === id) ?? list[0] ?? PROJECTS[0];
  });

  const paletteMatches = computed(() => {
    const q = query.get().trim().toLowerCase();
    if (!q) return PROJECTS;
    return PROJECTS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.shortTag.toLowerCase().includes(q) ||
        p.tagline.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.stack.some((s) => s.toLowerCase().includes(q)),
    );
  });

  const openPalette = () => {
    query.set("");
    paletteIndex.set(0);
    paletteOpen.set(true);
  };

  const selectFromPalette = (proj: Project) => {
    paletteOpen.set(false);
    if (category.get() !== "all" && category.get() !== proj.category) {
      category.set("all");
    }
    selectedId.set(proj.id);
  };

  const stepSelection = (delta: 1 | -1) => {
    const list = visibleProjects.get();
    if (list.length === 0) return;
    const cur = activeProject.get();
    const idx = list.findIndex((p) => p.id === cur.id);
    const next = list[(idx + delta + list.length) % list.length];
    selectedId.set(next.id);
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

    if (paletteOpen.get()) return;
    if (
      e.target instanceof HTMLInputElement ||
      e.target instanceof HTMLTextAreaElement
    ) {
      return;
    }

    if (e.key === "/") {
      e.preventDefault();
      openPalette();
      return;
    }
    if (e.key === "ArrowDown" || e.key === "j") {
      e.preventDefault();
      stepSelection(1);
      return;
    }
    if (e.key === "ArrowUp" || e.key === "k") {
      e.preventDefault();
      stepSelection(-1);
      return;
    }
    if (
      e.key === "Enter" &&
      !(e.target instanceof HTMLButtonElement) &&
      !(e.target instanceof HTMLAnchorElement)
    ) {
      window.open(activeProject.get().demo, "_blank", "noreferrer");
    }
  };

  window.addEventListener("keydown", onGlobalKeyDown);
  ctx.defer(() => window.removeEventListener("keydown", onGlobalKeyDown));

  return (
    <div class="viewport">
      <div class="console">
        <header class="console-head">
          <div class="studio-mark">
            <h1 class="studio-name">roy2100 studio</h1>
            <span class="studio-motto">Small, explicit open-source software.</span>
          </div>

          <div class="head-controls">
            <Tabs
              value={category}
              onValueChange={(v) => {
                category.set(v);
                const list = v === "all" ? PROJECTS : PROJECTS.filter((p) => p.category === v);
                if (list.length && !list.some((p) => p.id === selectedId.get())) {
                  selectedId.set(list[0].id);
                }
              }}
              options={CATEGORY_TABS}
              class="cat-tabs"
              tabClass="cat-tab"
              aria-label="Filter projects"
            />
            <button
              type="button"
              class="cmd-btn"
              aria-label="Search projects"
              onClick={openPalette}
            >
              <Icon icon={SearchIcon} size={13} />
              <span class="kbd">⌘K</span>
            </button>
          </div>
        </header>

        <main class="console-body">
          <aside class="index-col" aria-label="Projects index">
            <div class="index-list">
              <For each={visibleProjects} key={(p) => p.id}>
                {(item) => (
                  <button
                    type="button"
                    class="index-row"
                    data-active={() =>
                      activeProject.get().id === item.get().id ? "" : undefined
                    }
                    style={() => ({ "--row-color": item.get().color })}
                    onMouseEnter={() => selectedId.set(item.get().id)}
                    onClick={() => selectedId.set(item.get().id)}
                  >
                    <span class="row-left">
                      <span
                        class="row-dot"
                        style={() => ({ backgroundColor: item.get().color })}
                      />
                      <span class="row-name">{() => item.get().name}</span>
                    </span>
                    <span class="row-tag">{() => item.get().shortTag}</span>
                  </button>
                )}
              </For>
            </div>
          </aside>

          <section class="specimen-col" aria-label="Project specification">
            <div
              class="specimen-accent"
              style={() => ({ backgroundColor: activeProject.get().color })}
            />
            <div class="specimen-inner">
              <div class="specimen-top">
                <div>
                  <h2 class="specimen-title">{() => activeProject.get().name}</h2>
                  <p class="specimen-tagline">{() => activeProject.get().tagline}</p>
                </div>
                <span class="specimen-cat">{() => activeProject.get().category}</span>
              </div>

              <div class="spec-grid">
                {() =>
                  activeProject.get().specs.map((spec) => (
                    <div class="spec-cell">
                      <div class="spec-val">{spec.value}</div>
                      <div class="spec-label">{spec.label}</div>
                    </div>
                  ))
                }
              </div>

              <p class="specimen-desc">{() => activeProject.get().description}</p>

              <div class="stack-row">
                {() =>
                  activeProject.get().stack.map((tech) => (
                    <span class="stack-chip">{tech}</span>
                  ))
                }
              </div>
            </div>

            <div class="specimen-actions">
              <div class="action-group">
                <a
                  class="btn btn-primary"
                  href={() => activeProject.get().demo}
                  target="_blank"
                  rel="noreferrer"
                >
                  <span>{() => activeProject.get().demoLabel ?? "Open"}</span>
                  <Icon icon={ArrowUpRightIcon} size={15} />
                </a>
                <a
                  class="btn"
                  href={() => activeProject.get().github}
                  target="_blank"
                  rel="noreferrer"
                >
                  <Icon icon={CodeIcon} size={15} />
                  <span>GitHub</span>
                </a>
              </div>

              <div class="key-hints" aria-hidden="true">
                <span class="key-hint">
                  <span class="kbd">↑</span>
                  <span class="kbd">↓</span>
                  <span>select</span>
                </span>
                <span class="key-hint">
                  <span class="kbd">↵</span>
                  <span>open</span>
                </span>
              </div>
            </div>
          </section>
        </main>
      </div>

      <footer class="console-foot">
        <span>
          roy2100 studio — built with{" "}
          <a
            href="https://roy2100.github.io/underreact/"
            target="_blank"
            rel="noreferrer"
          >
            underreact
          </a>
        </span>
        <span>{() => `${visibleProjects.get().length} / ${PROJECTS.length} works`}</span>
      </footer>

      <Dialog
        open={paletteOpen}
        onClose={() => paletteOpen.set(false)}
        overlayClass="dialog-overlay"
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
              paletteIndex.update((i) => (i + 1) % matches.length);
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              paletteIndex.update((i) => (i - 1 + matches.length) % matches.length);
            } else if (e.key === "Enter") {
              e.preventDefault();
              const target = matches[paletteIndex.get()] ?? matches[0];
              if (target) {
                if (e.metaKey || e.ctrlKey) {
                  window.open(target.demo, "_blank", "noreferrer");
                  paletteOpen.set(false);
                } else {
                  selectFromPalette(target);
                }
              }
            }
          };

          return (
            <>
              <div class="palette-input-row">
                <Icon icon={SearchIcon} size={15} />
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
                    paletteIndex.set(0);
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
                        paletteIndex.get() === idx ? "" : undefined
                      }
                      onMouseEnter={() => paletteIndex.set(idx)}
                      onClick={() => selectFromPalette(proj)}
                    >
                      <div class="palette-left">
                        <span
                          class="row-dot"
                          style={{ backgroundColor: proj.color }}
                        />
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
