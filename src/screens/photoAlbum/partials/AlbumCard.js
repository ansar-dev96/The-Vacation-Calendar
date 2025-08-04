import React from 'react';
import {Image, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {colors} from '../../../styles/Colors';
import {useNavigation} from '@react-navigation/native';
import {BASE_URL} from '../../../Config';

function AlbumCard({item, setIsSave, userInfo}) {
    const navigation = useNavigation();
    const isAlbum = item.type === 'Album';

    // const albumImage = item.path
    //     ? `${item.path}`
    //     : item.photos?.length > 0
    //         ? `${item.photos[0].path}`
    //         : 'https://via.placeholder.com/150';


    const albumImage = isAlbum
        ? item.image || (item.nested_albums?.[0]?.image ? `${BASE_URL}/storage/${item.nested_albums[0].image}` : 'https://via.placeholder.com/150')
        : item.path ? `${BASE_URL}/storage/${item.path}` : 'https://via.placeholder.com/150';


    return (
        <TouchableOpacity
            style={styles.cardContainer}
            onPress={() => {
                if (isAlbum) {
                    navigation.push('PhotoAlbumView', {photoAlbumId: item.id, houseName: item.house?.HouseName});
                }
            }}

        >
            <View style={{position: 'relative'}}>
                <View style={[styles.albumLabel]}>
                    {item.type === 'Album' && ( // Only show label if it's an album
                        <Text style={[styles.label]}>
                            {item.nestedAlbumsCount > 0
                                ? `Album (${item.nestedAlbumsCount}) Photos (${item.photoCount})`
                                : `Photos (${item.photoCount})`}
                        </Text>
                    )}
                </View>



                <Image source={{uri: albumImage}} style={styles.cardMainImage} resizeMode="cover"/>
            </View>

            <View style={styles.textContainer}>
                <Text style={styles.titleText}>{item.name || item.description}</Text>
            </View>

            {userInfo?.user.role === 'Administrator' && !isAlbum && (
                <TouchableOpacity style={styles.editIcon}
                                  onPress={() => navigation.navigate('EditPhotoAlbum', {item, setIsSave})}>
                    <Image
                        source={require('../../../assets/media/icons/edit.png')}
                        resizeMode={'contain'}
                        style={{width: 22, height: 22}}
                    />
                </TouchableOpacity>
            )}
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    cardContainer: {
        width: '48%',
        marginBottom: 10,
        borderRadius: 12,
        overflow: 'hidden',
        backgroundColor: colors.white,
        shadowColor: '#000',
        shadowOffset: {width: 0, height: 2},
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    albumLabel: {
        position: 'absolute',
        zIndex: 99,
        left: 0,
        right: 0,
        bottom: 5,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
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

    cardMainImage: {
        width: '100%',
        height: 200,
        borderRadius: 12,
    },
    textContainer: {
        padding: 10,
        alignItems: 'center',
    },
    titleText: {
        fontSize: 14,
        fontWeight: 'bold',
        color: colors.black,
        textAlign: 'center',
    },
    photoCount: {
        fontSize: 12,
        color: colors.primary,
        marginTop: 2,
    },
    editIcon: {
        position: 'absolute',
        top: 10,
        right: 10,
        width: 22,
        height: 22,
        zIndex: 1,
    },
});

export default AlbumCard;
