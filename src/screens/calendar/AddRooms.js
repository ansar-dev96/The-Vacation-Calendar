import React from 'react';
import {Text} from 'react-native';
import AppLayout from '../layouts/AppLayout';
import appStyles from '../../styles/StyleSheet';
import {colors} from '../../styles/Colors';
import RoomForm from './partials/RoomForm';

function AddRoom({navigation, route}) {

    const { vacationData, roomData } = route.params || {}; // Handle undefined case

    return (
        <AppLayout title={'Vacation Room'} backBtn={true}>
            <Text style={[appStyles.semiBoldText, appStyles.fs15, {color: colors.secondary}]}>{!roomData ? 'Add' : 'Update'} Vacation Room</Text>
            <RoomForm addRoom={true} vacationData={vacationData} roomData={roomData} />
        </AppLayout>
    );
}

export default AddRoom;
