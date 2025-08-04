import React, {useEffect, useState} from 'react';
import {Platform, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import appStyles from '../../../styles/StyleSheet';
import {colors} from '../../../styles/Colors';
import ButtonStyles from '../../../styles/ButtonStyles';
import ToggleSwitch from 'toggle-switch-react-native';
import {performAddOrUpdateRequest} from '../../../api/services/AppService';

function PreferencesCard({authUser, updateUserProfile, token, setErrorMessage}) {
    const [loading, setLoading] = useState(false);
    const [successMessage, setSuccessMessage] = useState(false);

    const [isToggle, setIsToggle] = useState({
        firstToggle: false,
        secondToggle: false,
    });

    useEffect(() => {
        if (authUser?.ShowOldSave === 'Y') {
            console.log('am here ShowOldSave');
            setIsToggle(prevState => ({...prevState, firstToggle: true}));
        } else {
            console.log('No am here ShowOldSave');
            setIsToggle(prevState => ({...prevState, firstToggle: false}));
        }

        if (authUser?.AdminOwner === 'Y') {
            setIsToggle(prevState => ({...prevState, secondToggle: true}));
        } else {
            setIsToggle(prevState => ({...prevState, secondToggle: false}));
        }
    }, [authUser]);


    const handleSaveUserProfile = async () => {
        const formData = new FormData();
        formData.append('show_additional_schedule_vacations_screen', isToggle.firstToggle ? 1 : 0);
        formData.append('allow_administrator_to_have_owner_permissions', isToggle.secondToggle ? 1 : 0);

        try {
            setLoading(true);
            const response = await performAddOrUpdateRequest({
                url: 'guest/profile/update-preferences',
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

                console.log('Preference updated successfully');
            } else {
                setLoading(false);
                setSuccessMessage(false);
                setErrorMessage('An error occurred while updating the Preference');
                // console.log('An error occurred while updating the Preference');
            }
        } catch (error) {
            setLoading(false);
            setSuccessMessage(false);
            // console.error(error.response.data);


            const errorMessage =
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
                <Text style={[appStyles.semiBoldText, appStyles.fs16, {color: colors.secondary}]}>Preferences</Text>
                {successMessage && (
                    <View style={{marginTop: 0}}>
                        <Text style={[appStyles.regularText, {fontWeight: 600, color: 'green', fontSize: 14}]}>
                            Saved.</Text>
                    </View>
                )}
            </View>
            <View style={[appStyles.dFlexROW, appStyles.JustifyContentBetween, {gap: 10, marginTop: 10}]}>
                <View style={[appStyles.flex1, {gap: 8}]}>
                    <Text style={[appStyles.mediumText, appStyles.fs14, {color: colors.secondary}]}>Show additional
                        schedule vacations screen</Text>
                    <Text style={[appStyles.regularText, appStyles.fs12, {color: colors.secondaryDark}]}>
                        Use this option to control whether you prefer to update the calendar by clicking on the day or
                        by scheduling on the separate vacations screen.
                        Using just the calendar is a lot easier, however, if you are using an older browser this
                        functionality may not work to your liking.
                    </Text>
                </View>
                <View>
                    <ToggleSwitch
                        isOn={isToggle.firstToggle}
                        size="small"
                        onToggle={isOn => setIsToggle({...isToggle, firstToggle: isOn})}
                        thumbOffStyle={{
                            backgroundColor: colors.lightGray2,
                        }}
                        trackOffStyle={{
                            backgroundColor: colors.lightGray,
                            padding: 10,
                        }}
                        trackOnStyle={{
                            backgroundColor: colors.primary,
                        }}
                    />
                </View>
            </View>

            <View style={[appStyles.dFlexROW, appStyles.JustifyContentBetween, {gap: 10, marginTop: 15}]}>
                <View style={[appStyles.flex1, {gap: 8}]}>
                    <Text style={[appStyles.mediumText, appStyles.fs14, {color: colors.secondary}]}>
                        Allow administrator to have Owner permissions
                    </Text>
                    <Text style={[appStyles.regularText, appStyles.fs12, {color: colors.secondaryDark}]}>
                        Use this option to control whether the admin will also have the ability to schedule vacations.
                        The only reason not do this is in the case that a vacation home has a person who is purely the
                        administrator and doesn't schedule time using the vacation home.
                    </Text>
                </View>
                <View>
                    <ToggleSwitch
                        isOn={isToggle.secondToggle}
                        size="small"
                        onToggle={isOn => setIsToggle({...isToggle, secondToggle: isOn})}
                        thumbOffStyle={{
                            backgroundColor: colors.lightGray2,
                        }}
                        trackOffStyle={{
                            backgroundColor: colors.lightGray,
                            padding: 10,
                        }}
                        trackOnStyle={{
                            backgroundColor: colors.primary,
                        }}
                    />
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

export default PreferencesCard;
