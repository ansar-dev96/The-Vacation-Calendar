import React, {useCallback, useContext, useEffect, useRef, useState} from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    Platform,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
    Linking,
} from 'react-native';
import AppLayout from '../layouts/AppLayout';
import appStyles from '../../styles/StyleSheet';
import ToggleSwitch from 'toggle-switch-react-native';
import {colors} from '../../styles/Colors';
import ButtonStyles from '../../styles/ButtonStyles';
import styleSheet from '../../styles/StyleSheet';
import {AuthContext} from '../../context/AuthContext';
import NavigationService from '../../navigation/NavigationService';
import {BASE_URL} from '../../Config';
import UnsubscribeModal from '../../components/modal/UnsubscribeModal';
import {useToast} from 'react-native-toast-notifications';
import {useFocusEffect, useRoute} from '@react-navigation/native';

function PlanAndPrice() {
    const {userInfo, updateSubscription, setSubscription, subscription} = useContext(AuthContext);
    const toast = useToast();

    const [isToggle, setIsToggle] = useState(false);
    const [loadingPlan, setLoadingPlan] = useState(null);
    const [loading, setLoading] = useState(false);
    const [loadingReset, setLoadingReset] = useState(false);
    const [activePlan, setActivePlan] = useState(null);
    const [planCardInfo, setPlanCardInfo] = useState([]);
    const [showMessage, setShowMessage] = useState(true);
    const [showUnsubscribeModal, setShowUnsubscribeModal] = useState(false);  // 🔹 Unsubscribe modal state
    const [showResetButton, setShowResetButton] = useState(false);
    const [showUnsubscribeMessage, setShowUnsubscribeMessage] = useState(false);
    const [unsubscribeCountdown, setUnsubscribeCountdown] = useState(60);
    const unsubscribeIntervalRef = useRef(null);

    const isSubscribed = !!subscription;
    const subscriptionStatus = subscription?.status;
    const isSubscriptionInProgress = isSubscribed && subscriptionStatus === 'IN_PROCESS';
    const route = useRoute();

    useFocusEffect(
        useCallback(() => {
            fetchActiveSubscription();
        }, [route?.params?.refresh]),
    );

    useEffect(() => {
        if (route?.params?.refresh) {
            NavigationService.navigate('PlanAndPriceForSubscribedUser', {});
        }
    }, [route?.params?.refresh]);


    useEffect(() => {
        if (subscription?.status === 'ACTIVE') {
            console.log('User is subscribed. Using PlanPriceDataForSubscribedUser.');
            setPlanCardInfo(PlanPriceDataForSubscribedUser);
            setIsToggle(subscription.period === 'yearly');
        } else {
            console.log('⚠ User is NOT subscribed. Using default PlanPriceData.');
            setPlanCardInfo(PlanPriceData);
            setIsToggle(false);
        }
    }, [subscription]);


    useEffect(() => {
        fetchActiveSubscription();
    }, []);


    const fetchActiveSubscription = async () => {
        setLoading(true);
        try {
            const response = await fetch(`${BASE_URL}/api/dash/paypal/plans-and-pricing`, {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${userInfo?.token}`,
                    Accept: 'application/json',
                },
            });

            const data = await response.json();
            console.log('📡 Full Subscription Data:', data);

            if (data.success && data.data?.subscription?.status === 'ACTIVE') {
                const newSubscription = data.data.subscription; //  Store FULL object

                setIsToggle(newSubscription.period === 'yearly');

                setPlanCardInfo(PlanPriceDataForSubscribedUser);
                // console.log('🔄 Updating Subscription State...');
                setSubscription(newSubscription);
                await updateSubscription(); // Ensure storage is updated
            } else {
                // console.warn('⚠ No active subscription found.');
                setSubscription(null);
            }
        } catch (error) {
            console.error(' Error fetching subscription:', error);
            setSubscription(null);
        } finally {
            setLoading(false);
        }
    };

    const unsubscribePlan = async () => {
        try {
            setLoadingPlan(true);
            setUnsubscribeCountdown(60);
            const response = await fetch(`${BASE_URL}/api/dash/paypal/canceled`, {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${userInfo?.token}`,
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                },
            });

            const data = await response.json();

            if (data.success) {
                setShowUnsubscribeMessage(true);
                toast.show('Unsubscription initiated. Please wait...', {type: 'success'});
                unsubscribeIntervalRef.current = setInterval(async () => {
                    setUnsubscribeCountdown(prev => {
                        if (prev <= 1) {
                            clearInterval(unsubscribeIntervalRef.current);
                            fetchActiveSubscription();
                            setSubscription(null);
                            setShowUnsubscribeMessage(false);
                            setLoadingPlan(false);
                            return 0;
                        }
                        return prev - 1;
                    });
                }, 1000);

                setTimeout(async () => {
                    await fetchActiveSubscription();
                }, 52000);
            } else {
                toast.show('Failed to cancel subscription. Please try again.', {type: 'danger'});
                setShowUnsubscribeMessage(false);
                setLoadingPlan(false);
            }
        } catch (error) {
            toast.show('Something went wrong. Please try again.', {type: 'danger'});
            setTimeout(() => {
                setShowUnsubscribeMessage(false);
                setLoadingPlan(false);
            }, 60000);
        } finally {
            setTimeout(() => {
                setShowUnsubscribeModal(false);
            }, 60000);
        }
    };


    const handlePayment = async (plan) => {
        if (loadingPlan) {
            return;
        }
        setLoadingPlan(plan);

        try {
            const endpoint = isSubscribed
                ? `${BASE_URL}/api/dash/paypal/revise?plan=${plan}&billed=${isToggle ? 'yearly' : 'monthly'}`
                : `${BASE_URL}/api/dash/paypal/process?plan=${plan}&billed=${isToggle ? 'yearly' : 'monthly'}`;

            const response = await fetch(endpoint, {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${userInfo?.token}`,
                    Accept: 'application/json',
                },
            });

            const data = await response.json();

            if (data.success) {
                NavigationService.navigate(isSubscribed ? 'PayPalWebViewForSubscribedUser' : 'PayPalWebView', {
                    url: data.data.redirect_url,
                    onSubscriptionSuccess: fetchActiveSubscription,
                });

                // console.log('🔹 Updating Subscription after Payment...');
                await updateSubscription();
            } else {
                setShowResetButton(true);
                Alert.alert('Error', 'Failed to get PayPal URL');
            }
        } catch (error) {
            Alert.alert('Error', 'Something went wrong! ' + error.message);
        } finally {
            setLoadingPlan(null);
        }
    };


    const resetPayPalURL = async () => {
        setLoadingReset(true);
        try {
            const res = await fetch(`${BASE_URL}/api/dash/paypal/reset`, {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${userInfo?.token}`,
                    Accept: 'application/json',
                },
            });

            const data = await res.json();
            if (data.success) {
                setLoadingReset(false);
                setShowResetButton(false);
                toast.show('PayPal session reset successfully.', {type: 'success'});
            } else {
                setLoadingReset(false);
                toast.show(data.message || 'Failed to reset.', {type: 'danger'});
            }
        } catch (err) {
            setLoadingReset(false);
            console.error('Reset error:', err);
            toast.show('Something went wrong while resetting.', {type: 'danger'});
        }
    };


    // const renderButton = (plan, period) => {
    //     const isCurrentPlan =
    //         subscription?.plan === plan && subscription?.period === period;
    //
    //     const isAnnual = period === 'yearly';
    //     const isMonthly = period === 'monthly';
    //
    //     if (isCurrentPlan) {
    //         return (
    //             <TouchableOpacity
    //                 onPress={() => setShowUnsubscribeModal(true)}
    //                 style={styles.unsubscribeButton}
    //                 disabled={loadingPlan}
    //             >
    //                 <Text style={styles.unsubscribeText}>
    //                     {loadingPlan ? 'Unsubscribing...' : 'Unsubscribe'}
    //                 </Text>
    //             </TouchableOpacity>
    //         );
    //     }
    //
    //     if (subscription?.plan === plan) {
    //         return (
    //             <TouchableOpacity
    //                 onPress={() => handlePayment(plan)}
    //                 style={styles.convertButton}
    //                 disabled={loadingPlan === plan}
    //             >
    //                 <Text style={styles.convertText}>
    //                     {loadingPlan === plan
    //                         ? 'Processing...'
    //                         : !isAnnual
    //                             ? 'Convert to Monthly'
    //                             : 'Convert to Annual'}
    //                 </Text>
    //             </TouchableOpacity>
    //         );
    //     }
    //
    //     return (
    //         <TouchableOpacity
    //             onPress={() => handlePayment(plan)}
    //             style={styles.downgradeButton}
    //             disabled={loadingPlan}
    //         >
    //             <Text style={styles.downgradeText}>
    //                 {loadingPlan === plan ? 'Processing...' : 'Downgrade'}
    //             </Text>
    //         </TouchableOpacity>
    //     );
    // };


    const renderButton = (targetPlan, targetPeriod) => {
        const currentPlan = subscription?.plan;         // e.g., 'standard'
        const currentPeriod = subscription?.period;     // 'monthly' or 'yearly'

        const planPriority = {
            basic: 1,
            standard: 2,
            premium: 3,
        };

        const isSamePlan = targetPlan === currentPlan;
        const isSamePeriod = targetPeriod === currentPeriod;

        // 🔹 Unsubscribe for same plan & period
        if (isSamePlan && isSamePeriod) {
            return (
                <TouchableOpacity
                    onPress={() => setShowUnsubscribeModal(true)}
                    style={styles.unsubscribeButton}
                    disabled={loadingPlan}
                >
                    <Text style={styles.unsubscribeText}>
                        {loadingPlan ? 'Unsubscribing...' : 'Unsubscribe'}
                    </Text>
                </TouchableOpacity>
            );
        }

        // 🔹 Convert to Monthly/Annually if same plan, different period
        if (isSamePlan && !isSamePeriod) {
            const convertLabel = currentPeriod === 'monthly' ? 'Convert to Annually' : 'Convert to Monthly';
            return (
                <TouchableOpacity
                    onPress={() => handlePayment(targetPlan)}
                    style={styles.convertButton}
                    disabled={loadingPlan === targetPlan}
                >
                    <Text style={styles.convertText}>
                        {loadingPlan === targetPlan ? 'Processing...' : convertLabel}
                    </Text>
                </TouchableOpacity>
            );
        }

        // 🔹 Upgrade if target plan is higher than current
        if (planPriority[targetPlan] > planPriority[currentPlan]) {
            return (
                <TouchableOpacity
                    onPress={() => handlePayment(targetPlan)}
                    style={styles.upgradeButton}
                    disabled={loadingPlan === targetPlan}
                >
                    <Text style={styles.upgradeText}>
                        {loadingPlan === targetPlan ? 'Processing...' : 'Upgrade'}
                    </Text>
                </TouchableOpacity>
            );
        }

        // 🔹 Downgrade if target plan is lower than current
        if (planPriority[targetPlan] < planPriority[currentPlan]) {
            return (
                <TouchableOpacity
                    onPress={() => handlePayment(targetPlan)}
                    style={styles.downgradeButton}
                    disabled={loadingPlan === targetPlan}
                >
                    <Text style={styles.downgradeText}>
                        {loadingPlan === targetPlan ? 'Processing...' : 'Downgrade'}
                    </Text>
                </TouchableOpacity>
            );
        }

        return null;
    };



    const PlanPriceData = [
        {
            title: 'basic',
            monthlyPrice: 5,
            annually: 40,
            points: ['Basic site functionality', 'Manage one property'],
        },
        {
            title: 'standard',
            monthlyPrice: 7,
            annually: 60,
            points: ['Basic functionality plus…', 'Manage up to 6 rooms'],
        },
        {
            title: 'premium',
            monthlyPrice: 9,
            annually: 80,
            points: [
                'Standard functionality plus…',
                'Manage unlimited rooms',
                'Manage up to 9 properties',
            ],
        },
    ];
    const PlanPriceDataForSubscribedUser = [
        {
            title: 'basic',
            monthlyPrice: 5,
            annually: 40,
            points: [
                'Basic site functionality',
                'Monthly plans include an initial free 7 day trial period to try the site. If you cancel within the 7 days, you will not be charged.',
                'Upgrading or downgrading a subscriptions will immediately cancel your existing subscription and create a new subscription. Refunds for unused partial months are not provided. You will be charged the new rate at the end of the trial period. It is recommended not to upgrade or downgrade until the end of you current billing cycle.',
            ],
        },
        {
            title: 'standard',
            monthlyPrice: 7,
            annually: 60,
            points: [
                'Basic site functionality',
                'Manage up to 6 rooms',
                'Monthly plans include an initial free 7 day trial period to try the site. If you cancel within the 7 days, you will not be charged.',
                'Upgrading or downgrading a subscriptions will immediately cancel your existing subscription and create a new subscription. Refunds for unused partial months are not provided. You will be charged the new rate at the end of the trial period. It is recommended not to upgrade or downgrade until the end of you current billing cycle.',
            ],
        },
        {
            title: 'premium',
            monthlyPrice: 9,
            annually: 80,
            points: [
                'Full site functionality',
                'Unlimited rooms',
                'Manage up to 9 additional properties',
                'Monthly plans include an initial free 7 day trial period to try the site. If you cancel within the 7 days, you will not be charged.',
                'Upgrading or downgrading a subscriptions will immediately cancel your existing subscription and create a new subscription. Refunds for unused partial months are not provided. You will be charged the new rate at the end of the trial period. It is recommended not to upgrade or downgrade until the end of you current billing cycle.',
            ],
        },
    ];

    return (
        <AppLayout title={'Plans & Pricing'}>
            {loading ? (
                <View style={appStyles.loaderContainer}>
                    <ActivityIndicator size="large" color={colors.primary}/>
                </View>
            ) : (
                <View>


                    {showUnsubscribeMessage && (
                        <View
                            style={{
                                backgroundColor: colors.primaryLight5,
                                padding: 10,
                                borderRadius: 8,
                                // marginHorizontal: 10,
                                marginBottom: 15,
                                flexDirection: 'row',
                                justifyContent: 'space-between',
                                position: 'relative',
                            }}
                        >
                            {unsubscribeCountdown > 0 ? (
                                <Text style={[
                                    appStyles.regularText,
                                    appStyles.fs14,
                                    {color: colors.secondary, lineHeight: 20},
                                ]}>
                                    ⏳ Your plan is unsubscribing. Please
                                    wait {unsubscribeCountdown} second{unsubscribeCountdown !== 1 ? 's' : ''} for
                                    changes to apply.
                                </Text>
                            ) : (
                                <Text style={[
                                    appStyles.regularText,
                                    appStyles.fs14,
                                    {color: colors.secondary, lineHeight: 20},
                                ]}>
                                    Your plan has been unsubscribed. You may restart the app if the changes aren’t
                                    reflected immediately.
                                </Text>
                            )}

                        </View>
                    )}

                    {isSubscriptionInProgress && (
                        <View
                            style={{
                                backgroundColor: '#D6EAF8', // Light Blue Background
                                padding: 10,
                                borderRadius: 8,
                                // marginHorizontal: 10,
                                marginBottom: 10,
                            }}>
                            <Text
                                style={[
                                    appStyles.regularText,
                                    appStyles.fs14,
                                    {color: '#154360', fontWeight: 'bold'}, // Dark Blue Text
                                ]}>
                                You have subscribed to a plan, but it is currently in progress. Please wait a moment for
                                it to become active.
                            </Text>
                        </View>
                    )}


                    {activePlan && showMessage && (
                        <View
                            style={{
                                backgroundColor: colors.primaryLight5,
                                padding: 10,
                                borderRadius: 8,
                                // marginHorizontal: 10,
                                marginBottom: 15,
                                flexDirection: 'row',
                                justifyContent: 'space-between',
                                position: 'relative',
                            }}
                        >
                            <View style={{flex: 1}}>
                                <Text
                                    style={[
                                        appStyles.regularText,
                                        appStyles.fs14,
                                        {color: colors.secondary, lineHeight: 20},
                                    ]}
                                >
                                    {'For the best experience, please set up your account on '}
                                    <Text
                                        style={{
                                            color: colors.primary,
                                            textDecorationLine: 'underline',
                                            fontWeight: '700',
                                            lineHeight: 20,
                                        }}
                                        onPress={() => Linking.openURL('https://TheVacationCalendar.com')}
                                    >
                                        TheVacationCalendar.com
                                    </Text>
                                    {' using a web browser on a computer or tablet. This ensures full access to the admin dashboard and all setup features.'}
                                </Text>
                            </View>
                            <View style={{position: 'absolute', top: -7, right: -7}}>
                                <TouchableOpacity onPress={() => setShowMessage(false)}>
                                    <Image
                                        source={require('../../assets/media/icons/clear-circle.png')}
                                        style={{width: 24, height: 24}}
                                        resizeMode={'contain'}
                                    />
                                </TouchableOpacity>
                            </View>
                        </View>
                    )}

                    {showResetButton && (

                        <View
                            style={{
                                backgroundColor: 'rgba(0, 201, 167, .15)',
                                padding: 10,
                                borderRadius: 8,
                                marginBottom: 15,
                            }}
                        >
                            <Text style={[
                                appStyles.regularText,
                                appStyles.fs14,
                                {color: '#00c9a7', lineHeight: 20, fontWeight: '500', marginBottom: 10},
                            ]}>
                                A subscription with PayPal is already in process which needs to be reset. Click “Reset”
                                below to connect your account with PayPal
                            </Text>
                            <TouchableOpacity
                                onPress={resetPayPalURL}
                                disabled={loadingReset}
                                style={{
                                    marginTop: 10,
                                    marginBottom: 15,
                                    borderWidth: 1,
                                    borderColor: colors.primary,
                                    padding: 12,
                                    borderRadius: 10,
                                }}>
                                <Text style={{color: colors.primary, textAlign: 'center', fontWeight: 'bold'}}>
                                    {loadingReset ? 'Resetting...' : 'Reset'}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    )}


                    <View
                        style={[
                            appStyles.alignItemsCenter,
                            appStyles.dFlexROW,
                            appStyles.JustifyContentCenter,
                            {
                                gap: 10,
                                marginVertical: 10,
                            },
                        ]}>
                        <Text
                            style={[
                                appStyles.regularText,
                                appStyles.fs12,
                                {color: colors.secondary},
                            ]}>
                            Monthly
                        </Text>
                        <ToggleSwitch
                            isOn={isToggle}
                            size="small"
                            onToggle={isOn => setIsToggle(isOn)}
                            thumbOffStyle={{backgroundColor: colors.lightGray2}}
                            trackOffStyle={{backgroundColor: colors.lightGray, padding: 10}}
                            trackOnStyle={{backgroundColor: colors.primary}}
                        />
                        <Text
                            style={[
                                appStyles.regularText,
                                appStyles.fs12,
                                {color: colors.secondary},
                            ]}>
                            Annually
                        </Text>
                    </View>


                    <View style={{marginTop: 25, gap: 25}}>
                        {planCardInfo.map((planPrice, index) => {
                            const isActive =
                                subscription?.plan === planPrice.title &&
                                subscription?.period === (isToggle ? 'yearly' : 'monthly');

                            return (
                                <View
                                    key={index}
                                    style={[
                                        Platform.OS === 'ios'
                                            ? styleSheet.shadowPropIos
                                            : styleSheet.shadowPropAndroid,
                                    ]}
                                >
                                    <View
                                        style={[
                                            styles.cardContainer,
                                            {
                                                borderColor: isActive
                                                    ? colors.primaryLight4
                                                    : colors.white,
                                                backgroundColor: isActive
                                                    ? colors.primaryLight5
                                                    : colors.white,
                                            },
                                        ]}
                                    >
                                        {/* Plan Title + Popular Badge */}
                                        <View
                                            style={[
                                                appStyles.dFlexROW,
                                                appStyles.alignItemsCenter,
                                                appStyles.JustifyContentBetween,
                                            ]}
                                        >
                                            <Text
                                                style={[
                                                    appStyles.fs14,
                                                    appStyles.semiBoldText,
                                                    appStyles.capitalize,
                                                    {color: colors.secondary},
                                                ]}
                                            >
                                                {planPrice.title}
                                            </Text>

                                            {/* Show 'Popular' badge for the last plan */}
                                            {index === PlanPriceData.length - 1 && (
                                                <View
                                                    style={[
                                                        ButtonStyles.primaryOutlineBtn,
                                                        {backgroundColor: colors.primaryLight3},
                                                    ]}
                                                >
                                                    <Text
                                                        style={[
                                                            appStyles.fs14,
                                                            appStyles.semiBoldText,
                                                            {
                                                                color: colors.primary,
                                                                paddingHorizontal: 5,
                                                            },
                                                        ]}
                                                    >
                                                        Popular
                                                    </Text>
                                                </View>
                                            )}
                                        </View>

                                        {/* Price + Billing Period */}
                                        <View
                                            style={[
                                                !subscription ? appStyles.dFlexROW : '',
                                                {gap: 15},
                                            ]}
                                        >
                                            <View style={{gap: 5}}>
                                                <View
                                                    style={[
                                                        appStyles.dFlexROW,
                                                        appStyles.alignItemsCenter,
                                                    ]}
                                                >
                                                    <Text
                                                        style={[
                                                            appStyles.semiBoldText,
                                                            appStyles.fs40,
                                                            {color: colors.secondary},
                                                        ]}
                                                    >
                                                        $
                                                        {isToggle
                                                            ? planPrice.annually
                                                            : planPrice.monthlyPrice}
                                                    </Text>
                                                    <Text
                                                        style={[
                                                            appStyles.regularText,
                                                            appStyles.fs12,
                                                            {
                                                                color: colors.secondary,
                                                                marginTop: 12,
                                                            },
                                                        ]}
                                                    >
                                                        {isToggle ? ' /ann' : ' /mon'}
                                                    </Text>
                                                </View>
                                                <Text
                                                    style={[
                                                        appStyles.semiBoldText,
                                                        appStyles.fs12,
                                                        {
                                                            color: colors.secondary,
                                                            marginTop: -5,
                                                        },
                                                    ]}
                                                >
                                                    {isToggle ? 'Billed annually' : 'Billed monthly'}
                                                </Text>
                                            </View>

                                            {/* Plan Features List */}
                                            <View
                                                style={[appStyles.flex1, {gap: 15, marginTop: 15}]}
                                            >
                                                {planPrice.points.map((point, index) => (
                                                    <View
                                                        key={index}
                                                        style={[
                                                            appStyles.dFlexROW,
                                                            appStyles.flex1,
                                                            appStyles.alignItemsStart,
                                                            {gap: 8},
                                                        ]}
                                                    >
                                                        <Image
                                                            source={require('../../assets/media/icons/Check.png')}
                                                            style={{width: 16, height: 16, marginTop: 3}}
                                                            resizeMode={'contain'}
                                                        />
                                                        <View style={[appStyles.flex1]}>
                                                            <Text
                                                                style={[
                                                                    appStyles.fs14,
                                                                    appStyles.regularText,
                                                                    {color: colors.secondary},
                                                                ]}
                                                            >
                                                                {point}
                                                            </Text>
                                                        </View>
                                                    </View>
                                                ))}
                                            </View>
                                        </View>

                                        {/* Subscription Action Buttons */}
                                        <View style={{marginVertical: 10}}>
                                            {isSubscribed && subscriptionStatus === 'ACTIVE' ? (
                                                renderButton(planPrice.title, isToggle ? 'yearly' : 'monthly')
                                            ) : (
                                                <TouchableOpacity
                                                    onPress={() => handlePayment(planPrice.title)}
                                                    disabled={loadingPlan === planPrice.title}
                                                    style={[
                                                        styles.subscribeButton,
                                                        loadingPlan === planPrice.title &&
                                                        styles.disabledButton,
                                                    ]}
                                                >
                                                    <View
                                                        style={[
                                                            appStyles.dFlexROW,
                                                            appStyles.JustifyContentEnd,
                                                            appStyles.alignItemsCenter,
                                                            {
                                                                gap: 5,
                                                                marginTop: 12,
                                                            },
                                                        ]}
                                                    >
                                                        {loadingPlan === planPrice.title && (
                                                            <ActivityIndicator
                                                                size="small"
                                                                color={colors.primary}
                                                            />
                                                        )}

                                                        <Text
                                                            style={[
                                                                appStyles.semiBoldText,
                                                                appStyles.fs14,
                                                                {color: colors.primary},
                                                            ]}
                                                        >
                                                            {loadingPlan === planPrice.title
                                                                ? 'Processing...'
                                                                : 'Subscribe'}
                                                        </Text>

                                                        {loadingPlan !== planPrice.title && (
                                                            <Image
                                                                source={require('../../assets/media/icons/arrow-right-primary.png')}
                                                                style={{width: 20, height: 20}}
                                                                resizeMode={'contain'}
                                                            />
                                                        )}
                                                    </View>
                                                </TouchableOpacity>
                                            )}
                                        </View>
                                    </View>
                                </View>
                            );
                        })}
                    </View>

                </View>
            )}

            <UnsubscribeModal showModal={showUnsubscribeModal} setShowModal={setShowUnsubscribeModal}
                              onConfirm={unsubscribePlan} showUnsubscribeMessage={showUnsubscribeMessage}/>

        </AppLayout>
    );
}

const styles = StyleSheet.create({
    cardContainer: {
        borderWidth: 1,
        borderRadius: 10,
        paddingVertical: 20,
        paddingHorizontal: 18,
        gap: 10,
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


});

export default PlanAndPrice;
