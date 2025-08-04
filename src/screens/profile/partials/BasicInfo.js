import React, {useEffect, useState} from 'react';
import {Platform, StyleSheet, Text, TextInput, TouchableOpacity, View} from 'react-native';
import appStyles from '../../../styles/StyleSheet';
import {colors} from '../../../styles/Colors';
import ButtonStyles from '../../../styles/ButtonStyles';
import {performAddOrUpdateRequest} from '../../../api/services/AppService';

function BasicInfo({authUser, updateUserProfile, token, setErrorMessage}) {
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [loading, setLoading] = useState(false);
    const [successMessage, setSuccessMessage] = useState(false);
    const [errors, setErrors] = useState({});


    useEffect(() => {
        if (authUser) {
            setFirstName(authUser?.first_name ?? '');
            setLastName(authUser?.last_name ?? '');
        }
    }, [authUser]);

    const validateFormData = () => {
        const newErrors = {};

        if (!firstName.trim()) {
            newErrors.firstName = 'First name is required';
        }

        if (!lastName.trim()) {
            newErrors.lastName = 'Last name is required';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSaveUserProfile = async () => {
        if (!validateFormData()) {
            return;
        }

        const formData = new FormData();
        formData.append('first_name', firstName);
        formData.append('last_name', lastName);

        try {
            setLoading(true);
            const response = await performAddOrUpdateRequest({
                url: 'guest/profile/update-basic-info',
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

                setLoading(false);

                console.log('Profile updated successfully');
            } else {
                setLoading(false);
                setSuccessMessage(false);
                console.log('An error occurred while updating the profile');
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
        <View
            style={[styles.container, Platform.OS === 'ios' ? styles.shadowPropIos : styles.shadowPropAndroid, {gap: 22}]}>
            <View
                style={[appStyles.dFlexROW, appStyles.alignItemsCenter, appStyles, {justifyContent: 'space-between'}]}>
                <Text style={[appStyles.semiBoldText, appStyles.fs16, {color: colors.secondary}]}>Basic
                    Information</Text>
                {successMessage && (
                    <View style={{marginTop: 0}}>
                        <Text style={[appStyles.regularText, {fontWeight: 600, color: 'green', fontSize: 14}]}>
                            Saved.</Text>
                    </View>
                )}
            </View>
            <View style={{gap: 30}}>
                <View>
                    <View style={[appStyles.inputFieldContainer]}>
                        <Text style={[appStyles.inputLabel, appStyles.mediumText]}>First Name</Text>
                        <TextInput placeholder="Enter First Name" placeholderTextColor={colors.greyLighter}
                                   value={firstName}
                                   onChangeText={setFirstName}
                                   style={[appStyles.inputField, appStyles.regularText, {color: colors.black}]}/>
                    </View>
                    <View>
                        {errors.firstName && <Text style={appStyles.inputError}>{errors.firstName}</Text>}
                    </View>
                </View>

                <View>
                    <View style={[appStyles.inputFieldContainer]}>
                        <Text style={[appStyles.inputLabel, appStyles.mediumText]}>Last Name</Text>
                        <TextInput placeholder="Enter Last Name" placeholderTextColor={colors.greyLighter}
                                   value={lastName}
                                   onChangeText={setLastName}
                                   style={[appStyles.inputField, appStyles.regularText, {color: colors.black}]}/>
                    </View>
                    <View>
                        {errors.lastName && <Text style={appStyles.inputError}>{errors.lastName}</Text>}
                    </View>
                </View>


                <TouchableOpacity style={[ButtonStyles.secondaryBtn]} onPress={handleSaveUserProfile}
                                  disabled={loading}>
                    <Text
                        style={[appStyles.semiBoldText, appStyles.textCenter, appStyles.fs16, {color: colors.white}]}>
                        {loading ? 'Saving...' : 'Save'}
                    </Text>
                </TouchableOpacity>
            </View>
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

export default BasicInfo;
