"use client";

import * as React from "react";

const TOAST_LIMIT = 5;
const TOAST_REMOVE_DELAY = 4000;

type Toast = {
  id: string;
  title?: string;
  description?: string;
  variant?: "default" | "destructive";
};

const useToastImpl = () => {
  const [toasts, setToasts] = React.useState<Toast[]>([]);

  const toast = (props: Omit<Toast, "id">) => {
    const id = Math.random().toString(36).slice(2, 9);
    const newToast: Toast = { id, ...props };
    setToasts((prev) => [newToast, ...prev].slice(0, TOAST_LIMIT));
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, TOAST_REMOVE_DELAY);
  };

  return { toasts, toast };
};

export const ToastContext = React.createContext<ReturnType<typeof useToastImpl> | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const toastState = useToastImpl();
  return (
    <ToastContext.Provider value={toastState}>
      {children}
      <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 pointer-events-none">
        {toastState.toasts.map((t) => (
          <div
            key={t.id}
            className="pointer-events-auto flex w-full max-w-xs flex-col gap-2 p-4"
          >
            <div
              className={[
                "rounded-md border p-4 shadow-lg",
                t.variant === "destructive"
                  ? "border-red-500 bg-red-500/10 text-red-900"
                  : "border-zinc-200 bg-white text-zinc-900",
              ].join(" ")}
            >
              {t.title && (
                <h4 className="font-semibold text-sm">{t.title}</h4>
              )}
              {t.description && (
                <p className="mt-1 text-xs text-zinc-600">
                  {t.description}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = React.useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}
