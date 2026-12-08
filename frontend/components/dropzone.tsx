'use client';

import { FileText, UploadCloud, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useRef, useState } from 'react';
import { fileSize } from '@/lib/format';
import { cls } from './ui';

const TYPES = ['pdf', 'doc', 'docx'];
export const MAX_CV_BYTES = 5 * 1024 * 1024;

/** Returns an error message, or null when the file is an acceptable CV. */
export function validateCv(file: File) {
  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
  if (!TYPES.includes(ext)) return 'Please choose a PDF, DOC or DOCX file.';
  if (file.size > MAX_CV_BYTES) return `That file is ${fileSize(file.size)} — the limit is 5 MB.`;
  return null;
}

export function Dropzone({ file, error, onFile }: { file: File | null; error?: string; onFile(f: File | null): void }) {
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const open = () => input.current?.click();

  return (
    <div className="field">
      <span className="label" id="cv-label">CV</span>
      <AnimatePresence mode="wait" initial={false}>
        {file ? (
          <motion.div key="file" className="file-pill" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.96 }}>
            <span className="upload-file-icon"><FileText size={17} /></span>
            <div className="truncate" style={{ flex: 1 }}>
              <strong className="truncate" style={{ display: 'block', fontSize: 14 }}>{file.name}</strong>
              <span className="small faint">{fileSize(file.size)} · ready to send</span>
            </div>
            <button type="button" className="icon-btn" onClick={() => onFile(null)} aria-label="Remove file">
              <X size={16} />
            </button>
          </motion.div>
        ) : (
          <motion.div
            key="drop"
            className={cls('dropzone', over && 'over', !!error && 'has-error')}
            role="button"
            tabIndex={0}
            aria-labelledby="cv-label"
            aria-describedby="cv-help"
            onClick={open}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                open();
              }
            }}
            onDragOver={(e) => {
              e.preventDefault();
              setOver(true);
            }}
            onDragLeave={() => setOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setOver(false);
              const f = e.dataTransfer.files[0];
              if (f) onFile(f);
            }}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
          >
            <motion.span className="dropzone-icon" animate={over ? { y: -4, scale: 1.08 } : { y: 0, scale: 1 }}>
              <UploadCloud size={22} />
            </motion.span>
            <strong>{over ? 'Drop it here' : 'Drag & drop your CV'}</strong>
            <small id="cv-help">or click to browse · PDF, DOC, DOCX up to 5 MB</small>
          </motion.div>
        )}
      </AnimatePresence>
      <input
        ref={input}
        type="file"
        accept=".pdf,.doc,.docx"
        hidden
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) onFile(f);
          e.target.value = '';
        }}
      />
      {error && <p className="field-error">{error}</p>}
    </div>
  );
}
