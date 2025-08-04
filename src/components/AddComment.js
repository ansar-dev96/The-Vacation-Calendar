import React, {useContext, useState} from 'react';
import {Alert, Image, StyleSheet, Text, TextInput, TouchableOpacity, View} from 'react-native';
import appStyles from '../styles/StyleSheet';
import {colors} from '../styles/Colors';
import ButtonStyles from '../styles/ButtonStyles';
import {postComment} from '../api/services/BlogService';
import {AuthContext} from '../context/AuthContext';
import {BASE_URL} from '../Config';

function AddComment({blogId, token, setComments, setCommentsCount}) {
    const {userProfile} = useContext(AuthContext);

    const [commentText, setCommentText] = useState('');
    const [loading, setLoading] = useState(false);

    const handlePostComment = async () => {
        setLoading(true);
        if (!commentText.trim()) {
            Alert.alert('Please enter a comment');
            setLoading(false);
            return;
        }

        const blogID = parseInt(blogId, 10);

        if (isNaN(blogID)) {
            Alert.alert('Invalid BlogId. Please check the blog id.');
            setLoading(false);
            return;
        }

        // Prepare FormData to send to API
        const formData = new FormData();
        formData.append('BlogId', blogID);
        formData.append('Content', commentText);

        try {
            // Post comment to the API
            const response = await postComment({formData, token});

            if (response.success) {
                // Assuming the response data contains the new comment information
                const newComment = response.data.comment;

                // Update the comments list by adding the new comment to the previous ones
                setComments((prevComments) => [...prevComments, newComment]);

                // Update the comment count
                setCommentsCount((prevCount) => prevCount + 1);

                // Clear the input field after posting the comment
                setCommentText('');
                setLoading(false);
            } else {
                Alert.alert('Failed to post comment');
                setLoading(false);
            }
        } catch (error) {
            console.error('Error posting comment:', error);
            Alert.alert('An error occurred while posting the comment.');
            setLoading(false);
        }
        finally {
            setLoading(false);
        }
    };


    return (
        <View style={[appStyles.dFlexROW, {gap: 10}]}>


            {userProfile.profile_photo_path ? (
                <Image
                    source={{uri: `${BASE_URL}/storage/${userProfile.profile_photo_path}`}}
                    resizeMode={'cover'}
                    style={{width: 25, height: 40, borderRadius: 5}}
                />
            ) : (
                <>
                    <Image
                        source={require('../assets/media/icons/default-profile-photo.png')}
                        style={{width: 25, height: 40, borderRadius: 5}}
                        resizeMode={'cover'}/>
                </>
            )}
            <View style={[appStyles.flex1]}>
                <View style={[styles.commentContainer]}>
                    <TextInput placeholderTextColor={colors.lowBlack} placeholder={'Add a comment...'}
                               value={commentText}
                               onChangeText={setCommentText}
                               style={[styles.commentInput]}/>
                </View>
                <View style={[styles.commentButton]}>
                    <TouchableOpacity onPress={handlePostComment} disabled={loading}
                                      style={[ButtonStyles.secondaryBtn, {
                                          paddingHorizontal: 30,
                                          paddingVertical: 10,
                                          borderRadius: 6,
                                          backgroundColor: loading ? colors.lightGray2 : colors.secondary,
                                      }]}>
                        <Text style={[appStyles.semiBoldText, appStyles.fs16, {color: colors.white}]}>Post</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    commentContainer: {
        flex: 1,
        borderWidth: 1,
        borderColor: colors.secondaryLight,
        paddingHorizontal: 10,
        borderTopLeftRadius: 8,
        borderTopRightRadius: 8,
    },
    commentInput: {
        ...appStyles.regularText,
        ...appStyles.fs14,
        height: 40,
    },
    commentButton: {
        borderWidth: 1,
        borderColor: '#e2e1ff',
        alignItems: 'flex-end',
        paddingVertical: 10,
        paddingHorizontal: 8,
        borderBottomRightRadius: 8,
        borderBottomLeftRadius: 8,
        backgroundColor: colors.lightShadeGray,
    },
});

export default AddComment;
