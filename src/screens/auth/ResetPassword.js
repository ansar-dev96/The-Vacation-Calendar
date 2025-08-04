import React, {useContext, useState} from 'react';
import {Image, ScrollView, Text, TextInput, TouchableOpacity, View} from 'react-native';
import AuthLayout from '../layouts/AuthLayout';
import appstyles from '../../styles/StyleSheet';
import {colors} from '../../styles/Colors';
import buttonStyles from '../../styles/ButtonStyles';
import {AuthContext} from '../../context/AuthContext';
import appStyles from '../../styles/StyleSheet';
import {useToast} from 'react-native-toast-notifications';

function ResetPassword({navigation}) {
    const {resetPassword, setErrorMessage} = useContext(AuthContext);
    const toast = useToast();

    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [isSendRequest, setIsSendRequest] = useState(false);
    const [errors, setErrors] = useState({});

    const validateInputs = () => {
        let tempErrors = {};

        if (!email) {
            tempErrors.email = 'Email is required.';
        } else if (!/\S+@\S+\.\S+/.test(email)) {
            tempErrors.email = 'Enter a valid email address.';
        }

        setErrors(tempErrors);
        return Object.keys(tempErrors).length === 0;
    };

    const handleResetPassword = async () => {
        if (!validateInputs()) {
            return;
        }

        setIsSendRequest(false);

        setLoading(true);
        try {
            const {success, message} = await resetPassword(email);
            if (success) {
                toast.show('Password reset link sent to your email.', {
                    type: 'success',
                });

                setIsSendRequest(true); // show success
            } else {
                toast.show(message, {
                    type: 'danger',
                });
                // setErrorMessage(message);
            }
        } catch (error) {
            setErrorMessage('An unexpected error occurred.');
        } finally {
            setLoading(false);
        }
    };


    return (
        <AuthLayout>
            <ScrollView contentContainerStyle={[appstyles.scrollViewContent]} alwaysBounceVertical={false}>
                <Text style={[appstyles.semiBoldText, appstyles.textCenter, appstyles.fs24, {
                    color: colors.secondary,
                    marginBottom: 10,
                }]}>
                    Reset Your <Text style={{color: colors.primary}}>Password?</Text>
                </Text>
                <Text style={[appstyles.fs16, appstyles.regularText, appstyles.textCenter, {color: colors.greyLight}]}>Don’t
                    worry if you forget the password just enter your email.</Text>


                {isSendRequest && (
                    <View style={{
                        marginTop: 25,
                        backgroundColor: '#defbe6',
                        padding: 15,
                        borderRadius: 8,
                    }}>
                        <Text style={{
                            color: '#207544',
                            fontSize: 16,
                            fontWeight: '700',
                            marginBottom: 5,
                        }}>
                            Success!
                        </Text>
                        <Text style={{
                            color: '#207544',
                            fontSize: 14,
                            marginTop: 4,
                            lineHeight: 18,
                        }}>
                            We've emailed you the password reset link. Please check your inbox or spam folder.
                        </Text>
                    </View>
                )}


                {/*field*/}
                <View style={[appstyles.inputFieldContainer, {marginTop: 35}]}>
                    <Text style={[appstyles.inputLabel, appstyles.mediumText]}>Admin Email Address</Text>
                    <TextInput placeholder="Enter your email address" placeholderTextColor={colors.greyLighter}
                        // style={[appstyles.inputField, appstyles.regularText, {color: colors.black}]}
                               style={[
                                   appStyles.inputField,
                                   appStyles.regularText,
                                   {color: colors.black, borderColor: errors.email ? '#ff0000' : colors.greyLight},
                               ]}
                               value={email}
                               onChangeText={setEmail}
                    />
                    <Image source={require('../../assets/media/icons/message.png')} style={[appstyles.inputIcon]}/>
                </View>
                <View>
                    {errors.email && (
                        <Text style={[appStyles.inputError]}>
                            {errors.email}
                        </Text>
                    )}
                </View>


                {/*button*/}
                <TouchableOpacity
                    style={[loading ? buttonStyles.grayBtn : buttonStyles.secondaryBtn, {marginTop: 40}]}
                    onPress={handleResetPassword}
                    disabled={loading}
                >
                    <Text style={[appstyles.textCenter, appstyles.semiBoldText, appstyles.fs16, {color: colors.white}]}>Email
                        Password Reset Link</Text>
                </TouchableOpacity>

                <View style={{marginTop: 15}}>
                    <TouchableOpacity
                        style={[appstyles.dFlexROW, appstyles.alignItemsCenter, appstyles.JustifyContentCenter, {gap: 10}]}
                        onPress={() => navigation.goBack()}>
                        <Image source={require('../../assets/media/icons/leftArrow.png')}
                               style={{width: 25, height: 25, marginTop: -2}}
                               resizeMode={'contain'}/>
                        <Text
                            style={[appstyles.regularText, appstyles.textCenter, appstyles.fs16, {
                                color: colors.greyLight,
                            }]}>
                            Back to{' '}
                            <Text style={[appstyles.semiBoldText, appstyles.fs16, {
                                color: colors.primary,
                                textDecorationLine: 'underline',
                                marginBottom: -8,
                            }]}>Login</Text>
                        </Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </AuthLayout>
    );
}

export default ResetPassword;
