import React from 'react';
import {Image, Platform, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import appStyles from '../../../styles/StyleSheet';
import {colors} from '../../../styles/Colors';
import {useNavigation} from '@react-navigation/native';
import {BASE_URL} from '../../../Config';

function LatestLocalGuidePost({relatedPosts}) {
    return (
        <View style={[styles.container, Platform.OS === 'ios' ? styles.shadowPropIos : styles.shadowPropAndroid]}>
            <Text style={[appStyles.semiBoldText, appStyles.fs20, {color: colors.secondary}]}>Latest Post</Text>
            <View style={{marginVertical: 15}}>
                {relatedPosts?.map((post, index) => (
                    <LatestLocalGuideItem key={index} post={post}/>
                ))}
            </View>
        </View>
    );
}

function LatestLocalGuideItem({post}) {
    const navigation = useNavigation();
    const {image, title} = post;

    return (
        <TouchableOpacity onPress={() => navigation.navigate('LocalGuideDetail', {localGuide: post})}
                          style={[appStyles.dFlexROW, appStyles.alignItemsCenter, {gap: 12, marginBottom: 10}]}>


            {image ? (
                <Image source={{uri: `${BASE_URL}/storage/${image}`}}
                       resizeMode={'cover'} style={{width: 46, height: 46, borderRadius: 100}}/>
            ) : (
                <>
                    <Image
                        source={require('../../../assets/media/images/localGuide-card-default-image.png')}
                        style={{width: 25, height: 40, borderRadius: 50}}
                        resizeMode={'cover'}/>
                </>
            )}

            <Text
                style={[appStyles.semiBoldText, appStyles.fs15, appStyles.flex1, {color: colors.secondary}]}>{title ?? ''}</Text>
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

export default LatestLocalGuidePost;
