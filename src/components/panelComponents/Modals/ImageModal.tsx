import { useDialogFocus } from "../../../ui-theme/useDialogFocus";
import { ThemePortalScope } from "../../../ui-theme";
import { useRef } from "react";
import { createPortal } from "react-dom";

type Props = {
  isOpen: boolean;
  close: () => void;
  generalClassName?: string;
  img: string;
};

const ImageModal = ({ isOpen, close, generalClassName, img }: Props) => {
  const panel = useRef<HTMLDivElement>(null);
  useDialogFocus(isOpen, panel, close);

  if (!isOpen || typeof document === "undefined") return null;

  return createPortal(
    <ThemePortalScope><div
      className="ui-modal-backdrop fixed inset-0 z-[99999] flex items-center justify-center"
      onClick={close}
      ref={panel}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label="Image preview"
    >
      <div
        className="relative flex max-h-[90vh] max-w-[90vw] items-center justify-center"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={close}
          className="ui-icon-button absolute right-3 top-3 z-10 shadow-md"
          aria-label="Close image preview"
        >
          ×
        </button>
        <img
          src={img}
          alt="Full-size preview"
          className={`ui-modal-image ${generalClassName || ""}`}
        />
      </div>
    </div></ThemePortalScope>,
    document.body,
  );
};

export default ImageModal;
