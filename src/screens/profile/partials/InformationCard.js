import React, {useState} from 'react';
import {Image, Platform, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import appStyles from '../../../styles/StyleSheet';
import {colors} from '../../../styles/Colors';
import {launchImageLibrary} from 'react-native-image-picker';
import {BASE_URL} from '../../../Config';
import {performAddOrUpdateRequest} from '../../../api/services/AppService';

function InformationCard({authUser, updateUserProfile, token, setErrorMessage}) {

    const [image, setImage] = useState(null);
    const [imageExtension, setImageExtension] = useState(null);
    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);

    // console.log('');
    // console.log('');
    // console.log(authUser);
    // console.log('');
    // console.log('');

    const pickImage = () => {
        launchImageLibrary(
            {
                mediaType: 'photo',
                selectionLimit: 1,
            },
            (response) => {
                if (response.assets && response.assets.length > 0) {
                    const selectedImage = response.assets[0];
                    const imageSize = selectedImage.fileSize / (1024 * 1024); // Convert to MB

                    const fileExtension = selectedImage.fileName
                        ? selectedImage.fileName.split('.').pop().toLowerCase()
                        : null;

                    console.log(`Selected Image Size: ${imageSize.toFixed(2)} MB`);

                    if (imageSize > 2) {
                        setErrors(prev => ({
                            ...prev,
                            image: 'Image size exceeds 2MB. Please choose a smaller image.',
                        }));
                    } else if (!['jpg', 'jpeg', 'png'].includes(fileExtension)) {
                        setErrors(prev => ({
                            ...prev,
                            image: 'Invalid file type. Only JPG, JPEG, and PNG files are allowed.',
                        }));
                    } else {
                        setImage(selectedImage);
                        setImageExtension(fileExtension);
                        setErrors(prev => ({...prev, image: null}));
                        handleSaveUserProfile(selectedImage, fileExtension);
                    }
                } else {
                    // setErrors(prev => ({
                    //     ...prev,
                    //     image: 'No image selected.',
                    // }));
                }
            },
        );
    };

    const handleSaveUserProfile = async (image, imageExtension) => {
        const formData = new FormData();

        if (image) {
            formData.append('photo', {
                uri: image.uri,
                type: `image/${imageExtension}`,
                name: `profile_photo.${imageExtension}`,
            });
        }

        try {
            const response = await performAddOrUpdateRequest({
                url: 'guest/profile/update-picture',
                formData,
                token: token,
            });

            if (response?.success) {
                setLoading(true);
                const newData = response.data;
                updateUserProfile(newData);
                setTimeout(() => {
                    setLoading(false);
                }, 3000);

                console.log('Profile picture updated successfully!');
            } else {
                setLoading(false);
                console.log('An error occurred while updating the profile picture');
            }
        } catch (error) {
            setLoading(false);
            console.error('Error updating profile picture:', error.message);

            const errorMessage =
                error.response?.data?.data?.photo?.[0] ||
                error.response?.data?.message ||
                error?.message ||
                'An unexpected error occurred.';

            setErrorMessage(errorMessage);
        }
    };

    return (
        <View
            style={[styles.container, Platform.OS === 'ios' ? styles.shadowPropIos : styles.shadowPropAndroid, {gap: 22}]}>
            <View style={[appStyles.dFlexROW, appStyles.alignItemsCenter, appStyles.JustifyContentBetween, {gap: 10}]}>
                <View style={[appStyles.dFlexROW, appStyles.alignItemsCenter]}>
                    <View style={{borderRadius: '50%', overflow: 'hidden'}}>
                        {
                            image ? (
                                <>
                                    <Image
                                        source={{uri: image.uri}}
                                        style={{width: 70, height: 70, borderRadius: 50}}
                                        resizeMode={'cover'}/>
                                </>

                            ) : (
                                authUser.profile_photo_path ? (
                                    <>
                                        <Image
                                            source={{uri: `${BASE_URL}/storage/${authUser.profile_photo_path}`}}
                                            style={{width: 70, height: 70, borderRadius: 50}}
                                            resizeMode={'cover'}/>
                                    </>
                                ) : (
                                    <>
                                        <Image
                                            source={require('../../../assets/media/icons/default-profile-photo.png')}
                                            style={{width: 70, height: 70, borderRadius: 50}}
                                            resizeMode={'cover'}/>
                                    </>
                                )
                            )
                        }
                    </View>
                </View>

                {authUser?.role !== 'Guest' && (
                    <TouchableOpacity onPress={() => pickImage()}>
                        <Text style={[appStyles.semiBoldText, appStyles.fs12, {
                            color: colors.primary,
                            textDecorationLine: 'underline',
                        }]}>Edit Photo</Text>
                    </TouchableOpacity>
                )}

            </View>

            {loading && (
                <View style={{marginTop: -10}}>
                    <Text style={[appStyles.regularText, {fontWeight: 600, color: 'green', fontSize: 12}]}>Profile
                        Image updated successfully...</Text>
                </View>
            )}

            {errors.image && (
                <View style={{marginTop: -10}}>
                    {errors.image && <Text style={appStyles.inputError}>{errors.image}</Text>}
                </View>
            )}

            <View style={[appStyles.dFlexROW, {gap: 10}]}>
                <View style={{flex: 0.5, gap: 5}}>
                    <Text style={[styles.label]}>First Name</Text>
                    <Text style={[styles.infoText]}>{authUser.first_name ?? ''}</Text>
                </View>
                <View style={{flex: 0.5, gap: 7}}>
                    <Text style={[styles.label]}>Last Name</Text>
                    <Text style={[styles.infoText]}>{authUser.last_name ?? ''}</Text>
                </View>
            </View>
            <View style={[appStyles.dFlexROW, {gap: 10}]}>
                <View style={{flex: 0.5, gap: 5}}>
                    <Text style={[styles.label]}>Username</Text>
                    <Text style={[styles.infoText]}>{authUser.user_name ?? ''}</Text>
                </View>

                <View style={{flex: 0.5, gap: 7}}>
                    <Text style={[styles.label]}>Role</Text>
                    <Text style={[styles.infoText]}>{authUser.role ?? ''}</Text>
                </View>
            </View>
            <View style={[appStyles.dFlexROW, {gap: 10}]}>
                <View style={{flex: 1, gap: 7}}>
                    <Text style={[styles.label]}>Email</Text>
                    <Text style={[styles.infoText]}>{authUser.email ?? ''}</Text>
                </View>
            </View>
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
    label: {
        ...appStyles.semiBoldText,
        ...appStyles.fs13,
        color: colors.secondaryDark,
    },
    infoText: {
        ...appStyles.regularText,
        ...appStyles.fs11,
        color: colors.grey,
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

export default InformationCard;
