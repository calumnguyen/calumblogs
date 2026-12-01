import React from 'react';
import Image from 'next/image';

export type BotanicalIconName =
  | 'quill-leaf'
  | 'poppy-verse'
  | 'herbarium-book'
  | 'pressed-petal'
  | 'wax-letter'
  | 'folio-fern'
  | 'moss-compass'
  | 'moon-vine'
  | 'sun-canopy';

export interface BotanicalIconProps {
  className?: string;
  style?: React.CSSProperties;
  'aria-hidden'?: React.AriaAttributes['aria-hidden'];
  'aria-label'?: string;
  size?: number;
}

export function BotanicalIcon({
  name,
  className = 'size-5',
  style,
  size = 64,
  'aria-label': ariaLabel,
}: BotanicalIconProps & { name: BotanicalIconName }): React.JSX.Element {
  return (
    <Image
      src={`/botanical/icons/${name}.png`}
      alt={ariaLabel ?? ''}
      width={size}
      height={size}
      unoptimized
      draggable={false}
      aria-hidden={ariaLabel ? undefined : true}
      className={`botanical-painted-icon inline-block shrink-0 ${className}`}
      style={style}
    />
  );
}

/** Essays & prose writing — feather quill entwined with a sage leaf. */
export function QuillLeafIcon(props: BotanicalIconProps): React.JSX.Element {
  return <BotanicalIcon name="quill-leaf" {...props} />;
}

/** Poems & verses — vermilion poppy blossom & bud. */
export function VerseSprigIcon(props: BotanicalIconProps): React.JSX.Element {
  return <BotanicalIcon name="poppy-verse" {...props} />;
}

/** Reading room — open antique book with pressed leaf bookmark. */
export function ReadingLampIcon(props: BotanicalIconProps): React.JSX.Element {
  return <BotanicalIcon name="herbarium-book" {...props} />;
}

/** Saved / Bookmark — pressed botanical blossom. */
export function PressedFlowerIcon(props: BotanicalIconProps): React.JSX.Element {
  return <BotanicalIcon name="pressed-petal" {...props} />;
}

/** Light theme (02 Letters) — warm ochre sun with corner leaves. */
export function SunCanopyIcon(props: BotanicalIconProps): React.JSX.Element {
  return <BotanicalIcon name="sun-canopy" {...props} />;
}

/** Dark theme (01 Midnight) — golden crescent moon cradled by curling vine. */
export function CrescentVineIcon(props: BotanicalIconProps): React.JSX.Element {
  return <BotanicalIcon name="moon-vine" {...props} />;
}

/** Contact / Unsent letter — wax-sealed envelope with sage sprig. */
export function MailPetalIcon(props: BotanicalIconProps): React.JSX.Element {
  return <BotanicalIcon name="wax-letter" {...props} />;
}

/** Work / Case studies — vintage leather folio satchel with fern frond. */
export function BriefcaseFernIcon(props: BotanicalIconProps): React.JSX.Element {
  return <BotanicalIcon name="folio-fern" {...props} />;
}

/** Random entry / Explore — antique brass compass nestled in moss. */
export function CompassMossIcon(props: BotanicalIconProps): React.JSX.Element {
  return <BotanicalIcon name="moss-compass" {...props} />;
}

/** Audio / Read aloud — delicate blossom sprig accent. */
export function AudioBreezeIcon(props: BotanicalIconProps): React.JSX.Element {
  return <BotanicalIcon name="pressed-petal" {...props} />;
}

/** Archive / Everything — herbarium compass & fern emblem. */
export function SproutArchiveIcon(props: BotanicalIconProps): React.JSX.Element {
  return <BotanicalIcon name="moss-compass" {...props} />;
}

/** Ambient flora control — poppy blossom & tendril. */
export function ScrollVineIcon(props: BotanicalIconProps): React.JSX.Element {
  return <BotanicalIcon name="poppy-verse" {...props} />;
}
