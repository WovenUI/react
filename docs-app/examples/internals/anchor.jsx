// Inside the component: the panel renders into the layer nearest its trigger while open.
const layer = useLayer();

{isOpen && rootElement
  ? createPortal(<Menu root={rootElement} onDismiss={close} />, layer.elementFor(rootElement))
  : null}

// The panel positions itself against its trigger with the kit's private anchor hook.
function Menu({ root, onDismiss }) {
  const ref = useRef(null);
  useAnchor(ref, root, { placement: 'bottom', align: 'start', gap: 4, matchWidth: true, onDismiss });

  return (
    <div ref={ref} className="wu-autocomplete-list" onKeyDown={handleKeydown}>
      ...
    </div>
  );
}
