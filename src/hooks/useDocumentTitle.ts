import { useEffect } from 'react';

export const DEFAULT_DOCUMENT_TITLE = 'Blog';

export const useDocumentTitle = (title: string): void => {
    useEffect(() => {
        document.title = title;

        return () => {
            document.title = DEFAULT_DOCUMENT_TITLE;
        };
    }, [title]);
};
