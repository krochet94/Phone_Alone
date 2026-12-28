import React, { useCallback, useRef, useState } from "react";
import { Modal } from "react-bootstrap";

// The store's own confirm dialog, in place of the browser's window.confirm.
// Usage:
//   const [confirm, confirmDialog] = useConfirm();
//   if (await confirm({ title: "Delete order?", confirmLabel: "Delete" })) ...
//   return <>{confirmDialog}...</>;
export function useConfirm() {
  const [request, setRequest] = useState(null);
  const resolver = useRef(null);

  const confirm = useCallback(
    (options) =>
      new Promise((resolve) => {
        resolver.current = resolve;
        setRequest(options);
      }),
    []
  );

  const close = (answer) => {
    resolver.current?.(answer);
    resolver.current = null;
    setRequest(null);
  };

  const dialog = (
    <ConfirmDialog
      show={request !== null}
      {...(request || {})}
      onConfirm={() => close(true)}
      onCancel={() => close(false)}
    />
  );
  return [confirm, dialog];
}

const ConfirmDialog = ({
  show,
  title = "Are you sure?",
  body,
  confirmLabel = "Confirm",
  danger = true,
  onConfirm,
  onCancel,
}) => (
  <Modal show={show} onHide={onCancel} centered aria-labelledby="confirm_title">
    <Modal.Header closeButton>
      <Modal.Title id="confirm_title" className="h5">{title}</Modal.Title>
    </Modal.Header>
    {body && <Modal.Body>{body}</Modal.Body>}
    <Modal.Footer>
      <button type="button" className="btn btn-outline-secondary" onClick={onCancel}>
        Cancel
      </button>
      <button
        type="button"
        className={`btn ${danger ? "btn-danger" : "btn-primary"}`}
        onClick={onConfirm}
      >
        {confirmLabel}
      </button>
    </Modal.Footer>
  </Modal>
);

export default ConfirmDialog;
