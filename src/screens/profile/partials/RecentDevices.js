import React from 'react';
import {Platform, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import appStyles from '../../../styles/StyleSheet';
import {colors} from '../../../styles/Colors';
import ButtonStyles from '../../../styles/ButtonStyles';

function RecentDevices() {
    return (
        <View style={[styles.container, Platform.OS === 'ios' ? styles.shadowPropIos : styles.shadowPropAndroid]}>
            <Text style={[appStyles.semiBoldText, appStyles.fs16, {color: colors.secondaryDark}]}>Recent Devices</Text>
            <Text style={[appStyles.regularText, appStyles.fs12, {color: colors.secondaryDark, marginTop: 10}]}>
                Manage and log out your active sessions on other browsers and devices.
            </Text>
            <Text style={[appStyles.regularText, appStyles.fs12, {color: colors.secondaryDark, marginTop: 20}]}>
                If necessary, you may log out of all of your other browser sessions across all of your devices. Some of your recent sessions are listed below;
                however, this list may not be exhaustive.
                If you feel your account has been compromised, you should also update your password.
            </Text>
            <TouchableOpacity style={[ButtonStyles.secondaryBtn, {marginTop: 35}]}>
                <Text style={[appStyles.semiBoldText, appStyles.textCenter, appStyles.fs15, {color: colors.white}]}>Log Out Other Browser Sessions</Text>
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

export default RecentDevices;
