import React, {useContext, useEffect, useState} from 'react';
import {Image, StyleSheet, Text, TextInput, TouchableOpacity, View} from 'react-native';
import {launchImageLibrary} from 'react-native-image-picker';
import appStyles from '../../../styles/StyleSheet';
import ButtonStyles from '../../../styles/ButtonStyles';
import {colors} from '../../../styles/Colors';
import DropDownPicker from 'react-native-dropdown-picker';
import DeleteModal from '../../../components/modal/DeleteModal';
import {AuthContext} from '../../../context/AuthContext';
import {useBlogStore} from '../../../store/BlogStore';
import NavigationService from '../../../navigation/NavigationService';
import {performAddOrUpdateRequest, performDeleteRequest} from '../../../api/services/AppService';
import {BASE_URL} from '../../../Config';
import {useToast} from 'react-native-toast-notifications';

function BlogForm({onPress, addBlog, editBlog, blog}) {
    const {userInfo, setErrorMessage} = useContext(AuthContext);
    const {blogCategories} = useBlogStore();
    const toast = useToast();

    const [image, setImage] = useState(null);
    const [imageExtension, setImageExtension] = useState(null);
    const [editImage, setEditImage] = useState(null);
    const [subject, setSubject] = useState('');
    const [content, setContent] = useState('');
    const [blogCategoryValue, setBlogCategoryValue] = useState(null);
    const [openBlogCategory, setOpenBlogCategory] = useState(false);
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
                    setErrors(prev => ({...prev, image: null}));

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

    const validateDetails = () => {
        const newErrors = {};

        if (!subject.trim()) {
            newErrors.subject = 'Subject is required';
        }

        if (!blogCategoryValue) {
            newErrors.category = 'Category is required';
        }

        if (!content.trim()) {
            newErrors.content = 'Content is required';
        }

        // if (addBlog) {
        //     newErrors.image = 'Image is required';
        // }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleAddEditBlog = async () => {
        if (!validateDetails()) {
            return;
        }

        const formData = new FormData();
        formData.append('Subject', subject);
        formData.append('Contents', content);
        formData.append('category_id', blogCategoryValue);

        if (editBlog) {
            formData.append('BlogId', blog.BlogId);
        }

        if (!image) {
            formData.append('file', null);
        } else {
            formData.append('file', {
                uri: image,
                type: `image/${imageExtension}`,
                name: `photo.${imageExtension}`,
            });
        }

        console.log('Form Data -------> ', formData);

        try {
            setLoading(true);
            const response = await performAddOrUpdateRequest({
                url: 'guest/blog/create',
                formData,
                token: userInfo.token,
            });

            console.log('response -------> ', response);

            if (response?.success) {
                setSubject('');
                setContent('');
                setImage(null);
                setBlogCategoryValue([]);
                setImageExtension(null);

                setLoading(false);

                toast.show(response?.message, {
                    type: 'success',
                });

                setTimeout(() => {
                    NavigationService.navigate('Blogs'); // Adjust with your exact Blog List screen name
                }, 1000);

                // console.log(addBlog ? 'Blog added successfully.' : 'Blog updated successfully.');
            } else {
                setLoading(false);
                console.log('An error occurred while processing the blog.');
            }
        } catch (error) {
            setLoading(false);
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
        if (editBlog && blog) {
            setSubject(blog.Subject);
            setContent(blog.Contents);
            setBlogCategoryValue(blog.category_id || null);
            setEditImage(blog.image);
        }
    }, [editBlog, blog]);


    const blogCategory = blogCategories.map(category => ({
        label: category.name,
        value: category.id,
    }));

    const handleDeleteAction = async () => {
        try {
            const response = await performDeleteRequest({
                url: 'guest/blog/delete',
                id: blog.BlogId,
                token: userInfo.token,
            });
            if (response?.success) {
                console.log('Blog deleted successfully');
                setShowDeleteModal(false);

                toast.show(response?.message, {
                    type: 'success',
                });

                setTimeout(() => {
                    NavigationService.navigate('Blogs');
                }, 1000);

            } else {
                console.log('Failed to delete blog');
                toast.show('Failed to delete blog', {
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
                    <View>
                        <View style={[appStyles.inputFieldContainer]}>
                            <Text style={[appStyles.inputLabel, appStyles.mediumText]}>Subject</Text>
                            <TextInput
                                placeholder="Enter Blog Subjects"
                                placeholderTextColor={colors.greyLighter}
                                style={[appStyles.inputField, appStyles.regularText, {color: colors.black}]}
                                value={subject}
                                onChangeText={setSubject}
                            />
                        </View>
                        <View>
                            {errors.subject && <Text style={appStyles.inputError}>{errors.subject}</Text>}
                        </View>
                    </View>

                    <View style={[appStyles.relative]}>
                        <Text style={[appStyles.inputLabel, appStyles.mediumText]}>Category</Text>
                        <DropDownPicker
                            open={openBlogCategory}
                            value={blogCategoryValue}
                            items={blogCategory}
                            setOpen={setOpenBlogCategory}
                            setValue={setBlogCategoryValue}
                            searchable={true}
                            placeholder="Select Category"
                            searchPlaceholder="Search Category"
                            // onChangeValue={(val) => console.log('Selected Blog Category value:', val)}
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
                            badgeProps={{
                                badgeCustomComponent: () => (
                                    <Image source={require('../../../assets/media/icons/clear-circle.png')}
                                           style={{width: 5, height: 5}}/>
                                ),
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
                                fontSize: 16,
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
                            <Text style={[appStyles.inputLabel, appStyles.mediumText, {zIndex: 4000}]}>Content</Text>
                            <TextInput
                                placeholder="Enter Content message..."
                                placeholderTextColor={colors.greyLighter}
                                multiline={true}
                                numberOfLines={15}
                                value={content}
                                onChangeText={setContent}
                                style={[appStyles.inputField, appStyles.regularText, {
                                    color: colors.black,
                                    height: 150,
                                    textAlignVertical: 'top',
                                    paddingTop: 8,
                                }]}
                            />
                        </View>
                        <View>
                            {errors.content && <Text style={appStyles.inputError}>{errors.content}</Text>}
                        </View>
                    </View>
                </View>
                <View style={{marginTop: 20}}>
                    <TouchableOpacity onPress={handleAddEditBlog}
                                      style={[ButtonStyles.secondaryBtn, appStyles.dFlexROW, appStyles.JustifyContentCenter]}
                                      disabled={loading}>
                        <Text
                            style={[appStyles.semiBoldText, appStyles.textCenter, appStyles.fs16, {color: colors.white}]}>
                            {
                                addBlog ?
                                    loading ? 'Adding Blog Item...' : 'Add Blog Item'
                                    :
                                    loading ? 'Saving Changes...' : 'Save Changes'
                            }
                        </Text>
                    </TouchableOpacity>

                    {userInfo?.user?.role === 'Administrator' && (

                        editBlog && (
                            <TouchableOpacity onPress={() => setShowDeleteModal(true)}
                                              style={[ButtonStyles.primaryOutlineBtn, {marginTop: 10}]}>
                                <Text
                                    style={[appStyles.semiBoldText, appStyles.textCenter, appStyles.fs16, {color: colors.secondary}]}>Delete</Text>
                            </TouchableOpacity>
                        )

                    )}


                    {showDeleteModal && (
                        <DeleteModal
                            onPress={handleDeleteAction}
                            showDeleteModal={showDeleteModal}
                            setShowDeleteModal={setShowDeleteModal}
                        />
                    )}
                </View>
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

export default BlogForm;
