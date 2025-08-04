import React, {useContext, useEffect, useState} from 'react';
import AppLayout from '../layouts/AppLayout';
import {ActivityIndicator, Text, TouchableOpacity, View} from 'react-native';
import appStyles from '../../styles/StyleSheet';
import {colors} from '../../styles/Colors';
import ButtonStyles from '../../styles/ButtonStyles';
import GuestBookCard from './partials/GuestBookCard';
import {AuthContext} from '../../context/AuthContext';
import {performGetDataRequestBySearch} from '../../api/services/AppService';
import PhotoAlbumCard from '../photoAlbum/partials/PhotoAlbumCard';

function GuestBook({navigation}) {
    const {userInfo} = useContext(AuthContext);
    const [guestBooks, setGuestBooks] = useState([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [loadingLoadMore, setLoadingLoadMore] = useState(false);
    const [offset, setOffset] = useState(0);
    const [hasMore, setHasMore] = useState(true);
    const limit = 10;
    const [totalGuestBook, setTotalGuestBook] = useState(0);

    const fetchData = async () => {
        try {
            if (offset === 0) {
                setLoading(true);
            } else {
                setLoadingLoadMore(true);
            }

            const url = 'guest/guest-book/guest-book-list';
            const response = await performGetDataRequestBySearch(url, userInfo.token, limit, offset, search);

            if (response.success) {
                setTotalGuestBook(response.data.totalGuestBooks);
                const newData = response.data.data;

                if (offset === 0) {
                    setGuestBooks(newData);
                } else {
                    setGuestBooks(prevData => [...prevData, ...newData]);
                }

                setHasMore(newData.length > 0);
            } else {
                console.error('Failed to fetch data:', response.message);
            }
        } catch (error) {
            console.error('Error fetching blogs:', error.message);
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
        <AppLayout title={'Guest Book'}>
            <View style={[appStyles.dFlexROW, appStyles.JustifyContentBetween, appStyles.alignItemsCenter]}>
                <Text style={[appStyles.semiBoldText, appStyles.fs15, {color: colors.secondary}]}>Reviews</Text>
                <TouchableOpacity onPress={() => navigation.navigate('GuestBookReview', { data: {} })}
                                  style={[ButtonStyles.secondaryBtn, {paddingHorizontal: 25, paddingVertical: 12}]}>
                    <Text
                        style={[appStyles.semiBoldText, appStyles.fs12, appStyles.textCenter, appStyles.capitalize, {color: colors.white}]}>Leave
                        a review</Text>
                </TouchableOpacity>
            </View>

            <View style={[appStyles.flex1, {gap: 30}]}>
                {loading ? (
                    <View style={appStyles.loaderContainer}>
                        <ActivityIndicator size="large" color={colors.primary}/>
                    </View>
                ) : guestBooks.length > 0 ? (
                    <View style={[{marginTop: 20, gap: 20}]}>
                        {guestBooks.map((data, index) => (
                            <GuestBookCard
                                key={index}
                                data={data}
                                userInfo={userInfo}
                            />
                        ))}
                    </View>
                ) : (
                    <View style={[appStyles.flex1, appStyles.JustifyContentCenter, appStyles.alignItemsCenter]}>
                        <Text style={[appStyles.boldText, appStyles.fs22, appStyles.capitalize, {
                            color: colors.lightGray2,
                            textAlign: 'center',
                        }]}>
                            No Guest Book available
                        </Text>
                    </View>
                )}

                {/* Load more button */}
                {hasMore && guestBooks.length < totalGuestBook && !loading && !loadingLoadMore && (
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

export default GuestBook;
