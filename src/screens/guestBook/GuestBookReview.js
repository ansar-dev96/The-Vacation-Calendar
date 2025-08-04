import React from 'react';
import AppLayout from '../layouts/AppLayout';
import {Text, View} from 'react-native';
import appStyles from '../../styles/StyleSheet';
import {colors} from '../../styles/Colors';
import GuestReviewForm from './partials/GuestReviewForm';

function GuestBookReview({navigation}) {
    return (
        <AppLayout title={'Guest Book Review'} backBtn={true}>
            <Text style={[appStyles.semiBoldText, appStyles.fs15, {color: colors.secondary}]}>Add an entry to over Guest Book</Text>
            <View style={{marginTop: 30, gap: 35}}>
                <GuestReviewForm />
            </View>
        </AppLayout>
    );
}

export default GuestBookReview;
