import React, {useContext, useState, useEffect} from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    ScrollView,
    ActivityIndicator,
    Alert,
    StyleSheet,
    Platform,
    Linking,
    Modal,
} from 'react-native';
import * as RNIap from 'react-native-iap';
import AppLayout from '../layouts/AppLayout';
import ToggleSwitch from 'toggle-switch-react-native';
import {colors} from '../../styles/Colors';
import appStyles from '../../styles/StyleSheet';
import styleSheet from '../../styles/StyleSheet';
import {AuthContext} from '../../context/AuthContext';
import {BASE_URL} from '../../Config';
import {finishTransaction} from 'react-native-iap';

const APPLE_SUBSCRIPTION_IDS = {
    basic_monthly: 'com.thevacationcalendar.tvc.basic_monthly',
    standard_monthly: 'com.thevacationcalendar.tvc.standard_monthly',
    premium_monthly: 'com.thevacationcalendar.tvc.premium_monthly',
    basic_annual: 'com.thevacationcalendar.tvc.basic_annual',
    standard_annual: 'com.thevacationcalendar.tvc.standard_annual',
    premium_annual: 'com.thevacationcalendar.tvc.premium_annual',
};

const planPriority = {basic: 1, standard: 2, premium: 3};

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

const SubscriptionScreen = () => {
    const {userInfo, activeAccount, updateAccount, errorMessage, setErrorMessage} = useContext(AuthContext);
    const [isToggle, setIsToggle] = useState(false);
    const [loading, setLoading] = useState(true);
    const [loadingPlan, setLoadingPlan] = useState(null);
    const [appleProducts, setAppleProducts] = useState([]);
    const [showUnsubscribeModal, setShowUnsubscribeModal] = useState(false);
    const [unsubscribing, setUnsubscribing] = useState(false);


    // Calculate real-time subscription status
    const calculateSubscriptionStatus = (account) => {
        if (!account || !account.expires_at) return 'INACTIVE';

        const now = new Date();
        const expiryDate = new Date(account.expires_at);
        const gracePeriodDays = 3;
        const gracePeriodEnd = new Date(expiryDate.getTime() + (gracePeriodDays * 24 * 60 * 60 * 1000));

        // Check if manually cancelled
        if (account.cancelled_at && new Date(account.cancelled_at) <= now) {
            if (expiryDate > now) {
                return 'CANCELLED_ACTIVE'; // Cancelled but still active until expiry
            }
            return 'CANCELLED';
        }

        // Check expiry status
        if (expiryDate > now) {
            return 'ACTIVE';
        } else if (gracePeriodEnd > now) {
            return 'GRACE_PERIOD'; // In grace period for failed renewal
        } else {
            return 'EXPIRED';
        }
    };

    const currentStatus = calculateSubscriptionStatus(activeAccount);
    const isSubscribed = ['ACTIVE', 'CANCELLED_ACTIVE', 'GRACE_PERIOD'].includes(currentStatus);
    const currentPlan = activeAccount?.plan;
    const currentPeriod = activeAccount?.period;
    const platform = activeAccount?.platform;

    useEffect(() => {
        const init = async () => {
            setLoading(true);
            await updateAccount();
            await fetchAppleProducts();
            await syncWithApple();
            setLoading(false);
        };

        init();

        // Check status every minute
        const statusInterval = setInterval(() => {
            updateAccount();
        }, 60000);

        return () => clearInterval(statusInterval);
    }, []);

    const fetchAppleProducts = async () => {
        try {
            const iosVersion = parseFloat(Platform.Version);
            if (iosVersion >= 15) {
                await RNIap.setup({storekitMode: 'STOREKIT2_MODE'});
            }

            await RNIap.initConnection();
            const products = await RNIap.getSubscriptions({skus: Object.values(APPLE_SUBSCRIPTION_IDS)});
            console.log(products[3].productId);
            setAppleProducts(products);
        } catch (error) {
            console.warn('Error fetching Apple subscriptions:', error);
        }
    };

    // Sync with Apple to get latest subscription status
    const syncWithApple = async () => {
        if (platform?.toLowerCase() !== 'apple') return;

        try {
            const availablePurchases = await RNIap.getAvailablePurchases();
            const ourSubscription = availablePurchases.find(purchase =>
                Object.values(APPLE_SUBSCRIPTION_IDS).includes(purchase.productId)
            );

            if (ourSubscription?.verificationResultIOS) {
                const decodedJWT = decodeAppleJWT(ourSubscription.verificationResultIOS);
                if (decodedJWT) {
                    await syncSubscriptionWithBackend(decodedJWT, ourSubscription);
                }
            }
        } catch (error) {
            console.warn('Apple sync failed:', error);
        }
    };

    const syncSubscriptionWithBackend = async (decodedJWT, purchase) => {
        try {
            const payload = {
                transaction_id: decodedJWT.transactionId,
                expires_at: new Date(parseInt(decodedJWT.expiresDate)).toISOString(),
                apple_jwt_token: purchase.verificationResultIOS,
            };

            await fetch(`${BASE_URL}/api/dash/apple/sync-subscription`, {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${userInfo?.token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload),
            });
        } catch (error) {
            console.warn('Backend sync failed:', error);
        }
    };

    function decodeAppleJWT(jwt) {
        try {
            const base64 = jwt.split('.')[1];
            const payload = JSON.parse(atob(base64));
            return payload;
        } catch (e) {
            console.warn('Failed to decode JWT', e);
            return null;
        }
    }

    // Determine subscription status from Apple data
    const determineSubscriptionStatus = (decodedJWT) => {
        if (!decodedJWT) return 'ACTIVE';

        const now = Date.now();
        const expiresDate = parseInt(decodedJWT.expiresDate);

        // Check for revocation (refund/chargeback)
        if (decodedJWT.revocationDate) {
            return 'REVOKED';
        }

        // Check if expired
        if (expiresDate < now) {
            return 'EXPIRED';
        }

        // Check if in trial
        if (decodedJWT.offerType === 'Introductory Offer' ||
            decodedJWT.offerDiscountType === 'FreeTrial') {
            return 'TRIAL';
        }

        return 'ACTIVE';
    };

    // Determine transaction type
    const determineTransactionType = (decodedJWT, isExistingSubscription, targetPlan, currentPlan) => {
        // Use Apple's transaction reason if available
        if (decodedJWT?.transactionReason) {
            const appleReason = decodedJWT.transactionReason;

            switch (appleReason) {
                case 'PURCHASE': return 'PURCHASE';
                case 'RENEWAL': return 'RENEWAL';
                case 'UPGRADE': return 'UPGRADE';
                case 'DOWNGRADE': return 'DOWNGRADE';
                case 'RESUBSCRIBE': return 'RESUBSCRIBE';
                default: break;
            }
        }

        // Fallback logic
        if (!isExistingSubscription) return 'PURCHASE';

        if (targetPlan && currentPlan) {
            if (planPriority[targetPlan] > planPriority[currentPlan]) {
                return 'UPGRADE';
            } else if (planPriority[targetPlan] < planPriority[currentPlan]) {
                return 'DOWNGRADE';
            }
        }

        return 'RENEWAL';
    };

    const handleSubscribe = async (productId) => {
        try {
            setLoadingPlan(productId);
            setErrorMessage('');

            console.log('🚀 Starting purchase for:', productId);

            const iosVersion = parseFloat(Platform.Version);
            if (iosVersion >= 15) {
                await RNIap.setup({storekitMode: 'STOREKIT2_MODE'});
            }

            const purchase = await RNIap.requestSubscription({sku: productId});

            console.log('🔍 PURCHASE RESPONSE:', purchase);

            await finishTransaction({purchase, isConsumable: false});

            const storeKit2JWT = purchase.verificationResultIOS;
            const transactionId = purchase.transactionId;

            if (!transactionId) {
                Alert.alert('Purchase Failed', 'No transaction ID received.');
                return;
            }

            const [plan, billed] = productId.split('.').pop().split('_');

            let decodedJWT = null;
            let expiresAt = null;

            if (storeKit2JWT) {
                decodedJWT = decodeAppleJWT(storeKit2JWT);
                if (decodedJWT) {
                    expiresAt = new Date(parseInt(decodedJWT.expiresDate)).toISOString();
                }
            }

            // Determine dynamic values
            const subscriptionStatus = determineSubscriptionStatus(decodedJWT);
            const transactionType = determineTransactionType(decodedJWT, isSubscribed, plan, currentPlan);

            const payload = {
                transaction_id: transactionId,
                product_id: productId,
                plan,
                period: billed,
                status: subscriptionStatus,
                platform: 'apple',
                apple_jwt_token: storeKit2JWT || null,
                expires_at: expiresAt,
                transaction_type: transactionType,
                original_transaction_id: decodedJWT?.originalTransactionId || null,
            };

            console.log('📤 PAYLOAD:', JSON.stringify(payload, null, 2));

            const res = await fetch(`${BASE_URL}/api/dash/apple/process-subscription`, {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${userInfo?.token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload),
            });

            const result = await res.json();

            if (result.success) {
                const actionText = transactionType === 'PURCHASE' ? 'Subscribed' :
                    transactionType === 'UPGRADE' ? 'Upgraded' :
                        transactionType === 'DOWNGRADE' ? 'Downgraded' :
                            transactionType === 'RENEWAL' ? 'Renewed' : 'Updated';

                Alert.alert(`✅ ${actionText}!`, `Your Apple subscription is ${subscriptionStatus.toLowerCase()}.`);
                await updateAccount();
            } else {
                console.error('❌ Backend validation failed:', result);
                Alert.alert('Payment Failed', result.message || 'Could not validate purchase with server.');
            }

        } catch (err) {
            console.error('Purchase error:', err);

            let errorMessage = 'Something went wrong during subscription.';
            if (err.code === 'E_USER_CANCELLED') {
                errorMessage = 'Purchase was cancelled.';
            } else if (err.code === 'E_NETWORK_ERROR') {
                errorMessage = 'Network error. Please check your connection and try again.';
            } else if (err.code === 'E_SERVICE_ERROR') {
                errorMessage = 'App Store service error. Please try again later.';
            } else if (err.message) {
                errorMessage = err.message;
            }

            setErrorMessage(errorMessage);
        } finally {
            setLoadingPlan(null);
        }
    };

    const handleUnsubscribe = async () => {
        try {
            setUnsubscribing(true);

            const payload = {
                subscription_id: activeAccount?.subscription_id,
                reason: 'user_cancelled',
                cancelled_at: new Date().toISOString(),
                platform: platform?.toLowerCase() || 'apple',
            };

            const res = await fetch(`${BASE_URL}/api/dash/apple/cancel-subscription`, {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${userInfo?.token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload),
            });

            const result = await res.json();

            if (result.success) {
                Alert.alert(
                    '✅ Cancellation Initiated',
                    'Your subscription has been marked for cancellation. To complete the process:\n\n1. Open iOS Settings\n2. Tap your name at the top\n3. Go to Subscriptions\n4. Find "Vacation Calendar"\n5. Tap "Cancel Subscription"\n\nYour subscription will remain active until ' + new Date(activeAccount?.expires_at).toLocaleDateString(),
                    [
                        { text: 'OK', style: 'default' },
                        {
                            text: 'Open Settings',
                            style: 'default',
                            onPress: () => {
                                const settingsUrl = Platform.OS === 'ios' ? 'App-prefs:SUBSCRIPTIONS' : 'package:com.android.vending';
                                Linking.canOpenURL(settingsUrl).then(supported => {
                                    if (supported) {
                                        Linking.openURL(settingsUrl);
                                    } else {
                                        Linking.openURL('https://support.apple.com/en-us/HT202039');
                                    }
                                });
                            }
                        }
                    ]
                );
                await updateAccount();
                setShowUnsubscribeModal(false);
            } else {
                Alert.alert('Error', result.message || 'Failed to cancel subscription.');
            }
        } catch (error) {
            console.error('Unsubscribe error:', error);
            Alert.alert('Error', 'Failed to process cancellation. Please try again.');
        } finally {
            setUnsubscribing(false);
        }
    };

    const getPrice = (productId) => {
        const product = appleProducts.find(p => p.productId === productId);
        return product?.localizedPrice || '$0.00';
    };

    const plans = (isSubscribed ? subscribedPlans : defaultPlans).map(plan => ({
        ...plan,
        monthlyId: APPLE_SUBSCRIPTION_IDS[`${plan.title}_monthly`],
        annualId: APPLE_SUBSCRIPTION_IDS[`${plan.title}_annual`],
    }));

    const getStatusDisplay = () => {
        switch (currentStatus) {
            case 'ACTIVE':
                return { text: 'Active', color: '#10B981' };
            case 'CANCELLED_ACTIVE':
                return {
                    text: 'Cancelled (Active until ' + new Date(activeAccount?.expires_at).toLocaleDateString() + ')',
                    color: '#F59E0B'
                };
            case 'GRACE_PERIOD':
                return { text: 'Payment Issue - Grace Period', color: '#EF4444' };
            case 'EXPIRED':
                return { text: 'Expired', color: '#6B7280' };
            default:
                return { text: 'Inactive', color: '#6B7280' };
        }
    };

    const renderActionButton = (targetPlan, targetPeriod, productId) => {
        const isPaypalUser = platform?.toLowerCase() === 'paypal';

        const handlePlatformAwareSubscribe = () => {
            if (isPaypalUser) {
                Alert.alert(
                    'Manage Subscription',
                    'You are subscribed via PayPal. Please manage your subscription on our website.',
                    [
                        {text: 'Cancel', style: 'cancel'},
                        {
                            text: 'Go to Web',
                            onPress: () => Linking.openURL('https://yourdomain.com/paypal-dashboard'),
                        },
                    ],
                );
                return;
            }

            handleSubscribe(productId);
        };

        if (loadingPlan === productId) {
            return (
                <View style={[styles.subscribeButton, {backgroundColor: colors.white}]}>
                    <ActivityIndicator size="small" color={colors.primary}/>
                </View>
            );
        }

        if (!isSubscribed || currentStatus === 'EXPIRED') {
            return (
                <TouchableOpacity onPress={handlePlatformAwareSubscribe} style={styles.subscribeButton}>
                    <Text style={styles.buttonText}>
                        {currentStatus === 'EXPIRED' ? 'Resubscribe' : 'Subscribe'}
                    </Text>
                </TouchableOpacity>
            );
        }

        const isSamePlan = targetPlan === currentPlan;
        const normalizedCurrentPeriod = currentPeriod === 'yearly' ? 'annual' : currentPeriod;
        const isSamePeriod = targetPeriod === normalizedCurrentPeriod;

        if (isSamePlan && isSamePeriod) {
            if (isPaypalUser) {
                return (
                    <TouchableOpacity
                        style={styles.subscribeButton}
                        onPress={() =>
                            Alert.alert(
                                'Manage Subscription',
                                'You are subscribed via PayPal. Please manage your subscription on our website.',
                                [
                                    {text: 'Cancel', style: 'cancel'},
                                    {
                                        text: 'Go to Web',
                                        onPress: () => Linking.openURL('https://yourdomain.com/paypal-dashboard'),
                                    },
                                ],
                            )
                        }
                    >
                        <Text style={styles.buttonText}>Manage on Web</Text>
                    </TouchableOpacity>
                );
            }

            if (currentStatus === 'CANCELLED_ACTIVE') {
                return (
                    <TouchableOpacity style={styles.reactivateButton} onPress={handlePlatformAwareSubscribe}>
                        <Text style={styles.reactivateText}>Reactivate</Text>
                    </TouchableOpacity>
                );
            }

            return (
                <TouchableOpacity
                    style={styles.unsubscribeButton}
                    onPress={() => setShowUnsubscribeModal(true)}
                >
                    <Text style={styles.unsubscribeText}>Cancel Subscription</Text>
                </TouchableOpacity>
            );
        }

        if (isSamePlan && !isSamePeriod) {
            const label = currentPeriod === 'monthly' ? 'Switch to Annual' : 'Switch to Monthly';
            return (
                <TouchableOpacity style={styles.convertButton} onPress={handlePlatformAwareSubscribe}>
                    <Text style={styles.convertText}>{label}</Text>
                </TouchableOpacity>
            );
        }

        if (planPriority[targetPlan] > planPriority[currentPlan]) {
            return (
                <TouchableOpacity style={styles.upgradeButton} onPress={handlePlatformAwareSubscribe}>
                    <Text style={styles.upgradeText}>Upgrade</Text>
                </TouchableOpacity>
            );
        }

        return (
            <TouchableOpacity style={styles.downgradeButton} onPress={handlePlatformAwareSubscribe}>
                <Text style={styles.downgradeText}>Downgrade</Text>
            </TouchableOpacity>
        );
    };

    const UnsubscribeModal = () => (
        <Modal
            visible={showUnsubscribeModal}
            transparent={true}
            animationType="slide"
        >
            <View style={styles.modalOverlay}>
                <View style={styles.modalContent}>
                    <Text style={styles.modalTitle}>Cancel Subscription?</Text>
                    <Text style={styles.modalText}>
                        Your subscription will be cancelled but remain active until{' '}
                        <Text style={styles.boldText}>
                            {activeAccount?.expires_at ? new Date(activeAccount.expires_at).toLocaleDateString() : 'the end of your billing period'}
                        </Text>.
                        {'\n\n'}
                        You'll need to complete the cancellation in iOS Settings to stop future billing.
                    </Text>

                    <View style={styles.modalButtons}>
                        <TouchableOpacity
                            style={styles.modalButtonCancel}
                            onPress={() => setShowUnsubscribeModal(false)}
                        >
                            <Text style={styles.modalButtonTextCancel}>Keep Plan</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={styles.modalButtonConfirm}
                            onPress={handleUnsubscribe}
                            disabled={unsubscribing}
                        >
                            {unsubscribing ? (
                                <ActivityIndicator size="small" color={colors.white} />
                            ) : (
                                <Text style={styles.modalButtonTextConfirm}>Cancel Plan</Text>
                            )}
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </Modal>
    );

    return (
        <AppLayout title={'Plans & Pricing'}>
            {loading ? (
                <View style={appStyles.loaderContainer}>
                    <ActivityIndicator size="large" color={colors.primary}/>
                </View>
            ) : (
                <ScrollView style={{padding: 10}}>
                    {/* Subscription Status Banner */}
                    {isSubscribed && (
                        <View style={[styles.statusBanner, {backgroundColor: getStatusDisplay().color + '20', borderLeftColor: getStatusDisplay().color}]}>
                            <Text style={[styles.statusText, {color: getStatusDisplay().color}]}>
                                Status: {getStatusDisplay().text}
                            </Text>
                            {activeAccount?.expires_at && (
                                <Text style={styles.expiryText}>
                                    {currentStatus === 'ACTIVE' ? 'Renews' : 'Expires'} on {new Date(activeAccount.expires_at).toLocaleDateString()}
                                </Text>
                            )}
                        </View>
                    )}

                    {/* Display error message if any */}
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
                    }]}
                    >
                        <Text style={[appStyles.regularText, appStyles.fs12, {color: colors.secondary}]}>Monthly</Text>
                        <ToggleSwitch isOn={isToggle} size="small" onToggle={setIsToggle}
                                      thumbOffStyle={{backgroundColor: colors.lightGray2}}
                                      trackOffStyle={{backgroundColor: colors.lightGray}}
                                      trackOnStyle={{backgroundColor: colors.primary}}
                        />
                        <Text style={[appStyles.regularText, appStyles.fs12, {color: colors.secondary}]}>Annually</Text>
                    </View>

                    {plans.map((plan, idx) => {
                        const productId = isToggle ? plan.annualId : plan.monthlyId;
                        const targetPeriod = isToggle ? 'annual' : 'monthly';
                        const isActive = isSubscribed && currentPlan === plan.title &&
                            (currentPeriod === targetPeriod ||
                                (currentPeriod === 'yearly' && targetPeriod === 'annual'));

                        return (
                            <View key={idx}
                                  style={[Platform.OS === 'ios' ? styleSheet.shadowPropIos : styleSheet.shadowPropAndroid]}>
                                <View style={[styles.cardContainer, {
                                    borderColor: isActive ? colors.primaryLight4 : colors.white,
                                    backgroundColor: isActive ? colors.primaryLight5 : colors.white,
                                }]}
                                >
                                    <View
                                        style={[appStyles.dFlexROW, appStyles.alignItemsCenter, appStyles.JustifyContentBetween]}>
                                        <Text
                                            style={[appStyles.fs14, appStyles.semiBoldText, appStyles.capitalize, {color: colors.secondary}]}>{plan.title}</Text>
                                        {isActive && (
                                            <View style={styles.activeBadge}>
                                                <Text style={styles.activeBadgeText}>Current Plan</Text>
                                            </View>
                                        )}
                                    </View>
                                    <View style={{gap: 10, marginTop: 10}}>
                                        <Text
                                            style={[appStyles.semiBoldText, appStyles.fs40, {color: colors.secondary}]}>
                                            {getPrice(productId)}
                                            <Text style={appStyles.fs12}>{isToggle ? '/year' : '/month'}</Text>
                                        </Text>
                                        {plan.points.map((point, i) => (
                                            <Text key={i} style={appStyles.fs14}>• {point}</Text>
                                        ))}
                                        {renderActionButton(plan.title, targetPeriod, productId)}
                                    </View>
                                </View>
                            </View>
                        );
                    })}

                    <UnsubscribeModal />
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
    statusBanner: {
        padding: 15,
        borderRadius: 8,
        marginBottom: 20,
        borderLeftWidth: 4,
    },
    statusText: {
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 5,
    },
    expiryText: {
        fontSize: 14,
        color: colors.gray,
    },
    activeBadge: {
        backgroundColor: colors.primary,
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
    },
    activeBadgeText: {
        color: colors.white,
        fontSize: 12,
        fontWeight: 'bold',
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
        backgroundColor: '#ff4757',
        padding: 12,
        borderRadius: 10,
        marginTop: 10,
    },
    unsubscribeText: {
        color: colors.white,
        fontWeight: 'bold',
        textAlign: 'center',
    },
    reactivateButton: {
        backgroundColor: '#2ed573',
        padding: 12,
        borderRadius: 10,
        marginTop: 10,
    },
    reactivateText: {
        color: colors.white,
        fontWeight: 'bold',
        textAlign: 'center',
    },
    upgradeButton: {
        backgroundColor: '#00c9a7',
        padding: 12,
        borderRadius: 10,
        marginTop: 10,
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
        marginTop: 10,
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
        marginTop: 10,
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
        borderLeft: 4,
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
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContent: {
        backgroundColor: colors.white,
        margin: 20,
        borderRadius: 20,
        padding: 25,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 5,
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 15,
        textAlign: 'center',
        color: colors.secondary,
    },
    modalText: {
        fontSize: 14,
        textAlign: 'center',
        marginBottom: 20,
        lineHeight: 20,
        color: colors.gray,
    },
    boldText: {
        fontWeight: 'bold',
        color: colors.secondary,
    },
    modalButtons: {
        flexDirection: 'row',
        gap: 10,
        width: '100%',
    },
    modalButtonCancel: {
        flex: 1,
        backgroundColor: colors.lightGray,
        padding: 12,
        borderRadius: 8,
        alignItems: 'center',
    },
    modalButtonTextCancel: {
        color: colors.secondary,
        fontWeight: 'bold',
    },
    modalButtonConfirm: {
        flex: 1,
        backgroundColor: '#ff4757',
        padding: 12,
        borderRadius: 8,
        alignItems: 'center',
    },
    modalButtonTextConfirm: {
        color: colors.white,
        fontWeight: 'bold',
    },
});

export default SubscriptionScreen;
