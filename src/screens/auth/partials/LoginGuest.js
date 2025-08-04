import React, {useContext, useState} from 'react';
import {Image, Platform, Text, TextInput, TouchableOpacity, View} from 'react-native';
import appstyles from '../../../styles/StyleSheet';
import {colors} from '../../../styles/Colors';
import buttonStyles from '../../../styles/ButtonStyles';
import CheckBox from 'react-native-check-box';
import {AuthContext} from '../../../context/AuthContext';
import appStyles from '../../../styles/StyleSheet';

function LoginGuest({navigation, handleSwitch}) {
    const [isChecked, setIsChecked] = useState(false);
    const [sharedPasswordVisibility, setSharedPasswordVisibility] = useState(true);

    const [password, setPassword] = useState('');
    const [inValidCredentials, setInValidCredentials] = useState('');
    const [errors, setErrors] = useState({});
    const {login} = useContext(AuthContext);


    const validateInputs = () => {
        let tempErrors = {};

        if (!password) {
            tempErrors.password = 'Password is required.';
        } else if (password.length < 6) {
            tempErrors.password = 'Password must be at least 8 characters.';
        }

        setErrors(tempErrors);
        return Object.keys(tempErrors).length === 0;
    };

    const handleLogin = async () => {
        if (!validateInputs()) {
            return;
        }

        const email = null;
        const type = 'guest';

        const success = await login(email, password, type, setInValidCredentials);

        // if (success) {
        //     // Navigate to the desired screen
        //     navigation.navigate('Home');
        // }
    };

    return (
        <>
            <Text style={[appstyles.semiBoldText, appstyles.textCenter, appstyles.fs24, {
                color: colors.secondary,
                marginBottom: Platform.OS === 'ios' ? 10 : 5,
            }]}>
                Login Account <Text style={{color: colors.primary}}>as Guest.</Text>
            </Text>
            <Text style={[appstyles.fs16, appstyles.regularText, appstyles.textCenter, {
                color: colors.greyLight,
                lineHeight: 25,
            }]}>to
                get beautiful home for vacations to make your vacations memorable.</Text>

            {/*field*/}
            <View style={[appstyles.inputFieldContainer, {marginTop: 35}]}>
                <Text style={[appstyles.inputLabel, appstyles.mediumText]}>Shared Password</Text>
                <TextInput placeholder="8+ characters required" placeholderTextColor={colors.greyLighter}
                           secureTextEntry={sharedPasswordVisibility}
                           value={password}
                           onChangeText={setPassword}
                           style={[appstyles.inputField, appstyles.regularText, {color: colors.black}]}/>
                <TouchableOpacity onPress={() => setSharedPasswordVisibility(toggle => !toggle)}>
                    <Image source={require('../../../assets/media/icons/eye.png')} style={[appstyles.inputIcon]}/>
                </TouchableOpacity>
            </View>

            <View>
                {errors.password && (
                    <Text style={[appStyles.inputError]}>
                        {errors.password}
                    </Text>
                )}
            </View>

            <View>
                {inValidCredentials && (
                    <Text style={[appStyles.inputError, {fontWeight: '500'}]}>
                        {inValidCredentials}
                    </Text>
                )}
            </View>

            <CheckBox
                isChecked={isChecked}
                onClick={() => setIsChecked(!isChecked)}
                rightText="Remember Me"
                style={{
                    marginTop: 25,
                }}
                rightTextStyle={{
                    ...appstyles.regularText,
                    color: colors.greyLight,
                }}
                checkBoxColor={colors.primary}
            />

            {/*button*/}
            <TouchableOpacity style={[buttonStyles.secondaryBtn, {marginTop: 35}]} onPress={handleLogin}>
                <Text style={[appstyles.textCenter, appstyles.semiBoldText, appstyles.fs16, {color: colors.white}]}>Log
                    in</Text>
            </TouchableOpacity>

            <View style={{marginTop: 15}}>
                <TouchableOpacity
                    style={[appstyles.dFlexROW, appstyles.alignItemsCenter, appstyles.JustifyContentCenter, {gap: 10}]}
                    onPress={() => handleSwitch('SearchHouse')}>
                    <Image source={require('../../../assets/media/icons/leftArrow.png')}
                           style={{width: 25, height: 25, marginTop: -2}}
                           resizeMode={'contain'}/>
                    <Text
                        style={[appstyles.regularText, appstyles.textCenter, appstyles.fs16, {
                            color: colors.greyLight,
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

export default LoginGuest;
