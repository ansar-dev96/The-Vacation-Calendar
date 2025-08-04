import React, {useState} from 'react';
import {Platform, StyleSheet, Text, TextInput, TouchableOpacity, View} from 'react-native';
import appStyles from '../../../styles/StyleSheet';
import {colors} from '../../../styles/Colors';
import ButtonStyles from '../../../styles/ButtonStyles';
import {performAddOrUpdateRequest} from '../../../api/services/AppService';

function ChangePassword({changePasswordPoints, token, setErrorMessage}) {
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmNewPassword, setConfirmNewPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [successMessage, setSuccessMessage] = useState(false);
    const [errors, setErrors] = useState({});
    const validateForm = () => {
        const newErrors = {};

        // Current password validation: required
        if (!currentPassword.trim()) {
            newErrors.currentPassword = 'Current password is required.';
        }

        // New password validation
        if (!newPassword.trim()) {
            newErrors.newPassword = 'New password is required.';
        } else {
            if (newPassword.length < 8) {
                newErrors.newPassword = 'Password must be at least 8 characters.';
            }
            if (!/[A-Z]/.test(newPassword)) {
                newErrors.newPassword = 'Password must contain at least one uppercase character.';
            }
            if (!/[0-9]/.test(newPassword)) {
                newErrors.newPassword = 'Password must contain at least one number.';
            }
            if (!/[!@#$%^&*(),.?":{}|<>]/.test(newPassword)) {
                newErrors.newPassword = 'Password must contain at least one special character.';
            }
        }

        // Confirm password validation
        if (!confirmNewPassword.trim()) {
            newErrors.confirmNewPassword = 'Please confirm your new password.';
        } else if (newPassword !== confirmNewPassword) {
            newErrors.confirmNewPassword = 'Passwords do not match.';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };
    const handleChangePassword = async () => {
        if (!validateForm()) {
            return;
        }

        const formData = new FormData();
        formData.append('current_password', currentPassword);
        formData.append('new_password', newPassword);
        formData.append('new_password_confirmation', confirmNewPassword);

        try {
            setLoading(true);
            const response = await performAddOrUpdateRequest({
                url: 'guest/profile/update-admin-password',
                formData,
                token: token,
            });

            if (response?.success) {
                setSuccessMessage(true);
                setCurrentPassword('');
                setNewPassword('');
                setConfirmNewPassword('');
                setTimeout(() => {
                    setSuccessMessage(false);
                }, 3000);

                setLoading(false);
                // Clear errors and reset input fields
                setErrors({});
                setCurrentPassword('');
                setNewPassword('');
                setConfirmNewPassword('');
            } else {
                // Handle and display specific server-side error messages
                const serverErrors = response?.data || {};
                setErrors({
                    currentPassword: serverErrors.current_password?.[0] || '',
                    newPassword: serverErrors.new_password?.[0] || '',
                    confirmNewPassword: serverErrors.new_password_confirmation?.[0] || '',
                });
            }
        } catch (error) {
            setLoading(false);
            setSuccessMessage(false);

            let errorMessage = 'An unexpected error occurred.';

            // Check if the response contains detailed error data
            if (error.response?.status === 422 && error.response?.data?.data) {
                const serverErrors = error.response.data.data;

                errorMessage =
                    serverErrors?.current_password?.[0] ||
                    serverErrors?.new_password?.[0] ||
                    serverErrors?.new_password_confirmation?.[0] ||
                    'An unexpected error occurred.';
            } else if (error.response?.data?.message) {
                // Handle general error message
                errorMessage = error.response.data.message;
            } else {
                // Fallback for unexpected errors
                errorMessage = 'Something went wrong. Please try again.';
            }

            setErrorMessage(errorMessage);

            // console.error('Error details:', error.response?.data || error.message);
        }

    };


    return (
        <View style={[styles.container, Platform.OS === 'ios' ? styles.shadowPropIos : styles.shadowPropAndroid]}>

            <View
                style={[appStyles.dFlexROW, appStyles.alignItemsCenter, appStyles, {justifyContent: 'space-between'}]}>
                <Text style={[appStyles.semiBoldText, appStyles.fs16, {color: colors.secondary}]}>Change Your
                    Password</Text>
                {successMessage && (
                    <View style={{marginTop: 0}}>
                        <Text style={[appStyles.regularText, {fontWeight: 600, color: 'green', fontSize: 14}]}>
                            Saved.</Text>
                    </View>
                )}
            </View>

            <View style={{marginTop: 30, gap: 30}}>
                <View>
                    <View style={[appStyles.inputFieldContainer]}>
                        <Text style={[appStyles.inputLabel, appStyles.mediumText]}>Current Password</Text>
                        <TextInput placeholder="Enter Current Password" placeholderTextColor={colors.greyLighter}
                                   value={currentPassword}
                                   onChangeText={setCurrentPassword}
                                   secureTextEntry
                                   style={[appStyles.inputField, appStyles.regularText, {color: colors.black}]}/>
                    </View>
                    <View>
                        {errors.currentPassword && (
                            <Text style={appStyles.inputError}>{errors.currentPassword}</Text>
                        )}
                    </View>
                </View>

                <View>
                    <View style={[appStyles.inputFieldContainer]}>
                        <Text style={[appStyles.inputLabel, appStyles.mediumText]}>New Password</Text>
                        <TextInput placeholder="Enter New Password" placeholderTextColor={colors.greyLighter}
                                   value={newPassword}
                                   onChangeText={setNewPassword}
                                   secureTextEntry
                                   style={[appStyles.inputField, appStyles.regularText, {color: colors.black}]}/>
                    </View>

                    <View>
                        {errors.newPassword && (
                            <Text style={appStyles.inputError}>{errors.newPassword}</Text>
                        )}
                    </View>
                </View>

                <View>
                    <View style={[appStyles.inputFieldContainer]}>
                        <Text style={[appStyles.inputLabel, appStyles.mediumText]}>Confirm New Password</Text>
                        <TextInput placeholder="Confirm New Password" placeholderTextColor={colors.greyLighter}
                                   value={confirmNewPassword}
                                   onChangeText={setConfirmNewPassword}
                                   secureTextEntry
                                   style={[appStyles.inputField, appStyles.regularText, {color: colors.black}]}/>
                    </View>

                    <View>
                        {errors.confirmNewPassword && (
                            <Text style={appStyles.inputError}>{errors.confirmNewPassword}</Text>
                        )}
                    </View>
                </View>

            </View>
            <View style={{marginTop: 15}}>
                <Text style={[appStyles.semiBoldText, appStyles.fs16, {color: colors.secondaryDark}]}>Password
                    requirement:</Text>
                <View style={{marginTop: 10}}>
                    <Text style={[appStyles.regularText, appStyles.fs12, {color: colors.secondaryDark}]}>Ensure that
                        these requirements are met:</Text>
                    {changePasswordPoints.map((point, index) => (
                        <View key={index} style={[appStyles.dFlexROW, {gap: 5, marginTop: 5, paddingHorizontal: 5}]}>
                            <Text style={[appStyles.fs12, {color: colors.secondary}]}>&#x2022;</Text>
                            <Text
                                style={[appStyles.fs12, appStyles.regularText, {color: colors.secondary}]}>{point}</Text>
                        </View>
                    ))}
                </View>
            </View>
            <TouchableOpacity style={[ButtonStyles.secondaryBtn, {marginTop: 35}]}
                              onPress={handleChangePassword}
                              disabled={loading}
            >
                <Text style={[appStyles.semiBoldText, appStyles.textCenter, appStyles.fs15, {color: colors.white}]}>
                    {loading ? 'Updating Password...' : 'Change Password'}</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        paddingHorizontal: 15,
        paddingVertical: 20,
        borderRadius: 10,
        marginTop: 15,
    },
    shadowPropIos: {
        shadowColor: 'rgba(57,55,55,0.39)',
        shadowOffset: {width: 0, height: 0},
        shadowOpacity: 0.6,
        shadowRadius: 15,
        backgroundColor: '#ffffff',
    },
    shadowPropAndroid: {
        elevation: 20,
        shadowOffset: {width: 0, height: 0},
        shadowOpacity: 0.2,
        borderRadius: 8,
        backgroundColor: '#ffffff',
    },
});

export default ChangePassword;
