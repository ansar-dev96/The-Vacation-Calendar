import React from 'react';
import AppLayout from '../../layouts/AppLayout';
import FoodAndShoppingForm from '../partials/FoodAndShoppingForm';
import {useRoute} from '@react-navigation/native';

function AddFoodItem() {
    const route = useRoute();

    return (
        <AppLayout title={'Add Food Item'} backBtn={true}>
            <FoodAndShoppingForm add={true}/>
        </AppLayout>
    );
}

export default AddFoodItem;
