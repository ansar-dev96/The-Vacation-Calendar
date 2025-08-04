import React from 'react';
import BlogForm from './partials/BlogForm';
import AppLayout from '../layouts/AppLayout';

function EditBlog({route}) {
    const {blog} = route.params;
    return (
        <AppLayout title="Edit Blogs" backBtn={true}>
            <BlogForm editBlog={true} blog={blog}/>
        </AppLayout>
    );
}

export default EditBlog;
