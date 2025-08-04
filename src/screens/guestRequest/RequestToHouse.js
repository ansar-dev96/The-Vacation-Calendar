import React from 'react';
import AppLayout from '../layouts/AppLayout';
import {Text} from 'react-native';
import appStyles from '../../styles/StyleSheet';
import {colors} from '../../styles/Colors';
import RequestForm from './partials/RequestForm';

function RequestToHouse({navigation}) {
    return (
        <AppLayout title={'Request House'} backBtn={true}>
            <Text style={[appStyles.semiBoldText, appStyles.fs16, {color: colors.secondary}]}>Request to use the House</Text>
            <RequestForm requestHouse={true} />
        </AppLayout>
    );
}

export default RequestToHouse;
