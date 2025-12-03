'use client';

import {
  Toast,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastViewport,
} from '@/components/ui/toast';
import { useUIStore } from '@/store/uiStore';

export function Toaster() {
  const toasts = useUIStore((state) => state.toasts);
  const removeToast = useUIStore((state) => state.removeToast);

  return (
    <ToastProvider>
      {toasts.map(({ id, type, message }) => {
        // Map store toast type to UI component variant
        const variant =
          type === 'error'
            ? 'destructive'
            : type === 'info'
            ? 'default'
            : type; // 'success' | 'warning' remain the same

        return (
          <Toast
            key={id}
            variant={variant}
            onOpenChange={() => removeToast(id)}
          >
            <div className="grid gap-1">
              <ToastDescription>{message}</ToastDescription>
            </div>
            <ToastClose />
          </Toast>
        );
      })}
      <ToastViewport />
    </ToastProvider>
  );
}
