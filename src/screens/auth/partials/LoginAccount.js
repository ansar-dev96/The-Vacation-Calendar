import React from 'react';
import {View, Text, StyleSheet, TouchableOpacity, Image} from 'react-native';
import appstyles from '../../../styles/StyleSheet';
import {colors} from '../../../styles/Colors';
import buttonStyles from '../../../styles/ButtonStyles';

function LoginAccount({handleSwitch}) {
    return (
        <>
            <Text style={[appstyles.semiBoldText, appstyles.textCenter, appstyles.fs26, {color: colors.secondary}]}>
                Login Account
            </Text>
            <View style={[appstyles.relative, {backgroundColor: colors.darkWhite, height: 1, marginTop: 25}]}>
                <Text
                    style={[styles.TextPosition, appstyles.textCenter, appstyles.fs15, appstyles.regularText]}>as</Text>
            </View>

            <TouchableOpacity style={[buttonStyles.secondaryBtn, {marginTop: 40}]}
                              onPress={() => handleSwitch('administrator')}>
                <Text style={[appstyles.textCenter, appstyles.semiBoldText, appstyles.fs16, {color: colors.white}]}>Administrator
                    & Scheduler</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[buttonStyles.primaryOutlineBtn, {marginTop: 18}]}
                              onPress={() => handleSwitch('guest')}>
                <Text
                    style={[appstyles.textCenter, appstyles.semiBoldText, appstyles.fs16, {color: colors.secondary}]}>Guest</Text>
            </TouchableOpacity>

            <View style={{marginTop: 15}}>
                <TouchableOpacity
                    style={[appstyles.dFlexROW, appstyles.alignItemsCenter, appstyles.JustifyContentCenter]}
                    onPress={() => handleSwitch('SearchHouse')}>
                    <Image source={require('../../../assets/media/icons/leftArrow.png')}
                           style={{width: 25, height: 25, marginTop: -2}}
                           resizeMode={'contain'}/>
                    <Text
                        style={[appstyles.regularText, appstyles.textCenter, appstyles.fs16, {
                            color: colors.greyLight,
                            width: 210,
                        }]}>
                        Go Back to{' '}
                        <Text style={[appstyles.semiBoldText, appstyles.fs16, {
                            color: colors.primary,
                            textDecorationLine: 'underline',
                            marginBottom: -8,
                        }]}>Search House</Text>
                    </Text>
                </TouchableOpacity>
            </View>
        </>
    );
}

const styles = StyleSheet.create({
    TextPosition: {
        position: 'absolute',
        paddingHorizontal: 5,
        top: -11,
        left: '50%',
        width: 30,
        transform: [{translateX: -15}],
        backgroundColor: colors.white,
        color: colors.greyLight,
    },
});

export default LoginAccount;
