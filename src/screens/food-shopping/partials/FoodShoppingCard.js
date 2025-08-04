import React from 'react';
import {Image, Platform, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import appStyles from '../../../styles/StyleSheet';
import {colors} from '../../../styles/Colors';
import {formatDateWithYear} from '../../utils/dateUtils';
import {BASE_URL} from '../../../Config';

function FoodShoppingCard({item, isActive, userInfo}) {
    const navigation = useNavigation();

    return (
        <>
            <View style={[appStyles.relative, Platform.OS === 'ios' ? styles.shadowPropIos : styles.shadowPropAndroid, {
                overflow: 'hidden',
                borderRadius: 12,
            }]}>

                {userInfo?.user?.role !== 'Guest' && (
                    <TouchableOpacity style={[styles.editIcon]}
                                      onPress={() => navigation.navigate(isActive === 'food' ? 'EditFoodItem' : 'EditShoppingItem', {
                                          isActive: isActive,
                                          item,
                                      })}>
                        <Image
                            source={require('../../../assets/media/icons/edit.png')}
                            resizeMode={'contain'} style={{width: 25, height: 25}}
                        />
                    </TouchableOpacity>
                )}

                {
                    item?.image ? (
                        <Image
                            source={{uri: `${BASE_URL}/storage/${item.image}`}}
                            resizeMode={'cover'}
                            style={[styles.cardImage]}
                        />
                    ) : (
                        <Image
                            source={require('../../../assets/media/images/food&shopping-default-card-image.png')}
                            resizeMode={'cover'}
                            style={[styles.cardImage]}
                        />
                    )
                }

                <View style={[styles.cardContentContainer]}>
                    <Text
                        style={[
                            appStyles.semiBoldText,
                            appStyles.fs15,
                            {color: colors.secondary},
                        ]}>
                        {item.name}
                    </Text>
                    {/*<Text*/}
                    {/*    style={[*/}
                    {/*        appStyles.regularText,*/}
                    {/*        appStyles.fs12,*/}
                    {/*        {color: colors.secondary},*/}
                    {/*    ]}>*/}
                    {/*    {item.description ?? ''}*/}
                    {/*</Text>*/}
                    <Text
                        style={[
                            appStyles.regularText,
                            appStyles.fs12,
                            {color: colors.secondary},
                        ]}>
                        Created at: {formatDateWithYear(item.created_at)}
                    </Text>
                    <View
                        style={[appStyles.dFlexROW, appStyles.alignItemsCenter, appStyles.JustifyContentBetween, {gap: 5}]}>
                        <Image source={require('../../../assets/media/icons/location-point.png')}
                               style={{width: 16, height: 16}} resizeMode={'cover'}/>
                        <Text
                            style={[appStyles.flex1, appStyles.fs14, appStyles.regularText, {color: colors.secondary}]}>{item.location ?? ''}</Text>
                    </View>

                    {
                        isActive === 'food' && (
                            <Text
                                style={[
                                    appStyles.regularText,
                                    appStyles.fs13,
                                    {color: colors.primary},
                                ]}>
                                Expiry Dates: {item.expiration_date ?? ''}
                            </Text>
                        )
                    }

                </View>
                <View style={[appStyles.dFlexROW, appStyles.alignItemsCenter, {
                    gap: 10,
                    paddingHorizontal: 15,
                    paddingVertical: 10,
                    borderTopWidth: 1,
                    borderColor: colors.grayishGreen,
                }]}>
                    <View>
                        <Image
                            source={{uri: `${BASE_URL}/storage/${item.user.profile_photo_path}`}}
                            resizeMode={'cover'}
                            style={[styles.blogCardProfile]}
                        />
                    </View>
                    <View style={{maxWidth: '50%'}}>
                        <Text style={[appStyles.semiBoldText, appStyles.fs14, {
                            textTransform: 'capitalize',
                            color: colors.secondary,
                        }]}>By {item.user?.first_name ?? ''} {item.user?.last_name ?? ''}</Text>
                    </View>
                </View>
            </View>
        </>
    );
}

const styles = StyleSheet.create({
    cardImage: {
        width: '100%',
        height: 160,
        borderTopLeftRadius: 10,
        borderTopRightRadius: 10,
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
        paddingHorizontal: 15,
        paddingTop: 15,
        paddingBottom: 10,
        gap: 8,
    },
    blogCardProfile: {
        width: 45,
        height: 45,
        borderRadius: 500,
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

export default FoodShoppingCard;
