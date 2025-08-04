import React, {useContext, useEffect, useState} from 'react';
import {ActivityIndicator, Image, Linking, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import AppLayout from '../layouts/AppLayout';
import appStyles from '../../styles/StyleSheet';
import {colors} from '../../styles/Colors';
import SortBy from '../../components/SortBy';
import LatestLocalGuidePost from './partials/LatestLocalGuidePost';
import {AuthContext} from '../../context/AuthContext';
import {deleteReview, getLocalGuideDetail} from '../../api/services/LocalGuideService';
import {htmlView, truncateHtml, truncateText} from '../utils/textUtils';
import {StarRatingDisplay} from 'react-native-star-rating-widget';
import {BASE_URL} from '../../Config';
import {formatDate} from '../utils/dateUtils';
import AddReview from '../../components/AddReview';
import {useToast} from 'react-native-toast-notifications';

function LocalGuideDetail({navigation, route}) {
    const {userInfo} = useContext(AuthContext);
    const toast = useToast();
    const {localGuide} = route.params;
    const {id} = localGuide;

    const [localGuideDetails, setLocalGuideDetails] = useState(null);
    const [reviews, setReviews] = useState([]);
    const [reviewsCount, setReviewsCount] = useState(0);

    const [loading, setLoading] = useState(false);
    const [deleteCommentLoading, setDeleteCommentLoading] = useState(false);
    const [error, setError] = useState(null);

    const fetchLocalGuideDetail = async () => {
        setLoading(true);
        setError(null);

        try {
            const data = await getLocalGuideDetail(id, userInfo.token);
            setLocalGuideDetails(data);
            setReviewsCount(data.localGuide.reviews_count);
            setReviews(data.localGuide.reviews || []);
        } catch (err) {
            setError(err?.message || 'Failed to fetch blog details');
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteReview = async (localGuideId, reviewId) => {
        setDeleteCommentLoading(true);
        try {
            await deleteReview(localGuideId, reviewId, userInfo.token);
            setReviews((prevReviews) => prevReviews.filter((review) => review.id !== reviewId));
            setReviewsCount((prevCount) => prevCount - 1);
            setDeleteCommentLoading(false);
        } catch (err) {
            console.error('Failed to delete review:', err.message);
            setDeleteCommentLoading(false);
        }
    };

    useEffect(() => {
        if (id && userInfo?.token) {
            fetchLocalGuideDetail();
        }
    }, [id, userInfo]);

    const isHTML = (content) => {
        return /<\/?[a-z][\s\S]*>/i.test(content);
    };

    const calculateAverageRating = (reviews) => {
        if (reviews.length === 0) {
            return 0;
        }
        const totalRating = reviews.reduce((acc, review) => acc + Math.min(Math.max(review.rating, 0), 5), 0);
        return (totalRating / reviews.length).toFixed(1);
    };

    const averageRating = calculateAverageRating(reviews);
    // console.log('averageRating:', averageRating);

    const handleOpenLocation = (e, address) => {
        if (address) {
            // const url = `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;
            const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
            Linking.openURL(url)
                .catch(err => console.error('Error opening Google Maps', err));
        }
    };

    if (loading) {
        return (
            <AppLayout title="Local Guide Details" backBtn={true}>
                <View
                    style={[appStyles.flex1, appStyles.JustifyContentCenter, appStyles.alignItemsCenter, {paddingTop: 10}]}>
                    <ActivityIndicator size="large" color={colors.primary}/>
                </View>
            </AppLayout>
        );
    }

    return (
        <AppLayout title={'Local Guide Details'} backBtn={true}>
            <View style={[appStyles.dFlexROW, appStyles.JustifyContentBetween]}>
                <View style={[appStyles.dFlexROW, appStyles.alignItemsCenter, {gap: 5}]}>
                    <Text
                        style={[
                            appStyles.semiBoldText,
                            appStyles.fs15,
                            {color: colors.secondary},
                        ]}>
                        {localGuideDetails?.localGuide?.title}
                    </Text>
                    <TouchableOpacity
                        onPress={(e) => handleOpenLocation(e, localGuideDetails?.localGuide?.address || '')}>
                        <Text style={[appStyles.semiBoldText, appStyles.fs13, {color: colors.primary}]}>View Map</Text>
                    </TouchableOpacity>
                </View>

                {userInfo?.user.role === 'Administrator' && (

                    <TouchableOpacity style={[]} onPress={() => navigation.navigate('EditLocalGuide', {localGuide})}>
                        <Image
                            source={require('../../assets/media/icons/edit-transparent-primary.png')}
                            resizeMode={'contain'} style={{width: 22, height: 22}}
                        />
                    </TouchableOpacity>
                )}
            </View>
            {isHTML(localGuideDetails?.localGuide?.description) ? (
                <Text style={[{color: colors.secondary}]}>
                    {htmlView(truncateHtml(localGuideDetails?.localGuide?.description, 90))}
                </Text>
            ) : (
                <Text style={[appStyles.regularText, appStyles.fs13, {color: colors.secondary, marginTop: 10}]}>
                    {truncateText(localGuideDetails?.localGuide?.description, 90)}
                </Text>
            )}
            <View
                style={[appStyles.dFlexROW, appStyles.alignItemsCenter, appStyles.JustifyContentBetween, {marginTop: 15}]}>
                {/*rating star*/}
                <View style={[appStyles.dFlexROW, appStyles.alignItemsCenter, {gap: 5}]}>
                    <StarRatingDisplay
                        rating={parseFloat(averageRating)}
                        starSize={18}
                        enableHalfStar={false}
                        color={'#fdd835'}
                        emptyColor={'#c3c3c3'}
                        starStyle={{marginLeft: -3}}
                        StarIconComponent={({type, size}) => {
                            return (
                                <Image
                                    source={
                                        type === 'full'
                                            ? require('../../assets/media/icons/ratingStar.png') // Full star image
                                            : require('../../assets/media/icons/ratingStarGray.png') // Gray star image
                                    }
                                    style={{width: size, height: size}}
                                    resizeMode="contain"
                                />
                            );
                        }}
                    />
                    <Text
                        style={[appStyles.regularText, appStyles.fs14, {color: colors.darkBeige}]}>{parseFloat(averageRating)}</Text>
                </View>
                <Text style={[appStyles.semiBoldText, appStyles.fs14, {
                    color: colors.primary,
                    backgroundColor: colors.primaryLight6,
                    paddingHorizontal: 12,
                    paddingVertical: 8,
                    borderRadius: 8,
                }]}>Food & Drink</Text>
            </View>
            <View style={[styles.profileContainer, appStyles.dFlexROW, appStyles.alignItemsCenter, {
                gap: 10,
                marginTop: -8,
            }]}>
                <View>

                    {localGuideDetails?.localGuide?.user?.profile_photo_path ? (
                        <Image
                            source={{uri: `${BASE_URL}/storage/${localGuideDetails?.localGuide?.user?.profile_photo_path}`}}
                            resizeMode={'cover'}
                            style={[styles.blogCardProfile]}
                        />
                    ) : (
                        <>
                            <Image
                                source={require('../../assets/media/icons/default-profile-photo.png')}
                                style={[styles.blogCardProfile]}
                                resizeMode={'cover'}/>
                        </>
                    )}

                </View>
                <View style={{maxWidth: '50%'}}>
                    <Text style={[appStyles.semiBoldText, appStyles.fs14, {
                        textTransform: 'capitalize',
                        color: colors.secondary,
                    }]}>
                        By {localGuideDetails?.localGuide?.user?.first_name ?? 'No Name'} {localGuideDetails?.localGuide?.user?.last_name ?? ''}
                    </Text>
                </View>
                <View style={[appStyles.dFlexROW, appStyles.alignItemsCenter, {gap: 5}]}>
                    <Text style={[appStyles.regularText, appStyles.fs20, {color: colors.darkBeige}]}>•</Text>
                    <Text style={[appStyles.regularText, appStyles.fs14, {color: colors.darkBeige}]}>
                        {formatDate(localGuideDetails?.localGuide?.created_at)}
                    </Text>
                </View>
            </View>

            {localGuideDetails?.localGuide?.image && (
                <View style={[{marginBottom: 15}]}>
                    <Image
                        source={{uri: `${BASE_URL}/storage/${localGuideDetails?.localGuide?.image}`}}
                        style={{
                            width: '100%',
                            borderRadius: 5,
                            aspectRatio: 1, // Default aspect ratio, will update dynamically
                        }}
                        resizeMode={'cover'}
                        onLoad={(event) => {
                            const {width, height} = event.nativeEvent.source;
                            event.target.setNativeProps({style: {aspectRatio: width / height}});
                        }}
                    />

                </View>
            )}

            <Text style={[styles.detailText]}>
                {isHTML(localGuideDetails?.localGuide?.description) ? (
                    htmlView(localGuideDetails?.localGuide?.description)
                ) : (
                    localGuideDetails?.localGuide?.description
                )}
            </Text>



            {/*bottom*/}
            <View
                style={[appStyles.dFlexROW, appStyles.flex1, appStyles.alignItemsCenter, appStyles.JustifyContentBetween, {
                    gap: 15,
                    marginTop: 15,
                }]}>
                <Text style={[appStyles.semiBoldText, appStyles.fs20, appStyles.capitalize, {
                    color: colors.secondary,
                    flex: 0.5,
                }]}>
                    {reviewsCount ?? '0'} {reviewsCount === 1 || reviewsCount === 0 ? 'review' : 'reviews'}
                </Text>
                <View style={[appStyles.JustifyContentEnd, {flex: 0.5}]}>
                    <SortBy/>
                </View>
            </View>
            <View style={{marginTop: 20}}>
                <AddReview
                    postId={localGuideDetails?.localGuide?.id}
                    userId={localGuideDetails?.localGuide?.user?.user_id}
                    token={userInfo?.token}
                    reviews={reviews}
                    setReviews={setReviews}
                    setReviewsCount={setReviewsCount}
                />
            </View>

            <View style={{marginTop: 18}}>
                {reviews.length > 0 ? (
                    reviews.map((review) => (
                        <View key={review?.id} style={[styles.commentedContainer]}>
                            <View style={{borderRadius: 500}}>
                                <Image
                                    source={{uri: `${BASE_URL}/storage/${review?.user?.profile_photo_path}`}}
                                    style={{width: 35, height: 35, borderRadius: 500}}
                                    resizeMode={'cover'}
                                />
                            </View>
                            <View style={[appStyles.flex1, {gap: 5}]}>
                                <View
                                    style={[
                                        appStyles.dFlexROW,
                                        appStyles.JustifyContentBetween,
                                        appStyles.flex1,
                                        {gap: 10,marginBottom: 3},

                                    ]}
                                >
                                    <Text style={[appStyles.mediumText, appStyles.fs13, {color: colors.black}]}>
                                        {review?.user?.first_name} {review?.user?.last_name}
                                    </Text>

                                    {userInfo?.user.role === 'Administrator' && (
                                        <TouchableOpacity
                                            style={{padding: 5, marginRight: -5, marginTop: -5}} disabled={deleteCommentLoading}
                                            onPress={() =>
                                                handleDeleteReview(localGuideDetails?.localGuide?.id, review.id)
                                            }
                                        >
                                            <Image
                                                source={require('../../assets/media/icons/comment-trash.png')}
                                                style={{width: 18, height: 18}}
                                                resizeMode={'cover'}
                                            />
                                        </TouchableOpacity>
                                    )}
                                </View>
                                <StarRatingDisplay
                                    rating={review?.rating || 0}
                                    starSize={12}
                                    enableHalfStar={false}
                                    color="#fdd835"
                                    emptyColor="#c3c3c3"
                                    starStyle={{
                                        marginLeft: 0,
                                        marginTop: -8,
                                    }}
                                    StarIconComponent={({type, size}) => (
                                        <Image
                                            source={
                                                type === 'full'
                                                    ? require('../../assets/media/icons/ratingStar.png')
                                                    : require('../../assets/media/icons/ratingStarGray.png')
                                            }
                                            style={{width: size, height: size}}
                                            resizeMode="contain"
                                        />
                                    )}
                                />
                                {review?.remarks && (
                                    <Text
                                        style={[
                                            appStyles.regularText,
                                            appStyles.fs13,
                                            {color: colors.secondary,marginTop: 3},
                                        ]}
                                    >
                                        {review?.remarks}
                                    </Text>
                                )}
                            </View>
                        </View>
                    ))
                ) : (
                    <Text>No reviews available</Text>
                )}
            </View>

            <View style={{marginTop: 18}}>
                {/*<SearchBar/>*/}
            </View>
            <View style={{marginTop: 25}}>
                <LatestLocalGuidePost relatedPosts={localGuideDetails?.relatedGuides}/>
            </View>
        </AppLayout>
    );
}

const styles = StyleSheet.create({
    blogCardProfile: {
        width: 45,
        height: 45,
        borderRadius: 500,
    },
    profileContainer: {
        borderBottomWidth: 1,
        borderColor: colors.grayishGreen,
        paddingVertical: 15,
        marginTop: 10,
        marginBottom: 15,
    },
    detailText: {
        ...appStyles.regularText,
        ...appStyles.fs13,
        color: colors.secondary,
    },
    commentedContainer: {
        ...appStyles.dFlexROW,
        gap: 15,
        borderTopWidth: 1,
        borderColor: colors.lavenderBlush,
        paddingHorizontal: 15,
        paddingVertical: 15,
    },
    cardImage: {
        width: '100%',
        borderRadius: 5,
    },
});

export default LocalGuideDetail;
