/**
 * Chat attachments from the portal pass through a server action, so they
 * stay below `serverActions.bodySizeLimit` in next.config.ts (and the
 * 4.5 MB request cap of serverless hosts). Larger files go through the
 * public API (50 MB).
 */
export const MAX_CHAT_ATTACHMENT_BYTES = 4 * 1024 * 1024;
export const MAX_CHAT_TEXT_LENGTH = 5000;
