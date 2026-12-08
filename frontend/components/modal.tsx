'use client';

import { X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, type ReactNode } from 'react';
import { cls } from './ui';

interface ModalProps {
  open: boolean;
  onClose(): void;
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  variant?: 'center' | 'drawer';
  wide?: boolean;
}

/** Accessible modal built on <dialog> (focus trap, Escape, backdrop) with enter/exit animations. */
export function Modal(props: ModalProps) {
  return <AnimatePresence>{props.open && <ModalInner key="modal" {...props} />}</AnimatePresence>;
}

function ModalInner({ onClose, title, description, children, variant = 'center', wide }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  const drawer = variant === 'drawer';
  return (
    <motion.dialog
      ref={ref}
      className={cls('modal', drawer && 'drawer', wide && 'wide')}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      initial={drawer ? { x: '100%' } : { opacity: 0, y: 24, scale: 0.97 }}
      animate={drawer ? { x: 0 } : { opacity: 1, y: 0, scale: 1 }}
      exit={drawer ? { x: '100%', transition: { duration: 0.25 } } : { opacity: 0, y: 12, scale: 0.98, transition: { duration: 0.15 } }}
      transition={{ type: 'spring', bounce: 0.12, duration: 0.5 }}
    >
      <div className="modal-panel">
        <div className="modal-head">
          <div>
            <h2>{title}</h2>
            {description && <p>{description}</p>}
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </motion.dialog>
  );
}
