import React from 'react';
import AppLayout from '../../layouts/AppLayout';
import FoodAndShoppingForm from '../partials/FoodAndShoppingForm';

function EditFoodItem() {
    return (
        <AppLayout title={'Edit Food Item'} backBtn={true}>
            <FoodAndShoppingForm edit={true} />
        </AppLayout>
    );
}

export default EditFoodItem;
