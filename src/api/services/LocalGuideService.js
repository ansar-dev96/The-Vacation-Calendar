import axios from 'axios';
import {BASE_URL} from '../../Config';

export const getLocalGuideData = async (token, limit, offset, category) => {
    try {
        const response = await axios.get(`${BASE_URL}/api/dash/local-guide/local-guide-list`, {
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
            params: {
                category: category,
                limit: limit,
                offSet: offset,
            },
        });
        return response.data;
    } catch (error) {
        console.error('Error fetching blogs:', error.response?.data || error.message);
        throw error;
    }
};

export const getLocalGuideDetail = async (id, token) => {
    try {
        const response = await axios.get(`${BASE_URL}/api/guest/local-guide/show`, {
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
            params: {
                id: id,
                order: 'desc',
            },
        });
        return response.data.data;  // Return the blog details data
    } catch (error) {
        console.error('Error fetching blog detail:', error.response?.data || error.message);
        throw error;
    }
};

export const postReview = async ({formData, token}) => {
    try {
        const response = await axios.post(
            `${BASE_URL}/api/guest/local-guide/add-review`,
            formData,
            {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    'Authorization': `Bearer ${token}`,
                },
            },
        );
        console.log(response.data);
        return response.data;
    } catch (error) {
        console.error('Error posting comment:', error.response?.data || error.message);
        throw new Error('An error occurred while posting the comment.');
    }
};

export const deleteReview = async (localGuideId, reviewId, token) => {
    const response = await fetch(`${BASE_URL}/api/guest/local-guide/delete-review?LocalGuideId=${localGuideId}&ReviewId=${reviewId}`, {
        method: 'DELETE',
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Failed to delete Review');
    }

    return data;
};











































//
// export const handleAddOrUpdateLocalGuide = async ({formData, token}) => {
//     try {
//         const response = await axios.post(
//             `${BASE_URL}/api/dash/local-guide/create`,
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
//         throw new Error('An error occurred while processing the blog.');
//     }
// };


//
//
// export const deleteLocalGuide = async ({id, token}) => {
//
//     try {
//         const response = await axios.delete(`${BASE_URL}/api/dash/local-guide/delete`, {
//             headers: {
//                 'Authorization': `Bearer ${token}`,
//             },
//             params: {
//                 id,
//             },
//         });
//         return response.data;
//     } catch (error) {
//         console.error('Error deleting blog:', error.response?.data || error.message);
//         throw new Error('An error occurred while deleting the blog.');
//     }
// };
