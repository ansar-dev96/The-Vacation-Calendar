import React, {useContext, useEffect, useState} from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    ActivityIndicator,
    StyleSheet,
    Platform,
    Linking,
} from 'react-native';
import AppLayout from '../layouts/AppLayout';
import ToggleSwitch from 'toggle-switch-react-native';
import {colors} from '../../styles/Colors';
import appStyles from '../../styles/StyleSheet';
import styleSheet from '../../styles/StyleSheet';
import {AuthContext} from '../../context/AuthContext';
import {BASE_URL} from '../../Config';

const defaultPlans = [
    {
        title: 'basic',
        points: ['Basic site functionality', 'Manage one property'],
    },
    {
        title: 'standard',
        points: ['Manage up to 6 rooms'],
    },
    {
        title: 'premium',
        points: ['Unlimited rooms', 'Manage up to 9 properties'],
    },
];

const subscribedPlans = defaultPlans.map(plan => ({
    ...plan,
    points: [
        ...plan.points,
        'Monthly plans include a 7-day free trial. Cancel within the trial to avoid charges.',
        'Upgrading/downgrading cancels the current subscription and starts a new one.',
        'No refunds for partial months. Wait until your current cycle ends to switch plans.',
    ],
}));

const planPriority = {basic: 1, standard: 2, premium: 3};

const PayPalSubscription = () => {
    const {activeAccount, updateAccount, errorMessage, setErrorMessage} = useContext(AuthContext);
    const [isToggle, setIsToggle] = useState(false);
    const [loading, setLoading] = useState(true);

    const isSubscribed = activeAccount?.status === 'ACTIVE';
    const currentPlan = activeAccount?.plan;
    const currentPeriod = activeAccount?.period;

    useEffect(() => {
        const init = async () => {
            setLoading(true);
            await updateAccount();
            setLoading(false);
        };
        init();
    }, []);

    const getPrice = (plan, period) => {
        if (plan === 'basic') return period === 'monthly' ? '$5' : '$40';
        if (plan === 'standard') return period === 'monthly' ? '$7' : '$60';
        if (plan === 'premium') return period === 'monthly' ? '$9' : '$80';
        return '$0.00';
    };

    const goToWebDashboard = () => {
        Linking.openURL(`${BASE_URL}/login`);
    };

    const renderActionButton = (targetPlan, targetPeriod) => {
        const isSamePlan = targetPlan === currentPlan;
        const isSamePeriod = targetPeriod === (currentPeriod === 'yearly' ? 'annual' : currentPeriod);

        if (!isSubscribed) {
            return (
                <TouchableOpacity style={styles.subscribeButton} onPress={goToWebDashboard}>
                    <Text style={styles.buttonText}>Subscribe</Text>
                </TouchableOpacity>
            );
        }

        if (isSamePlan && isSamePeriod) {
            return (
                <TouchableOpacity style={styles.unsubscribeButton} onPress={goToWebDashboard}>
                    <Text style={styles.unsubscribeText}>Unsubscribe</Text>
                </TouchableOpacity>
            );
        }

        if (isSamePlan && !isSamePeriod) {
            const label = currentPeriod === 'monthly' ? 'Convert to Annually' : 'Convert to Monthly';
            return (
                <TouchableOpacity style={styles.convertButton} onPress={goToWebDashboard}>
                    <Text style={styles.convertText}>{label}</Text>
                </TouchableOpacity>
            );
        }

        if (planPriority[targetPlan] > planPriority[currentPlan]) {
            return (
                <TouchableOpacity style={styles.upgradeButton} onPress={goToWebDashboard}>
                    <Text style={styles.upgradeText}>Upgrade</Text>
                </TouchableOpacity>
            );
        }

        return (
            <TouchableOpacity style={styles.downgradeButton} onPress={goToWebDashboard}>
                <Text style={styles.downgradeText}>Downgrade</Text>
            </TouchableOpacity>
        );
    };

    const plans = (isSubscribed ? subscribedPlans : defaultPlans);

    return (
        <AppLayout title={'Plans & Pricing Paypal'}>
            {loading ? (
                <View style={appStyles.loaderContainer}>
                    <ActivityIndicator size="large" color={colors.primary}/>
                </View>
            ) : (
                <ScrollView style={{padding: 10}}>
                    {errorMessage ? (
                        <View style={styles.errorContainer}>
                            <Text style={styles.errorText}>{errorMessage}</Text>
                            <TouchableOpacity onPress={() => setErrorMessage('')}>
                                <Text style={styles.dismissText}>Dismiss</Text>
                            </TouchableOpacity>
                        </View>
                    ) : null}

                    <View style={[appStyles.dFlexROW, appStyles.alignItemsCenter, appStyles.JustifyContentCenter, {
                        gap: 10,
                        marginVertical: 10,
                        marginBottom: 30,
                    }]}>
                        <Text style={[appStyles.regularText, appStyles.fs12, {color: colors.secondary}]}>Monthly</Text>
                        <ToggleSwitch isOn={isToggle} size="small" onToggle={setIsToggle}
                                      thumbOffStyle={{backgroundColor: colors.lightGray2}}
                                      trackOffStyle={{backgroundColor: colors.lightGray}}
                                      trackOnStyle={{backgroundColor: colors.primary}}/>
                        <Text style={[appStyles.regularText, appStyles.fs12, {color: colors.secondary}]}>Annually</Text>
                    </View>

                    {plans.map((plan, idx) => {
                        const period = isToggle ? 'annual' : 'monthly';
                        const isActive = isSubscribed && currentPlan === plan.title && currentPeriod === period;

                        return (
                            <View key={idx}
                                  style={[Platform.OS === 'ios' ? styleSheet.shadowPropIos : styleSheet.shadowPropAndroid]}>
                                <View style={[styles.cardContainer, {
                                    borderColor: isActive ? colors.primaryLight4 : colors.white,
                                    backgroundColor: isActive ? colors.primaryLight5 : colors.white,
                                }]}>
                                    <View style={[appStyles.dFlexROW, appStyles.alignItemsCenter, appStyles.JustifyContentBetween]}>
                                        <Text style={[appStyles.fs14, appStyles.semiBoldText, appStyles.capitalize, {color: colors.secondary}]}>
                                            {plan.title}
                                        </Text>
                                    </View>

                                    <View style={{gap: 10, marginTop: 10}}>
                                        <Text style={[appStyles.semiBoldText, appStyles.fs40, {color: colors.secondary}]}>
                                            {getPrice(plan.title, period)}
                                            <Text style={appStyles.fs12}>{isToggle ? '/year' : '/month'}</Text>
                                        </Text>

                                        {plan.points.map((point, i) => (
                                            <Text key={i} style={appStyles.fs14}>• {point}</Text>
                                        ))}

                                        {renderActionButton(plan.title, period)}
                                    </View>
                                </View>
                            </View>
                        );
                    })}
                </ScrollView>
            )}
        </AppLayout>
    );
};

const styles = StyleSheet.create({
    cardContainer: {
        borderWidth: 1,
        borderRadius: 10,
        paddingVertical: 20,
        paddingHorizontal: 18,
        gap: 10,
        marginBottom: 25,
    },
    subscribeButton: {
        marginTop: 10,
        borderWidth: 1,
        borderColor: colors.primary,
        padding: 12,
        borderRadius: 10,
        alignItems: 'center',
        backgroundColor: 'transparent',
    },
    unsubscribeButton: {
        backgroundColor: colors.primary,
        padding: 12,
        borderRadius: 10,
    },
    unsubscribeText: {
        color: colors.white,
        fontWeight: 'bold',
        textAlign: 'center',
    },
    upgradeButton: {
        backgroundColor: '#00c9a7',
        padding: 12,
        borderRadius: 10,
    },
    upgradeText: {
        color: '#fff',
        fontWeight: 'bold',
        textAlign: 'center',
    },
    downgradeButton: {
        backgroundColor: '#f5ca99',
        padding: 12,
        borderRadius: 10,
    },
    downgradeText: {
        color: colors.black,
        fontWeight: 'bold',
        textAlign: 'center',
    },
    convertButton: {
        backgroundColor: '#09a5be',
        padding: 12,
        borderRadius: 10,
    },
    convertText: {
        color: colors.white,
        fontWeight: 'bold',
        textAlign: 'center',
    },
    buttonText: {
        color: colors.primary,
        fontWeight: 'bold',
    },
    errorContainer: {
        backgroundColor: '#ffebee',
        padding: 15,
        borderRadius: 8,
        marginBottom: 20,
        borderLeftWidth: 4,
        borderLeftColor: '#f44336',
    },
    errorText: {
        color: '#c62828',
        fontSize: 14,
        marginBottom: 8,
    },
    dismissText: {
        color: '#1976d2',
        fontSize: 12,
        fontWeight: 'bold',
    },
});

export default PayPalSubscription;
