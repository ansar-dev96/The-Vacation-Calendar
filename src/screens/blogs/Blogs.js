import React, {useContext, useEffect, useState} from 'react';
import {ActivityIndicator, Text, TouchableOpacity, View} from 'react-native';
import AppLayout from '../layouts/AppLayout';
import {colors} from '../../styles/Colors';
import appStyles from '../../styles/StyleSheet';
import ButtonStyles from '../../styles/ButtonStyles';
import Filter from '../../components/Filter';
import BlogCard from './partials/BlogCard';
import {AuthContext} from '../../context/AuthContext';
import {useBlogStore} from '../../store/BlogStore';
import {performGetDataRequest} from '../../api/services/AppService';

function Blogs({navigation, route}) {
    const {userInfo} = useContext(AuthContext);
    const {blogCategories, setBlogCategories} = useBlogStore();
    const blogParams = route?.params?.blogParams || 'all';
    const [blogs, setBlogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadingLoadMore, setLoadingLoadMore] = useState(false);
    const [offset, setOffset] = useState(0);
    const [hasMore, setHasMore] = useState(true);
    const limit = 10;
    const [totalBlogs, setTotalBlogs] = useState(0);

    const fetchData = async (category) => {
        try {
            if (offset === 0) {
                setLoading(true);
            } else {
                setLoadingLoadMore(true);
            }

            const url = 'guest/blog/blog-list';
            const response = await performGetDataRequest(url, userInfo.token, limit, offset, category);
            if (response.success) {
                setBlogCategories(response.data.blogCategories);
                setTotalBlogs(response.data.totalBlogs);
                const newBlogs = response.data.Blogs;

                if (offset === 0) {
                    setBlogs(newBlogs);
                } else {
                    setBlogs(prevBlogs => [...prevBlogs, ...newBlogs]);
                }

                setHasMore(newBlogs.length > 0);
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
        fetchData(blogParams);
    }, [userInfo, offset, blogParams]);

    const handleLoadMore = () => {
        if (!loading && !loadingLoadMore && hasMore) {
            setOffset(prevOffset => prevOffset + limit);
        }
    };

    return (
        <AppLayout title="Blogs" backBtn={false}>
            {!loading && (
                <View style={[appStyles.dFlexROW, appStyles.JustifyContentBetween, appStyles.alignItemsCenter]}>
                    <Text style={[appStyles.semiBoldText, appStyles.fs18, {color: colors.secondary}]}>Recent</Text>
                    {userInfo?.user?.role !== 'Guest' && (
                        <TouchableOpacity
                            onPress={() => navigation.navigate('AddBlog')}
                            style={[ButtonStyles.secondaryBtn, {paddingHorizontal: 30}]}>
                            <Text
                                style={[appStyles.semiBoldText, appStyles.fs14, appStyles.textCenter, {color: colors.white}]}>Add
                                New Blog</Text>
                        </TouchableOpacity>
                    )}
                </View>
            )}

            {/* Filter options are displayed once blogCategories are fetched */}
            {!loading && blogCategories?.length > 0 && (
                <Filter filterData={blogCategories} selectedParam={blogParams} toNavigate="Blogs"/>
            )}

            <View style={{gap: 20, flex: 1}}>
                {/* Blog Cards */}
                {loading ? (
                    <View style={appStyles.loaderContainer}>
                        <ActivityIndicator size="large" color={colors.primary}/>
                    </View>
                ) : blogs.length > 0 ? (
                    blogs.map((blog, index) => (
                        <BlogCard
                            key={index}
                            blog={blog}
                            userInfo={userInfo}
                        />
                    ))
                ) : (
                    <View style={[appStyles.flex1, appStyles.JustifyContentCenter, appStyles.alignItemsCenter]}>
                        <Text style={[appStyles.boldText, appStyles.fs22, appStyles.capitalize, {
                            color: colors.lightGray2,
                            textAlign: 'center',
                        }]}>
                            No blogs Available
                        </Text>
                    </View>
                )}

                {/* Load more button */}
                {hasMore && blogs.length < totalBlogs && !loading && !loadingLoadMore && (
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

export default Blogs;
