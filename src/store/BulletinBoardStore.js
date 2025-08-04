import {create} from 'zustand';
import {persist} from 'zustand/middleware';

const useBulletinBoardStore = create(
    persist(
        (set) => ({
            bulletinBoardCategories: [],
            setBulletinBoardCategories: (categories) => set({bulletinBoardCategories: categories}),
        }),
        {
            name: 'bulletin-board-data-store',
            // eslint-disable-next-line no-undef
            getStorage: () => localStorage,
        },
    ),
);

export {useBulletinBoardStore};
