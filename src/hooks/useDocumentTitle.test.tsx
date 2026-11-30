import { renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { DEFAULT_DOCUMENT_TITLE, useDocumentTitle } from './useDocumentTitle';

describe('useDocumentTitle', () => {
    afterEach(() => {
        document.title = DEFAULT_DOCUMENT_TITLE;
    });

    it('sets the document title and updates it when the page title changes', () => {
        const { rerender } = renderHook(({ title }) => useDocumentTitle(title), {
            initialProps: { title: 'Blog' },
        });
        expect(document.title).toBe('Blog');

        rerender({ title: 'Blog - An article' });
        expect(document.title).toBe('Blog - An article');
    });

    it('restores the default app title when the page unmounts', () => {
        const { unmount } = renderHook(() => useDocumentTitle('About'));
        expect(document.title).toBe('About');

        unmount();
        expect(document.title).toBe(DEFAULT_DOCUMENT_TITLE);
    });
});
