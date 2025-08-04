import React from 'react';
import AppLayout from '../../layouts/AppLayout';
import FoodAndShoppingForm from '../partials/FoodAndShoppingForm';

function EditShoppingItem() {
    return (
        <AppLayout title={'Edit Shopping Item'} backBtn={true}>
            <FoodAndShoppingForm edit={true}/>
        </AppLayout>
    );
}

export default EditShoppingItem;
