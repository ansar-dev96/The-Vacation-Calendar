import React from 'react';
import AppLayout from '../layouts/AppLayout';
import {useNavigation} from '@react-navigation/native';
import BlogForm from './partials/BlogForm';

function AddBlog() {
    const navigation = useNavigation();

    return (
        <AppLayout title="Add Blogs" backBtn={true}>
                <BlogForm addBlog={true}/>
        </AppLayout>
    );
}

export default AddBlog;
