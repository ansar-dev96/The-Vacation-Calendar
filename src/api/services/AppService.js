import axios from 'axios';
import {BASE_URL} from '../../Config';

export const performGetDataRequest = async (url, token, limit, offset, filterBy) => {
    try {
        const response = await axios.get(`${BASE_URL}/api/${url}`, {
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
            params: {
                category: filterBy,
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

export const performGetDataRequestByOrder = async (url, token, limit, offset, filterBy, orderBy) => {
    try {
        const response = await axios.get(`${BASE_URL}/api/${url}`, {
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
            params: {
                category: filterBy,
                limit: limit,
                offSet: offset,
                order: orderBy,
            },
        });
        return response.data;
    } catch (error) {
        console.error('Error fetching blogs:', error.response?.data || error.message);
        throw error;
    }
};


export const performGetDataRequestBySearch = async (url, token, limit, offset, filterBy) => {
    try {
        const response = await axios.get(`${BASE_URL}/api/${url}`, {
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
            params: {
                search: filterBy,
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

export const getDataOfApprovedOrUnApprovedVacations = async (url, token, limit, offset, filterBy, from, to,viewType) => {
    try {
        const response = await axios.get(`${BASE_URL}/api/${url}`, {
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
            params: {
                search: filterBy,
                limit: limit,
                offSet: offset,
                from: from,
                to: to,
                isApproved: viewType,
            },
        });
        return response.data;
    } catch (error) {
        console.error('Error fetching:', error.response?.data || error.message);
        throw error;
    }
};

export const performGetRequest = async (url, token, limit, offset) => {
    try {
        const response = await axios.get(`${BASE_URL}/api/${url}`, {
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
            },
            params: {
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

export const performAddOrUpdateRequest = async ({url, formData, token}) => {
    try {
        const response = await axios.post(
            `${BASE_URL}/api/${url}`,
            formData,
            {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    'Authorization': `Bearer ${token}`,
                },
            },
        );
        return response.data;
    } catch (error) {
        // console.error('Error handling:', error.response?.data || error.message);
        throw error;
    }
};

export const performDeleteRequest = async ({url, id, token}) => {

    try {
        const response = await axios.delete(`${BASE_URL}/api/${url}`, {
            headers: {
                'Authorization': `Bearer ${token}`,
            },
            params: {
                id,
            },
        });
        return response.data;
    } catch (error) {
        console.error('Error deleting :', error.response?.data || error.message);
        throw new Error('An error occurred while deleting...');
    }
};



