import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, AlertTriangle, X } from "lucide-react";

export default function ToastPopup({ toast, onClose }) {
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(onClose, 4000);
    return () => clearTimeout(t);
  }, [toast, onClose]);

  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          className={`toast-popup ${toast.type === "error" ? "toast-error" : "toast-ok"}`}
          initial={{ opacity: 0, y: 24, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 18, scale: 0.94 }}
          transition={{ duration: 0.22 }}
          role="status"
        >
          <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
            {toast.type === "error" ? <AlertTriangle size={18} /> : <CheckCircle2 size={18} />}
            <div>
              <div style={{ fontWeight: 700, fontSize: "0.9rem" }}>{toast.title || (toast.type === "error" ? "Update Failed" : "Updated")}</div>
              <div style={{ fontSize: "0.84rem", opacity: 0.9, marginTop: 2 }}>{toast.message}</div>
            </div>
          </div>
          <button type="button" className="toast-close" onClick={onClose} aria-label="Close popup">
            <X size={15} />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
