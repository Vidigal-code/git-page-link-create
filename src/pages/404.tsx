import { useEffect, useState } from 'react';
import Head from 'next/head';
import styled from 'styled-components';
import { Button, LinkButton } from '@/shared/ui/Button';
import { useI18n } from '@/shared/lib/i18n';
import { BASE_PATH, withBasePath } from '@/shared/lib/basePath';
import { SHORTURL_REF_CODES } from '@/shared/lib/shorturl/refcodes';
import { safeLocationReplace } from '@/shared/lib/browser';

const Container = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  padding: 20px;
  text-align: center;
  background-color: ${({ theme }) => theme.colors.background};
  color: ${({ theme }) => theme.colors.text};
`;

const Title = styled.h1`
  font-size: 3rem;
  margin-bottom: 20px;
  color: ${({ theme }) => theme.colors.primary};
`;

const Description = styled.p`
  font-size: 1.2rem;
  margin-bottom: 40px;
  color: ${({ theme }) => theme.colors.text};
  opacity: 0.8;
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 16px;
  justify-content: center;
  flex-wrap: wrap;
`;

const SHORTURL_CODE_SET = Object.freeze(
  new Set(SHORTURL_REF_CODES.map((e) => (e.code || '').toLowerCase()))
);

function isLikelyShortUrlCode(slug: string): boolean {
  const s = (slug || '').trim();
  if (!s) return false;
  if (/^AT[0-9a-z]/i.test(s)) return true;
  const m = /^([a-z0-9]{1,3})-/i.exec(s);
  if (!m?.[1]) return false;
  return SHORTURL_CODE_SET.has(m[1].toLowerCase());
}

const RECOVERY_PREFIXES = ['/render-all/', '/ra/', '/render/', '/r/', '/shorturl/', '/s/'];

function getRecoveryPathname(pathname: string): string {
  const cleanBase = BASE_PATH.replace(/\/$/, '');
  const path = cleanBase && pathname.startsWith(cleanBase + '/') ? pathname.slice(cleanBase.length) : pathname;
  return path.startsWith('/') ? path : '/' + path;
}

function getShortUrlRecoveryTarget(slug: string, z: string | null): string {
  const zQuery = z === '1' || z === '0' ? '?z=' + z : '';
  return withBasePath('/shorturl/' + zQuery + '#c=' + slug);
}

function getReferenceRecoveryTarget(slug: string, z: string | null): string {
  const reference = slug.trim().replace(/^@/, '');
  const zQuery = z === '0' ? '0' : '1';
  return withBasePath('/s/v?z=' + zQuery + '&ref=' + encodeURIComponent(reference));
}

function getRecoveryTargetFromWindowLocation(): string | null {
  if (typeof window === 'undefined') return null;
  const path = getRecoveryPathname(window.location.pathname);
  const prefix = RECOVERY_PREFIXES.find((candidate) => path.startsWith(candidate));
  if (!prefix) return null;
  const slug = path.slice(prefix.length).replace(/\/$/, '');
  if (!slug) return null;
  const z = new URLSearchParams(window.location.search).get('z');

  if (prefix === '/s/' && (slug.trim().startsWith('@') || !isLikelyShortUrlCode(slug))) {
    return getReferenceRecoveryTarget(slug, z);
  }
  if (prefix === '/s/' || prefix === '/shorturl/') return getShortUrlRecoveryTarget(slug, z);

  const target = prefix === '/ra/' || prefix === '/render-all/' ? '/ra/' : '/r/';
  const suffix = z === '1' || z === '0' ? '&z=' + z : '';
  return withBasePath(target + '?d=' + slug + suffix);
}

export default function Custom404() {
    const { t } = useI18n();

  const [recoveryTarget] = useState<string | null>(() => getRecoveryTargetFromWindowLocation());
  const isRecovering = Boolean(recoveryTarget);
  const isSilent = typeof window !== 'undefined' && new URLSearchParams(window.location.search || '').get('z') === '1';

  useEffect(() => {
    if (!recoveryTarget || typeof window === 'undefined') return;
    // Replace immediately to avoid showing the 404 UI for recoverable deep-links
    safeLocationReplace(recoveryTarget);
  }, [recoveryTarget]);

  if (isRecovering) {
    // Silent mode: don't show any UI while we replace the URL.
    if (isSilent) return null;
    return (
      <Container>
        <Head>
          <title>Redirecting... - {t('common.appName')}</title>
          <meta name="robots" content="noindex, nofollow" />
        </Head>
        <Title>{t('shorturlDecoder.redirectingTitle')}</Title>
        <Description>{t('shorturlDecoder.description')}</Description>
      </Container>
    );
  }

    return (
        <Container>
            <Head>
                <title>{t('notFound.title')} - {t('common.appName')}</title>
            </Head>
            <Title>404</Title>
            <Description>{t('notFound.description')}</Description>
            <ButtonGroup>
                <Button onClick={() => window.history.back()} variant="secondary">
                    {t('notFound.goBack')}
                </Button>
                <LinkButton href="/">{t('notFound.backHome')}</LinkButton>
            </ButtonGroup>
        </Container>
    );
}
