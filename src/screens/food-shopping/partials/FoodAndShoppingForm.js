import React, {useContext, useEffect, useState} from 'react';
import {Image, StyleSheet, Text, TextInput, TouchableOpacity, View} from 'react-native';
import ButtonStyles from '../../../styles/ButtonStyles';
import {colors} from '../../../styles/Colors';
import {launchImageLibrary} from 'react-native-image-picker';
import DeleteModal from '../../../components/modal/DeleteModal';
import {useRoute} from '@react-navigation/native';
import appStyles from '../../../styles/StyleSheet';
import DatePicker from 'react-native-date-picker';
import {AuthContext} from '../../../context/AuthContext';
import {performAddOrUpdateRequest, performDeleteRequest} from '../../../api/services/AppService';
import NavigationService from '../../../navigation/NavigationService';
import {formatDateWithYear} from '../../utils/dateUtils';
import {BASE_URL} from '../../../Config';
import {useToast} from 'react-native-toast-notifications';

function FoodAndShoppingForm({add, edit}) {
    const {userInfo, setErrorMessage} = useContext(AuthContext);
    const route = useRoute();
    const toast = useToast();

    const {isActive, item} = route.params;
    const [image, setImage] = useState(null);
    const [imageExtension, setImageExtension] = useState(null);
    const [editImage, setEditImage] = useState(null);
    const [name, setName] = useState('');
    const [location, setLocation] = useState('');
    const [loading, setLoading] = useState(false);
    const [date, setDate] = useState(null);
    const [openDate, setOpenDate] = useState(false);

    const [errors, setErrors] = useState({});
    const [showDeleteModal, setShowDeleteModal] = useState(false);


    const pickImage = async () => {
        try {
            const options = {
                mediaType: 'photo', // Select only photos
                maxWidth: 1920, // Higher resolution
                maxHeight: 1080, // Higher resolution
                quality: 1.0, // Maximum quality (1.0 = 100%)
                includeBase64: false,
                saveToPhotos: false,
            };

            launchImageLibrary(options, (response) => {
                if (response.didCancel) {
                    console.log('User cancelled image picker');
                } else if (response.errorMessage) {
                    console.log('ImagePicker Error: ', response.errorMessage);
                } else if (response.assets && response.assets.length > 0) {
                    const selectedImage = response.assets[0];

                    // Extract the file extension safely
                    const fileExtension = selectedImage.fileName
                        ? selectedImage.fileName.split('.').pop().toLowerCase()
                        : 'jpg'; // Default to JPG if no extension found

                    // Set the image and file extension
                    setImage(selectedImage.uri);
                    setImageExtension(fileExtension);
                    setErrors(prev => ({ ...prev, image: null }));

                    console.log('Selected Image:', selectedImage);
                } else {
                    console.log('Unknown response from image picker:', response);
                }
            });
        } catch (error) {
            console.log('Image selection error:', error);
        }
    };
    const handleClearImage = () => {
        setImage(null);
        setImageExtension(null);
        setEditImage(null);
    };

    const validateFormData = () => {
        const newErrors = {};

        if (!name.trim()) {
            newErrors.name = 'Name is required';
        }

        if (!location.trim()) {
            newErrors.location = 'Location is required';
        }

        if (!date && isActive === 'food') {
            newErrors.date = 'Date is required';
        }

        // if (add && !image) {
        //     newErrors.image = 'Image is required';
        // }

        console.log(newErrors);
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };


    const handleAddEditLocalGuide = async () => {
        if (!validateFormData()) {

            return;
        }

        const convertDate = formatDateWithYear(date);

        const formData = new FormData();
        formData.append('name', name);
        formData.append('location', location);

        if (isActive === 'food') {
            formData.append('expiration_date', convertDate);
        }

        if (edit) {
            formData.append('id', item.id);
        }

        if (image) {
            formData.append('file', {
                uri: image,
                type: `image/${imageExtension}`,
                name: `photo.${imageExtension}`,
            });
        }

        const url = isActive === 'food' ? 'guest/food-items/create-food' : 'guest/food-items/create-shopping';
        console.log(isActive);
        console.log(url);
        try {
            setLoading(true);
            const response = await performAddOrUpdateRequest({
                url: url,
                formData,
                token: userInfo.token,
            });

            console.log(response);

            if (response?.success) {
                setName('');
                setLocation('');
                if (isActive === 'food') {
                    setDate(null);
                }
                setImage(null);
                setImageExtension(null);

                setLoading(false);

                toast.show(response?.message, {
                    type: 'success',
                });

                setTimeout(() => {
                    NavigationService.navigate('FoodShopping');
                }, 1000);

                // console.log(add ? 'Item added successfully.' : 'Item updated successfully.');
            } else {
                setLoading(false);
                // console.log('An error occurred while processing the item.');
                toast.show('An error occurred while processing the item.', {
                    type: 'danger',
                });
            }
        } catch (error) {
            setLoading(false);
            console.error(error.message);

            const errorMessage =
                error.response?.data?.data?.image?.[0] ||
                error.response?.data?.data?.Subject?.[0] ||
                error.response?.data?.message ||
                error.message ||
                'An unexpected error occurred.';

            setErrorMessage(errorMessage);
        }
    };

    useEffect(() => {
        if (edit) {
            const upDateObject = new Date(item.expiration_date);
            setName(item.name);
            setLocation(item.location);
            setEditImage(item.image);
            if (isActive === 'food') {
                setDate(upDateObject);
            }
        }
    }, [edit]);

    const formatDate = (selectedDate) => {
        if (!selectedDate) {
            return 'mm/dd/yyyy';
        }
        const day = selectedDate.getDate().toString().padStart(2, '0');
        const month = (selectedDate.getMonth() + 1).toString().padStart(2, '0');
        const year = selectedDate.getFullYear();
        return `${month}/${day}/${year}`;
    };


    const handleDelete = async () => {
        try {
            const response = await performDeleteRequest({
                url: isActive === 'food' ? 'guest/food-items/delete-food' : 'guest/food-items/delete-shopping',
                id: item.id,
                token: userInfo.token,
            });

            if (response?.success) {
                console.log('Item deleted successfully...');
                setShowDeleteModal(false);

                toast.show(response?.message, {
                    type: 'success',
                });

                setTimeout(() => {
                    NavigationService.navigate('FoodShopping');
                }, 1000);

            } else {
                console.log('Failed to delete item');
                toast.show('Failed to delete item.', {
                    type: 'danger',
                });
            }
        } catch (error) {
            console.error('Error while deleting item:', error.message);
            toast.show(error?.message, {
                type: 'danger',
            });
        }
    };

    return (
        <>
            <View style={[appStyles.flex1, appStyles.JustifyContentBetween]}>
                <View style={{gap: 30}}>
                    {image || editImage ? (
                        <TouchableOpacity onPress={pickImage}>
                            <View style={[appStyles.relative, {width: '100%', height: 250}]}>
                                <Image
                                    source={{uri: image ? image : `${BASE_URL}/storage/${editImage}`}}
                                    style={{width: '100%', height: '100%', borderRadius: 15}} resizeMode={'cover'}/>
                                {add && (
                                    <TouchableOpacity style={styles.clearImageIcon} onPress={handleClearImage}>
                                        <Image source={require('../../../assets/media/icons/clear-circle.png')}
                                               style={{width: 22, height: 22}} resizeMode={'contain'}/>
                                    </TouchableOpacity>
                                )}
                            </View>
                        </TouchableOpacity>
                    ) : (
                        <View>
                            <TouchableOpacity onPress={() => pickImage()} style={[styles.ImageContainer]}>
                                <View style={[ButtonStyles.secondaryBtn]}>
                                    <Text style={[appStyles.semiBoldText, appStyles.fs12, appStyles.textCenter, {
                                        color: colors.white,
                                        paddingHorizontal: 15,
                                    }]}>Upload Image</Text>
                                </View>
                                <Image source={require('../../../assets/media/images/border-frame.png')}
                                       style={[styles.borderFrame, {width: '100%', height: '100%'}]}
                                       resizeMode={'contain'}/>
                            </TouchableOpacity>
                            <View>
                                {errors.image && <Text style={appStyles.inputError}>{errors.image}</Text>}
                            </View>
                        </View>
                    )}

                    <View>
                        <View style={[appStyles.inputFieldContainer]}>
                            <Text style={[appStyles.inputLabel, appStyles.mediumText, {zIndex: 4000}]}>Name</Text>
                            <TextInput
                                placeholder={isActive === 'food' ? 'Enter Food Item Name' : 'Enter Shopping Item Name'}
                                placeholderTextColor={colors.greyLighter}
                                value={name}
                                onChangeText={setName}
                                style={[appStyles.inputField, appStyles.regularText, {color: colors.black}]}/>
                        </View>
                        <View>
                            {errors.name && <Text style={appStyles.inputError}>{errors.name}</Text>}
                        </View>
                    </View>

                    <View>
                        <View style={[appStyles.inputFieldContainer]}>
                            <Text style={[appStyles.inputLabel, appStyles.mediumText, {zIndex: 4000}]}>Location</Text>
                            <TextInput placeholder="Enter Location" placeholderTextColor={colors.greyLighter}
                                       value={location}
                                       onChangeText={setLocation}
                                       style={[appStyles.inputField, appStyles.regularText, {color: colors.black}]}/>
                        </View>
                        <View>
                            {errors.location && <Text style={appStyles.inputError}>{errors.location}</Text>}
                        </View>
                    </View>
                    {
                        isActive === 'food' && (
                            <View>
                                <View style={[appStyles.inputFieldContainer]}>
                                    <Text style={[appStyles.inputLabel, appStyles.mediumText]}>Expire Date</Text>
                                    <TouchableOpacity onPress={() => setOpenDate(true)}
                                                      style={[appStyles.dFlexROW, appStyles.JustifyContentBetween, appStyles.alignItemsCenter]}>
                                        <Text style={[appStyles.regularText, appStyles.flex1, {
                                            color: date ? colors.secondary : colors.greyLighter,
                                            paddingVertical: 10,
                                        }]}>
                                            {
                                                formatDate(date)
                                            }
                                        </Text>
                                        <Image source={require('../../../assets/media/icons/date-picker-calendar.png')}
                                               style={{width: 20, height: 20}} resizeMode={'cover'}/>
                                    </TouchableOpacity>
                                    <DatePicker
                                        modal
                                        mode="date"
                                        open={openDate}
                                        date={date || new Date()} // Default to current date when opening
                                        onConfirm={(selectedDate) => {
                                            setOpenDate(false);
                                            setDate(selectedDate); // Update the selected date
                                        }}
                                        onCancel={() => setOpenDate(false)}
                                    />
                                </View>

                                <View>
                                    {errors.date && <Text style={appStyles.inputError}>{errors.date}</Text>}
                                </View>
                            </View>
                        )
                    }

                    {/*<View>*/}
                    {/*    <View style={[appStyles.inputFieldContainer]}>*/}
                    {/*        <Text*/}
                    {/*            style={[appStyles.inputLabel, appStyles.mediumText, {zIndex: 4000}]}>Description</Text>*/}
                    {/*        <TextInput placeholder="Enter Description" placeholderTextColor={colors.greyLighter}*/}
                    {/*                   multiline={true} numberOfLines={15}*/}
                    {/*                   value={description}*/}
                    {/*                   onChangeText={setDescription}*/}
                    {/*                   style={[appStyles.inputField, appStyles.regularText, {*/}
                    {/*                       color: colors.black,*/}
                    {/*                       height: 150,*/}
                    {/*                       textAlignVertical: 'top',*/}
                    {/*                       paddingTop: 8,*/}
                    {/*                   }]}/>*/}
                    {/*    </View>*/}
                    {/*    <View>*/}
                    {/*        {errors.description && <Text style={appStyles.inputError}>{errors.description}</Text>}*/}
                    {/*    </View>*/}
                    {/*</View>*/}
                </View>

                <View>
                    <TouchableOpacity onPress={handleAddEditLocalGuide}
                                      style={[ButtonStyles.secondaryBtn, {marginTop: 60}]}>
                        <Text
                            style={[appStyles.semiBoldText, appStyles.textCenter, appStyles.fs16, appStyles.capitalize, {color: colors.white}]}>
                            {
                                add ?
                                    loading ? `Adding ${isActive} Item...` : `Add ${isActive} Item`
                                    :
                                    loading ? `Updating ${isActive} Item...` : `Update ${isActive} Item`
                            }
                        </Text>
                    </TouchableOpacity>
                    {edit && (
                        <>
                            <TouchableOpacity onPress={() => setShowDeleteModal(true)}
                                              style={[ButtonStyles.primaryOutlineBtn, {
                                                  marginTop: 10,
                                                  marginBottom: 15,
                                              }]}>
                                <Text
                                    style={[appStyles.semiBoldText, appStyles.textCenter, appStyles.fs16, {color: colors.secondary}]}>Delete</Text>
                            </TouchableOpacity>
                        </>
                    )}
                </View>
            </View>
            {showDeleteModal && (
                <DeleteModal
                    onPress={handleDelete}
                    showDeleteModal={showDeleteModal}
                    setShowDeleteModal={setShowDeleteModal}
                />
            )}
        </>
    );
}

const styles = StyleSheet.create({
    ImageContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        height: 100,
        borderColor: colors.primary,
        position: 'relative',
        zIndex: 1,
    },
    borderFrame: {
        position: 'absolute',
        top: 0,
        left: 0,
        zIndex: -1,
    },
    clearImageIcon: {
        position: 'absolute',
        top: -8,
        right: -8,
        zIndex: 1,
    },
});

export default FoodAndShoppingForm;
