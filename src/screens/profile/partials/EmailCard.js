import React, {useState} from 'react';
import {Platform, StyleSheet, Text, TextInput, TouchableOpacity, View} from 'react-native';
import appStyles from '../../../styles/StyleSheet';
import {colors} from '../../../styles/Colors';
import ButtonStyles from '../../../styles/ButtonStyles';
import {performAddOrUpdateRequest} from '../../../api/services/AppService';

function EmailCard({authUser, updateUserProfile, token, setErrorMessage}) {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [successMessage, setSuccessMessage] = useState(false);
    const [errors, setErrors] = useState({});

    const validateFormData = () => {
        const newErrors = {};

        if (!email.trim()) {
            newErrors.email = 'Email is required';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            newErrors.email = 'Enter a valid email address';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSaveUserProfile = async () => {
        if (!validateFormData()) {
            return;
        }

        const formData = new FormData();
        formData.append('email', email);

        try {
            setLoading(true);
            const response = await performAddOrUpdateRequest({
                url: 'guest/profile/update-email',
                formData,
                token: token,
            });

            if (response?.success) {
                setSuccessMessage(true);
                const updatedProfileData = response.data;
                updateUserProfile(updatedProfileData);

                setTimeout(() => {
                    setSuccessMessage(false);
                }, 3000);

                setEmail('');
                setLoading(false);

                console.log('Email updated successfully');
            } else {
                setLoading(false);
                setSuccessMessage(false);
                console.log('An error occurred while updating the profile Email');
            }
        } catch (error) {
            setLoading(false);
            setSuccessMessage(false);
            console.error(error.message);

            const errorMessage =
                error.response?.data?.data?.photo?.[0] ||
                error.response?.data?.message ||
                error?.message ||
                'An unexpected error occurred.';

            setErrorMessage(errorMessage);
        }
    };

    return (
        <View style={[styles.container, Platform.OS === 'ios' ? styles.shadowPropIos : styles.shadowPropAndroid]}>
            <View
                style={[appStyles.dFlexROW, appStyles.alignItemsCenter, appStyles, {justifyContent: 'space-between'}]}>
                <Text style={[appStyles.semiBoldText, appStyles.fs16, {color: colors.secondary}]}>Email</Text>
                {successMessage && (
                    <View style={{marginTop: 0}}>
                        <Text style={[appStyles.regularText, {fontWeight: 600, color: 'green', fontSize: 14}]}>
                            Saved.</Text>
                    </View>
                )}
            </View>
            <Text style={[appStyles.regularText, appStyles.fs12, {color: colors.secondary, marginTop: 10}]}>Your current
                email address is</Text>
            <Text style={[appStyles.semiBoldText, appStyles.fs12, {
                color: colors.secondaryDark,
                marginTop: 5,
            }]}>{authUser.email ?? ''}</Text>

            <View style={{marginTop: 30}}>
                <View>
                    <View style={[appStyles.inputFieldContainer]}>
                        <Text style={[appStyles.inputLabel, appStyles.mediumText]}>New Email Address</Text>
                        <TextInput placeholder="Enter New Email" placeholderTextColor={colors.greyLighter}
                                   value={email}
                                   onChangeText={setEmail}
                                   style={[appStyles.inputField, appStyles.regularText, {color: colors.black}]}/>
                    </View>
                    <View>
                        {errors.email && <Text style={appStyles.inputError}>{errors.email}</Text>}
                    </View>
                </View>
            </View>
            <TouchableOpacity style={[ButtonStyles.secondaryBtn, {marginTop: 30}]}
                              onPress={handleSaveUserProfile}
                              disabled={loading}>
                <Text
                    style={[appStyles.semiBoldText, appStyles.textCenter, appStyles.fs16, {color: colors.white}]}>
                    {loading ? 'Saving...' : 'Save'}
                </Text>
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

export default EmailCard;
