import React, {useContext, useState} from 'react';
import {Alert, Image, StyleSheet, Text, TextInput, TouchableOpacity, View} from 'react-native';
import ButtonStyles from '../styles/ButtonStyles';
import {colors} from '../styles/Colors';
import appStyles from '../styles/StyleSheet';
import {AuthContext} from '../context/AuthContext';
import {BASE_URL} from '../Config';
import StarRating from 'react-native-star-rating-widget';
import {postReview} from '../api/services/LocalGuideService';

function AddReview({postId, userId, token, reviews, setReviews, setReviewsCount}) {
    const {userProfile} = useContext(AuthContext);
    const [rating, setRating] = useState(0);
    const [reviewText, setReviewText] = useState(null);
    const [loading, setLoading] = useState(false);

    const handlePostReview = async () => {
        setLoading(true);
        if (rating === 0) {
            Alert.alert('Please select a rating');
            setLoading(false);
            return;
        }

        if (!reviewText.trim()) {
            Alert.alert('Please enter a review');
            setLoading(false);
            return;
        }
        const postID = parseInt(postId, 10);

        if (isNaN(postID)) {
            Alert.alert('Invalid Review ID. Please check the review ID.');
            setLoading(false);
            return;
        }

        // Prepare FormData to send to API
        const formData = new FormData();
        formData.append('LocalGuideId', postID);
        formData.append('rating', rating);
        formData.append('remarks', reviewText.trim());

        try {
            // Post comment to the API
            const response = await postReview({formData, token});

            if (response.success) {
                // Assuming the response data contains the new comment information
                const newReview = response?.data?.review;

                // Update the comments list by adding the new comment to the previous ones
                setReviews((prevReviews) => [...prevReviews, newReview]);

                // Update the comment count
                setReviewsCount((prevCount) => prevCount + 1);

                // Clear the input field after posting the comment
                setRating(0);
                setReviewText('');
                setLoading(false);
            } else {
                Alert.alert('Failed to post review');
                setLoading(false);
            }
        } catch (error) {
            console.error('Error posting review:', error);
            Alert.alert('An error occurred while posting the review.');
            setLoading(false);
        }
        finally {
            setLoading(false);
        }
    };

    const hasReviewed = reviews.some(review => review?.user?.user_id === userId);

    return (
        <View>
            <StarRating
                rating={rating}
                onChange={setRating}
                starSize={25}
                enableHalfStar={false}
                color={'#fdd835'}
                emptyColor={'#c3c3c3'}
                starStyle={{
                    marginLeft: -4,
                    marginBottom: 15,
                }}
                StarIconComponent={({type, size}) => {
                    return (
                        <Image
                            source={
                                type === 'full'
                                    ? require('../assets/media/icons/ratingStar.png') // Full star image
                                    : require('../assets/media/icons/ratingStarGray.png') // Gray star image
                            }
                            style={{width: size, height: size}}
                            resizeMode="contain"
                        />
                    );
                }}
            />
            <View style={[appStyles.dFlexROW, {gap: 10}]}>

                <View>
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

                </View>
                <View style={[appStyles.flex1]}>
                    <View style={[styles.commentContainer]}>
                        <TextInput placeholderTextColor={colors.lowBlack} placeholder={'Leave a review...'}
                                   style={[styles.commentInput]}
                                   value={reviewText}
                                   onChangeText={setReviewText}
                        />
                    </View>
                    <View style={[styles.commentButton]}>
                        <TouchableOpacity onPress={handlePostReview} disabled={hasReviewed ? hasReviewed : loading}
                                          style={[ButtonStyles.secondaryBtn, {
                                              paddingHorizontal: 25,
                                              paddingVertical: 12,
                                              borderRadius: 5,
                                              backgroundColor: hasReviewed ? colors.lightGray2 : loading ? colors.lightGray2 : colors.secondary,
                                          }]}>
                            <Text style={[appStyles.semiBoldText, appStyles.fs16, {color: colors.white}]}>Post</Text>
                        </TouchableOpacity>
                    </View>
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


export default AddReview;
