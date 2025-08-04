import React from 'react';
import AppLayout from '../layouts/AppLayout';
import LocalGuideForm from './partials/LocalGuideForm';

function EditLocalGuide({route}) {
    const {localGuide} = route.params;

    return (
        <AppLayout title={'Edit Local Guide'} backBtn={true}>
            <LocalGuideForm editLocalGuide={true} localGuide={localGuide} />
        </AppLayout>
    );
}

export default EditLocalGuide;
