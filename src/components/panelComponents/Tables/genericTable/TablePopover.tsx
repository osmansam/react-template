import { useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { ThemePortalScope, useUITheme } from "../../../../ui-theme";
interface Props { anchor: RefObject<HTMLDivElement>; label: string; onClose: () => void; children: ReactNode }
/** Escape/outside dismissal and a local portal prevent grid/scroll clipping. */
export function TablePopover({ anchor, label, onClose, children }: Props) {
  const theme = useUITheme();
  const ownerId = theme?.ownerId;
  const popup = useRef<HTMLDivElement>(null);
  const close = useRef(onClose);
  close.current = onClose;
  const [position, setPosition] = useState({ left: 0, top: 0, maxHeight: "100vh" });
  useLayoutEffect(() => {
    const update = () => {
      const rect = anchor.current?.getBoundingClientRect();
      const panel = popup.current?.getBoundingClientRect();
      if (!rect || !panel) return;
      const top = panel.height > innerHeight - rect.bottom && rect.top > panel.height ? rect.top - panel.height : rect.bottom;
      const next = { left: Math.max(0, Math.min(rect.right - panel.width, innerWidth - panel.width)), top, maxHeight: `${Math.max(0, innerHeight - top)}px` };
      setPosition(previous => previous.left === next.left && previous.top === next.top && previous.maxHeight === next.maxHeight ? previous : next);
    };
    update();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => { window.removeEventListener("resize", update); window.removeEventListener("scroll", update, true); };
  }, [anchor]);
  useLayoutEffect(() => {
    const panel = popup.current;
    const trigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    popup.current?.querySelector<HTMLElement>("button, input, select, [tabindex='0']")?.focus();
    const pointer = (event: PointerEvent) => {
      // Controls such as calendars render another portal belonging to this table.
      if (event.target instanceof Element && ownerId && event.target.closest('[data-ui-scope="portal"]')?.getAttribute("data-ui-owner") === ownerId) return;
      if (event.target instanceof Node && !panel?.contains(event.target) && !anchor.current?.contains(event.target)) close.current();
    };
    const key = (event: KeyboardEvent) => { if (event.key === "Escape") { event.preventDefault(); close.current(); trigger?.focus(); } };
    document.addEventListener("pointerdown", pointer);
    document.addEventListener("keydown", key);
    return () => { document.removeEventListener("pointerdown", pointer); document.removeEventListener("keydown", key); if (panel?.contains(document.activeElement)) trigger?.focus(); };
  }, [anchor, ownerId]);
  if (typeof document === "undefined") return null;
  return createPortal(<ThemePortalScope><div ref={popup} className="ui-table-popover" role="dialog" aria-label={label} style={{ position: "fixed", ...position, overflowY: "auto" }}>{children}</div></ThemePortalScope>, document.body);
}
