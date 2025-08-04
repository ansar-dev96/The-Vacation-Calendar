import React, {useContext, useEffect, useState} from 'react';
import {Image, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View} from 'react-native';
import AuthLayout from '../layouts/AuthLayout';
import appstyles from '../../styles/StyleSheet';
import {colors} from '../../styles/Colors';
import buttonStyles from '../../styles/ButtonStyles';
import DropDownPicker from 'react-native-dropdown-picker';
import CheckBox from 'react-native-check-box';
import {BASE_URL} from '../../Config';
import {AuthContext} from '../../context/AuthContext';

function CreateAccount({navigation}) {
    const {register} = useContext(AuthContext);
    const [toggle, setToggle] = useState(true);
    const [errors, setErrors] = useState({});
    const [openCountry, setOpenCountry] = useState(false);
    const [country, setCountry] = useState([]);
    const [countryValue, setCountryValue] = useState(null);
    const [selectState, setSelectState] = useState(null);
    const [stateValue, setStateValue] = useState(null);
    const [openState, setOpenState] = useState(false);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchCountries();
    }, []);

    useEffect(() => {
        if (countryValue) {
            fetchStates(countryValue);
        }
    }, [countryValue]);

    const fetchCountries = async () => {
        try {
            setLoading(true);
            const response = await fetch(`${BASE_URL}/api/countries-list`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                },
            });

            if (response.ok) {
                const data = await response.json();
                console.log('Counties data fetched');
                // Map data.results to the dropdown format
                const countryItems = data.results.map((item) => ({
                    label: item.name,
                    value: item.id,
                }));

                setCountry(countryItems);
            } else {
                const errorText = await response.text();
                console.error('Failed to fetch countries:', errorText);
            }
        } catch (error) {
            console.error('Error fetching countries:', error.message);
        } finally {
            setLoading(false);
        }
    };

    const fetchStates = async (selectedCountry) => {
        try {
            const response = await fetch(`${BASE_URL}/api/states-list?country_id=${selectedCountry}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                },
            });

            if (response.ok) {
                const data = await response.json();
                const statesArray = data.results;
                if (Array.isArray(statesArray)) {
                    const stateItems = statesArray.map(item => ({
                        label: item.name,
                        value: item.id,
                    }));
                    setSelectState(stateItems);
                } else {
                    console.error('API did not return a valid list of states');
                }
            } else {
                console.error('Failed to fetch states');
            }
        } catch (error) {
            console.error('Error fetching states:', error);
        }
    };


    const [houseInputs, setHouseInputs] = useState({
        houseName: '',
        country: '',
        state: '',
        city: '',
        zipCode: '',
        referralAccount: '',
    });

    const [adminInputs, setAdminInputs] = useState({
        username: '',
        email: '',
        firstName: '',
        lastName: '',
        createPassword: '',
        confirmPassword: '',
    });

    const [permissionChecked, setPermissionChecked] = useState(false);
    const [termConditionChecked, setTermConditionChecked] = useState(false);

    const validateHouseDetails = () => {
        const newErrors = {};
        if (!houseInputs.houseName.trim()) {
            newErrors.houseName = 'House Name is required.';
        }
        if (!countryValue) {
            newErrors.country = 'Please select a country.';
        }
        // if (!stateValue) {  // Use stateValue
        //     newErrors.state = 'Please select a state.';
        // }
        // if (!houseInputs.city || !houseInputs.city.trim()) {
        //     newErrors.city = 'City name is required.';
        // }
        if (!houseInputs.zipCode || !/^\d{4,10}$/.test(houseInputs.zipCode)) {
            newErrors.zipCode = 'Enter a valid ZIP Code.';
        }


        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };


    const validateAdminDetails = () => {
        const newErrors = {};
        if (!adminInputs.username.trim()) {
            newErrors.username = 'Username is required.';
        }
        if (
            !adminInputs.email.trim() ||
            !/^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/.test(adminInputs.email)
        ) {
            newErrors.email = 'Enter a valid email address.';
        }
        if (!adminInputs.firstName.trim()) {
            newErrors.firstName = 'First Name is required.';
        }
        if (!adminInputs.lastName.trim()) {
            newErrors.lastName = 'Last Name is required.';
        }

        if (!adminInputs.createPassword.trim()) {
            newErrors.createPassword = 'Password is required.';
        } else {
            if (adminInputs.createPassword.length < 8) {
                newErrors.createPassword = 'Password must be at least 8 characters.';
            }
            if (!/[A-Z]/.test(adminInputs.createPassword)) {
                newErrors.createPassword = 'Password must contain at least one uppercase character.';
            }
            if (!/[0-9]/.test(adminInputs.createPassword)) {
                newErrors.createPassword = 'Password must contain at least one number.';
            }
            if (!/[!@#$%^&*(),.?":{}|<>]/.test(adminInputs.createPassword)) {
                newErrors.createPassword = 'Password must contain at least one special character.';
            }
        }

        if (!adminInputs.confirmPassword.trim()) {
            newErrors.confirmPassword = 'Please confirm your password.';
        } else if (adminInputs.createPassword !== adminInputs.confirmPassword) {
            newErrors.confirmPassword = 'Passwords do not match.';
        }


        // if (!permissionChecked) {
        //     newErrors.permission = 'Scheduler permission must be accepted.';
        // }
        if (!termConditionChecked) {
            newErrors.terms = 'You must accept Terms and Conditions.';
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    async function handlerCreateButton() {
        if (toggle) {
            if (validateHouseDetails()) {
                // Combine House Details
                const houseDetails = {
                    ...houseInputs,
                    country: countryValue,
                    countryName: country.find((item) => item.value === countryValue)?.label || '',
                    state: stateValue,
                    stateName: selectState.find((item) => item.value === stateValue)?.label || '',
                };

                setToggle(false);
            }
        } else {
            if (validateAdminDetails()) {
                // Combine Admin Details
                const adminDetails = {
                    ...adminInputs,
                    permissionsAccepted: permissionChecked,
                    termsAccepted: termConditionChecked,
                };
                // console.log('Admin Details:', adminDetails);

                const formData = {
                    houseDetails: {
                        ...houseInputs,
                        country: countryValue,
                        countryName: country.find((item) => item.value === countryValue)?.label || '',
                        state: stateValue,
                        stateName: selectState.find((item) => item.value === stateValue)?.label || '',
                    },
                    adminDetails,
                };

                const houseAndAdminDetails = {
                    HouseName: formData.houseDetails.houseName,
                    country_id: formData.houseDetails.countryName,
                    state_id: formData.houseDetails.stateName,
                    city_id: formData.houseDetails.city,
                    zipcode: formData.houseDetails.zipCode,
                    image: null,
                    role: 'Administrator',
                    user_name: formData.adminDetails.username,
                    email: formData.adminDetails.email,
                    AdminOwner: formData.adminDetails.permissionsAccepted ? 1 : 0,
                    first_name: formData.adminDetails.firstName,
                    last_name: formData.adminDetails.lastName,
                    password: formData.adminDetails.createPassword,
                    password_confirmation: formData.adminDetails.confirmPassword,
                    old_password: formData.adminDetails.confirmPassword,
                    terms: formData.adminDetails.termsAccepted ? 1 : 0,
                };

                setLoading(true);
                await register(houseAndAdminDetails);
                setLoading(false);
            }
        }
    }

    return (
        <AuthLayout>
            <Text style={[appstyles.semiBoldText, appstyles.textCenter, appstyles.fs24, {
                color: colors.secondary,
                marginBottom: 10,
            }]}>
                Create your <Text style={{color: colors.primary}}>Account.</Text>
            </Text>
            <Text style={[appstyles.fs16, appstyles.regularText, appstyles.textCenter, {color: colors.greyLight}]}>To
                keep track of your vacation home in use.</Text>

            <Text style={[appstyles.semiBoldText, appstyles.textCenter, appstyles.fs20, {
                color: colors.secondary,
                marginTop: 10,
            }]}>
                {toggle ? 'House Details' : 'Admin Details'}
            </Text>

            <ScrollView style={{}} showsVerticalScrollIndicator={false}>
                {toggle ?
                    <HouseDetails
                        houseInputs={houseInputs}
                        setHouseInputs={setHouseInputs}
                        country={country}
                        countryValue={countryValue}
                        setCountryValue={setCountryValue}
                        setCountry={setCountry}
                        openCountry={openCountry}
                        setOpenCountry={setOpenCountry}
                        selectState={selectState}
                        setSelectState={setSelectState}
                        openState={openState}
                        setOpenState={setOpenState}
                        stateValue={stateValue}  // Pass stateValue
                        setStateValue={setStateValue} // Pass setStateValue
                        errors={errors}

                    /> :
                    <AdminDetails
                        adminInputs={adminInputs}
                        setAdminInputs={setAdminInputs}
                        permissionChecked={permissionChecked}
                        setPermissionChecked={setPermissionChecked}
                        termConditionChecked={termConditionChecked}
                        setTermConditionChecked={setTermConditionChecked}
                        errors={errors}
                    />
                }
            </ScrollView>


            <View style={[styles.createAccountFix]}>
                <TouchableOpacity style={[loading ? buttonStyles.grayBtn : buttonStyles.secondaryBtn, {marginTop: 15}]}
                                  onPress={handlerCreateButton}
                                  disabled={loading}
                >
                    <Text
                        style={[appstyles.textCenter, appstyles.semiBoldText, appstyles.fs16, {color: colors.white}]}>
                        {toggle ? 'Next' : 'Create Account'}

                    </Text>
                </TouchableOpacity>
                {
                    !toggle && (
                        <View style={{marginTop: 15}}>
                            <TouchableOpacity
                                style={[appstyles.dFlexROW, appstyles.alignItemsCenter, appstyles.JustifyContentCenter, {gap: 5}]}
                                onPress={() => setToggle(toggle => !toggle)}>
                                <Image source={require('../../assets/media/icons/leftArrow.png')}
                                       style={{width: 20, height: 20, marginTop: -2}}
                                       resizeMode={'contain'}/>
                                <Text
                                    style={[appstyles.regularText, appstyles.textCenter, appstyles.fs14, {
                                        color: colors.greyLight,
                                    }]}>
                                    Go Back to{' '}
                                    <Text style={[appstyles.semiBoldText, appstyles.fs14, {
                                        color: colors.primary,
                                        textDecorationLine: 'underline',
                                        marginBottom: -8,
                                    }]}>House Details</Text>
                                </Text>
                            </TouchableOpacity>
                        </View>
                    )
                }
                <TouchableOpacity onPress={() => navigation.navigate('Login')} style={{marginTop: 10}}>
                    <Text
                        style={[appstyles.regularText, appstyles.textCenter, appstyles.fs16, {color: colors.greyLight}]}>
                        Already have an account?{' '}
                        <Text style={[appstyles.semiBoldText, appstyles.fs16, {
                            color: colors.primary,
                            textDecorationLine: 'underline',
                        }]}>Login</Text>
                    </Text>
                </TouchableOpacity>
            </View>
        </AuthLayout>
    );
}

function HouseDetails({
                          houseInputs,
                          setHouseInputs,
                          country,
                          countryValue,
                          setCountryValue,
                          setCountry,
                          openCountry,
                          setOpenCountry,
                          selectState,
                          setSelectState,
                          openState,
                          setOpenState,
                          stateValue, // Add stateValue here
                          setStateValue, // Add setStateValue here
                          errors,
                      }) {

    const [selectedCountryName, setSelectedCountryName] = useState(null);
    const [selectedStateName, setSelectedStateName] = useState(null);

    const handleCountryChange = (value) => {
        setCountryValue(value);
        const selectedCountry = country.find(item => item.value === value);
        if (selectedCountry) {
            setSelectedCountryName(selectedCountry.label);
            console.log('Selected country name:', selectedCountry.label);
        } else {
            console.log('Selected country not found');
        }
    };


    const handleStateChange = (value) => {
        setStateValue(value);
        const selectedState = selectState.find(item => item.value === value);
        setSelectedStateName(selectedState ? selectedState.label : null);
    };


    return (
        <View style={{marginBottom: 120}}>
            <View style={[appstyles.inputFieldContainer, {marginTop: 30}]}>
                <Text style={[appstyles.inputLabel, appstyles.mediumText]}>House Name</Text>
                <TextInput placeholder="Enter House Name" placeholderTextColor={colors.greyLighter}

                           value={houseInputs.houseName} // Set value to houseInputs.houseName
                           onChangeText={(value) => setHouseInputs({...houseInputs, houseName: value})}

                           style={[appstyles.inputField, appstyles.regularText, {color: colors.secondary}]}/>
            </View>
            <View>
                {errors.houseName &&
                    <Text style={[appstyles.inputError]}>{errors.houseName}</Text>}
            </View>

            {/*----------------- country input ------------------*/}
            <View style={[appstyles.relative, {marginTop: 40}]}>
                <Text style={[appstyles.inputLabel, appstyles.mediumText]}>Country</Text>
                <DropDownPicker
                    open={openCountry}
                    value={countryValue}
                    items={country}
                    setOpen={setOpenCountry}
                    setValue={handleCountryChange}
                    setItems={setCountry}
                    searchable={true}
                    placeholder="Enter Country"
                    searchPlaceholder="Search Your Country"
                    onChangeValue={(val) => console.log('Selected country ID:', val)}  // Log selected value ID
                    showTickIcon={false}
                    listMode="MODAL"
                    autoScroll={true}
                    placeholderStyle={{
                        color: colors.greyLighter,
                        ...appstyles.regularText,
                    }}
                    zIndex={1000}
                    style={{
                        borderWidth: 1,
                        borderColor: '#D9D9D9',
                        paddingHorizontal: 20,
                        paddingVertical: 10,
                        height: 60,
                        borderRadius: 12,
                    }}
                    textStyle={{
                        ...appstyles.regularText,
                        fontSize: 14,
                        color: colors.secondary,
                    }}
                    searchContainerStyle={{
                        borderBottomColor: '#D9D9D9',
                        borderBottomWidth: 1,
                    }}
                    searchTextInputStyle={{
                        fontSize: 12,
                        color: colors.greyLighter,
                        paddingHorizontal: 10,
                        paddingVertical: 10,
                        borderWidth: 0,
                        borderColor: '#D9D9D9',
                    }}
                    dropDownContainerStyle={{
                        zIndex: 10000,
                    }}
                />

                <View>
                    {errors.country &&
                        <Text style={[appstyles.inputError]}>{errors.country}</Text>}
                </View>

            </View>

            {/*--------------- state input -----------------*/}
            <View style={[appstyles.relative, {marginTop: 40}]}>
                <Text style={[appstyles.inputLabel, appstyles.mediumText]}>State</Text>
                <DropDownPicker
                    open={openState}
                    value={stateValue}  // Correct the state value to reflect the selected state
                    items={selectState || []}  // Ensure this is an array of state options
                    setOpen={setOpenState}
                    setValue={handleStateChange}  // Update to call the handleStateChange
                    searchable={true}
                    placeholder="Select State"
                    searchPlaceholder="Search Your State"
                    onChangeValue={(val) => console.log('Selected value:', val)}
                    showTickIcon={false}
                    listMode="MODAL"
                    autoScroll={true}
                    zIndex={999}
                    placeholderStyle={{
                        color: colors.greyLighter,
                        ...appstyles.regularText,
                    }}
                    style={{
                        borderWidth: 1,
                        borderColor: '#D9D9D9',
                        paddingHorizontal: 20,
                        paddingVertical: 10,
                        height: 60,
                        borderRadius: 12,
                    }}
                    textStyle={{
                        ...appstyles.regularText,
                        fontSize: 14,
                        color: colors.secondary,
                    }}
                    searchContainerStyle={{
                        borderBottomColor: '#D9D9D9',
                        borderBottomWidth: 1,
                    }}
                    searchTextInputStyle={{
                        fontSize: 12,
                        color: colors.greyLighter,
                        paddingHorizontal: 10,
                        paddingVertical: 10,
                        borderWidth: 0,
                        borderColor: '#D9D9D9',
                    }}
                    dropDownContainerStyle={{
                        zIndex: 10000,
                    }}
                />
                <View>
                    {errors.state &&
                        <Text style={[appstyles.inputError]}>{errors.state}</Text>}
                </View>
            </View>

            <View style={[appstyles.inputFieldContainer, {marginTop: 30}]}>
                <Text style={[appstyles.inputLabel, appstyles.mediumText]}>City</Text>
                <TextInput placeholder="Enter City" placeholderTextColor={colors.greyLighter}
                           value={houseInputs.city}
                           onChangeText={(value) => setHouseInputs({...houseInputs, city: value})}
                           style={[appstyles.inputField, appstyles.regularText, {color: colors.secondary}]}

                           textContentType="addressCity"        // ✅ iOS autofill
                           autoComplete="address-level2"        // ✅ Android autofill
                           keyboardType="default"
                />
            </View>
            <View>
                {errors.city &&
                    <Text style={[appstyles.inputError]}>{errors.city}</Text>}
            </View>

            <View style={[appstyles.inputFieldContainer, {marginTop: 30}]}>
                <Text style={[appstyles.inputLabel, appstyles.mediumText]}>Zipcode</Text>
                <TextInput keyboardType="numeric" placeholder="Enter Zipcode" placeholderTextColor={colors.greyLighter}
                           value={houseInputs.zipCode}
                           onChangeText={(value) => setHouseInputs({...houseInputs, zipCode: value})}
                           style={[appstyles.inputField, appstyles.regularText, {color: colors.secondary}]}/>
            </View>
            <View>
                {errors.zipCode &&
                    <Text style={[appstyles.inputError]}>{errors.zipCode}</Text>}
            </View>

            <View style={[appstyles.inputFieldContainer, {marginTop: 30}]}>
                <Text style={[appstyles.inputLabel, appstyles.mediumText]}>Referral Account Email</Text>
                <TextInput placeholder="Enter Referral Account Email" placeholderTextColor={colors.greyLighter}
                           value={houseInputs.referralAccount}
                           onChangeText={(value) => setHouseInputs({...houseInputs, referralAccount: value})}
                           style={[appstyles.inputField, appstyles.regularText, {color: colors.secondary}]}

                           textContentType="emailAddress"       // ✅ Add this
                           autoComplete="email"                 // ✅ Add this
                           keyboardType="email-address"         // ✅ Add this
                           autoCapitalize="none"
                           autoCorrect={false}
                />
            </View>
        </View>
    );
}

function AdminDetails({
                          adminInputs,
                          setAdminInputs,
                          errors,
                          permissionChecked,
                          setPermissionChecked,
                          termConditionChecked,
                          setTermConditionChecked,
                      }) {

    const [passwordVisibilty, setPasswordVisibility] = useState({
        password: true,
        confirmPassword: true,
    });

    const CustomCheckbox = ({checked, onChange}) => (
        <TouchableOpacity
            onPress={onChange}
            style={{
                width: 24,
                height: 24,
                borderRadius: 4,
                borderWidth: 2,
                borderColor: '#E85F4C',
                alignItems: 'center',
                justifyContent: 'center',
            }}
        >
            {checked && (
                <Text style={{fontSize: 16, color: '#E85F4C'}}>✓</Text>
            )}
        </TouchableOpacity>
    );


    return (
        <View style={{marginBottom: 165}}>

            <View style={[appstyles.inputFieldContainer, {marginTop: 30}]}>
                <Text style={[appstyles.inputLabel, appstyles.mediumText]}>First Name</Text>
                <TextInput placeholder="Enter First Name" placeholderTextColor={colors.greyLighter}
                           value={adminInputs.firstName}
                           onChangeText={(value) => setAdminInputs({...adminInputs, firstName: value})}
                           style={[appstyles.inputField, appstyles.regularText, {color: colors.secondary}]}
                           textContentType="givenName" // iOS Autofill for First Name
                           autoComplete="given-name"  // Android Autofill for First Name
                           keyboardType="default"
                />
            </View>
            {errors.firstName && <View>
                <Text style={[appstyles.inputError]}>{errors.firstName}</Text>
            </View>
            }
            <View style={[appstyles.inputFieldContainer, {marginTop: 35}]}>
                <Text style={[appstyles.inputLabel, appstyles.mediumText]}>Last Name</Text>
                {/*<TextInput placeholder="Enter Last Name" placeholderTextColor={colors.greyLighter}*/}
                {/*           value={adminInputs.lastName}*/}
                {/*           onChangeText={(value) => setAdminInputs({...adminInputs, lastName: value})}*/}
                {/*           style={[appstyles.inputField, appstyles.regularText, {color: colors.secondary}]}*/}

                {/*           textContentType="familyName" // iOS Autofill for Last Name*/}
                {/*           autoComplete="family-name" // Android Autofill for Last Name*/}

                {/*/>*/}
                <TextInput
                    placeholder="Enter Last Name"
                    placeholderTextColor={colors.greyLighter}
                    value={adminInputs.lastName}
                    onChangeText={(value) => setAdminInputs({...adminInputs, lastName: value})}
                    style={[appstyles.inputField, appstyles.regularText, {color: colors.secondary}]}
                    textContentType="familyName" // ✅ correct for last name
                    autoComplete="family-name"   // ✅ correct for Android
                    keyboardType="default"
                />


            </View>
            {errors.lastName && <View>
                <Text style={[appstyles.inputError]}>{errors.lastName}</Text>
            </View>
            }

            <View style={[appstyles.inputFieldContainer, {marginTop: 35}]}>
                <Text style={[appstyles.inputLabel, appstyles.mediumText]}>Username</Text>
                {/*<TextInput placeholder="Enter Username" placeholderTextColor={colors.greyLighter}*/}
                {/*           value={adminInputs.username} // Set value to houseInputs.houseName*/}
                {/*           onChangeText={(value) => setAdminInputs({...adminInputs, username: value})}*/}
                {/*           style={[appstyles.inputField, appstyles.regularText, {color: colors.secondary}]}/>*/}
                <TextInput
                    placeholder="Enter Username"
                    placeholderTextColor={colors.greyLighter}
                    value={adminInputs.username}
                    onChangeText={(value) => setAdminInputs({...adminInputs, username: value})}
                    style={[appstyles.inputField, appstyles.regularText, {color: colors.secondary}]}
                    textContentType="username"
                    autoComplete="username"
                    autoCapitalize="none"
                    importantForAutofill="yes"
                    keyboardType="default"
                />

                <Image source={require('../../assets/media/icons/user.png')} style={[appstyles.inputIcon]}/>
            </View>

            {errors.username && <View>
                <Text style={[appstyles.inputError]}>{errors.username}</Text>
            </View>
            }

            <View style={[appstyles.inputFieldContainer, {marginTop: 35}]}>
                <Text style={[appstyles.inputLabel, appstyles.mediumText]}>Email</Text>
                <TextInput placeholder="Enter Email" placeholderTextColor={colors.greyLighter}
                           value={adminInputs.email}
                           onChangeText={(value) => setAdminInputs({...adminInputs, email: value})}
                           style={[appstyles.inputField, appstyles.regularText, {color: colors.secondary}]}
                           textContentType="emailAddress"
                           autoComplete="email"
                           keyboardType="email-address"
                />
                <Image source={require('../../assets/media/icons/message.png')} style={[appstyles.inputIcon]}/>
            </View>
            {errors.email && <View>
                <Text style={[appstyles.inputError]}>{errors.email}</Text>
            </View>
            }

            <View style={[appstyles.inputFieldContainer, {marginTop: 35}]}>
                <Text style={[appstyles.inputLabel, appstyles.mediumText]}>Create Password</Text>
                <TextInput placeholder="Enter Password" placeholderTextColor={colors.greyLighter}
                           value={adminInputs.createPassword}
                           onChangeText={(value) => setAdminInputs({...adminInputs, createPassword: value})}
                           secureTextEntry={passwordVisibilty.password}
                           style={[appstyles.inputField, appstyles.regularText, {color: colors.secondary}]}

                           textContentType="newPassword"       // ✅ Required for iOS
                           autoComplete="new-password"         // ✅ Required for Android
                           autoCapitalize="none"               // ✅ Prevents email-style suggestions
                           autoCorrect={false}                 // ✅ Prevents weird word suggestions
                           importantForAutofill="yes"
                />
                <TouchableOpacity
                    onPress={() => setPasswordVisibility(prevState => ({...prevState, password: !prevState.password}))}>
                    <Image source={require('../../assets/media/icons/eye.png')} style={[appstyles.inputIcon]}/>
                </TouchableOpacity>
            </View>
            {errors.createPassword && <View>
                <Text style={[appstyles.inputError]}>{errors.createPassword}</Text>
            </View>
            }
            <View style={[appstyles.inputFieldContainer, {marginTop: 35}]}>
                <Text style={[appstyles.inputLabel, appstyles.mediumText]}>Confirm Password</Text>
                <TextInput placeholder="Enter Confirm Password" placeholderTextColor={colors.greyLighter}
                           value={adminInputs.confirmPassword}
                           onChangeText={(value) => setAdminInputs({...adminInputs, confirmPassword: value})}
                           secureTextEntry={passwordVisibilty.confirmPassword}
                           style={[appstyles.inputField, appstyles.regularText, {color: colors.secondary}]}

                           textContentType="newPassword"
                           autoComplete="new-password"
                           autoCapitalize="none"
                           autoCorrect={false}
                           importantForAutofill="yes"
                />
                <TouchableOpacity onPress={() => setPasswordVisibility(prevState => ({
                    ...prevState,
                    confirmPassword: !prevState.confirmPassword,
                }))}>
                    <Image source={require('../../assets/media/icons/eye.png')} style={[appstyles.inputIcon]}/>
                </TouchableOpacity>
            </View>
            {errors.confirmPassword && <View>
                <Text style={[appstyles.inputError]}>{errors.confirmPassword}</Text>
            </View>
            }


            {/*<View style={{marginTop: 10}}>*/}
            {/*    <CheckBox*/}
            {/*        isChecked={permissionChecked}*/}
            {/*        onClick={() => setPermissionChecked(!permissionChecked)}*/}
            {/*        rightText="Allow Administrator to have Scheduler Permissions."*/}
            {/*        style={{marginVertical: 5}}*/}
            {/*        rightTextStyle={{*/}
            {/*            ...appstyles.regularText,*/}
            {/*            color: colors.greyLight,*/}
            {/*            fontSize: 12,*/}
            {/*            marginBottom: -3,*/}
            {/*        }}*/}
            {/*    />*/}
            {/*</View>*/}

            <View style={{flexDirection: 'row', alignItems: 'center', marginTop: 10}}>
                <CustomCheckbox
                    checked={permissionChecked}
                    onChange={() => setPermissionChecked(!permissionChecked)}
                />
                <Text style={{
                    marginLeft: 10,
                    fontSize: 13,
                    color: colors.greyLight,
                    ...appstyles.regularText,
                }}>
                    Allow Administrator to have Scheduler Permissions.
                </Text>
            </View>


            <View style={{marginTop: 12}}>
                <View style={[appstyles.dFlexROW, appstyles.alignItemsCenter]}>
                    <View style={{marginTop: 10}}>
                        {/*<CheckBox*/}
                        {/*    isChecked={termConditionChecked}*/}
                        {/*    onClick={() => setTermConditionChecked(!termConditionChecked)}*/}
                        {/*    style={{marginRight: 5}}*/}
                        {/*    rightTextStyle={{*/}
                        {/*        ...appstyles.regularText,*/}
                        {/*        color: colors.greyLight,*/}
                        {/*        fontSize: 12.9,*/}
                        {/*        marginBottom: -3,*/}

                        {/*    }}*/}
                        {/*    // checkBoxColor={errors.terms ? '#FF0000' : '#E85F4C'}*/}
                        {/*/>*/}

                        <CustomCheckbox
                            checked={termConditionChecked}
                            onChange={() => setTermConditionChecked(!termConditionChecked)}
                        />
                    </View>
                    <Text style={[appstyles.regularText, appstyles.fs14, {
                        color: colors.greyLight,
                        marginBottom: -8,
                        marginLeft: 8,
                    }]}>
                        I accept
                    </Text>

                    <TouchableOpacity>
                        <Text style={[appstyles.semiBoldText, appstyles.fs14, {
                            color: colors.primary,
                            textDecorationLine: 'underline',
                            marginBottom: -8,
                        }]}> Terms
                            and
                            Conditions</Text>
                    </TouchableOpacity>

                </View>

                {errors.terms &&
                    <View style={{marginTop: 2}}>
                        <Text style={[appstyles.inputError]}>Terms and conditions must be accepted</Text>
                    </View>
                }
            </View>
        </View>
    );
}


const styles = StyleSheet.create({
    createAccountFix: {
        position: 'absolute',
        left: 0,
        bottom: 0,
        width: '100%',
        marginHorizontal: 20,
        paddingBottom: 15,
        backgroundColor: colors.white,
        zIndex: 1000,
    },
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        marginLeft: 3,
    },
    checkbox: {
        width: 18,
        height: 18,
        borderWidth: 2,
        borderColor: '#717171',
        borderRadius: 2,
        marginRight: 10,
    },
    checked: {
        backgroundColor: '#717171',
    },
    checkmark: {
        color: '#FFF',
        fontSize: 14,
        marginTop: -3,
        paddingLeft: 1,
    },
});

export default CreateAccount;
