import { ThemePortalScope } from "../ui-theme";
import { Dialog, Transition } from "@headlessui/react";

export function ConfirmationDialog({
  isOpen,
  close,
  confirm,
  title,
  text,
}: {
  isOpen: boolean;
  close: () => void;
  confirm: () => void;
  title: string;
  text: string;
}) {
  return (
    <Transition
      show={isOpen}
      enter="transition duration-100 ease-out"
      enterFrom="transform scale-95 opacity-0"
      enterTo="transform scale-100 opacity-100"
      leave="transition duration-75 ease-out"
      leaveFrom="transform scale-100 opacity-100"
      leaveTo="transform scale-95 opacity-0"
    >
      <Dialog onClose={() => close()} className="fixed inset-0 z-[99999]">
        <ThemePortalScope>
        <Dialog.Overlay />
        <div
          id="popup"
          className="z-[99999] fixed w-full flex justify-center inset-0"
        >
          <div
            onClick={close}
            className="w-full h-full bg-neutral-900/40 backdrop-blur-sm z-0 absolute inset-0"
          />
          <div className="mx-auto container">
            <div className="flex items-center justify-center h-full w-full p-4">
              <div className="ui-modal-surface fixed overflow-hidden sm:h-auto w-full max-w-md">
                <div className="ui-modal-header">
                  <Dialog.Title as="p" className="text-base font-semibold">
                    {title}
                  </Dialog.Title>
                </div>
                <div className="ui-modal-body">
                  <p className="text-sm ui-muted">{text}</p>
                </div>
                <div className="ui-modal-footer">
                  <button type="button" onClick={close} className="ui-button">
                    Cancel
                  </button>
                  <button type="button" onClick={confirm} className="ui-button ui-button-primary">
                    Confirm
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
        </ThemePortalScope>
      </Dialog>
    </Transition>
  );
}
