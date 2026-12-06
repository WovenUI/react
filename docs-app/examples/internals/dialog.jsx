const ref = useRef(null);
useDialog(ref, true, { onClose: close, closeOnEsc, closeOnBackdrop: closeOnBackdrop !== false });

return (
  <dialog ref={ref} className="wu-modal animated">
    ...
    <div className="wu-layer" />
  </dialog>
);
