import React from 'react';
import AppLayout from '../layouts/AppLayout';
import {Text} from 'react-native';
import appStyles from '../../styles/StyleSheet';
import {colors} from '../../styles/Colors';
import RequestForm from './partials/RequestForm';
import {useRoute} from '@react-navigation/native';

function RequestToVacation() {

    const route = useRoute();
    const {vacationData = null} = route.params || {};

    console.log('vacationData');
    console.log(vacationData);

    return (
        <AppLayout title={'Request Vacation'} backBtn={true}>
            <Text style={[appStyles.semiBoldText, appStyles.fs16, {color: colors.secondary, marginBottom: 15}]}>Request
                to Join
                <Text style={[appStyles.boldText, {
                    color: colors.primary,
                    textTransform: 'capitalize',
                }]}> "{vacationData?.title ?? ''}"</Text>
                {' '}Vacation</Text>
            <Text style={[appStyles.semiBoldText, appStyles.fs13, {color: colors.secondary, lineHeight: 18}]}>
                To request to join this vacation, provide your name, email, the dates you want to come and click
                <Text style={[appStyles.boldText, {color: colors.primary, textTransform: 'capitalize'}]}> "Request to
                    Join"</Text>
            </Text>
            <RequestForm requestVacation={true}/>
        </AppLayout>
    );
}

export default RequestToVacation;
