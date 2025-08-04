import React, { useContext, useEffect, useState } from 'react';
import AppLayout from '../layouts/AppLayout';
import { ActivityIndicator, Text, TouchableOpacity, View } from 'react-native';
import appStyles from '../../styles/StyleSheet';
import { colors } from '../../styles/Colors';
import ButtonStyles from '../../styles/ButtonStyles';
import AlbumCard from './partials/AlbumCard';
import { AuthContext } from '../../context/AuthContext';
import { getAlbumPhotos } from '../../api/services/PhotoAlbumService';
import DropDownPicker from 'react-native-dropdown-picker';
import { useNavigation, useRoute } from '@react-navigation/native';

function PhotoAlbumView() {
    const { userInfo } = useContext(AuthContext);
    const navigation = useNavigation();
    const route = useRoute();
    const { photoAlbumId, houseName } = route.params;

    const [photos, setPhotos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadingLoadMore, setLoadingLoadMore] = useState(false);
    const [offset, setOffset] = useState(0);
    const [search, setSearch] = useState('');
    const [hasMore, setHasMore] = useState(true);
    const [isSave, setIsSave] = useState(false);
    const limit = 5000;
    const [totalAlbumsPhoto, setTotalAlbumsPhoto] = useState(0);

    const [open, setOpen] = useState(false);
    const [items, setItems] = useState([
        { label: 'Oldest', value: 'asc' },
        { label: 'Newest', value: 'desc' },
    ]);
    const [orderBy, setOrderBy] = useState(items[1].value);

    const fetchAlbumPhotosData = async () => {
        try {
            if (offset === 0) {
                setLoading(true);
            } else {
                setLoadingLoadMore(true);
            }

            const response = await getAlbumPhotos(userInfo.token, limit, offset, search, orderBy, photoAlbumId);

            if (response.success) {
                setTotalAlbumsPhoto(response.data.photosCount);
                const newData = response.data.albums || [];

                // Extract albums
                const formattedAlbums = newData
                    .filter(item => item.nested_albums || item.photos)
                    .map(album => ({
                        ...album,
                        type: 'Album',
                        photoCount: album.photos ? album.photos.length : 0,
                        nestedAlbumsCount: album.nested_albums ? album.nested_albums.length : 0,
                        albumImage: album.photos?.length > 0 ? album.photos[0].path : null,
                    }));

                // Extract photos
                const formattedPhotos = newData
                    .filter(item => !item.nested_albums && !item.photos)
                    .map(photo => ({
                        ...photo,
                        type: 'Photo',
                    }));

                // Combine & sort by `created_at`
                const combinedData = [...formattedAlbums, ...formattedPhotos].sort(
                    (a, b) => new Date(b.created_at) - new Date(a.created_at)
                );

                if (offset === 0) {
                    setPhotos(combinedData);
                } else {
                    setPhotos(prevData => [...prevData, ...combinedData]);
                }

                // ✅ Check if we have loaded all data
                const totalFetchedRecords = combinedData.length;
                setHasMore(totalFetchedRecords < totalAlbumsPhoto);
            } else {
                console.error('Failed to fetch data:', response.message);
            }
        } catch (error) {
            console.error('Error fetching albums and photos:', error.message);
        } finally {
            setLoading(false);
            setLoadingLoadMore(false);
        }
    };

    useEffect(() => {
        setOffset(0);
        fetchAlbumPhotosData(true);
    }, [photoAlbumId, userInfo, isSave, orderBy]);

    // Load more function
    const handleLoadMore = () => {
        if (!loading && !loadingLoadMore && hasMore) {
            setOffset(prevOffset => prevOffset + limit);
        }
    };

    // Fetch new data when offset changes
    useEffect(() => {
        if (offset > 0) {
            fetchAlbumPhotosData();
        }
    }, [offset]);

    return (
        <AppLayout title={'Album View'} backBtn={true}>
            <View
                style={[appStyles.dFlexROW, appStyles.JustifyContentBetween, appStyles.alignItemsCenter, { marginBottom: 20 }]}
            >
                <Text
                    style={[
                        appStyles.flex1,
                        appStyles.semiBoldText,
                        appStyles.fs15,
                        { color: colors.secondary },
                        appStyles.capitalize
                    ]}
                >
                    {houseName ?? ''}
                </Text>
                {userInfo?.user?.role !== 'Guest' && (
                    <TouchableOpacity
                        onPress={() => navigation.navigate('AddPhotoAlbum', { albumId: photoAlbumId, setIsSave })}
                        style={[ButtonStyles.secondaryBtn, { paddingHorizontal: 22, paddingVertical: 12 }]}
                    >
                        <Text style={[appStyles.semiBoldText, appStyles.fs12, appStyles.textCenter, { color: colors.white }]}>
                            Add New Photo
                        </Text>
                    </TouchableOpacity>
                )}
            </View>

            {/* Sorting Dropdown */}
            {/*<View style={[appStyles.dFlexROW, appStyles.alignItemsCenter, appStyles.JustifyContentBetween,{marginBottom: 30}]}>*/}
            {/*    <Text style={[appStyles.semiBoldText, appStyles.fs15, {color: colors.secondary}]}>Order By:</Text>*/}
            {/*    <View>*/}
            {/*        <DropDownPicker*/}
            {/*            open={open}*/}
            {/*            value={orderBy}*/}
            {/*            items={items}*/}
            {/*            setOpen={setOpen}*/}
            {/*            setValue={setOrderBy}*/}
            {/*            setItems={setItems}*/}
            {/*            searchable={false}*/}
            {/*            listMode="SCROLLVIEW"*/}
            {/*            textStyle={{*/}
            {/*                ...appStyles.fs11,*/}
            {/*                ...appStyles.regularText,*/}
            {/*                color: colors.secondary,*/}
            {/*            }}*/}
            {/*            style={{*/}
            {/*                width: 140,*/}
            {/*                borderWidth: 1,*/}
            {/*                borderColor: colors.lightGray,*/}
            {/*                paddingHorizontal: 15,*/}
            {/*                paddingVertical: 10,*/}
            {/*            }}*/}
            {/*            dropDownContainerStyle={{*/}
            {/*                backgroundColor: colors.white,*/}
            {/*                borderColor: colors.darkWhite,*/}
            {/*                borderWidth: 0,*/}
            {/*                width: 140,*/}
            {/*            }}*/}
            {/*        />*/}
            {/*    </View>*/}
            {/*</View>*/}

            {loading ? (
                <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 20 }} />
            ) : (
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10 }}>
                    {photos.length > 0 ? (
                        photos.map((item, index) => (
                            <AlbumCard key={index} item={item} setIsSave={setIsSave} userInfo={userInfo} />
                        ))
                    ) : (
                        <View style={[appStyles.dFlexROW,appStyles.alignItemsCenter,appStyles.JustifyContentCenter,{width: '100%',marginTop: 30}]}>
                            <Text style={{ textAlign: 'center', color: colors.lightGray2 }}>No Albums or Photos available</Text>
                        </View>
                    )}
                </View>
            )}

            {/* ✅ Hide "Load More" Button if all records are loaded */}
            {hasMore && !loading && !loadingLoadMore && (
                <TouchableOpacity onPress={handleLoadMore} style={[ButtonStyles.secondaryBtn, { marginTop: 20 }]}>
                    <Text style={[appStyles.semiBoldText, appStyles.fs14, appStyles.textCenter, { color: colors.white }]}>
                        Load More
                    </Text>
                </TouchableOpacity>
            )}

            {loadingLoadMore && <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 20 }} />}
        </AppLayout>
    );
}

export default PhotoAlbumView;
