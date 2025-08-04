import React, {useContext} from 'react';
import {
    Image,
    Platform,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import {colors} from '../styles/Colors';
import appStyles from '../styles/StyleSheet';
import NavigationService from '../navigation/NavigationService';
import {AuthContext} from '../context/AuthContext';
import {useNavigation} from '@react-navigation/native';

function GuestHeader({title, backBtn, refreshSubscription, countdown, isComplete}) {
    const {subscription} = useContext(AuthContext); // Fetch from context storage
    const navigation = useNavigation();

    const isSubscribed = !!subscription;
    const isActiveSubscription = subscription?.status === 'ACTIVE' || subscription?.status === 'IN_PROGRESS';
    const isNotSubscribed = !isSubscribed || !isActiveSubscription; // Handle inactive subscriptions

    return (
        <View
            style={[
                styles.headerContainer,
                appStyles.dFlexROW,
                appStyles.alignItemsCenter,
                appStyles.JustifyContentBetween,
                {gap: 10},
            ]}>
            <View
                style={[appStyles.dFlexROW, appStyles.alignItemsCenter, appStyles.JustifyContentBetween, {width: '100%'}]}>
                <View style={[appStyles.dFlexROW, appStyles.alignItemsCenter, {gap: 10}]}>
                    {backBtn && (
                        <TouchableOpacity
                            style={[appStyles.dFlexROW, appStyles.alignItemsCenter, {gap: 10, marginTop: 4}]}

                            onPress={() => {
                                if (isComplete) {
                                    alert(`⏳ Please wait ${countdown} second${countdown !== 1 ? 's' : ''} to redirect automatically.`);
                                    return;
                                }
                                navigation.goBack();
                            }}
                            // onPress={async () => {
                            //     if (refreshSubscription) {
                            //         await refreshSubscription(); // 🔄 Ensure subscription updates
                            //     }
                            //     NavigationService.navigate(
                            //         isNotSubscribed ? 'PlanAndPrice' : 'PlanAndPriceForSubscribedUser',
                            //     );
                            // }}
                        >
                            <Image
                                source={require('../assets/media/icons/ArrowLeft.png')}
                                resizeMode={'cover'}
                                style={[{width: 26, height: 26}]}
                            />
                        </TouchableOpacity>

                    )}
                    <Text
                        style={[
                            appStyles.semiBoldText,
                            appStyles.fs22,
                            {
                                color: colors.white,
                                marginBottom: -4,
                            },
                        ]}>
                        {title}
                    </Text>
                </View>


                {isComplete && (
                    <Text style={[
                        appStyles.regularText,
                        appStyles.fs14,
                        {color: '#FFF', marginTop: 10},
                    ]}>
                        Redirecting in {countdown}s...
                    </Text>
                )}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    headerContainer: {
        backgroundColor: colors.secondary,
        width: '100%',
        paddingTop: Platform.OS === 'ios' ? 0 : 20,
        paddingBottom: 20,
        paddingHorizontal: 15,
    },
});

export default GuestHeader;
