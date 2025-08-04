import React, {useEffect, useRef, useState} from 'react';
import {View, ActivityIndicator, Text, Image} from 'react-native';
import {WebView} from 'react-native-webview';
import {colors} from '../../styles/Colors';
import GuestLayout from '../layouts/GuestLayout';
import appStyles from '../../styles/StyleSheet';
import NavigationService from '../../navigation/NavigationService';
import PayPallnformationModal from '../../components/modal/PayPallnformationModal';

const PayPalWebView = ({route}) => {
    const {url, onSubscriptionSuccess} = route.params;
    const [isComplete, setIsComplete] = useState(false);
    const [countdown, setCountdown] = useState(50);
    const intervalRef = useRef(null);
    const [modalVisible, setModalVisible] = useState(false);

    useEffect(() => {
        setIsComplete(false);
        setCountdown(50);
        clearInterval(intervalRef.current);
    }, [url]);

    useEffect(() => {
        if (isComplete) {
            setModalVisible(true);
            intervalRef.current = setInterval(() => {
                setCountdown(prev => {
                    if (prev <= 1) {
                        clearInterval(intervalRef.current);
                        onSubscriptionSuccess?.().then(() => {
                            setModalVisible(false);
                            setTimeout(() => {
                                NavigationService.navigate('Calendar');
                            }, 300);
                        });
                    }
                    return prev - 1;
                });
            }, 1000);
        }

        return () => clearInterval(intervalRef.current);
    }, [isComplete]);

    if (!url) {
        NavigationService.goBack();
        return null;
    }

    return (
        <GuestLayout title={'Paypal'} backBtn={true} refreshSubscription={onSubscriptionSuccess}
                     countdown={countdown}
                     isComplete={isComplete}
        >
            <View style={{flex: 1}}>
                {isComplete && (
                    <View style={{paddingHorizontal: 10}}>
                        <View style={{
                            paddingVertical: 20,
                            paddingHorizontal: 8,
                            backgroundColor: '#007E33',
                            marginBottom: 10,
                            borderRadius: 10,
                            alignItems: 'center',
                            gap: 0,
                        }}>
                            <Image
                                source={require('../../assets/media/icons/toast-success-circle.png')}
                                resizeMode={'cover'}
                                style={[{width: 36, height: 36}]}
                            />
                            <Text style={{
                                color: '#ffffff',
                                fontWeight: '500',
                                textAlign: 'center',
                                fontSize: 15,
                                marginTop: 15,
                                marginBottom: 5,
                            }}>
                                Payment successful! Redirecting in {countdown} seconds...
                            </Text>
                            <View style={{paddingHorizontal: 12}}>
                                <Text style={{
                                    color: '#ffffff',
                                    fontWeight: '400',
                                    textAlign: 'center',
                                    fontSize: 13,
                                    lineHeight: 18,
                                }}>
                                    Your subscription will update automatically in 40–60 seconds. If not, restart the app after 1 minute.
                                </Text>
                            </View>
                        </View>
                    </View>
                )}


                <WebView
                    source={{uri: url}}
                    startInLoadingState={true}
                    onNavigationStateChange={(navState) => {
                        console.log('🔍 Navigated URL:', navState.url);
                        if (navState.url.includes('/checkout/end')) {
                            console.log('✅ Payment finished - starting countdown');
                            setIsComplete(true);
                        }
                    }}
                    renderLoading={() => (
                        <View style={appStyles.loaderContainer2}>
                            <ActivityIndicator size="large" style={{marginTop: 10}} color={colors.primary}/>
                        </View>
                    )}
                />
            </View>


            <PayPallnformationModal
                modalVisible={modalVisible}
                setModalVisible={setModalVisible}
            />
        </GuestLayout>
    );
};

export default PayPalWebView;
