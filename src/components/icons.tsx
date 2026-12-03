import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function Base({ size = 24, children, ...rest }: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {children}
    </svg>
  );
}

export const IconPhone = (p: IconProps) => (
  <Base {...p}>
    <path d="M5.1 3.5h3.1l1.6 4.2-2.1 1.4a11.4 11.4 0 0 0 7.2 7.2l1.4-2.1 4.2 1.6v3.1a2 2 0 0 1-2.2 2A16.6 16.6 0 0 1 3.1 5.7a2 2 0 0 1 2-2.2Z" />
  </Base>
);

export const IconWhatsApp = ({ size = 24, ...rest }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false" {...rest}>
    <path
      fill="currentColor"
      d="M12.04 2.5a9.43 9.43 0 0 0-8.1 14.27L2.5 21.5l4.86-1.4a9.43 9.43 0 1 0 4.68-17.6Zm0 17.2a7.77 7.77 0 0 1-4.13-1.19l-.3-.18-2.88.83.86-2.8-.2-.31a7.78 7.78 0 1 1 6.65 3.65Zm4.27-5.82c-.23-.12-1.38-.68-1.6-.76-.21-.08-.37-.12-.53.12-.15.23-.6.76-.74.92-.14.15-.27.17-.5.06a6.37 6.37 0 0 1-3.15-2.76c-.24-.41.24-.38.68-1.27.08-.15.04-.29-.02-.4-.06-.12-.53-1.27-.72-1.74-.19-.46-.39-.39-.53-.4h-.45a.87.87 0 0 0-.63.29 2.64 2.64 0 0 0-.82 1.96 4.58 4.58 0 0 0 .96 2.43 10.5 10.5 0 0 0 4.02 3.55c1.5.65 2.09.7 2.84.59.46-.07 1.38-.56 1.58-1.11.2-.55.2-1.02.14-1.11-.06-.1-.21-.16-.45-.27Z"
    />
  </svg>
);

/** Sürpriz maliyet yok: kilitli etiket */
export const IconPriceLock = (p: IconProps) => (
  <Base {...p}>
    <path d="M3.5 12.6V4.9c0-.8.6-1.4 1.4-1.4h7.7l8 8a1.4 1.4 0 0 1 0 2l-6.7 6.7a1.4 1.4 0 0 1-2 0l-8.4-7.6Z" />
    <circle cx="8" cy="8" r="1.4" />
    <path d="M11.6 13.4h4.2v3h-4.2z" />
    <path d="M12.5 13.4v-.9a1.2 1.2 0 0 1 2.4 0v.9" />
  </Base>
);

/** Ücretsiz keşif: şerit metre */
export const IconSurvey = (p: IconProps) => (
  <Base {...p}>
    <circle cx="9.5" cy="12" r="6.5" />
    <circle cx="9.5" cy="12" r="2" />
    <path d="M16 12h5.5v3H16" />
    <path d="M18 12v1.4M20 12v1.4" />
  </Base>
);

/** İş garantisi: kalkan + onay */
export const IconShield = (p: IconProps) => (
  <Base {...p}>
    <path d="M12 3 4.5 5.8v5.6c0 4.6 3.2 8.2 7.5 9.6 4.3-1.4 7.5-5 7.5-9.6V5.8L12 3Z" />
    <path d="m8.6 12.2 2.3 2.3 4.6-4.8" />
  </Base>
);

export const IconTape = (p: IconProps) => (
  <Base {...p}>
    <circle cx="10" cy="10" r="6.5" />
    <circle cx="10" cy="10" r="2.6" />
    <path d="M16.5 10v9.5H21l-1.2-1.6L21 16.3h-4.5" />
  </Base>
);

export const IconSheet = (p: IconProps) => (
  <Base {...p}>
    <path d="M4 18.5c1.8-1.3 2.5-4.4 2.7-8.6C6.9 6.4 9 4.5 12 4.5s5.1 1.9 5.3 5.4c.2 4.2.9 7.3 2.7 8.6H4Z" />
    <path d="M9.4 8.6c-.3 3.4-1 6.5-2.4 9.9M14.6 8.6c.3 3.4 1 6.5 2.4 9.9M12 6.5v12" />
  </Base>
);

export const IconBroom = (p: IconProps) => (
  <Base {...p}>
    <path d="m14.5 3.5-4.2 8.2" />
    <path d="M7 11.3 13.6 14.8 12 20.5H4.6c-.6 0-1-.6-.8-1.1L7 11.3Z" />
    <path d="M7.7 20.5 9 16.4M10.4 20.5l1.2-3.6" />
    <path d="M18 13.5v3M16.5 15h3M19.5 6.5v2M18.5 7.5h2" />
  </Base>
);

export const IconRoller = (p: IconProps) => (
  <Base {...p}>
    <rect x="3.5" y="3.5" width="14" height="5" rx="1.5" />
    <path d="M17.5 6h2.2c.5 0 .8.4.8.8v3.4c0 .5-.4.8-.8.8H11v2.5" />
    <rect x="9.8" y="13.5" width="2.4" height="7" rx="1" />
  </Base>
);

export const IconBrush = (p: IconProps) => (
  <Base {...p}>
    <path d="M14.6 3.6 20.4 9.4 12 17.8 6.2 12z" />
    <path d="m9.1 9.1 5.8 5.8" />
    <path d="M6.2 12 3.5 20.5l8.5-2.7" />
  </Base>
);

export const IconInvoice = (p: IconProps) => (
  <Base {...p}>
    <path d="M6 3.5h12v17l-2.4-1.5-2.4 1.5-2.4-1.5L8.4 20.5 6 19z" />
    <path d="M9 8h6M9 11.5h6M9 15h3.5" />
  </Base>
);

export const IconMoon = (p: IconProps) => (
  <Base {...p}>
    <path d="M19.5 14.8A7.8 7.8 0 0 1 9.2 4.5a7.8 7.8 0 1 0 10.3 10.3Z" />
  </Base>
);

export const IconClock = (p: IconProps) => (
  <Base {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 7.5V12l3 2" />
  </Base>
);

export const IconCalendar = (p: IconProps) => (
  <Base {...p}>
    <rect x="3.5" y="5" width="17" height="15.5" rx="2" />
    <path d="M3.5 10h17M8 3v4M16 3v4" />
    <path d="m9.2 14.8 1.8 1.8 3.8-3.8" />
  </Base>
);

export const IconHome = (p: IconProps) => (
  <Base {...p}>
    <path d="M4 10.5 12 4l8 6.5V20H4v-9.5Z" />
    <path d="M9.5 20v-5.5h5V20" />
  </Base>
);

export const IconBuilding = (p: IconProps) => (
  <Base {...p}>
    <path d="M5 20.5V4.5c0-.6.4-1 1-1h8c.6 0 1 .4 1 1v16" />
    <path d="M15 9.5h3c.6 0 1 .4 1 1v10M3.5 20.5h17" />
    <path d="M8.5 7.5h3M8.5 11h3M8.5 14.5h3M10 20.5v-2.5" />
  </Base>
);

export const IconStore = (p: IconProps) => (
  <Base {...p}>
    <path d="M4 9.5V20h16V9.5" />
    <path d="M3 9.5 4.6 4h14.8L21 9.5c0 1.4-1.1 2.5-2.5 2.5S16 10.9 16 9.5c0 1.4-1.1 2.5-2.5 2.5h-3C9.1 12 8 10.9 8 9.5 8 10.9 6.9 12 5.5 12S3 10.9 3 9.5Z" />
    <path d="M9.5 20v-4.5h5V20" />
  </Base>
);

export const IconCheck = (p: IconProps) => (
  <Base {...p}>
    <path d="m4.5 12.5 4.6 4.6L19.5 6.7" />
  </Base>
);

export const IconArrowRight = (p: IconProps) => (
  <Base {...p}>
    <path d="M4.5 12h15M13.5 6l6 6-6 6" />
  </Base>
);

export const IconArrowLeft = (p: IconProps) => (
  <Base {...p}>
    <path d="M19.5 12h-15M10.5 6l-6 6 6 6" />
  </Base>
);

export const IconChevronDown = (p: IconProps) => (
  <Base {...p}>
    <path d="m6 9 6 6 6-6" />
  </Base>
);

export const IconMenu = (p: IconProps) => (
  <Base {...p}>
    <path d="M4 7h16M4 12h16M4 17h10" />
  </Base>
);

export const IconClose = (p: IconProps) => (
  <Base {...p}>
    <path d="M6 6l12 12M18 6 6 18" />
  </Base>
);

export const IconPin = (p: IconProps) => (
  <Base {...p}>
    <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z" />
    <circle cx="12" cy="10" r="2.3" />
  </Base>
);

export const IconPalette = (p: IconProps) => (
  <Base {...p}>
    <path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.2 0 1.8-.8 1.8-1.7 0-1.3-1.1-1.6-1.1-2.7 0-.9.7-1.6 1.6-1.6h2.1a4.1 4.1 0 0 0 4.1-4.1c0-3.8-3.8-6.9-8.5-6.9Z" />
    <circle cx="7.6" cy="11.5" r="1.1" />
    <circle cx="10.2" cy="7.6" r="1.1" />
    <circle cx="14.8" cy="7.8" r="1.1" />
  </Base>
);

export const IconPlus = (p: IconProps) => (
  <Base {...p}>
    <path d="M12 5v14M5 12h14" />
  </Base>
);

export const IconMinus = (p: IconProps) => (
  <Base {...p}>
    <path d="M5 12h14" />
  </Base>
);

export const IconDoor = (p: IconProps) => (
  <Base {...p}>
    <path d="M6 20.5V4.5c0-.6.4-1 1-1h10c.6 0 1 .4 1 1v16" />
    <path d="M4 20.5h16M14.5 12.5v.5" />
  </Base>
);

export const IconKitchen = (p: IconProps) => (
  <Base {...p}>
    <rect x="3.5" y="3.5" width="17" height="6" rx="1" />
    <rect x="3.5" y="12.5" width="17" height="8" rx="1" />
    <path d="M12 3.5v6M12 12.5v8M9.5 6.5h0M14.5 6.5h0M9.5 15.5h0M14.5 15.5h0" strokeWidth={2.4} />
  </Base>
);

export const IconStairs = (p: IconProps) => (
  <Base {...p}>
    <path d="M3.5 20.5h4v-4h4v-4h4v-4h5" />
    <path d="M3.5 13.5 13 4" />
  </Base>
);

export const IconWall = (p: IconProps) => (
  <Base {...p}>
    <rect x="3.5" y="4.5" width="17" height="15" rx="1" />
    <path d="M3.5 9.5h17M3.5 14.5h17M9 4.5v5M15 9.5v5M9 14.5v5" />
  </Base>
);

export const IconOffice = (p: IconProps) => (
  <Base {...p}>
    <rect x="3.5" y="6.5" width="17" height="13" rx="1.5" />
    <path d="M9 6.5V5c0-.8.7-1.5 1.5-1.5h3c.8 0 1.5.7 1.5 1.5v1.5M3.5 12h17M11 12v2h2v-2" />
  </Base>
);

export const IconCup = (p: IconProps) => (
  <Base {...p}>
    <path d="M4.5 9h12v5.5a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5V9Z" />
    <path d="M16.5 10.5h1.3a2.2 2.2 0 0 1 0 4.4h-1.6M8 3.5v2.5M12 3.5v2.5" />
  </Base>
);

export const IconFacade = (p: IconProps) => (
  <Base {...p}>
    <path d="M4 20.5V8l8-4.5L20 8v12.5" />
    <path d="M2.5 20.5h19M8 11h2v2.5H8zM14 11h2v2.5h-2zM8 16h2v2.5H8zM14 16h2v4.5h-2z" />
  </Base>
);

export const IconInfo = (p: IconProps) => (
  <Base {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 11v5M12 8h0" strokeWidth={2.2} />
  </Base>
);

export const IconSearch = (p: IconProps) => (
  <Base {...p}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="m16 16 4.5 4.5" />
  </Base>
);

export const IconInstagram = (p: IconProps) => (
  <Base {...p}>
    <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
    <circle cx="12" cy="12" r="3.8" />
    <path d="M17 7h0" strokeWidth={2.4} />
  </Base>
);

export const IconMail = (p: IconProps) => (
  <Base {...p}>
    <rect x="3.5" y="5.5" width="17" height="13" rx="2" />
    <path d="m4 7 8 6 8-6" />
  </Base>
);

export const IconSend = (p: IconProps) => (
  <Base {...p}>
    <path d="M20.5 3.5 10.8 13.2M20.5 3.5l-6.2 17-3.5-7.3-7.3-3.5 17-6.2Z" />
  </Base>
);

export const IconUndo = (p: IconProps) => (
  <Base {...p}>
    <path d="M8.5 5.5 4 10l4.5 4.5" />
    <path d="M4 10h10a6 6 0 0 1 0 12h-3" />
  </Base>
);

export const IconEraser = (p: IconProps) => (
  <Base {...p}>
    <path d="m7.5 19.5-3.3-3.3a1.6 1.6 0 0 1 0-2.3l9.6-9.6a1.6 1.6 0 0 1 2.3 0l4.1 4.1a1.6 1.6 0 0 1 0 2.3l-8.8 8.8" />
    <path d="M7.5 19.5h12" />
    <path d="m9.3 8.7 6.4 6.4" />
  </Base>
);

export const IconImage = (p: IconProps) => (
  <Base {...p}>
    <rect x="3.5" y="4.5" width="17" height="15" rx="2.5" />
    <circle cx="9" cy="10" r="1.7" />
    <path d="m20.5 15.5-4.6-4.6-9.4 8.6" />
  </Base>
);

export const IconCamera = (p: IconProps) => (
  <Base {...p}>
    <path d="M4.5 8.5a2 2 0 0 1 2-2h1.8l1.4-2h4.6l1.4 2h1.8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2z" />
    <circle cx="12" cy="13" r="3.4" />
  </Base>
);

export const IconDownload = (p: IconProps) => (
  <Base {...p}>
    <path d="M12 4v11M7.5 10.5 12 15l4.5-4.5" />
    <path d="M4.5 16.5v1.8a1.7 1.7 0 0 0 1.7 1.7h11.6a1.7 1.7 0 0 0 1.7-1.7v-1.8" />
  </Base>
);

export const IconShare = (p: IconProps) => (
  <Base {...p}>
    <circle cx="17.5" cy="5.5" r="2.5" />
    <circle cx="6.5" cy="12" r="2.5" />
    <circle cx="17.5" cy="18.5" r="2.5" />
    <path d="m8.7 10.7 6.6-3.9M8.7 13.3l6.6 3.9" />
  </Base>
);

export const IconCompare = (p: IconProps) => (
  <Base {...p}>
    <rect x="3.5" y="4.5" width="17" height="15" rx="2.5" />
    <path d="M12 2.5v19" />
    <path d="M12 4.5h6.5a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H12z" fill="currentColor" stroke="none" opacity=".25" />
  </Base>
);

/** Dokunarak seç (artı imleç) */
export const IconTapAdd = (p: IconProps) => (
  <Base {...p}>
    <circle cx="12" cy="12" r="7.5" />
    <path d="M12 8.5v7M8.5 12h7" />
  </Base>
);

/** Hariç tut (eksi imleç) */
export const IconTapRemove = (p: IconProps) => (
  <Base {...p}>
    <circle cx="12" cy="12" r="7.5" />
    <path d="M8.5 12h7" />
  </Base>
);
