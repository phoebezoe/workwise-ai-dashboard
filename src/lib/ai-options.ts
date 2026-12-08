export const EMAIL_TONES = ["Professional", "Friendly", "Formal", "Persuasive", "Apologetic"] as const;
export const EMAIL_LENGTHS = ["Short", "Medium", "Detailed"] as const;

export type EmailTone = (typeof EMAIL_TONES)[number];
export type EmailLength = (typeof EMAIL_LENGTHS)[number];
