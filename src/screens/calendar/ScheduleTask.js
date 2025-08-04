import React from 'react';
import {Text} from 'react-native';
import ScheduleForm from './partials/ScheduleForm';
import AppLayout from '../layouts/AppLayout';
import appStyles from '../../styles/StyleSheet';
import {colors} from '../../styles/Colors';

function ScheduleTask({navigation}) {
    return (
        <AppLayout title={'Schedule Task'} backBtn={true}>
            <Text style={[appStyles.semiBoldText, appStyles.fs15, {color: colors.secondary}]}>Add Task</Text>
            <ScheduleForm schedule={'task'}/>
        </AppLayout>
    );
}

export default ScheduleTask;
