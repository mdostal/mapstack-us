import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ThemeProvider } from "@/components/ThemeProvider";
import { ThemeToggle } from "@/components/ThemeToggle";
import { runThemeWipe } from "@/lib/motion";

type Doc = { startViewTransition?: unknown };
const doc = document as unknown as Doc;

function installMatchMedia(reduce: boolean) {
  window.matchMedia = ((query: string) => ({
    matches: query.includes("prefers-reduced-motion") ? reduce : false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
}

/** A stand-in for View Transitions: runs the callback synchronously, like the real API does before it snapshots. */
function installViewTransition() {
  const start = vi.fn((cb: () => void) => {
    cb();
    return { ready: Promise.resolve(), finished: Promise.resolve() };
  });
  doc.startViewTransition = start;
  return start;
}

beforeEach(() => {
  installMatchMedia(false);
  delete document.documentElement.dataset.motion;
  document.documentElement.className = "";
  document.documentElement.animate = vi.fn() as unknown as typeof document.documentElement.animate;
});

afterEach(() => {
  delete doc.startViewTransition;
  vi.restoreAllMocks();
});

describe("runThemeWipe (dostal-tools motion kit)", () => {
  it("runs the change inside a view transition and marks the page while it runs", () => {
    const start = installViewTransition();
    const apply = vi.fn(() => expect(document.documentElement).toHaveClass("mk-wiping"));
    runThemeWipe(apply, { currentTarget: null, clientX: 40, clientY: 24 });
    expect(start).toHaveBeenCalledOnce();
    expect(apply).toHaveBeenCalledOnce();
  });

  it("changes the theme at once, with no transition, under prefers-reduced-motion", () => {
    installMatchMedia(true);
    const start = installViewTransition();
    const apply = vi.fn();
    runThemeWipe(apply);
    expect(apply).toHaveBeenCalledOnce();
    expect(start).not.toHaveBeenCalled();
  });

  it('changes the theme at once under <html data-motion="reduce"> even when the OS allows motion', () => {
    document.documentElement.dataset.motion = "reduce";
    const start = installViewTransition();
    const apply = vi.fn();
    runThemeWipe(apply);
    expect(apply).toHaveBeenCalledOnce();
    expect(start).not.toHaveBeenCalled();
  });

  it("changes the theme at once where View Transitions do not exist (Firefox)", () => {
    const apply = vi.fn();
    runThemeWipe(apply);
    expect(apply).toHaveBeenCalledOnce();
  });
});

describe("ThemeToggle", () => {
  function setup() {
    render(
      <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
        <ThemeToggle />
      </ThemeProvider>,
    );
    return screen.findByRole("button", { name: /Theme:/ });
  }

  it("cycles light, dark, system and has the new theme in place before the wipe snapshots it", async () => {
    window.localStorage.clear();
    const seen: string[] = [];
    const start = vi.fn((cb: () => void) => {
      cb();
      // The transition snapshots the page right after the callback: the class must already be the new theme.
      seen.push(document.documentElement.classList.contains("dark") ? "dark" : "light");
      return { ready: Promise.resolve(), finished: Promise.resolve() };
    });
    doc.startViewTransition = start;
    const btn = await setup();
    expect(btn).toHaveAccessibleName(/light/);
    fireEvent.click(btn);
    expect(await screen.findByRole("button", { name: /Theme: dark/ })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Theme: dark/ }));
    expect(await screen.findByRole("button", { name: /Theme: system/ })).toBeInTheDocument();
    expect(start).toHaveBeenCalledTimes(2);
    expect(seen[0]).toBe("dark");
  });

  it("starts the wipe at the button centre for a keyboard activation (a click at 0,0)", async () => {
    installViewTransition();
    const btn = await setup();
    vi.spyOn(btn, "getBoundingClientRect").mockReturnValue({ left: 200, top: 10, width: 60, height: 40, right: 260, bottom: 50, x: 200, y: 10, toJSON: () => ({}) });
    fireEvent.click(btn, { clientX: 0, clientY: 0, detail: 0 });
    await Promise.resolve();
    await Promise.resolve();
    const animate = document.documentElement.animate as unknown as ReturnType<typeof vi.fn>;
    expect(animate).toHaveBeenCalled();
    const frames = animate.mock.calls[0][0] as { clipPath: string[] };
    expect(frames.clipPath[0]).toBe("circle(0px at 230px 30px)");
  });
});
