import React, {useContext, useEffect, useState} from 'react';
import AppLayout from '../layouts/AppLayout';
import {ActivityIndicator, Text, TouchableOpacity, View} from 'react-native';
import appStyles from '../../styles/StyleSheet';
import {colors} from '../../styles/Colors';
import ButtonStyles from '../../styles/ButtonStyles';
import SearchBar from '../../components/SearchBar';
import FoodShoppingCard from './partials/FoodShoppingCard';
import {AuthContext} from '../../context/AuthContext';
import {performGetDataRequestBySearch} from '../../api/services/AppService';

function FoodShopping({navigation}) {
    const {userInfo} = useContext(AuthContext);
    const [isActive, setIsActive] = useState('food');

    const [itemData, setItemData] = useState([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [loadingLoadMore, setLoadingLoadMore] = useState(false);
    const [offset, setOffset] = useState(0);
    const [hasMore, setHasMore] = useState(true);
    const limit = 8;
    const [totalItems, setTotalItems] = useState(0);

    const fetchData = async () => {
        try {
            if (offset === 0) {
                setLoading(true);
            } else {
                setLoadingLoadMore(true);
            }

            let url = isActive === 'food' ? 'guest/food-items/food-list' : 'guest/food-items/shopping-list';

            const response = await performGetDataRequestBySearch(url, userInfo.token, limit, offset, search);

            if (response.success) {
                setTotalItems(isActive === 'food' ? response.data.totalFoodItems : response.data.totalShoppingItems);
                const newData = isActive === 'food' ? response.data.foodItems : response.data.shoppingItems || [];

                if (offset === 0) {
                    setItemData(newData);
                } else {
                    setItemData(prevData => [...prevData, ...newData]);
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
    }, [userInfo, offset, search, isActive]);

    const handleLoadMore = () => {
        if (!loading && !loadingLoadMore && hasMore) {
            setOffset(prevOffset => prevOffset + limit);
        }
    };

    return (<AppLayout title={isActive === 'food' ? 'Food Items' : 'Shopping Items'}>
        <View style={[appStyles.dFlexROW, appStyles.JustifyContentBetween, appStyles.alignItemsCenter]}>
            <Text style={[appStyles.semiBoldText, appStyles.fs16, {color: colors.secondary}]}>
                {isActive === 'food' ? 'Food' : 'Shopping'}
            </Text>
            {userInfo?.user?.role !== 'Guest' && (

                <TouchableOpacity
                    onPress={() => navigation.navigate(isActive === 'food' ? 'AddFoodItem' : 'AddShoppingItem', {isActive: isActive})}
                    style={[ButtonStyles.secondaryBtn, {paddingHorizontal: 25, paddingVertical: 12}]}>
                    <Text style={[appStyles.semiBoldText, appStyles.fs12, appStyles.textCenter, {color: colors.white}]}>
                        {isActive === 'food' ? 'Add Food Item' : 'Add Shopping Item'}
                    </Text>
                </TouchableOpacity>
            )}
        </View>
        <View style={[appStyles.dFlexROW, appStyles.alignItemsCenter, appStyles.JustifyContentBetween, {
            gap: 10, marginTop: 15,
        }]}>
            <TouchableOpacity
                style={[isActive === 'food' ? ButtonStyles.primaryBtn : ButtonStyles.grayBtn, {flex: 0.5}]}
                onPress={() => setIsActive('food')}>
                <Text
                    style={[isActive === 'food' ? appStyles.semiBoldText : appStyles.regularText, appStyles.fs14, appStyles.textCenter,
                        {color: isActive === 'food' ? colors.white : colors.secondary}]}>
                    Food
                </Text>
            </TouchableOpacity>
            <TouchableOpacity
                style={[isActive === 'shopping' ? ButtonStyles.primaryBtn : ButtonStyles.grayBtn, {flex: 0.5}]}
                onPress={() => setIsActive('shopping')}>
                <Text
                    style={[isActive === 'shopping' ? appStyles.semiBoldText : appStyles.regularText, appStyles.fs14, appStyles.textCenter,
                        {color: isActive === 'shopping' ? colors.white : colors.secondary}]}>
                    Shopping
                </Text>
            </TouchableOpacity>
        </View>

        <View style={{marginTop: 18}}>
            <SearchBar text="Search by name" setSearch={setSearch}/>
        </View>

        <View style={[appStyles.flex1, {gap: 30, marginTop: 20}]}>

            {loading ? (
                <View style={appStyles.loaderContainer}>
                    <ActivityIndicator size="large" color={colors.primary}/>
                </View>
            ) : itemData?.length > 0 ? (
                itemData.map((data, index) => (
                    <FoodShoppingCard
                        key={index}
                        item={data}
                        isActive={isActive}
                        userInfo={userInfo}
                    />
                ))
            ) : (
                <View style={[appStyles.flex1, appStyles.JustifyContentCenter, appStyles.alignItemsCenter]}>
                    <Text style={[appStyles.boldText, appStyles.fs22, appStyles.capitalize, {
                        color: colors.lightGray2,
                        textAlign: 'center',
                    }]}>
                        No Item available
                    </Text>
                </View>
            )}

            {/* Load more button */}
            {hasMore && itemData.length < totalItems && !loading && !loadingLoadMore && (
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
    </AppLayout>);
}

export default FoodShopping;
