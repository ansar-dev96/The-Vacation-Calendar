import React from 'react';
import AppLayout from '../../layouts/AppLayout';
import FoodAndShoppingForm from '../partials/FoodAndShoppingForm';

function AddShoppingItem() {
    return (
        <AppLayout title={'Add Shopping Item'} backBtn={true}>
            <FoodAndShoppingForm add={true}/>
        </AppLayout>
    );
}

export default AddShoppingItem;
