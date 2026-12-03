import type { IconKey } from "@/content/catalog";
import {
  IconBuilding,
  IconCup,
  IconDoor,
  IconFacade,
  IconHome,
  IconKitchen,
  IconOffice,
  IconSheet,
  IconStairs,
  IconStore,
  IconWall,
} from "./icons";

const map = {
  home: IconHome,
  sheet: IconSheet,
  wall: IconWall,
  door: IconDoor,
  kitchen: IconKitchen,
  facade: IconFacade,
  stairs: IconStairs,
  office: IconOffice,
  store: IconStore,
  cup: IconCup,
  building: IconBuilding,
} satisfies Record<IconKey, unknown>;

export function ServiceIcon({ icon, size = 24, className }: { icon: IconKey; size?: number; className?: string }) {
  const C = map[icon];
  return <C size={size} className={className} />;
}
