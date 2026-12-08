export const ORDER_SESSION_REQUIRED_ERROR =
  "Your admin session is not available. Please sign in.";
export const ORDER_SESSION_EXPIRED_ERROR =
  "Your session has expired. Please sign in again.";
export const ORDER_PERMISSION_DENIED_ERROR =
  "You don't have permission to view orders.";

export function getOrderRequestError(status: number): string {
  if (status === 401) return ORDER_SESSION_EXPIRED_ERROR;
  if (status === 403) return ORDER_PERMISSION_DENIED_ERROR;
  return `Unable to load orders (HTTP ${status}).`;
}

export function getOrderErrorAction(
  error: string | null,
): "sign-in" | "dashboard" | "retry" {
  if (
    error === ORDER_SESSION_REQUIRED_ERROR ||
    error === ORDER_SESSION_EXPIRED_ERROR
  ) {
    return "sign-in";
  }
  if (error === ORDER_PERMISSION_DENIED_ERROR) return "dashboard";
  return "retry";
}
