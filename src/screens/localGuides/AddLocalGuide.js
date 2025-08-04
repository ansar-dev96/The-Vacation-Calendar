import React from 'react';
import AppLayout from '../layouts/AppLayout';
import LocalGuideForm from './partials/LocalGuideForm';

function AddLocalGuide() {
    return (
       <AppLayout title={'Add New Local Guide'} backBtn={true}>
           <LocalGuideForm addLocalGuide={true} />
       </AppLayout>
    );
}

export default AddLocalGuide;
