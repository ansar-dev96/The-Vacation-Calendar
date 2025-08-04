import axios from 'axios';
import {BASE_URL} from '../../Config';

export const getBlogDetail = async (blogData, token) => {
    try {
        const response = await axios.get(`${BASE_URL}/api/guest/blog/show`, {
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
            params: {
                slug: blogData.slug,
                order: 'desc',
            },
        });
        return response.data.data;  // Return the blog details data
    } catch (error) {
        console.error('Error fetching blog detail:', error.response?.data || error.message);
        throw error;
    }
};


export const likeBlog = async ({blogId, token}) => {
    try {
        const response = await axios.post(`${BASE_URL}/api/guest/blog/like-blog`, {BlogId: blogId}, {
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
        });
        console.log(response.data);

        return response.data; // Return the response data from the API
    } catch (error) {
        console.error('Error liking/disliking the blog:', error.response?.data || error.message);
        throw error; // Throw the error so the calling function can handle it
    }
};


export const postComment = async ({formData, token}) => {
    try {
        const response = await axios.post(
            `${BASE_URL}/api/guest/blog/blog-comment`,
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


export const deleteComment = async (blogId, commentId, token) => {
    const response = await fetch(`${BASE_URL}/api/guest/blog/delete-blog-comment?BlogId=${blogId}&CommentId=${commentId}`, {
        method: 'DELETE',
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || 'Failed to delete comment');
    }

    return data;
};






















// export const getBlogs = async (token, limit, offset, category) => {
//     try {
//         const response = await axios.get(`${BASE_URL}/api/dash/blog/blog-list`, {
//             headers: {
//                 Authorization: `Bearer ${token}`,
//                 'Content-Type': 'application/json',
//             },
//             params: {
//                 category: category,
//                 limit: limit,
//                 offSet: offset,
//             },
//         });
//         return response.data;
//     } catch (error) {
//         console.error('Error fetching blogs:', error.response?.data || error.message);
//         throw error;
//     }
// };



// export const handleAddOrUpdateBlog = async ({formData, token}) => {
//     try {
//         const response = await axios.post(
//             `${BASE_URL}/api/dash/blog/create`,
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



// export const deleteBlog = async ({id, token}) => {
//     try {
//         const response = await axios.delete(`${BASE_URL}/api/dash/blog/delete`, {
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
