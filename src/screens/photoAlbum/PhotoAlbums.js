import React, {useContext, useEffect, useState} from 'react';
import AppLayout from '../layouts/AppLayout';
import {ActivityIndicator, Text, TouchableOpacity, View} from 'react-native';
import appStyles from '../../styles/StyleSheet';
import {colors} from '../../styles/Colors';
import SearchBar from '../../components/SearchBar';
import PhotoAlbumCard from './partials/PhotoAlbumCard';
import {AuthContext} from '../../context/AuthContext';
import ButtonStyles from '../../styles/ButtonStyles';
import {performGetDataRequestBySearch} from '../../api/services/AppService';

function PhotoAlbums({navigation}) {
    const {userInfo} = useContext(AuthContext);

    const [photoAlbums, setPhotoAlbums] = useState([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [loadingLoadMore, setLoadingLoadMore] = useState(false);
    const [offset, setOffset] = useState(0);
    const [hasMore, setHasMore] = useState(true);
    const limit = 10;
    const [totalPhotoAlbums, setTotalPhotoAlbums] = useState(0);

    const fetchData = async () => {
        try {
            if (offset === 0) {
                setLoading(true);
            } else {
                setLoadingLoadMore(true);
            }

            const url = 'guest/photo-album/album-photos';
            const response = await performGetDataRequestBySearch(url, userInfo.token, limit, offset, search);

            if (response.success) {
                setTotalPhotoAlbums(response.data.totalAlbums);
                const newData = response.data.albums;

                console.log("newData");
                console.log(response.data);

                if (offset === 0) {
                    setPhotoAlbums(newData);
                } else {
                    setPhotoAlbums(prevData => [...prevData, ...newData]);
                }

                setHasMore(newData.length > 0);
            } else {
                console.error('Failed to fetch data:', response.message);
            }
        } catch (error) {
            console.error('Error fetching:', error.message);
        } finally {
            if (offset === 0) {
                setLoading(false);
            } else {
                setLoadingLoadMore(false);
            }
        }
    };

    useEffect(() => {
        fetchData();
    }, [userInfo, offset, search]);

    const handleLoadMore = () => {
        if (!loading && !loadingLoadMore && hasMore) {
            setOffset(prevOffset => prevOffset + limit);
        }
    };

    return (
        <AppLayout title={'Photo Albums'}>
            <Text style={[appStyles.semiBoldText, appStyles.fs16, {color: colors.secondary}]}>Albums</Text>

            {/*{!loading && (<></>*/}
            {/*)}*/}
                <View style={{marginTop: 18}}>
                    <SearchBar text="Search by name" setSearch={setSearch}/>
                </View>
            <View style={[appStyles.flex1, {gap: 30, marginTop: 20}]}>
                {loading ? (
                    <View style={appStyles.loaderContainer}>
                        <ActivityIndicator size="large" color={colors.primary}/>
                    </View>
                ) : photoAlbums.length > 0 ? (
                    photoAlbums.map((data, index) => (
                        <PhotoAlbumCard
                            key={index}
                            photoAlbum={data}
                            userInfo={userInfo}
                        />
                    ))
                ) : (
                    <View style={[appStyles.flex1, appStyles.JustifyContentCenter, appStyles.alignItemsCenter]}>
                        <Text style={[appStyles.boldText, appStyles.fs20, appStyles.capitalize, {
                                color: colors.lightGray2,
                                textAlign: 'center',
                            }]}>
                            No Photo Albums available
                        </Text>
                    </View>
                )}

                {hasMore && photoAlbums.length < totalPhotoAlbums && !loading && !loadingLoadMore && (
                    <TouchableOpacity onPress={handleLoadMore} style={[ButtonStyles.secondaryBtn, {marginTop: 20}]}>
                        <Text
                            style={[appStyles.semiBoldText, appStyles.fs14, appStyles.textCenter, {color: colors.white}]}>
                            Load More
                        </Text>
                    </TouchableOpacity>
                )}

                {loadingLoadMore && hasMore && (
                    <ActivityIndicator size="large" color={colors.primary} style={{marginTop: 20}}/>
                )}

            </View>
        </AppLayout>
    );
}

export default PhotoAlbums;
