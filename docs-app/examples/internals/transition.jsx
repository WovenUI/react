const marker = useRef(null);
useDialogTransition(marker, Boolean(open), { onOpen, onVisible, onHide, onHidden, durationFrom: () => dialog.current });

return <span ref={marker} hidden />;
