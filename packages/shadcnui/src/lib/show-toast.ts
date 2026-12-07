import { toast, type ExternalToast } from "sonner";
export function showSuccessToast(
  message: string,
  options?: Partial<ExternalToast>,
) {
  toast.success(message, {
    ...options,
  });
}

export function showErrorToast(
  message: string,
  options?: Partial<ExternalToast>,
) {
  toast.error(message, {
    ...options,
  });
}

export function showInfoToast(
  message: string,
  options?: Partial<ExternalToast>,
) {
  toast.info(message, {
    ...options,
  });
}

export function showWarningToast(
  message: string,
  options?: Partial<ExternalToast>,
) {
  toast.warning(message, {
    ...options,
  });
}

export function showCustomToast(
  message: string,
  options?: Partial<ExternalToast>,
) {
  toast(message, {
    ...options,
  });
}
