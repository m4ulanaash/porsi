export type AvatarStyleId = "indigo" | "cyan" | "midnight" | "aurora";

export interface UserProfileData {
  fullName: string;
  username: string;
  occupation: string;
  financialGoal: string;
  paydayDate: number | null;
  avatarUrl: string | null;
  avatarStyle: AvatarStyleId;
}

export const AVATAR_STYLE_OPTIONS: {
  id: AvatarStyleId;
  label: string;
  bgClass: string;
  textClass: string;
}[] = [
  {
    id: "indigo",
    label: "Midnight Indigo",
    bgClass: "bg-[#272D73]",
    textClass: "text-[#06B6D4]",
  },
  {
    id: "cyan",
    label: "Electric Cyan",
    bgClass: "bg-[#06B6D4]",
    textClass: "text-[#0B1120]",
  },
  {
    id: "midnight",
    label: "Deep Navy",
    bgClass: "bg-[#111827] dark:bg-[#1E293B]",
    textClass: "text-white",
  },
  {
    id: "aurora",
    label: "PORSI Gradient",
    bgClass: "bg-gradient-to-br from-[#272D73] via-[#0891B2] to-[#06B6D4]",
    textClass: "text-white",
  },
];

export function getAvatarStyleClasses(styleId?: string | null) {
  return (
    AVATAR_STYLE_OPTIONS.find((opt) => opt.id === styleId) ??
    AVATAR_STYLE_OPTIONS[0]
  );
}

export function extractUserProfile(
  metadata: Record<string, unknown> | undefined | null,
  email?: string | null
): UserProfileData {
  const meta = metadata ?? {};

  const fullName =
    typeof meta.full_name === "string" && meta.full_name.trim()
      ? meta.full_name.trim()
      : typeof meta.name === "string" && meta.name.trim()
        ? meta.name.trim()
        : "";

  const username =
    typeof meta.username === "string" ? meta.username.trim() : "";

  const occupation =
    typeof meta.occupation === "string" ? meta.occupation.trim() : "";

  const financialGoal =
    typeof meta.financial_goal === "string" ? meta.financial_goal.trim() : "";

  const paydayRaw = meta.payday_date;
  const paydayDate =
    typeof paydayRaw === "number" &&
    Number.isInteger(paydayRaw) &&
    paydayRaw >= 1 &&
    paydayRaw <= 31
      ? paydayRaw
      : null;

  const avatarRemoved = meta.porsi_avatar_removed === true;
  const customAvatar =
    typeof meta.porsi_avatar_url === "string" &&
    meta.porsi_avatar_url.trim().length > 0
      ? meta.porsi_avatar_url.trim()
      : null;
  const oauthAvatar =
    typeof meta.avatar_url === "string" && meta.avatar_url.trim().length > 0
      ? meta.avatar_url.trim()
      : typeof meta.picture === "string" && meta.picture.trim().length > 0
        ? meta.picture.trim()
        : null;

  const avatarUrl = avatarRemoved ? null : (customAvatar ?? oauthAvatar);

  const rawStyle = meta.avatar_style;
  const avatarStyle: AvatarStyleId =
    rawStyle === "indigo" ||
    rawStyle === "cyan" ||
    rawStyle === "midnight" ||
    rawStyle === "aurora"
      ? rawStyle
      : "indigo";

  return {
    fullName: fullName || (email ? email.split("@")[0] ?? "" : ""),
    username,
    occupation,
    financialGoal,
    paydayDate,
    avatarUrl,
    avatarStyle,
  };
}
