import axios from 'axios';
import {BASE_URL} from '../../Config';

export const getPhotoAlbums = async (token, limit, offset, search) => {
    try {
        const response = await axios.get(`${BASE_URL}/api/dash/photo-album/albums-list`, {
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
            params: {
                search: search,
                limit: limit,
                offSet: offset,
            },
        });
        return response.data;
    } catch (error) {
        console.error('Error fetching:', error.response?.data || error.message);
        throw error;
    }
};

export const getAlbumPhotos = async (token, limit, offset, search,orderBy, albumId) => {
    try {
        const response = await axios.get(`${BASE_URL}/api/guest/photo-album/album-photos`, {
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
            params: {
                albumId: albumId,
                limit: limit,
                offSet: offset,
                search: search,
                order: orderBy,
            },
        });
        return response.data;
    } catch (error) {
        console.error('Error fetching:', error.response?.data || error.message);
        throw error;
    }
};


//
// export const handleAddOrUpdatePhoto = async ({formData, token}) => {
//     try {
//         const response = await axios.post(
//             `${BASE_URL}/api/dash/photo-album/create-photo`,
//             formData,
//             {
//                 headers: {
//                     'Content-Type': 'multipart/form-data',
//                     'Authorization': `Bearer ${token}`,
//                 },
//             },
//         );
//         return response.data;
//     } catch (error) {
//         console.error('Error handling blog:', error.response?.data || error.message);
//         throw new Error('An error occurred while processing the Photo.');
//     }
// };
//
// export const deletePhoto = async ({id, token}) => {
//
//     try {
//         const response = await axios.delete(`${BASE_URL}/api/dash/photo-album/delete-photo`, {
//             headers: {
//                 'Authorization': `Bearer ${token}`,
//             },
//             params: {
//                 id,
//             },
//         });
//         return response.data;
//     } catch (error) {
//         console.error('Error deleting Photo:', error.response?.data || error.message);
//         throw new Error('An error occurred while deleting the Photo.');
//     }
// };

