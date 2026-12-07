export interface AvatarDefinition {
  id: "mpfb" | "brunette";
  name: string;
  url: string;
  body: "F" | "M";
  licenseLabel: string;
  sourceLabel: string;
  camera: {
    distance: number;
    y: number;
  };
}

export const AVATARS: readonly AvatarDefinition[] = [
  {
    id: "mpfb",
    name: "MPFB",
    url: "/models/mpfb-jevface.glb",
    body: "F",
    licenseLabel: "CC0",
    sourceLabel: "MPFB / MakeHuman",
    camera: { distance: -0.12, y: 0.01 },
  },
  {
    id: "brunette",
    name: "Brunette",
    url: "/models/brunette-jevface.glb",
    body: "F",
    licenseLabel: "CC BY-NC 4.0",
    sourceLabel: "Ready Player Me",
    camera: { distance: -0.12, y: 0.01 },
  },
] as const;

export type AvatarId = AvatarDefinition["id"];

export const DEFAULT_AVATAR_ID: AvatarId = "mpfb";

export function getAvatar(id: AvatarId): AvatarDefinition {
  return AVATARS.find((avatar) => avatar.id === id) ?? AVATARS[0];
}
