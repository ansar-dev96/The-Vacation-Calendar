import React, {useContext, useEffect, useState} from 'react';
import {ActivityIndicator, Text, TouchableOpacity, View} from 'react-native';
import AppLayout from '../layouts/AppLayout';
import appStyles from '../../styles/StyleSheet';
import {colors} from '../../styles/Colors';
import ButtonStyles from '../../styles/ButtonStyles';
import Filter from '../../components/Filter';
import LocalGuideCard from './partials/LocalGuideCard';
import {AuthContext} from '../../context/AuthContext';
import {useLocalGuideStore} from '../../store/LocalGuideStore';
import {performGetDataRequest} from '../../api/services/AppService';

function LocalGuide({navigation, route}) {
    const {userInfo} = useContext(AuthContext);
    const {localGuideCategories, setLocalGuideCategories} = useLocalGuideStore();
    const localGuideParams = route?.params?.blogParams || 'all';

    const [localGuides, setLocalGuide] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadingLoadMore, setLoadingLoadMore] = useState(false);
    const [offset, setOffset] = useState(0);
    const [hasMore, setHasMore] = useState(true);
    const limit = 10;
    const [totalLocalGuides, setTotalLocalGuides] = useState(0);

    const fetchData = async (category) => {
        try {
            if (offset === 0) {
                setLoading(true);
            } else {
                setLoadingLoadMore(true);
            }

            const url = 'guest/local-guide/local-guide-list';
            const response = await performGetDataRequest(url, userInfo.token, limit, offset, category);

            if (response.success) {
                setLocalGuideCategories(response.data.localGuideCategories);
                setTotalLocalGuides(response.data.totalLocalGuides);
                const newData = response.data.localGuides;

                if (offset === 0) {
                    setLocalGuide(newData);
                } else {
                    setLocalGuide(prevData => [...prevData, ...newData]);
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
        fetchData(localGuideParams);
    }, [userInfo, offset, localGuideParams]);

    const handleLoadMore = () => {
        if (!loading && !loadingLoadMore && hasMore) {
            setOffset(prevOffset => prevOffset + limit);
        }
    };

    return (
        <AppLayout title={'Local Guide'} backBtn={false}>
            {!loading && (
                <View style={[appStyles.dFlexROW, appStyles.JustifyContentBetween, appStyles.alignItemsCenter]}>
                    <Text style={[appStyles.semiBoldText, appStyles.fs16, {color: colors.secondary}]}>Guides</Text>
                    {userInfo?.user?.role !== 'Guest' && (
                        <TouchableOpacity onPress={() => navigation.navigate('AddLocalGuide')}
                                          style={[ButtonStyles.secondaryBtn, {paddingHorizontal: 22, paddingVertical: 12}]}>
                            <Text
                                style={[appStyles.semiBoldText, appStyles.fs12, appStyles.textCenter, {color: colors.white}]}>Add
                                New Local Guide</Text>
                        </TouchableOpacity>
                    )}
                </View>
            )}

            {!loading && localGuideCategories?.length > 0 && (
                <Filter filterData={localGuideCategories || []} selectedParam={localGuideParams}
                        toNavigate="LocalGuide"/>
            )}


            <View style={[appStyles.flex1, {gap: 25}]}>


                {loading ? (
                    <View style={appStyles.loaderContainer}>
                        <ActivityIndicator size="large" color={colors.primary}/>
                    </View>
                ) : localGuides.length > 0 ? (
                    localGuides.map((data, index) => (
                        <LocalGuideCard
                            key={index}
                            localGuide={data}
                            userInfo={userInfo}
                        />
                    ))
                ) : (
                    <View style={[appStyles.flex1, appStyles.JustifyContentCenter, appStyles.alignItemsCenter]}>
                        <Text style={[appStyles.boldText, appStyles.fs22, appStyles.capitalize, {
                            color: colors.lightGray2,
                            textAlign: 'center',
                        }]}>
                            No Local Guide available
                        </Text>
                    </View>
                )}

                {/* Load more button */}
                {hasMore && localGuides.length < totalLocalGuides && !loading && !loadingLoadMore && (
                    <TouchableOpacity onPress={handleLoadMore} style={[ButtonStyles.secondaryBtn, {marginTop: 20}]}>
                        <Text
                            style={[appStyles.semiBoldText, appStyles.fs14, appStyles.textCenter, {color: colors.white}]}>
                            Load More
                        </Text>
                    </TouchableOpacity>
                )}

                {/* Loader for loading more blogs */}
                {loadingLoadMore && hasMore && (
                    <ActivityIndicator size="large" color={colors.primary} style={{marginTop: 20}}/>
                )}


            </View>


        </AppLayout>
    );
}

export default LocalGuide;
