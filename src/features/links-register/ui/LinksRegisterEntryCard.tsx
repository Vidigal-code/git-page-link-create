import React from 'react';
import styled from 'styled-components';
import { Button, ButtonRow } from '@/shared/ui/Button';
import { ReadOnlyTextarea } from '@/shared/ui/ReadOnlyTextarea';
import { useI18n } from '@/shared/lib/i18n';
import { safeOpenUrl } from '@/shared/lib/browser';
import { buildLinksRegisterReferenceUrl, type LinksRegisterEntry } from '@/shared/lib/linksRegister';

const REFERENCE_LINK_MODE = '1';
const NEW_TAB_TARGET = '_blank';
const NEW_TAB_FEATURES = 'noopener,noreferrer';
const LINK_PREVIEW_ROWS = 3;

const EntryCard = styled.article`
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 12px;
  border: 1px solid ${({ theme }) => theme.colors.cardBorder};
  border-radius: 12px;
`;

const EntryName = styled.h3`
  margin: 0 0 4px;
  font-size: ${({ theme }) => theme.typography.fontSize.base};
  font-weight: 700;
  overflow-wrap: anywhere;
`;

const EntryReference = styled.p`
  margin: 0;
  color: ${({ theme }) => theme.colors.textSecondary};
  font-size: ${({ theme }) => theme.typography.fontSize.small};
  overflow-wrap: anywhere;
`;

const EntryActions = styled(ButtonRow)`
  > button {
    padding: 8px 14px;
    font-size: 0.85rem;
    letter-spacing: 0.5px;
  }
`;

interface LinksRegisterEntryCardProps {
    entry: LinksRegisterEntry;
    /** Identifies this entry among the copy actions of the whole list. */
    entryKey: string;
    /** Key of the action whose link was copied last, if any. */
    copiedKey: string;
    siteOrigin: string;
    onCopy: (key: string, url: string) => void;
}

export function LinksRegisterEntryCard({
    entry,
    entryKey,
    copiedKey,
    siteOrigin,
    onCopy,
}: Readonly<LinksRegisterEntryCardProps>): React.JSX.Element {
    const { t } = useI18n();
    const name = entry.name || entry.referenceName;
    const referenceUrl = buildLinksRegisterReferenceUrl(siteOrigin, entry.referenceName, REFERENCE_LINK_MODE);
    const referenceKey = `${entryKey}-ref`;
    const openInNewTab = (url: string): void => { safeOpenUrl(url, NEW_TAB_TARGET, NEW_TAB_FEATURES); };

    return (
        <EntryCard aria-label={name}>
            <div>
                <EntryName>{name}</EntryName>
                <EntryReference>
                    <strong>{t('home.linksRegisterRefLabel')}:</strong> {entry.referenceName}
                </EntryReference>
            </div>
            <EntryActions>
                <Button variant="secondary" onClick={() => onCopy(entryKey, entry.linkOriginal)}>
                    {copiedKey === entryKey ? t('create.linkCopied') : t('create.copyLink')}
                </Button>
                <Button variant="secondary" onClick={() => onCopy(referenceKey, referenceUrl)}>
                    {copiedKey === referenceKey ? t('create.linkCopied') : t('home.linksRegisterCopyRef')}
                </Button>
                <Button variant="secondary" onClick={() => openInNewTab(referenceUrl)}>
                    {t('home.linksRegisterOpenRef')}
                </Button>
                <Button variant="secondary" onClick={() => openInNewTab(entry.linkOriginal)}>
                    {t('home.linksRegisterOpen')}
                </Button>
            </EntryActions>
            <ReadOnlyTextarea readOnly value={entry.linkOriginal} rows={LINK_PREVIEW_ROWS} />
        </EntryCard>
    );
}
