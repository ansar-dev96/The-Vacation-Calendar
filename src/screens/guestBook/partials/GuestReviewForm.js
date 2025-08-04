import React, {useContext, useEffect, useState} from 'react';
import {Image, StyleSheet, Text, TextInput, TouchableOpacity, View} from 'react-native';
import {launchCamera, launchImageLibrary} from 'react-native-image-picker';
import {colors} from '../../../styles/Colors';
import appStyles from '../../../styles/StyleSheet';
import ButtonStyles from '../../../styles/ButtonStyles';
import {performAddOrUpdateRequest} from '../../../api/services/AppService';
import NavigationService from '../../../navigation/NavigationService';
import {AuthContext} from '../../../context/AuthContext';
import {useToast} from 'react-native-toast-notifications';
import RadioGroup from 'react-native-radio-buttons-group';
import {useRoute} from '@react-navigation/native';
import {BASE_URL} from '../../../Config';

function GuestReviewForm() {
    const {userInfo, setErrorMessage} = useContext(AuthContext);

    const route = useRoute();
    const {data = {}} = route.params || {};


    console.log(data);

    const toast = useToast();
    const [guestReviewForm, setGuestReviewForm] = useState({
        name: '',
        title: '',
        content: '',
        image: null,
        imageExtension: null,
    });
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState({});
    const [selectionMode, setSelectionMode] = useState('inactive');


    const radioButtons = [
        {
            id: 'active',
            label: 'Active',
            value: 1,
            color: '#E85F4C',
            labelStyle: {color: '#696565', fontSize: 12, fontWeight: '400'},
            size: 20,
            selected: selectionMode === 'active',
        },
        {
            id: 'inactive',
            label: 'InActive',
            value: 0,
            color: '#E85F4C',
            labelStyle: {color: '#696565', fontSize: 12, fontWeight: '400'},
            size: 20,
            selected: selectionMode === 'inactive',
        },
    ];

    const handleImageSelection = async (isCamera = false) => {
        const options = {
            mediaType: 'photo', // Only allow photos
            selectionLimit: 1, // Single image
            maxWidth: 1920, // Higher resolution
            maxHeight: 1080, // Higher resolution
            quality: 1.0, // Max quality
            includeBase64: false,
            saveToPhotos: true, // Save captured images to gallery
        };

        const pickerFunction = isCamera ? launchCamera : launchImageLibrary;

        pickerFunction(options, (response) => {
            if (response.didCancel) {
                console.log('User cancelled image selection');
            } else if (response.errorMessage) {
                console.log('ImagePicker Error:', response.errorMessage);
            } else if (response.assets && response.assets.length > 0) {
                const selectedImage = response.assets[0];

                // Extract file extension safely
                const fileExtension = selectedImage.fileName
                    ? selectedImage.fileName.split('.').pop().toLowerCase()
                    : 'jpg';

                const imageSize = selectedImage.fileSize / (1024 * 1024); // Convert bytes to MB

                if (imageSize > 5) {
                    setErrors(prev => ({
                        ...prev,
                        image: 'Image size exceeds 5MB. Please choose a smaller image.',
                    }));
                } else if (!['jpg', 'jpeg', 'png'].includes(fileExtension)) {
                    setErrors(prev => ({
                        ...prev,
                        image: 'Invalid file type. Only JPG, JPEG, and PNG files are allowed.',
                    }));
                } else {
                    // Set the selected or captured image
                    setGuestReviewForm(prevForm => ({
                        ...prevForm,
                        image: selectedImage.uri,
                        imageExtension: fileExtension,
                    }));
                    setErrors(prev => ({...prev, image: null}));
                }
            } else {
                setErrors(prev => ({
                    ...prev,
                    image: 'No image selected.',
                }));
            }
        });
    };

    const handleClearImage = () => {
        setGuestReviewForm(prevForm => ({...prevForm, image: null}));
        setErrors(prev => ({...prev, image: null}));
    };

    const handleReset = () => {
        setGuestReviewForm({
            name: '',
            title: '',
            content: '',
            image: null,
        });
        setErrors({});
    };

    const handleSelectionModeChange = (value) => {
        setSelectionMode(value);
    };

    const validateFormData = () => {
        const newErrors = {};

        if (!guestReviewForm.name.trim()) {
            newErrors.name = 'Name is required';
        }
        if (!guestReviewForm.title.trim()) {
            newErrors.title = 'Title is required';
        }
        if (!guestReviewForm.content.trim()) {
            newErrors.content = 'Content message is required';
        }
        if (!guestReviewForm.image) {
            newErrors.image = 'An image is required';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async () => {

        if (!validateFormData()) {
            return;
        }

        const formData = new FormData();
        formData.append('name', guestReviewForm.name);
        formData.append('title', guestReviewForm.title);
        formData.append('content', guestReviewForm.content);

        if (data && data?.id) {
            formData.append('id', data.id);
        }

        formData.append('status', selectionMode === 'active' ? 1 : 0);

        if (guestReviewForm.image && guestReviewForm.imageExtension) {
            formData.append('file', {
                uri: guestReviewForm.image,
                type: `image/${guestReviewForm.imageExtension}`,
                name: `photo.${guestReviewForm.imageExtension}`,
            });
        }

        const url = 'guest/guest-book/create-guest-book';

        try {
            setLoading(true);
            const response = await performAddOrUpdateRequest({
                url: url,
                formData,
                token: userInfo.token,
            });

            console.log('Result:', response);

            if (response?.success) {

                setGuestReviewForm({
                    name: '',
                    title: '',
                    content: '',
                    image: null,
                });

                setLoading(false);

                toast.show(response?.message, {
                    type: 'success',
                });

                setTimeout(() => {
                    NavigationService.navigate('GuestBook');
                }, 1000);

                console.log('Guest Book Created Successfully...');
            } else {
                setLoading(false);
                // console.log('An error occurred while processing the Guest Book form.');

                toast.show('An error occurred while processing the Guest Review.', {
                    type: 'danger',
                });
            }
        } catch (error) {
            setLoading(false);
            console.error('Error:', error.message);

            const errorMessage =
                error.response?.data?.data?.image?.[0] ||
                error.response?.data?.data?.name?.[0] ||
                error.response?.data?.data?.title?.[0] ||
                error.response?.data?.message ||
                error.message ||
                'An unexpected error occurred.';

            setErrorMessage(errorMessage);
        }
    };

    useEffect(() => {
        if (data && Object.keys(data).length > 0) {
            setGuestReviewForm(prevForm => ({
                ...prevForm,
                name: data.name || prevForm.name,
                title: data.title || prevForm.title,
                content: data.content || prevForm.content,
                image: data.image ? `${BASE_URL}/storage/${data.image}` : prevForm.image,
            }));

            // Set selection mode if status exists
            if (data.status !== undefined) {
                setSelectionMode(data.status === 1 ? 'active' : 'inactive');
            }
        }
    }, [data]);


    return (
        <>
            <View>
                <View style={[appStyles.inputFieldContainer]}>
                    <Text style={[appStyles.inputLabel, appStyles.mediumText]}>Name</Text>
                    <TextInput
                        placeholder="Enter Name"
                        placeholderTextColor={colors.greyLighter}
                        value={guestReviewForm.name}
                        onChangeText={(value) =>
                            setGuestReviewForm({...guestReviewForm, name: value})
                        }
                        style={[appStyles.inputField, appStyles.regularText, {color: colors.black}]}
                    />
                </View>
                <View>
                    {errors.name && <Text style={appStyles.inputError}>{errors.name}</Text>}
                </View>
            </View>

            <View>
                <View style={[appStyles.inputFieldContainer]}>
                    <Text style={[appStyles.inputLabel, appStyles.mediumText]}>Title</Text>
                    <TextInput
                        placeholder="Enter Title"
                        placeholderTextColor={colors.greyLighter}
                        value={guestReviewForm.title}
                        onChangeText={(value) =>
                            setGuestReviewForm({...guestReviewForm, title: value})
                        }
                        style={[appStyles.inputField, appStyles.regularText, {color: colors.black}]}
                    />
                </View>
                <View>
                    {errors.title && <Text style={appStyles.inputError}>{errors.title}</Text>}
                </View>
            </View>

            {guestReviewForm.image ? (
                <View style={[appStyles.relative, {width: '100%', height: 225}]}>
                    <TouchableOpacity onPress={() => handleImageSelection(false)}>
                        <Image
                            source={{uri: guestReviewForm.image}}
                            style={{width: '100%', height: '100%', borderRadius: 15}}
                            resizeMode="cover"
                        />
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.clearImageIcon]}
                        onPress={handleClearImage}
                    >
                        <Image
                            source={require('../../../assets/media/icons/clear-circle.png')}
                            style={{width: 22, height: 22}}
                            resizeMode="contain"
                        />
                    </TouchableOpacity>
                </View>
            ) : (
                <View style={{
                    backgroundColor: colors.primaryLight,
                    paddingVertical: 10, borderRadius: 10,
                    borderWidth: 1,
                    borderColor: colors.primary,
                    borderStyle: 'dashed',

                }}>
                    <View style={{
                        alignItems: 'center',
                        justifyContent: 'center',
                        display: 'flex,',
                        gap: 0,
                    }}>
                        <TouchableOpacity onPress={() => handleImageSelection(false)}>
                            <View>
                                <Text style={[styles.button]}>
                                    Upload Image
                                </Text>
                            </View>
                        </TouchableOpacity>
                        <View>
                            <Text style={{fontWeight: 700, color: colors.secondary}}>
                                Or
                            </Text>
                        </View>

                        <TouchableOpacity onPress={() => handleImageSelection(true)}>
                            <View>
                                <Text style={[styles.button]}>
                                    Capture Image
                                </Text>
                            </View>
                        </TouchableOpacity>
                    </View>
                    {errors.image && <Text style={appStyles.inputError}>{errors.image}</Text>}
                </View>
            )}

            {userInfo?.user.role === 'Administrator' && (

                <View style={{marginTop: -10}}>
                    <Text style={[appStyles.semiBoldText, appStyles.fs15, {
                        color: colors.secondary,
                        marginBottom: 10,
                    }]}>Status:</Text>
                    <RadioGroup
                        radioButtons={radioButtons}
                        onPress={(value) => handleSelectionModeChange(value)}
                        selectedId={selectionMode}
                        layout="row"
                    />
                </View>
            )}

            <View>
                <View style={[appStyles.inputFieldContainer]}>
                    <Text style={[appStyles.inputLabel, appStyles.mediumText]}>Content</Text>
                    <TextInput
                        placeholder="Enter Content message..."
                        placeholderTextColor={colors.greyLighter}
                        multiline={true}
                        numberOfLines={15}
                        value={guestReviewForm.content}
                        onChangeText={(value) =>
                            setGuestReviewForm({...guestReviewForm, content: value})
                        }
                        style={[
                            appStyles.inputField,
                            appStyles.regularText,
                            {
                                color: colors.black,
                                height: 120,
                                textAlignVertical: 'top',
                                paddingTop: 8,
                            },
                        ]}
                    />
                </View>
                <View>
                    {errors.content && <Text style={appStyles.inputError}>{errors.content}</Text>}
                </View>
            </View>

            <View
                style={[
                    appStyles.dFlexROW,
                    appStyles.JustifyContentCenter,
                    appStyles.alignItemsCenter,
                    appStyles.flex1,
                    {gap: 15},
                ]}
            >
                <TouchableOpacity
                    style={[ButtonStyles.secondaryBtn, {flex: 0.5}]}
                    onPress={handleSubmit}
                    disabled={loading}
                >
                    <Text
                        style={[
                            appStyles.semiBoldText,
                            appStyles.textCenter,
                            appStyles.fs16,
                            {color: colors.white},
                        ]}
                    >
                        {loading ? 'Submitting...' : 'Submit'}
                    </Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[ButtonStyles.primaryOutlineBtn, {flex: 0.5}]}
                    onPress={handleReset}
                >
                    <Text
                        style={[
                            appStyles.semiBoldText,
                            appStyles.textCenter,
                            appStyles.fs16,
                            {color: colors.secondary},
                        ]}
                    >
                        Reset
                    </Text>
                </TouchableOpacity>
            </View>
        </>
    );
}

const styles = StyleSheet.create({
    button: {
        fontSize: 15,
        fontWeight: 700,
        color: colors.primary,
        paddingVertical: 12,
        paddingHorizontal: 40,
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

export default GuestReviewForm;
