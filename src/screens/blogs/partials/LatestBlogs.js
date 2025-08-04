import React from 'react';
import {Image, Platform, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import appStyles from '../../../styles/StyleSheet';
import {colors} from '../../../styles/Colors';
import {BASE_URL} from '../../../Config';
import {useNavigation} from '@react-navigation/native';

function LatestBlogs({relatedPosts}) {
    return (
        <View style={[styles.container, Platform.OS === 'ios' ? styles.shadowPropIos : styles.shadowPropAndroid]}>
            <Text style={[appStyles.boldText, appStyles.fs20, {color: colors.secondary}]}>Latest Blogs</Text>
            <View style={{marginTop: 15}}>
                {relatedPosts?.map((post, index) => (
                    <LatestBlogItem key={index} post={post}/>
                ))}
            </View>
        </View>
    );
}

function LatestBlogItem({post}) {
    const navigation = useNavigation();
    const {image, Subject} = post;

    // console.log('Post -------> ', post);

    return (
        <TouchableOpacity style={[appStyles.dFlexROW, appStyles.alignItemsCenter, {gap: 12, marginBottom: 10}]}
                          onPress={() => navigation.navigate('BlogDetail', {blogData: post})}>

            {image ? (
                <Image source={{uri: `${BASE_URL}/storage/${image}`}} resizeMode={'cover'}
                       style={{width: 46, height: 46, borderRadius: 100}}/>
            ) : (
                <>
                    <Image
                        source={require('../../../assets/media/images/blog-card-default-image.png')}
                        style={{width: 46, height: 46, borderRadius: 100}}
                        resizeMode={'cover'}/>
                </>
            )}

            <Text
                style={[appStyles.semiBoldText, appStyles.fs15, appStyles.flex1, {color: colors.secondary}]}>{Subject ?? ''}</Text>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    container: {
        paddingVertical: 20,
        paddingHorizontal: 18,
        borderRadius: 10,
    },
    shadowPropIos: {
        shadowColor: 'rgba(57,55,55,0.15)',
        shadowOffset: {width: 0, height: 5},
        shadowOpacity: 0.7,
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

export default LatestBlogs;
