import React from 'react';
import AppLayout from '../layouts/AppLayout';
import {Text} from 'react-native';
import PhotoAlbumForm from './partials/PhotoAlbumForm';

function AddPhotoAlbum({navigation, route}) {

    const {albumId,setIsSave} = route.params;

    return (
        <AppLayout title={'Add New Photo'} backBtn={true}>
            <PhotoAlbumForm addPhotoAlbum={true} albumId={albumId} setIsSave={setIsSave}/>
        </AppLayout>
    );
}

export default AddPhotoAlbum;
