import {create} from 'zustand';
import {persist} from 'zustand/middleware';

const useBlogStore = create(
    persist(
        (set) => ({
            blogCategories: [],
            setBlogCategories: (categories) => set({blogCategories: categories}),
        }),
        {
            name: 'blog-data-store',
            // eslint-disable-next-line no-undef
            getStorage: () => localStorage,
        },
    ),
);

export {useBlogStore};
