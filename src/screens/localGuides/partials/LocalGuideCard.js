import React, {useState} from 'react';
import {Image, Platform, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import appStyles from '../../../styles/StyleSheet';
import {colors} from '../../../styles/Colors';
import {formatDate} from '../../utils/dateUtils';
import {BASE_URL} from '../../../Config';
import {htmlView, truncateHtml, truncateText} from '../../utils/textUtils';
import {StarRatingDisplay} from 'react-native-star-rating-widget';

function LocalGuideCard({localGuide, userInfo}) {
    const [isPopUpVisible, setIsPopUpVisible] = useState(false);
    const navigation = useNavigation();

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

    const averageRating = calculateAverageRating(localGuide?.reviews);

    // console.log('');
    // console.log('');
    // console.log('');
    // console.log(localGuide);

    return (
        <>
            <View
                style={[appStyles.relative, Platform.OS === 'ios' ? styles.shadowPropIos : styles.shadowPropAndroid, {borderRadius: 10}]}>

                {userInfo?.user.role === 'Administrator' && (
                    <>
                        <TouchableOpacity style={[styles.editIcon]}
                                          onPress={() => setIsPopUpVisible(visible => !visible)}>
                            <Image
                                source={require('../../../assets/media/icons/dots-three.png')}
                                resizeMode={'contain'} style={{width: 25, height: 25}}
                            />
                        </TouchableOpacity>
                        {
                            isPopUpVisible && (
                                <>
                                    <TouchableOpacity style={styles.overlay}
                                                      onPress={() => setIsPopUpVisible(visible => !visible)}/>
                                    <TouchableOpacity onPress={() => {
                                        navigation.navigate('EditLocalGuide', {localGuide});
                                        setIsPopUpVisible(visible => !visible);
                                    }} style={[styles.popUp]}>
                                        <Text style={[appStyles.regularText, appStyles.fs13, appStyles.capitalize, {
                                            color: colors.secondary,
                                            paddingVertical: 10,
                                            paddingHorizontal: 15,
                                        }]}>Edit Local Guide</Text>
                                    </TouchableOpacity>
                                </>
                            )
                        }

                    </>
                )}

                <View style={[styles.cardContentContainer]}>
                    <TouchableOpacity onPress={() => navigation.navigate('LocalGuideDetail', {localGuide})}
                                      style={[{gap: 8}]}>
                        {
                            localGuide?.image ? (
                                <Image
                                    source={{uri: `${BASE_URL}/storage/${localGuide.image}`}}
                                    resizeMode={'cover'}
                                    style={[styles.cardImage]}
                                />
                            ) : (
                                <Image
                                    source={require('../../../assets/media/images/localGuide-card-default-image.png')}
                                    resizeMode={'cover'}
                                    style={[styles.cardImage]}
                                />
                            )
                        }
                        <Text style={[appStyles.semiBoldText, appStyles.fs14, appStyles.capitalize, {
                            color: colors.primary,
                            marginVertical: 5,
                            backgroundColor: colors.primaryLight6,
                            paddingHorizontal: 12,
                            paddingVertical: 10,
                            borderRadius: 8,
                            alignSelf: 'flex-start',
                            marginHorizontal: 18,
                        }]}>{localGuide?.category?.name ?? ''}</Text>
                        <Text
                            style={[
                                appStyles.semiBoldText,
                                appStyles.fs16,
                                {color: colors.secondary, marginBottom: 5, marginHorizontal: 20},
                            ]}>
                            {localGuide.title ?? ''}
                        </Text>
                        {isHTML(localGuide.description) ? (
                            <Text style={[{marginHorizontal: 20}]}>
                                {htmlView(truncateHtml(localGuide.description, 90))}
                            </Text>
                        ) : (
                            <Text
                                style={[
                                    appStyles.regularText,
                                    appStyles.fs14,
                                    {color: colors.secondary, lineHeight: 20, marginHorizontal: 20},
                                ]}>
                                {truncateText(localGuide.description, 90) ?? ''}
                            </Text>
                        )}
                    </TouchableOpacity>
                </View>

                <View style={[appStyles.dFlexROW, appStyles.alignItemsCenter, {
                    marginBottom: 15,
                    marginTop: 10,
                    paddingLeft: 23,
                }]}>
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
                                            ? require('../../../assets/media/icons/ratingStar.png') // Full star image
                                            : require('../../../assets/media/icons/ratingStarGray.png') // Gray star image
                                    }
                                    style={{width: size, height: size}}
                                    resizeMode="contain"
                                />
                            );
                        }}
                    />
                    <Text
                        style={[appStyles.regularText, appStyles.fs14, {color: colors.darkBeige}]}>{parseFloat(averageRating)}.0</Text>
                </View>

                <View style={[styles.profileContainer, appStyles.dFlexROW, appStyles.alignItemsCenter, {gap: 10}]}>
                    <View>

                        {localGuide?.user?.profile_photo_path ? (
                            <Image
                                source={{uri: `${BASE_URL}/storage/${localGuide?.user?.profile_photo_path}`}}
                                resizeMode={'cover'}
                                style={[styles.blogCardProfile]}
                            />
                        ) : (
                            <>
                                <Image
                                    source={require('../../../assets/media/icons/default-profile-photo.png')}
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
                            By {localGuide?.user?.first_name ?? 'No Name'} {localGuide?.user?.last_name ?? ''}
                        </Text>
                    </View>
                    <View style={[appStyles.dFlexROW, appStyles.alignItemsCenter, {gap: 5}]}>
                        <Text style={[appStyles.regularText, appStyles.fs20, {color: colors.darkBeige}]}>•</Text>
                        <Text
                            style={[appStyles.regularText, appStyles.fs14, {color: colors.darkBeige}]}>{formatDate(localGuide.created_at)}</Text>
                    </View>
                </View>
            </View>
        </>
    );
}

const styles = StyleSheet.create({
    cardImage: {
        width: '100%',
        borderTopLeftRadius: 10,
        borderTopRightRadius: 10,
        height: 220,
    },
    editIcon: {
        position: 'absolute',
        top: 12,
        right: 12,
        width: 25,
        height: 25,
        zIndex: 1,
    },
    cardContentContainer: {
        // padding: 18,
        gap: 8,
    },
    blogCardProfile: {
        width: 45,
        height: 45,
        borderRadius: 500,
    },
    profileContainer: {
        borderTopWidth: 1,
        borderColor: colors.grayishGreen,
        paddingHorizontal: 15,
        paddingVertical: 10,
    },
    popUp: {
        position: 'absolute',
        top: 45,
        right: 12,
        width: 'auto',
        backgroundColor: colors.white,
        borderRadius: 4,
        zIndex: 2,
    },
    overlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 1,
    },
    shadowPropIos: {
        shadowColor: 'rgba(57,55,55,0.15)',
        shadowOffset: {width: 0, height: 5},
        shadowOpacity: 0.9,
        shadowRadius: 15,
        backgroundColor: '#ffffff',
    },
    shadowPropAndroid: {
        elevation: 10,
        shadowOffset: {width: 0, height: 5},
        shadowOpacity: 0.2,
        borderRadius: 8,
        backgroundColor: '#ffffff',
    },
});

export default LocalGuideCard;
