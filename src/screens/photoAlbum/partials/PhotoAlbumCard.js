import React from 'react';
import {Image, Platform, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {useNavigation} from '@react-navigation/native';
import appStyles from '../../../styles/StyleSheet';
import {colors} from '../../../styles/Colors';
import {BASE_URL} from '../../../Config';

function PhotoAlbumCard({photoAlbum, userInfo}) {
    const navigation = useNavigation();
    return (
        <>
            <View
                style={[appStyles.relative, Platform.OS === 'ios' ? styles.shadowPropIos : styles.shadowPropAndroid, {borderRadius: 10}]}>
                <TouchableOpacity
                    onPress={() => navigation.navigate('PhotoAlbumView', {
                        photoAlbumId: photoAlbum.id,
                        houseName: photoAlbum?.house?.HouseName,
                    })}>

                    <View>
                        {
                            photoAlbum.name === 'General' ? (
                                <Image
                                    source={{uri: `${photoAlbum?.image}`}}
                                    resizeMode={'contain'}
                                    style={[styles.cardImage]}
                                />
                            ) : (
                                <Image
                                    source={{uri: `${photoAlbum?.image}`}}
                                    resizeMode={'cover'}
                                    style={[styles.cardImage]}
                                />
                            )
                        }


                        <View style={[styles.albumLabel]}>
                            <Text style={[styles.label]}>
                                Albums ({photoAlbum?.nested_albums?.length || 0}) Photos
                                ({photoAlbum?.photos?.length || 0})
                            </Text>
                        </View>
                    </View>

                    <View style={[styles.cardContentContainer]}>

                        <View style={[appStyles.dFlexROW, appStyles.alignItemsCenter, appStyles.JustifyContentBetween]}>

                            <View>
                                {
                                    photoAlbum?.house?.HouseName && (
                                        <Text style={[appStyles.semiBoldText, appStyles.fs13, appStyles.capitalize, {
                                            color: colors.primary,
                                            marginVertical: 7,
                                            borderRadius: 8,
                                            backgroundColor: colors.primaryLight6,
                                            paddingHorizontal: 15,
                                            paddingVertical: 10,
                                            alignSelf: 'flex-start',
                                        }]}>
                                            {photoAlbum?.house?.HouseName ?? 'No House Name'}
                                        </Text>
                                    )
                                }
                            </View>
                        </View>

                        <Text
                            style={[
                                appStyles.semiBoldText,
                                appStyles.fs15,
                                appStyles.capitalize,
                                {color: colors.secondary, marginBottom: 5, marginLeft: 6},
                            ]}>
                            {photoAlbum.name}
                        </Text>
                        <Text
                            style={[
                                appStyles.regularText,
                                appStyles.fs13,
                                {color: colors.secondary, marginBottom: 5, marginLeft: 7},
                            ]}>
                            {photoAlbum.description ?? ''}
                        </Text>
                    </View>
                </TouchableOpacity>


                {/*<View style={{flexDirection: 'row', marginLeft: 7, marginTop: 5, gap: 15}}>*/}
                {/*    <Text style={[appStyles.fs13, {color: colors.gray}]}>*/}
                {/*    </Text>*/}
                {/*    <Text style={[appStyles.fs13, {color: colors.gray}]}>*/}
                {/*    </Text>*/}
                {/*</View>*/}


                <View style={[styles.profileContainer, appStyles.dFlexROW, appStyles.alignItemsCenter, {gap: 10}]}>
                    <View>

                        {photoAlbum?.user?.profile_photo_path ? (
                            <Image
                                source={{uri: `${BASE_URL}/storage/${photoAlbum?.user?.profile_photo_path}`}}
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
                    <View style={[appStyles.flex1]}>
                        <Text style={[appStyles.semiBoldText, appStyles.fs15, {
                            textTransform: 'capitalize',
                            color: colors.secondary,
                        }]}>By {photoAlbum?.user?.first_name ?? userInfo.primaryUser.full_name ?? 'Administrator'} {photoAlbum?.user?.last_name}</Text>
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
        padding: 15,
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
    albumLabelContainer: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
    },
    albumLabel: {
        position: 'absolute',
        zIndex: 99,
        left: 10,
        bottom: 10,
    },
    label: {
        fontSize: 12,
        fontWeight: '600',
        color: colors.white,
        backgroundColor: '#00000090',
        paddingHorizontal: 10,
        paddingVertical: 8,
        borderRadius: 5,
        textAlign: 'center',
        alignSelf: 'center',
    },
});

export default PhotoAlbumCard;
