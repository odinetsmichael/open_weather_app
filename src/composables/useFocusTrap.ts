import { type Ref, nextTick } from "vue";

const FOCUSABLE_SELECTORS = [
  "a[href]",
  "button:not([disabled])",
  "textarea:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(", ");

export function useFocusTrap(containerRef: Ref<HTMLElement | null>) {
  let trigger: Element | null = null;

  function getFocusable(): HTMLElement[] {
    if (!containerRef.value) return [];
    return Array.from(
      containerRef.value.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTORS),
    );
  }

  function trapTab(event: KeyboardEvent) {
    if (event.key !== "Tab") return;
    const focusable = getFocusable();
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey) {
      if (document.activeElement === first) {
        event.preventDefault();
        last.focus();
      }
    } else {
      if (document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  }

  function activate() {
    trigger = document.activeElement;
    document.addEventListener("keydown", trapTab);
    nextTick(() => {
      const focusable = getFocusable();
      if (focusable.length > 0) {
        focusable[0].focus();
      } else {
        containerRef.value?.focus();
      }
    });
  }

  function deactivate() {
    document.removeEventListener("keydown", trapTab);
    (trigger as HTMLElement | null)?.focus();
    trigger = null;
  }

  return { activate, deactivate };
}
