/**
 * The Settings page: a card for each section the face's own pages leave to it, then the Backup card. A face
 * picks the sections and lists the page under its tabs, and the page draws them in the order
 * `inSettingsOrder` gives, the same on every face.
 */

import { BackupCard } from '../../backup/backup-card.component.tsx';
import type { CardSetup } from '../../backup/backup-card.ts';
import { Section } from '../../components/section/section.component.tsx';
import { useShell } from '../../context';
import type { Section as PageSection } from '../page';
import { SettingsRows } from '../settings-rows/settings-rows.component.tsx';
import { rowsShown } from '../settings-rows/settings-rows.ts';
import { inSettingsOrder } from './settings-order.ts';

interface Props<F> {
  /** The sections to draw, in page order, which the page puts in the Settings page's order. */
  sections: readonly PageSection[];
  /** The face a backup belongs to and its groups, for the Backup card. */
  backup: CardSetup<F>;
}

/**
 * The page.
 *
 * @param props The sections, and the Backup card's setup.
 * @return The page.
 */
export function SettingsPage<F>({ sections, backup }: Props<F>) {
  return (
    <>
      {inSettingsOrder(sections).map((section) => (
        <SettingsCard key={section.id} section={section} />
      ))}
      <BackupCard {...backup} />
    </>
  );
}

/**
 * One section's card, drawn only while a row in it shows, so a card never stands with its header over nothing.
 *
 * @param props The section.
 * @return The card, or nothing while no row shows.
 */
export function SettingsCard({ section }: { section: PageSection }) {
  const { written } = useShell<unknown, never, unknown, never>();

  // the rows read the values the next save writes, the face's own keys included, as the rows inside do
  if (rowsShown(section, written.values).length === 0) {
    return null;
  }

  return (
    <Section id={section.id} title={section.title}>
      <SettingsRows section={section} />
    </Section>
  );
}
