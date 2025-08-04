import React, {useContext, useState} from 'react';
import {Linking, Modal, Platform, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import DropDownPicker from 'react-native-dropdown-picker';
import {BASE_URL} from '../../../Config';
import {colors} from '../../../styles/Colors';
import appStyles from '../../../styles/StyleSheet';
import buttonStyles from '../../../styles/ButtonStyles';
import {AuthContext} from '../../../context/AuthContext';

function SearchHouse({handleSwitch, navigation}) {
    const {setSelectedHouse, lastLoginHouse} = useContext(AuthContext);
    const [open, setOpen] = useState(false);
    const [value, setValue] = useState(null);
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});
    const [showModal, setShowModal] = useState(false);

    const fetchHouses = async (query) => {
        if (!query || query.trim().length === 0) {
            setItems([]);
            return;
        }

        try {
            setLoading(true);
            const response = await fetch(`${BASE_URL}/api/house-list?q=${query}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                },
            });

            if (response.ok) {
                const data = await response.json();
                const houseItems = data?.results?.map((house) => ({
                    label: house.text,
                    value: house.id,
                    fullData: house,
                })) || [];
                setItems(houseItems);
            } else {
                console.error('Failed to fetch houses:', await response.text());
            }
        } catch (error) {
            console.error('Error fetching houses:', error.message);
        } finally {
            setLoading(false);
        }
    };

    const validateDetails = () => {
        const newErrors = {};

        if (!value) {
            newErrors.value = 'Please select a house.';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSelectHouse = (val) => {
        const selectedHouse = items.find((item) => item.value === val)?.fullData;
        if (selectedHouse) {
            setValue(val);
            setSelectedHouse(selectedHouse.id);
            setTimeout(() => {
                handleSwitch('LoginAccount');
            }, 300);
        }
    };

    const handleSelectAction = () => {
        if (!validateDetails()) {
            return;
        }
        if (value) {
            handleSwitch('LoginAccount');
        }
    };

    const handleLastLoginHouse = () => {
        if (lastLoginHouse) {
            setSelectedHouse(lastLoginHouse.house.HouseID);
            if (lastLoginHouse.role === 'Guest') {
                handleSwitch('guest');
            } else {
                handleSwitch('administrator');
            }
        }
    };


    return (
        <>
            {/* Heading */}
            <Text style={[appStyles.semiBoldText, appStyles.textCenter, appStyles.fs28, {
                color: colors.secondary,
                marginBottom: Platform.OS === 'ios' ? 10 : 0,
            }]}>
                Search <Text style={{color: colors.primary}}>House</Text>
            </Text>

            {/* Sub-heading */}
            <View style={{paddingHorizontal: 20, gap: Platform.OS === 'ios' ? 5 : 0}}>
                <Text style={[appStyles.fs15, appStyles.regularText, appStyles.textCenter, {
                    color: colors.greyLight,
                    lineHeight: 25,
                }]}>
                    Search your house here to have beautiful vacations with your family.
                </Text>
            </View>

            {/* Dropdown picker for house search */}
            <View style={[appStyles.relative, {marginTop: 30}]}>
                <Text style={[styles.selectInput, appStyles.mediumText]}>Search & Select Your House</Text>

                <DropDownPicker
                    open={open}
                    value={value}
                    items={items}
                    setOpen={setOpen}
                    onChangeSearchText={fetchHouses} // Fetch data dynamically
                    placeholder="Search & Select Your House"
                    searchPlaceholder="Search your house"
                    loading={loading}
                    listMode="SCROLLVIEW"
                    searchable={true}
                    setValue={setValue}
                    setItems={setItems}
                    onSelectItem={(item) => handleSelectHouse(item.value)}
                    style={{
                        borderWidth: 1,
                        borderColor: '#D9D9D9',
                        borderRadius: 5,
                    }}
                    placeholderStyle={{
                        color: colors.greyLighter,
                        ...appStyles.regularText,
                    }}
                    textStyle={{
                        fontSize: 14,
                        color: colors.secondary,
                    }}
                    searchContainerStyle={{
                        borderBottomColor: '#D9D9D9',
                        borderBottomWidth: 1,
                    }}
                    dropDownContainerStyle={{
                        borderColor: '#D9D9D9',
                    }}
                    searchTextInputStyle={{
                        height: 45, // Adjust input height
                        paddingHorizontal: 10, // Adjust horizontal padding
                        borderRadius: 10, // Radius for the search input box
                        borderWidth: 1, // Add border for the input box
                        borderColor: 'rgba(51,51,51,0.33)', // Color for the border
                        backgroundColor: '#FFFFFF', // Background color for input
                        color: '#333333', // Text color inside the input box
                        fontSize: 13, // Font size of the input text
                    }}
                />

                <View>
                    {errors.value && <Text style={appStyles.inputError}>{errors.value}</Text>}
                </View>
            </View>


            {/* Button to navigate after selection */}
            <TouchableOpacity
                style={[buttonStyles.secondaryBtn, {marginTop: 40}]}
                onPress={handleSelectAction}

                // onPress={() => handleSwitch('LoginAccount')}
            >
                <Text style={[appStyles.textCenter, appStyles.semiBoldText, appStyles.fs16, {color: colors.white}]}>
                    Go To House
                </Text>
            </TouchableOpacity>

            {/* Signup prompt */}
            <View style={{marginTop: 15}}>
                <TouchableOpacity
                    onPress={() => navigation.navigate('CreateAccount')}
                >
                    <Text
                        style={[
                            appStyles.regularText,
                            appStyles.textCenter,
                            appStyles.fs16,
                            {color: colors.greyLight},
                        ]}
                    >
                        Don't have an account?{' '}
                        <Text style={[appStyles.semiBoldText, appStyles.fs16, {
                            color: colors.primary,
                            textDecorationLine: 'underline',
                        }]}>
                            Create Account
                        </Text>
                    </Text>
                </TouchableOpacity>

            </View>

            {lastLoginHouse && (
                <TouchableOpacity
                    style={[appStyles.dFlexROW, appStyles.alignItemsCenter, appStyles.JustifyContentCenter, {marginTop: 20}]}
                    onPress={handleLastLoginHouse}
                >
                    {
                        lastLoginHouse?.house && (
                            <>
                                <Text
                                    style={[appStyles.regularText, appStyles.textCenter, appStyles.fs15, {
                                        color: colors.primary,
                                        textDecorationLine: 'underline',
                                        fontWeight: '700',
                                    }]}
                                >
                                    Log into
                                </Text>
                                <Text style={{color: colors.grey}}>
                                    <Text style={{fontWeight: '700'}}> {lastLoginHouse.house?.HouseName ?? ''} </Text>
                                    <Text> as </Text>
                                    <Text style={{fontWeight: '700'}}>{lastLoginHouse?.role ?? ''}</Text>
                                </Text>
                            </>
                        )
                    }

                </TouchableOpacity>
            )}


            <Modal
                animationType="fade"
                transparent={true}
                visible={showModal}
                onRequestClose={() => setShowModal(false)}
            >
                <View style={{
                    flex: 1,
                    backgroundColor: 'rgba(0, 0, 0, 0.5)',
                    justifyContent: 'center',
                    alignItems: 'center',
                    padding: 20,
                }}>
                    <View style={{
                        backgroundColor: 'white',
                        borderRadius: 10,
                        padding: 25,
                        width: '100%',
                        maxWidth: 350,
                        alignItems: 'center',
                    }}>
                        <Text style={[appStyles.boldText, appStyles.fs18, {
                            marginBottom: 15,
                            textAlign: 'center',
                            color: colors.darkGray,
                        }]}>
                            Create an Account
                        </Text>
                        <Text style={[appStyles.regularText, appStyles.fs14, {
                            textAlign: 'center',
                            marginBottom: 20,
                            color: colors.grey,
                        }]}>
                            To register a new account, click the <Text style={{color:colors.primary,fontWeight: 500}}>Register</Text> button below. Once registered, return to the app to log in.
                        </Text>

                        <View style={{flexDirection: 'row', justifyContent: 'space-between', width: '100%', marginBottom: 15}}>
                            <TouchableOpacity
                                style={[styles.modalButton, {backgroundColor: colors.primary, marginRight: 10}]}
                                onPress={() => {
                                    Linking.openURL(`${BASE_URL}/register`);
                                    setShowModal(false);
                                }}
                            >
                                <Text style={[appStyles.textCenter, appStyles.fs16, {color: colors.white}]}>
                                    Register
                                </Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[styles.modalButton, {backgroundColor: '#e0e0e0'}]}
                                onPress={() => setShowModal(false)}
                            >
                                <Text style={[appStyles.textCenter, appStyles.fs16, {color: colors.secondary}]}>
                                    Cancel
                                </Text>
                            </TouchableOpacity>
                        </View>

                    </View>
                </View>
            </Modal>


        </>
    );
}

const styles = StyleSheet.create({
    selectInput: {
        position: 'absolute',
        top: -10,
        left: 10,
        paddingHorizontal: 5,
        backgroundColor: colors.white,
        color: colors.grey,
        fontSize: 12,
        zIndex: 5001,
    },
    modalButton: {
        flex: 1,
        paddingVertical: 12,
        borderRadius: 8,
        alignItems: 'center',
    }

});

export default SearchHouse;
