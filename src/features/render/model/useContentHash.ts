import { useCallback, useSyncExternalStore } from 'react';
import { useRouter } from 'next/router';

const CONTENT_HASH_MARKERS = ['#data=', '#d='];

export function getContentHashPayload(hash: string): string {
    const marker = CONTENT_HASH_MARKERS.find((prefix) => hash.startsWith(prefix));
    return marker ? hash.slice(marker.length) : '';
}

function readLocationHash(): string {
    return window.location.hash;
}

function getServerHash(): string {
    return '';
}

export function useContentHash(): string {
    const { events } = useRouter();
    const subscribe = useCallback((notify: () => void) => {
        window.addEventListener('hashchange', notify);
        events.on('hashChangeComplete', notify);
        events.on('routeChangeComplete', notify);

        return () => {
            window.removeEventListener('hashchange', notify);
            events.off('hashChangeComplete', notify);
            events.off('routeChangeComplete', notify);
        };
    }, [events]);
    const hash = useSyncExternalStore(subscribe, readLocationHash, getServerHash);
    return getContentHashPayload(hash);
}
