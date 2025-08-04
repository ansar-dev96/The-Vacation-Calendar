import React, {useContext, useState} from 'react';
import {Image, Platform, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import appStyles from '../../../styles/StyleSheet';
import {colors} from '../../../styles/Colors';
import {useNavigation} from '@react-navigation/native';
import {formatDate} from '../../utils/dateUtils';
import {BASE_URL} from '../../../Config';
import {likeBlog} from '../../../api/services/BlogService';
import {AuthContext} from '../../../context/AuthContext';
import {htmlView, truncateHtml, truncateText} from '../../utils/textUtils';

function BlogCard({blog, userInfo}) {
    const navigation = useNavigation();
    const [isLiked, setIsLiked] = useState(blog.is_liked);
    const [likesCount, setLikesCount] = useState(blog.likes_count);
    const handleToggleLike = async () => {
        setIsLiked(!isLiked);
        setLikesCount(prevCount => (isLiked ? prevCount - 1 : prevCount + 1));

        try {
            await likeBlog({blogId: blog.BlogId, token: userInfo.token});
        } catch (error) {
            console.error('Failed to update like status:', error.message);
            setIsLiked(isLiked);
            setLikesCount(prevCount => (isLiked ? prevCount + 1 : prevCount - 1));
        }
    };

    const heartIcon = isLiked
        ? require('../../../assets/media/icons/like-icon.png') // Static path for filled heart
        : require('../../../assets/media/icons/Heart.png');     // Static path for unfilled heart

    const isHTML = (content) => {
        return /<\/?[a-z][\s\S]*>/i.test(content);
    };

    // console.log("");
    // console.log("");
    // console.log("");
    // console.log(blog);

    return (
        <>
            <View
                style={[appStyles.relative, Platform.OS === 'ios' ? styles.shadowPropIos : styles.shadowPropAndroid, {borderRadius: 10}]}>

                {userInfo?.user.role === 'Administrator' && (

                    <TouchableOpacity style={[styles.editIcon]} onPress={() => navigation.navigate('EditBlog', {blog})}>
                        <Image
                            source={require('../../../assets/media/icons/edit.png')}
                            resizeMode={'contain'} style={{width: 25, height: 25}}
                        />
                    </TouchableOpacity>
                )}

                <TouchableOpacity onPress={() => navigation.navigate('BlogDetail', {blogData: blog})}>
                    {
                        blog?.image ? (
                            <Image
                                source={{uri: `${BASE_URL}/storage/${blog.image}`}}
                                resizeMode={'cover'}
                                style={[styles.cardImage]}
                            />
                        ) : (
                            <Image
                                source={require('../../../assets/media/images/blog-card-default-image.png')}
                                resizeMode={'cover'}
                                style={[styles.cardImage]}
                            />
                        )
                    }
                </TouchableOpacity>
                <View style={[styles.cardContentContainer]}>
                    <TouchableOpacity onPress={() => navigation.navigate('BlogDetail', {blogData: blog})}>
                        <Text
                            style={[
                                appStyles.semiBoldText,
                                appStyles.fs16,
                                {color: colors.secondary, marginBottom: 10},
                            ]}>
                            {blog.Subject}
                        </Text>
                        {isHTML(blog.Contents) ? (
                            htmlView(truncateHtml(blog.Contents, 90))
                        ) : (
                            <Text style={[appStyles.regularText, appStyles.fs14, {color: colors.secondary}]}>
                                {truncateText(blog.Contents, 90)}
                            </Text>
                        )}
                    </TouchableOpacity>
                    <View style={[appStyles.dFlexROW, appStyles.alignItemsCenter, {gap: 10, marginTop: 10}]}>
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
                                        source={require('../../../assets/media/icons/default-profile-photo.png')}
                                        style={[styles.blogCardProfile]}
                                        resizeMode={'cover'}/>
                                </>
                            )}

                        </View>

                        <View style={{maxWidth: '50%'}}>
                            <Text style={[appStyles.semiBoldText, appStyles.fs14, {
                                textTransform: 'capitalize',
                                color: colors.secondary,
                            }]}>{blog?.user?.first_name ?? 'No Name'} {blog?.user?.last_name ?? ''}</Text>
                        </View>
                        <View style={[appStyles.dFlexROW, appStyles.alignItemsCenter, {gap: 5}]}>
                            <Text style={[appStyles.regularText, appStyles.fs20, {color: colors.darkBeige}]}>•</Text>
                            <Text
                                style={[appStyles.regularText, appStyles.fs14, {color: colors.darkBeige}]}>{formatDate(blog.BlogDate)}</Text>
                        </View>
                    </View>
                </View>
                {/*card btn*/}
                <View style={[styles.cardBtnContainer]}>
                    <TouchableOpacity onPress={handleToggleLike}>
                        <View style={[styles.cardBtnItem]}>
                            <Image
                                source={heartIcon}
                                resizeMode={'cover'}
                                style={[styles.iconSize]}/>
                            <Text style={[appStyles.regularText, appStyles.fs12, {
                                color: colors.secondary,
                                textTransform: 'capitalize',
                            }]}>
                                {likesCount} {likesCount === 1 ? 'Like' : 'Likes'}
                            </Text>
                        </View>
                    </TouchableOpacity>
                    <TouchableOpacity
                        onPress={() => navigation.navigate('BlogDetail', {blogData: blog})}>
                        <View style={[styles.cardBtnItem]}>
                            <Image source={require('../../../assets/media/icons/chat.png')} resizeMode={'cover'}
                                   style={[styles.iconSize]}/>
                            <Text style={[appStyles.regularText, appStyles.fs12, {
                                color: colors.secondary,
                                textTransform: 'capitalize',
                            }]}>
                                {blog.comments_count} {blog.comments_count === 1 ? 'Comment' : 'Comments'}
                            </Text>
                        </View>
                    </TouchableOpacity>
                    <TouchableOpacity  activeOpacity={1}>
                        <View style={[styles.cardBtnItem]}>
                            <Image source={require('../../../assets/media/icons/eye.png')} resizeMode={'cover'}
                                   style={[styles.iconSize]} />
                            <Text style={[appStyles.regularText, appStyles.fs12, {
                                color: colors.secondary,
                                textTransform: 'capitalize',
                            }]}>
                                {blog.views_count || 0} {blog.views_count === 1 ? 'View' : 'Views'}
                            </Text>
                        </View>
                    </TouchableOpacity>
                </View>
            </View>
        </>
    );
}

const styles = StyleSheet.create({
    cardImage: {
        width: '100%',
        height: 220,
        borderTopLeftRadius: 10,
        borderTopRightRadius: 10,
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
        borderBottomWidth: 1,
        borderColor: colors.grayishGreen,
    },
    blogCardProfile: {
        width: 45,
        height: 45,
        borderRadius: 500,
    },
    cardBtnContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        padding: 15,
        alignItems: 'center',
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
});

export default BlogCard;
