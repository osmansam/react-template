import { useEffect, useRef, type RefObject } from "react";
const focusable = 'button, input, select, textarea, a[href], [tabindex]';
/** Modal keyboard lifecycle, shared by the table's image and export portals. */
export function useDialogFocus(open: boolean, panel: RefObject<HTMLElement>, onClose: () => void) {
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    const element = panel.current;
    if (!open || !element) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const controls = () => [...element.querySelectorAll<HTMLElement>(focusable)]
      .filter(item => item.tabIndex >= 0 && !item.matches(":disabled") && !item.closest('[hidden], [aria-hidden="true"]') && !(item instanceof HTMLInputElement && item.type === "hidden"))
      // Keep traversal in DOM order even in selector engines that group results.
      .sort((a, b) => a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1);
    (controls()[0] ?? element).focus();
    const key = (event: KeyboardEvent) => {
      if (!element.contains(document.activeElement)) return;
      if (event.key === "Escape") { event.preventDefault(); close.current(); }
      if (event.key !== "Tab") return;
      const items = controls();
      if (!items.length) { event.preventDefault(); element.focus(); }
      else if (event.shiftKey && document.activeElement === items[0]) { event.preventDefault(); items.at(-1)!.focus(); }
      else if (!event.shiftKey && document.activeElement === items.at(-1)) { event.preventDefault(); items[0].focus(); }
    };
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("keydown", key);
      if (previous?.isConnected && (document.activeElement === document.body || element.contains(document.activeElement))) previous.focus();
    };
  }, [open, panel]);
}
