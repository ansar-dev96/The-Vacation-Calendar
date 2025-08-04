import React, {useContext, useEffect, useRef, useState} from 'react';
import {ActivityIndicator, Image, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import {useNavigation, useRoute} from '@react-navigation/native';
import AppLayout from '../layouts/AppLayout';
import appStyles from '../../styles/StyleSheet';
import {colors} from '../../styles/Colors';
import SortBy from '../../components/SortBy';
import AddComment from '../../components/AddComment';
import SearchBar from '../../components/SearchBar';
import LatestBlogs from './partials/LatestBlogs';
import {deleteComment, getBlogDetail, likeBlog} from '../../api/services/BlogService';
import {AuthContext} from '../../context/AuthContext';
import {formatDate} from '../utils/dateUtils';
import {BASE_URL} from '../../Config';
import {htmlView, truncateHtml, truncateText} from '../utils/textUtils';

function BlogDetail() {
    const {userInfo} = useContext(AuthContext);
    const navigation = useNavigation();
    const route = useRoute();
    const {blogData} = route.params;

    const [blogDetails, setBlogDetails] = useState(null);
    const [blog, setBlog] = useState(null);
    const [isLiked, setIsLiked] = useState(false);
    const [likesCount, setLikesCount] = useState(0);
    const [comments, setComments] = useState([]);
    const [commentsCount, setCommentsCount] = useState(0);

    const [loading, setLoading] = useState(false);
    const [deleteCommentLoading, setDeleteCommentLoading] = useState(false);
    const [error, setError] = useState(null);

    const fetchBlogDetails = async () => {
        setLoading(true);
        setError(null);

        try {
            const data = await getBlogDetail(blogData, userInfo.token);
            setBlogDetails(data);
            // Create and update transformed state
            const transformedBlog = {
                BlogId: data.post.BlogId,
                Subject: data.post.Subject,
                Contents: data.post.Contents,
                Author: data.post.Author,
                BlogDate: data.post.BlogDate,
                image: data.post.image,
                likes_count: data.post.likes_count,
                comments_count: data.post.comments_count,
                slug: data.post.slug,
                is_public: data.post.is_public,
                user: {
                    first_name: data.post.user.first_name,
                    last_name: data.post.user.last_name,
                    profile_photo_url: data.post.user.profile_photo_url,
                    user_id: data.post.user.user_id,
                },
                is_liked: data.post.is_liked,
            };

            setBlog(transformedBlog);
            setLikesCount(transformedBlog.likes_count);
            setIsLiked(transformedBlog.is_liked);
            setCommentsCount(data.post.comments_count);  // Set comments count from API
            setComments(data.post.comments || []);
        } catch (err) {
            setError(err?.message || 'Failed to fetch blog details');
        } finally {
            setLoading(false);
        }
    };

    const handleToggleLike = async () => {
        setIsLiked(!isLiked);
        setLikesCount(prevCount => (isLiked ? prevCount - 1 : prevCount + 1));

        try {
            await likeBlog({blogId: blog.BlogId, token: userInfo.token});
        } catch (error) {
            console.error('Failed to update like status:', error.message);
            setIsLiked(isLiked); // Revert if failed
            setLikesCount(prevCount => (isLiked ? prevCount + 1 : prevCount - 1)); // Revert like count
        }
    };

    const handleDeleteComment = async (blogId, commentId) => {
        setDeleteCommentLoading(true);
        try {
            await deleteComment(blogId, commentId, userInfo.token);
            setComments((prevComments) => prevComments.filter((comment) => comment.id !== commentId));
            setCommentsCount((prevCount) => prevCount - 1);
            setDeleteCommentLoading(false);
        } catch (err) {
            console.error('Failed to delete comment:', err.message);
            setDeleteCommentLoading(false);
        }
        finally {
            setDeleteCommentLoading(false);
        }
    };

    const heartIcon = isLiked
        ? require('../../assets/media/icons/like-icon.png')
        : require('../../assets/media/icons/Heart.png');


    useEffect(() => {
        if (blogData && userInfo?.token) {
            fetchBlogDetails();
        }
    }, [blogData, userInfo]);

    const isHTML = (content) => {
        return /<\/?[a-z][\s\S]*>/i.test(content);
    };

    // console.log('Detail -----> ', blogDetails.post.image);

    if (loading) {
        return (
            <AppLayout title="Blog Details" backBtn={true}>
                <View
                    style={[appStyles.flex1, appStyles.JustifyContentCenter, appStyles.alignItemsCenter, {paddingTop: 10}]}>
                    <ActivityIndicator size="large" color={colors.primary}/>
                </View>
            </AppLayout>
        );
    }

    return (
        <AppLayout title="Blog Details" backBtn={true}>
            <View style={[appStyles.dFlexROW, appStyles.JustifyContentBetween]}>
                <Text
                    style={[
                        appStyles.semiBoldText,
                        appStyles.fs16,
                        {color: colors.secondary, flex: 1, paddingRight: 15},
                    ]}>
                    {blogDetails?.post?.Subject}
                </Text>
                {userInfo?.user.role === 'Administrator' && (

                    <TouchableOpacity style={[]} onPress={() => navigation.navigate('EditBlog', {blog: blogData})}>
                        <Image
                            source={require('../../assets/media/icons/edit.png')}
                            resizeMode={'contain'} style={{width: 25, height: 25}}
                        />
                    </TouchableOpacity>
                )}
            </View>
            {isHTML(blogDetails?.post?.Contents) ? (
                htmlView(truncateHtml(blogDetails?.post?.Contents, 90))
            ) : (
                <Text style={[appStyles.regularText, appStyles.fs14, {color: colors.secondary, marginTop: 15}]}>
                    {truncateText(blogDetails?.post?.Contents, 90)}
                </Text>
            )}
            {/*profile*/}
            <View style={[appStyles.dFlexROW, appStyles.alignItemsCenter, {gap: 10, marginTop: 15}]}>
                <View>

                    {blog?.user?.profile_photo_path ? (
                        <Image
                            source={{uri: `${BASE_URL}/storage/${blog?.user?.profile_photo_path}`}}
                            resizeMode={'cover'}
                            style={[styles.blogCardProfile]}
                        />
                    ) : (
                        <>
                            <Image
                                source={require('../../assets/media/icons/default-profile-photo.png')}
                                style={[styles.blogCardProfile]}
                                resizeMode={'cover'}/>
                        </>
                    )}

                </View>
                <View style={{maxWidth: '50%'}}>
                    <Text style={[appStyles.semiBoldText, appStyles.fs16, {
                        textTransform: 'capitalize',
                        color: colors.secondary,
                    }]}>
                        {blogDetails?.post?.Author || 'No Name'}
                    </Text>
                </View>
                <View style={[appStyles.dFlexROW, appStyles.alignItemsCenter, {gap: 5}]}>
                    <Text style={[appStyles.regularText, appStyles.fs20, {color: colors.darkBeige}]}>•</Text>
                    <Text
                        style={[appStyles.regularText, appStyles.fs14, {color: colors.darkBeige}]}>
                        {blogDetails?.post?.BlogDate ? formatDate(blogDetails.post.BlogDate) : 'No date'}
                    </Text>
                </View>
            </View>
            {/*card buttons*/}
            <View style={[styles.cardBtnContainer]}>
                <TouchableOpacity onPress={handleToggleLike}>
                    <View style={[styles.cardBtnItem]}>
                        <Image source={heartIcon} resizeMode={'cover'}
                               style={[styles.iconSize]}/>
                        <Text style={[appStyles.regularText, appStyles.fs12, {
                            color: colors.secondary,
                            textTransform: 'capitalize',
                        }]}>
                            {likesCount} {likesCount === 1 ? 'Like' : 'Likes'}
                        </Text>
                    </View>
                </TouchableOpacity>
                <TouchableOpacity>
                    <View style={[styles.cardBtnItem]}>
                        <Image source={require('../../assets/media/icons/chat.png')} resizeMode={'cover'}
                               style={[styles.iconSize]}/>
                        <Text style={[appStyles.regularText, appStyles.fs12, {
                            color: colors.secondary,
                            textTransform: 'capitalize',
                        }]}>
                            {commentsCount ?? '0'} {commentsCount === 1 ? 'comment' : 'comments'}
                        </Text>
                    </View>
                </TouchableOpacity>
                <TouchableOpacity>
                    <View style={[styles.cardBtnItem]}>
                        <Image source={require('../../assets/media/icons/eye.png')} resizeMode={'cover'}
                               style={[styles.iconSize]}/>
                        <Text style={[appStyles.regularText, appStyles.fs12, {
                            color: colors.secondary,
                            textTransform: 'capitalize',
                        }]}>    {blogDetails?.post?.views_count} Views
                        </Text>
                    </View>
                </TouchableOpacity>
            </View>

            {blogDetails?.post?.image && (
                <View style={{marginTop: 15}}>
                    <Image
                        source={{uri: `${BASE_URL}/storage/${blogDetails?.post?.image}`}}
                        style={{
                            width: '100%',
                            borderRadius: 5,
                            aspectRatio: 1, // Default aspect ratio, will update dynamically
                        }}
                        resizeMode={'cover'}
                        onLoad={(event) => {
                            const {width, height} = event.nativeEvent.source;
                            event.target.setNativeProps({style: {aspectRatio: width / height}});
                        }}
                    />
                </View>
            )}

            <View style={{marginTop: 15}}>
                {isHTML(blogDetails?.post?.Contents) ? (
                    htmlView(blogDetails?.post?.Contents)
                ) : (
                    <Text style={[styles.detailText]}>
                        {blogDetails?.post?.Contents}
                    </Text>
                )}
            </View>

            <View
                style={[appStyles.dFlexROW, appStyles.flex1, appStyles.alignItemsCenter, appStyles.JustifyContentBetween, {
                    gap: 15,
                    marginTop: 15,
                }]}>
                <Text style={[appStyles.semiBoldText, appStyles.fs20, appStyles.capitalize, {
                    color: colors.secondary,
                    flex: 0.5,
                }]}>
                    {commentsCount ?? '0'} {commentsCount === 1 ? 'comment' : 'comments'}
                </Text>
                {/*<View style={[appStyles.JustifyContentEnd, {flex: 0.5}]}>*/}
                {/*    <SortBy/>*/}
                {/*</View>*/}
            </View>
            <View style={{paddingTop: 25}}>
                {blog && blog.BlogId && userInfo?.token && (
                    <AddComment
                        blogId={blog.BlogId}
                        token={userInfo.token}
                        setComments={setComments} // Pass `setComments` here
                        setCommentsCount={setCommentsCount}
                    />)}
            </View>

            <View style={{marginTop: 18}}>

                {comments.length > 0 ? (
                    comments.map((comment) => (
                        <View key={comment.id} style={[styles.commentedContainer]}>

                            <View style={{borderRadius: '50%'}}>

                                {comment?.user?.profile_photo_path ? (
                                    <Image
                                        source={{uri: `${BASE_URL}/storage/${comment.user.profile_photo_path}`}}
                                        style={{width: 35, height: 35, borderRadius: 50}} resizeMode={'cover'}/>
                                ) : (
                                    <>
                                        <Image
                                            source={require('../../assets/media/icons/default-profile-photo.png')}
                                            style={{width: 35, height: 35, borderRadius: 50}} resizeMode={'cover'}/>

                                    </>
                                )}

                            </View>
                            <View style={[appStyles.flex1, {gap: 5}]}>
                                <View
                                    style={[appStyles.dFlexROW, appStyles.JustifyContentBetween, appStyles.flex1, {gap: 10}]}>
                                    <Text style={[appStyles.mediumText, appStyles.fs13, {color: colors.black}]}>
                                        {comment?.user?.first_name} {comment?.user?.last_name}
                                    </Text>

                                    {userInfo?.user.role === 'Administrator' && (
                                        <TouchableOpacity style={{padding: 5, marginRight: -5, marginTop: -5}} disabled={deleteCommentLoading}
                                                          onPress={() => handleDeleteComment(blog.BlogId, comment.id)}>

                                            <Image source={require('../../assets/media/icons/comment-trash.png')}
                                                   style={{width: 18, height: 18}} resizeMode={'cover'}/>
                                        </TouchableOpacity>
                                    )}

                                </View>
                                <Text
                                    style={[appStyles.regularText, appStyles.fs13, {color: colors.secondary}]}>{comment.message}</Text>
                            </View>
                        </View>
                    ))
                ) : (
                    <View style={[appStyles.alignItemsCenter]}>
                        <Text style={{color: colors.secondary}}>No comments available</Text>

                    </View>
                )}
            </View>

            <View style={{marginTop: 18}}>
                {/*<SearchBar/>*/}
            </View>
            <View style={{marginTop: 25}}>
                <LatestBlogs relatedPosts={blogDetails?.relatedBlog}/>
            </View>
        </AppLayout>
    );
}

const styles = StyleSheet.create({
    blogCardProfile: {
        width: 45,
        height: 45,
        borderRadius: 500,
    },
    cardBtnContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 4,
        paddingVertical: 15,
        alignItems: 'center',
        borderBottomWidth: 1,
        borderColor: colors.grayishGreen,
    },
    cardBtnItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
    },
    iconSize: {
        width: 20,
        height: 20,
    },
    detailText: {
        ...appStyles.regularText,
        ...appStyles.fs14,
        color: colors.secondary,
    },

    commentedContainer: {
        ...appStyles.dFlexROW,
        ...appStyles.alignItemsCenter,
        gap: 15,
        borderTopWidth: 1,
        borderColor: colors.lavenderBlush,
        paddingHorizontal: 15,
        paddingVertical: 15,
    },


});

export default BlogDetail;
