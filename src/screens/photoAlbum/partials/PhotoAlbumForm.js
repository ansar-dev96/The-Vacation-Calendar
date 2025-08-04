import React, {useContext, useEffect, useState} from 'react';
import {Image, StyleSheet, Text, TextInput, TouchableOpacity, View} from 'react-native';
import appStyles from '../../../styles/StyleSheet';
import ButtonStyles from '../../../styles/ButtonStyles';
import {colors} from '../../../styles/Colors';
import {launchImageLibrary} from 'react-native-image-picker';
import DeleteModal from '../../../components/modal/DeleteModal';
import {AuthContext} from '../../../context/AuthContext';
import NavigationService from '../../../navigation/NavigationService';
import {performAddOrUpdateRequest, performDeleteRequest} from '../../../api/services/AppService';
import {BASE_URL} from '../../../Config';
import navigation from '../../../navigation/Navigation';
import {useNavigation} from '@react-navigation/native';
import {useToast} from 'react-native-toast-notifications';

function PhotoAlbumForm({addPhotoAlbum, editPhotoAlbum, photo, albumId = null,setIsSave}) {
    const {userInfo, setErrorMessage} = useContext(AuthContext);
    const toast = useToast();

    const navigation = useNavigation();

    const [image, setImage] = useState(null);
    const [imageExtension, setImageExtension] = useState(null);
    const [editImage, setEditImage] = useState(null);
    const [description, setDescription] = useState('');
    const [loading, setLoading] = useState(false);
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

    const validateFormData = () => {
        const newErrors = {};

        if (!description.trim()) {
            newErrors.description = 'Description is required';
        }

        if (addPhotoAlbum && !image) {
            newErrors.image = 'Image is required';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };


    const handleClearImage = () => {
        setImage(null);
        setImageExtension(null);
        setEditImage(null);
    };

    const handleAddEditAction = async () => {
        if (!validateFormData()) {
            return;
        }

        const formData = new FormData();
        formData.append('description', description);

        if (albumId) {
            formData.append('album_id', albumId);
        }

        if (editPhotoAlbum) {
            formData.append('album_id', photo.album_id);
            formData.append('PhotoId', photo.PhotoId);
        }

        if (image) {
            formData.append('file', {
                uri: image,
                type: `image/${imageExtension}`,
                name: `photo.${imageExtension}`,
            });
        }
        // console.log(formData);

        try {
            setLoading(true);
            const response = await performAddOrUpdateRequest({
                url: 'guest/photo-album/create-photo',
                formData,
                token: userInfo.token,
            });

            // console.log(response);
            if (response?.success) {

                setIsSave(true);
                setDescription('');
                setImage(null);
                setImageExtension(null);
                setLoading(false);

                toast.show(response?.message, {
                    type: 'success',
                });

                setTimeout(() => {
                    setIsSave(false);
                    navigation.goBack();
                }, 1000);

                console.log(addPhotoAlbum ? 'Photo added successfully.' : 'Photo updated successfully.');
            } else {
                setLoading(false);
                console.log(response.error);
                console.log('An error occurred while processing the photo.');
                toast.show('An error occurred while processing the photo.', {
                    type: 'danger',
                });
            }
        } catch (error) {
            setLoading(false);
            console.error(error.message);

            const errorMessage =
                error.response?.data?.data?.image?.[0] ||
                error.response?.data?.data?.description?.[0] ||
                error.response?.data?.message ||
                error.message ||
                'An unexpected error occurred.';

            setErrorMessage(errorMessage);
        }
    };


    useEffect(() => {
        if (editPhotoAlbum && photo) {
            setDescription(photo.description);
            setEditImage(photo.path);
        }
    }, [editPhotoAlbum, photo]);

    const handleDeleteAction = async () => {
        try {
            const response = await performDeleteRequest({
                url: 'guest/photo-album/delete-photo',
                id: photo.PhotoId,
                token: userInfo.token,
            });
            if (response?.success) {
                console.log('Photo deleted successfully');
                setShowDeleteModal(false);

                toast.show(response?.message, {
                    type: 'success',
                });

                setTimeout(() => {
                    NavigationService.navigate('PhotoAlbumView', {photoAlbumId: photo.album_id});
                }, 1000);

            } else {
                console.log('Failed to delete blog');
                toast.show('Failed to delete', {
                    type: 'danger',
                });
            }
        } catch (error) {
            console.error('Error while deleting:', error.message);
            toast.show(error?.message, {
                type: 'danger',
            });
        }
    };

    return (
        <>
            <View style={[appStyles.flex1, {gap: 35}]}>
                {image || editImage ? (
                    <TouchableOpacity onPress={pickImage}>
                        <View style={[appStyles.relative, {width: '100%', height: 250}]}>
                            <Image
                                source={{uri: image ? image : `${BASE_URL}/storage/${editImage}`}}
                                style={{width: '100%', height: '100%', borderRadius: 15}} resizeMode={'cover'}/>
                            {
                                !editImage && (
                                    <TouchableOpacity style={styles.clearImageIcon} onPress={handleClearImage}>
                                        <Image source={require('../../../assets/media/icons/clear-circle.png')}
                                               style={{width: 22, height: 22}} resizeMode={'contain'}/>
                                    </TouchableOpacity>
                                )
                            }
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
                        <Text style={[appStyles.inputLabel, appStyles.mediumText, {zIndex: 4000}]}>Description</Text>
                        <TextInput placeholder="Enter Description" placeholderTextColor={colors.greyLighter}
                                   multiline={true} numberOfLines={15}
                                   value={description}
                                   onChangeText={setDescription}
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
            <View>

                <TouchableOpacity onPress={handleAddEditAction} style={ButtonStyles.secondaryBtn} disabled={loading}>
                    <Text
                        style={[appStyles.semiBoldText, appStyles.textCenter, appStyles.fs16, {color: colors.white}]}>
                        {
                            addPhotoAlbum ?
                                loading ? 'Saving Photo...' : 'Save Photo'
                                :
                                loading ? 'Updating Photo...' : 'Update Photo'
                        }
                    </Text>
                </TouchableOpacity>
                {editPhotoAlbum && (
                    <>
                        <TouchableOpacity onPress={() => setShowDeleteModal(true)}
                                          style={[ButtonStyles.primaryOutlineBtn, {marginTop: 10, marginBottom: 15}]}>
                            <Text
                                style={[appStyles.semiBoldText, appStyles.textCenter, appStyles.fs16, {color: colors.secondary}]}>Delete</Text>
                        </TouchableOpacity>
                    </>
                )}

                {showDeleteModal && (
                    <DeleteModal
                        onPress={handleDeleteAction}
                        showDeleteModal={showDeleteModal}
                        setShowDeleteModal={setShowDeleteModal}
                    />
                )}
            </View>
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

export default PhotoAlbumForm;
