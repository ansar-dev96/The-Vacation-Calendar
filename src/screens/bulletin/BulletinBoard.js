import React, {useContext, useEffect, useState} from 'react';
import AppLayout from '../layouts/AppLayout';
import {ActivityIndicator, Text, TouchableOpacity, View} from 'react-native';
import appStyles from '../../styles/StyleSheet';
import {colors} from '../../styles/Colors';
import DropDownPicker from 'react-native-dropdown-picker';
import Filter from '../../components/Filter';
import BulletinCard from './BulletinCard';
import {AuthContext} from '../../context/AuthContext';
import {useBulletinBoardStore} from '../../store/BulletinBoardStore';
import {performGetDataRequestByOrder} from '../../api/services/AppService';
import ButtonStyles from '../../styles/ButtonStyles';

function BulletinBoard({navigation, route}) {
    const {userInfo} = useContext(AuthContext);
    const [open, setOpen] = useState(false);
    const [items, setItems] = useState([
        {label: 'Oldest', value: 'asc'},
        {label: 'Newest', value: 'desc'},
    ]);
    const [orderBy, setOrderBy] = useState(items[1].value);

    const {bulletinBoardCategories, setBulletinBoardCategories} = useBulletinBoardStore();
    const filterParams = route?.params?.blogParams || 'all';
    const [bulletinBoards, setBulletinBoards] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadingLoadMore, setLoadingLoadMore] = useState(false);
    const [offset, setOffset] = useState(0);
    const [hasMore, setHasMore] = useState(true);
    const limit = 5;
    const [totalBulletin, setTotalBulletin] = useState(0);

    const fetchData = async (category) => {
        try {
            if (offset === 0) {
                setLoading(true);
            } else {
                setLoadingLoadMore(true);
            }

            const url = 'guest/bulletin/bulletin-list';
            const response = await performGetDataRequestByOrder(url, userInfo.token, limit, offset, category, orderBy);

            if (response.success) {
                setBulletinBoardCategories(response.data.bulletinsCategories);
                setTotalBulletin(response.data.totalBulletins);
                const newData = response.data.bulletins;

                if (offset === 0) {
                    setBulletinBoards([...newData]);
                } else {
                    setBulletinBoards(prevData => [...prevData, ...newData]);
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
        setTimeout(() => {
            fetchData(filterParams);
        }, 500);
    }, [userInfo, offset, filterParams, orderBy]);

    const handleLoadMore = () => {
        if (!loading && !loadingLoadMore && hasMore) {
            setOffset(prevOffset => prevOffset + limit);
        }
    };

    return (
        <AppLayout title={'Bulletin Board'}>
            <View style={[appStyles.dFlexROW, appStyles.alignItemsCenter, appStyles.JustifyContentBetween]}>
                <Text style={[appStyles.semiBoldText, appStyles.fs15, {color: colors.secondary}]}>Order By:</Text>
                <View>
                    <DropDownPicker
                        open={open}
                        value={orderBy}
                        items={items}
                        setOpen={setOpen}
                        setValue={setOrderBy}
                        setItems={setItems}
                        defaultValue={orderBy}
                        searchable={false}
                        onChangeValue={(val) => console.log('Selected value:', val)}
                        listMode="SCROLLVIEW"
                        textStyle={{
                            ...appStyles.fs11,
                            ...appStyles.regularText,
                            color: colors.secondary,
                        }}
                        style={{
                            width: 140,
                            borderWidth: 1,
                            borderColor: colors.lightGray,
                            paddingHorizontal: 15,
                            paddingVertical: 10,
                        }}
                        dropDownContainerStyle={{
                            backgroundColor: colors.white,
                            borderColor: colors.lightGray,
                            borderWidth: 1,
                            width: 140,
                        }}
                    />
                </View>
            </View>

            {!loading && bulletinBoardCategories?.length > 0 && (
                <Filter filterData={bulletinBoardCategories || []} selectedParam={filterParams}
                        toNavigate="BulletinBoard"/>
            )}

            <View style={[appStyles.flex1, {gap: 20}]}>

                {loading ? (
                    <View style={appStyles.loaderContainer}>
                        <ActivityIndicator size="large" color={colors.primary}/>
                    </View>
                ) : bulletinBoards?.length > 0 ? (
                    bulletinBoards.map((data, index) => (
                        <BulletinCard key={index} bulletin={data}/>
                    ))
                ) : (
                    <View style={[appStyles.flex1, appStyles.JustifyContentCenter, appStyles.alignItemsCenter]}>
                        <Text style={[appStyles.boldText, appStyles.fs22, appStyles.capitalize, {
                            color: colors.lightGray2,
                            textAlign: 'center',
                        }]}>
                            No Bulletin available
                        </Text>
                    </View>
                )}

                {/* Load more button */}
                {hasMore && bulletinBoards.length < totalBulletin && !loading && !loadingLoadMore && (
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

export default BulletinBoard;
