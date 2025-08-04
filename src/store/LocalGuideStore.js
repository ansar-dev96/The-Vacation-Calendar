import {create} from 'zustand';
import {persist} from 'zustand/middleware';

const useLocalGuideStore = create(
    persist(
        (set) => ({
            localGuideCategories: [],
            setLocalGuideCategories: (categories) => set({localGuideCategories: categories}),
        }),
        {
            name: 'local-guide-data-store',
            // eslint-disable-next-line no-undef
            getStorage: () => localStorage,
        },
    ),
);

export {useLocalGuideStore};
