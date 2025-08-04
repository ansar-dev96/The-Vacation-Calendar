import React, {useContext, useEffect, useState} from 'react';
import {Image, StyleSheet, Text, TextInput, TouchableOpacity, View} from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';

import ButtonStyles from '../../../styles/ButtonStyles';
import {colors} from '../../../styles/Colors';
import appStyles from '../../../styles/StyleSheet';
import DeleteModal from '../../../components/modal/DeleteModal';
import DropDownPicker from 'react-native-dropdown-picker';
import {AuthContext} from '../../../context/AuthContext';
import {useLocalGuideStore} from '../../../store/LocalGuideStore';
import NavigationService from '../../../navigation/NavigationService';
import {performAddOrUpdateRequest, performDeleteRequest} from '../../../api/services/AppService';
import {BASE_URL, GOOGLE_MAPS_API_KEY} from '../../../Config';
import {useToast} from 'react-native-toast-notifications';
import {GooglePlacesAutocomplete} from 'react-native-google-places-autocomplete';

function LocalGuideForm({addLocalGuide, editLocalGuide, localGuide}) {
    const {userInfo, setErrorMessage} = useContext(AuthContext);
    const {localGuideCategories} = useLocalGuideStore();
    const toast = useToast();

    const [image, setImage] = useState(null);
    const [imageExtension, setImageExtension] = useState(null);
    const [editImage, setEditImage] = useState(null);
    const [title, setTitle] = useState('');
    const [address, setAddress] = useState('');
    const [hours, setHours] = useState('');
    const [description, setDescription] = useState('');
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});

    const [localGuideCategoryValue, setLocalGuideCategoryValue] = useState(null);
    const [openLocalGuideCategory, setOpenLocalGuideCategory] = useState(false);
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

        if (!title.trim()) {
            newErrors.title = 'Title is required';
        }

        if (!localGuideCategoryValue) {
            newErrors.category = 'Category is required';
        }

        if (!address.trim()) {
            newErrors.address = 'Address is required';
        }

        if (!description.trim()) {
            newErrors.description = 'Description is required';
        }

        // if (addLocalGuide && !image) {
        //     newErrors.image = 'Image is required';
        // }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleAddEditLocalGuide = async () => {
        if (!validateFormData()) {
            return;
        }

        const formData = new FormData();
        formData.append('title', title);
        formData.append('description', description);
        formData.append('address', address);
        formData.append('datetime', hours);
        formData.append('category_id', localGuideCategoryValue);

        if (editLocalGuide) {
            formData.append('id', localGuide.id);
        }

        if (!image) {
            formData.append('file', null);
        }else{
            formData.append('file', {
                uri: image,
                type: `image/${imageExtension}`,
                name: `photo.${imageExtension}`,
            });
        }

        try {
            setLoading(true);
            const response = await performAddOrUpdateRequest({
                url: 'guest/local-guide/create',
                formData,
                token: userInfo.token,
            });

            console.log(response);
            if (response?.success) {
                setTitle('');
                setAddress('');
                setHours(null);
                setDescription('');
                setLocalGuideCategoryValue(null);
                setImage(null);
                setImageExtension(null);

                setLoading(false);

                toast.show(response?.message, {
                    type: 'success',
                });

                setTimeout(() => {
                    NavigationService.navigate('LocalGuide');
                }, 1000);

                // console.log(addLocalGuide ? 'Local Guide added successfully.' : 'Local Guide updated successfully.');
            } else {
                setLoading(false);
                // console.log('An error occurred while processing the Local Guide.');
                toast.show('An error occurred while processing the Local Guide.', {
                    type: 'danger',
                });
            }
        } catch (error) {
            setLoading(false);
            console.error(error.message);

            const errorMessage =
                error.response?.data?.data?.image?.[0] ||
                error.response?.data?.data?.Subject?.[0] ||
                error.response?.data?.data?.title ||
                error.response?.data?.message ||
                error.message ||
                'An unexpected error occurred.';

            setErrorMessage(errorMessage);
        }
    };

    useEffect(() => {
        if (editLocalGuide && localGuide) {
            setLocalGuideCategoryValue(localGuide.category_id || null);
            setTitle(localGuide.title);
            setAddress(localGuide.address);
            setHours(localGuide.datetime);
            setDescription(localGuide.description);
            setEditImage(localGuide.image);
        }
    }, [editLocalGuide, localGuide]);

    const localGuideCategory = localGuideCategories.map(category => ({
        label: category.name,
        value: category.id,
    }));

    const handleDeleteLocalGuide = async () => {
        try {
            const response = await performDeleteRequest({
                url: 'guest/local-guide/delete',
                id: localGuide.id,
                token: userInfo.token,
            });

            if (response?.success) {
                console.log('Local Guide deleted successfully');
                setShowDeleteModal(false);
                toast.show(response?.message, {
                    type: 'success',
                });
                setTimeout(() => {
                    NavigationService.navigate('LocalGuide');
                }, 1000);

            } else {
                console.log('Failed to delete blog');
                toast.show('Failed to delete', {
                    type: 'danger',
                });
            }
        } catch (error) {
            console.error('Error while deleting blog:', error.message);
            toast.show(error?.message, {
                type: 'danger',
            });
        }
    };

    // console.log('address: -----> ', address);

    return (
        <>
            <View style={[appStyles.flex1, appStyles.JustifyContentBetween]}>
                <View style={{gap: 35}}>
                    <View>
                        {image || editImage ? (
                            <TouchableOpacity onPress={pickImage}>
                                <View style={[appStyles.relative, {width: '100%', height: 250}]}>
                                    <Image
                                        source={{uri: image ? image : `${BASE_URL}/storage/${editImage}`}}
                                        style={{width: '100%', height: '100%', borderRadius: 15}} resizeMode={'cover'}/>
                                    <TouchableOpacity style={styles.clearImageIcon} onPress={handleClearImage}>
                                        <Image source={require('../../../assets/media/icons/clear-circle.png')}
                                               style={{width: 22, height: 22}} resizeMode={'contain'}/>
                                    </TouchableOpacity>
                                </View>
                            </TouchableOpacity>
                        ) : (
                            <TouchableOpacity onPress={() => pickImage()} style={[styles.ImageContainer]}>
                                <View style={[ButtonStyles.secondaryBtn]}>
                                    <Text style={[appStyles.semiBoldText, appStyles.fs12, appStyles.textCenter, {
                                        color: colors.white,
                                        paddingHorizontal: 15,
                                    }]}>Upload Images</Text>
                                </View>
                                <Image source={require('../../../assets/media/images/border-frame.png')}
                                       style={[styles.borderFrame, {width: '100%', height: '100%'}]}
                                       resizeMode={'contain'}/>
                            </TouchableOpacity>
                        )}
                        <View>
                            {errors.image && <Text style={appStyles.inputError}>{errors.image}</Text>}
                        </View>
                    </View>

                    <View style={[appStyles.relative]}>
                        <Text style={[appStyles.inputLabel, appStyles.mediumText]}>Category</Text>
                        <DropDownPicker
                            open={openLocalGuideCategory}
                            value={localGuideCategoryValue}
                            items={localGuideCategory}
                            setOpen={setOpenLocalGuideCategory}
                            setValue={setLocalGuideCategoryValue}
                            searchable={true}
                            placeholder="Select Category"
                            searchPlaceholder="Search Category"
                            onChangeValue={(val) => console.log('Selected Blog Category value:', val)}
                            listMode="SCROLLVIEW"
                            multiple={false}
                            mode="BADGE"
                            listParentLabelStyle={{
                                ...appStyles.regularText,
                            }}
                            badgeColors={colors.white}
                            badgeStyle={{
                                paddingHorizontal: 10,
                                paddingVertical: 5,
                                borderWidth: 1,
                                borderColor: colors.primary,
                                borderRadius: 5,
                            }}
                            badgeTextStyle={{
                                ...appStyles.regularText,
                                ...appStyles.fs12,
                                color: colors.primary,
                            }}
                            badgeSeparatorStyle={{
                                width: 12,
                            }}
                            badgeDotStyle={{
                                borderWidth: 1,
                                backgroundColor: colors.white,
                                borderColor: colors.primary,
                                position: 'absolute',
                                top: -4,
                                right: -13,
                            }}
                            badgeDotColors={colors.primary}
                            placeholderStyle={{
                                color: colors.greyLighter,
                                ...appStyles.regularText,
                            }}
                            zIndex={5000}
                            style={{
                                borderWidth: 1,
                                borderColor: '#D9D9D9',
                                paddingHorizontal: 20,
                                paddingVertical: 10,
                                height: 60,
                                borderRadius: 12,
                            }}
                            textStyle={{
                                ...appStyles.regularText,
                                fontSize: 15,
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
                                height: 45,
                                paddingHorizontal: 10,
                                borderRadius: 10,
                                borderWidth: 1,
                                borderColor: 'rgba(51,51,51,0.33)',
                                backgroundColor: '#FFFFFF',
                                color: '#333333',
                                fontSize: 13,
                            }}
                        />
                        <View>
                            {errors.category && <Text style={appStyles.inputError}>{errors.category}</Text>}
                        </View>
                    </View>

                    <View>
                        <View style={[appStyles.inputFieldContainer]}>
                            <Text style={[appStyles.inputLabel, appStyles.mediumText, {zIndex: 4000}]}>Title</Text>
                            <TextInput placeholder="Enter Title" placeholderTextColor={colors.greyLighter}
                                       value={title}
                                       onChangeText={setTitle}
                                       style={[appStyles.inputField, appStyles.regularText, {color: colors.black}]}/>
                        </View>
                        <View>
                            {errors.title && <Text style={appStyles.inputError}>{errors.title}</Text>}
                        </View>
                    </View>

                    <View>
                        <View style={[appStyles.inputFieldContainer, {padding: 0}]}>
                            <Text style={[appStyles.inputLabel, appStyles.mediumText, {zIndex: 4000}]}>Address</Text>
                            <GooglePlacesAutocomplete
                                placeholder="Enter Address"
                                minLength={2}
                                fetchDetails={true}
                                enablePoweredByContainer={false}
                                onPress={(data, details = null) => {
                                    setAddress(data.description);
                                }}
                                textInputProps={{
                                    value: address,
                                    onChange: text => {
                                        setAddress(text);
                                    },
                                    placeholderTextColor: colors.greyLighter,
                                }}
                                query={{
                                    key: GOOGLE_MAPS_API_KEY,
                                    language: 'en',
                                }}
                                styles={{
                                    container: {
                                        marginLeft: -10,
                                        padding: 0,
                                    },
                                    textInput: {
                                        ...appStyles.inputField,
                                        ...appStyles.regularText,
                                        color: colors.black,
                                    },
                                    textInputContainer: {
                                        padding: 0,
                                    },
                                }}
                            />
                        </View>
                        <View>
                            {errors.address && <Text style={appStyles.inputError}>{errors.address}</Text>}
                        </View>
                    </View>

                    <View>
                        <View style={[appStyles.inputFieldContainer]}>
                            <Text style={[appStyles.inputLabel, appStyles.mediumText, {zIndex: 4000}]}>Hours</Text>
                            <TextInput placeholder="8am to 8pm" placeholderTextColor={colors.greyLighter}
                                       value={hours}
                                       onChangeText={setHours}
                                       style={[appStyles.inputField, appStyles.regularText, {color: colors.black}]}/>
                        </View>
                        <View>
                            {errors.hours && <Text style={appStyles.inputError}>{errors.hours}</Text>}
                        </View>
                    </View>

                    <View>
                        <View style={[appStyles.inputFieldContainer]}>
                            <Text
                                style={[appStyles.inputLabel, appStyles.mediumText, {zIndex: 4000}]}>Description</Text>
                            <TextInput placeholder="Enter Description" placeholderTextColor={colors.greyLighter}
                                       value={description}
                                       onChangeText={setDescription}
                                       multiline={true} numberOfLines={15}
                                       style={[appStyles.inputField, appStyles.regularText, {
                                           color: colors.black,
                                           height: 150,
                                           textAlignVertical: 'top',
                                           paddingTop: 8,
                                       }]}/>
                        </View>
                        <View>
                            {errors.description && <Text style={appStyles.inputError}>{errors.description}</Text>}
                        </View>
                    </View>
                </View>
                <TouchableOpacity onPress={handleAddEditLocalGuide} disabled={loading}
                                  style={[ButtonStyles.secondaryBtn, {marginTop: 20}]}>
                    <Text
                        style={[appStyles.semiBoldText, appStyles.textCenter, appStyles.fs16, {color: colors.white}]}>
                        {
                            addLocalGuide ?
                                loading ? 'Adding Local Guide Item...' : 'Add Local Guide Item'
                                :
                                loading ? 'Saving Changes...' : 'Save Changes'
                        }
                    </Text>
                </TouchableOpacity>
                {editLocalGuide && (
                    <>
                        <TouchableOpacity onPress={() => setShowDeleteModal(true)}
                                          style={[ButtonStyles.primaryOutlineBtn, {marginTop: 10, marginBottom: 15}]}>
                            <Text
                                style={[appStyles.semiBoldText, appStyles.textCenter, appStyles.fs16, {color: colors.secondary}]}>Delete</Text>
                        </TouchableOpacity>
                    </>
                )}
            </View>

            {showDeleteModal && (
                <DeleteModal
                    onPress={handleDeleteLocalGuide}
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



    label: { fontSize: 16, fontWeight: 'bold', marginBottom: 5 },
    input: { height: 40, borderColor: 'gray', borderWidth: 1, paddingHorizontal: 10 },
    selectedText: { marginTop: 10, fontSize: 14, color: 'green' },
});

export default LocalGuideForm;
