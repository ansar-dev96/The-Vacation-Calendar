import React from 'react';
import {Text} from 'react-native';
import AppLayout from '../layouts/AppLayout';
import ScheduleForm from './partials/ScheduleForm';
import appStyles from '../../styles/StyleSheet';
import {colors} from '../../styles/Colors';

function ScheduleVacation({navigation}) {
    return (
        <AppLayout title={'Schedule Vacation'} backBtn={true}>
            <Text style={[appStyles.boldText, appStyles.fs16, {color: colors.secondary}]}>Add Vacation</Text>
            <ScheduleForm schedule={'vacation'}/>
        </AppLayout>
    );
}

export default ScheduleVacation;
