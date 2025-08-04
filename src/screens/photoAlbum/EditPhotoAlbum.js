import React from 'react';
import AppLayout from '../layouts/AppLayout';
import PhotoAlbumForm from './partials/PhotoAlbumForm';

function EditPhotoAlbum({route}) {
    const {item,setIsSave} = route.params;
    return (
        <AppLayout title={'Edit Photo'} backBtn={true}>
            <PhotoAlbumForm editPhotoAlbum={true} photo={item} setIsSave={setIsSave}/>
        </AppLayout>
    );
}

export default EditPhotoAlbum;
