export interface NotificationOption {
  type: string;
  /** Backend's English label — used only when the portal has no text for this type. */
  label: string;
  email: boolean;
}

export const MIN_PASSWORD_LENGTH = 8;
export const MAX_PASSWORD_LENGTH = 128;
