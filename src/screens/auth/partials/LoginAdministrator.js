import React, {useState, useContext} from 'react';
import {
    Image,
    Platform,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import appStyles from '../../../styles/StyleSheet';
import {colors} from '../../../styles/Colors';
import CheckBox from 'react-native-check-box';
import buttonStyles from '../../../styles/ButtonStyles';
import {AuthContext} from '../../../context/AuthContext';

function LoginAdministrator({navigation, handleSwitch}) {
    const [isChecked, setIsChecked] = useState(false);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [inValidCredentials, setInValidCredentials] = useState('');
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const {login} = useContext(AuthContext);
    const [passwordVisibility, setPasswordVisibility] = useState(true);

    const validateInputs = () => {
        let tempErrors = {};

        if (!email) {
            tempErrors.email = 'Email is required.';
        }
        // else if (!/\S+@\S+\.\S+/.test(email)) {
        //     tempErrors.email = 'Enter a valid email address.';
        // }

        if (!password) {
            tempErrors.password = 'Password is required.';
        } else if (password.length < 3) {
            tempErrors.password = 'Password must be at least 8 characters.';
        }

        setErrors(tempErrors);
        return Object.keys(tempErrors).length === 0;
    };

    const handleLogin = async () => {
        if (!validateInputs()) {
            return;
        }

        setLoading(true);
        const type = 'admin';
        try {
            await login(email, password, type, setInValidCredentials);
        } finally {
            setLoading(false);
        }
    };


    return (
        <>
            <Text style={[appStyles.semiBoldText, appStyles.textCenter, appStyles.fs24, {color: colors.secondary}]}>
                Login Account
            </Text>
            <Text style={[appStyles.semiBoldText, appStyles.textCenter, appStyles.fs24, {
                color: colors.primary, marginBottom: Platform.OS === 'ios' ? 10 : 0,
            }]}>
                as Administrator & Scheduler
            </Text>
            <Text style={[appStyles.fs15, appStyles.regularText, appStyles.textCenter, {color: colors.greyLight}]}>
                To keep track of your vacation home in use.
            </Text>

            {/* Email Field */}
            <View style={[appStyles.inputFieldContainer, {marginTop: 35}]}>
                <Text style={[appStyles.inputLabel, appStyles.mediumText]}>Username & Email</Text>
                <TextInput
                    placeholder="john or example@app.com"
                    placeholderTextColor={colors.greyLighter}
                    style={[
                        appStyles.inputField,
                        appStyles.regularText,
                        {color: colors.black, borderColor: errors.email ? 'red' : colors.greyLight},
                    ]}
                    value={email}
                    onChangeText={setEmail}
                />
                <Image source={require('../../../assets/media/icons/user.png')} style={[appStyles.inputIcon]}/>
            </View>


            <View>
                {errors.email && (
                    <Text style={[appStyles.inputError]}>
                        {errors.email}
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


            {/* Password Field */}
            <View style={[appStyles.inputFieldContainer, {marginTop: 35}]}>
                <Text style={[appStyles.inputLabel, appStyles.mediumText]}>Password</Text>
                <TextInput
                    placeholder="8+ characters required"
                    placeholderTextColor={colors.greyLighter}
                    secureTextEntry={passwordVisibility}
                    style={[
                        appStyles.inputField,
                        appStyles.regularText,
                        {color: colors.black, borderColor: errors.password ? 'red' : colors.greyLight},
                    ]}
                    value={password}
                    onChangeText={setPassword}
                />
                <TouchableOpacity onPress={() => setPasswordVisibility(toggle => !toggle)}>
                    <Image source={require('../../../assets/media/icons/eye.png')} style={[appStyles.inputIcon]}/>
                </TouchableOpacity>
            </View>
            <View>
                {errors.password && (
                    <Text style={[appStyles.inputError]}>
                        {errors.password}
                    </Text>
                )}
            </View>

            <View style={[appStyles.dFlexROW, appStyles.JustifyContentBetween, appStyles.alignItemsCenter, {
                marginTop: 25,
                gap: 10,
            }]}>
                <CheckBox
                    isChecked={isChecked}
                    onClick={() => setIsChecked(!isChecked)}
                    rightText="Remember Me"
                    style={{
                        flex: 0.5,
                        alignItemsCenter: 'center',
                    }}
                    rightTextStyle={{
                        ...appStyles.regularText,
                        color: colors.greyLight,
                        marginBottom: Platform.OS === 'ios' ? 0 : -4,
                    }}
                    checkBoxColor={colors.primary}
                />
                <TouchableOpacity style={[{flex: 0.5}]} onPress={() => navigation.navigate('ResetPassword')}>
                    <Text
                        style={[appStyles.regularText, appStyles.textCenter, appStyles.fs14, {color: colors.greyLight}]}>
                        Forget Password?{' '}
                        <Text style={[appStyles.semiBoldText, appStyles.fs14, {
                            color: colors.primary,
                            textDecorationLine: 'underline',
                        }]}>Reset</Text>
                    </Text>
                </TouchableOpacity>
            </View>

            {/* Login Button */}
            <TouchableOpacity style={[loading ? buttonStyles.grayBtn : buttonStyles.secondaryBtn, {marginTop: 30}]}
                              onPress={handleLogin} disabled={loading}
            >
                <Text style={[appStyles.textCenter, appStyles.semiBoldText, appStyles.fs16, {color: colors.white}]}>
                    Log In
                </Text>
            </TouchableOpacity>

            {/* Go Back Button */}
            <View style={{marginTop: 15}}>
                <TouchableOpacity
                    style={[appStyles.dFlexROW, appStyles.alignItemsCenter, appStyles.JustifyContentCenter, {gap: 10}]}
                    onPress={() => handleSwitch('SearchHouse')}>
                    <Image
                        source={require('../../../assets/media/icons/leftArrow.png')}
                        style={{width: 25, height: 25, marginTop: -2}}
                        resizeMode={'contain'}
                    />
                    <Text
                        style={[appStyles.regularText, appStyles.textCenter, appStyles.fs16, {color: colors.greyLight}]}>
                        Go Back to{' '}
                        <Text style={[appStyles.semiBoldText, appStyles.fs16, {
                            color: colors.primary,
                            textDecorationLine: 'underline',
                            marginBottom: -8,
                        }]}>
                            Search House
                        </Text>
                    </Text>
                </TouchableOpacity>
            </View>
        </>
    );
}

export default LoginAdministrator;
