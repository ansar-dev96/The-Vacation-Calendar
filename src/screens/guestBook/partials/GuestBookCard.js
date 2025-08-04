import React, {useState} from 'react';
import {Image, Platform, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import appStyles from '../../../styles/StyleSheet';
import {colors} from '../../../styles/Colors';
import GuestBookModal from '../../../components/modal/GuestBookModal';
import {formatDateWithYear} from '../../utils/dateUtils';
import {BASE_URL} from '../../../Config';
import {useNavigation} from '@react-navigation/native';

function GuestBookCard({data, userInfo}) {
    const [modalVisible, setModalVisible] = useState(false);
    const navigation = useNavigation();
    return (
        <View style={[
            Platform.OS === 'ios' ? styles.shadowPropIos : styles.shadowPropAndroid,
            userInfo?.user?.role === 'Administrator' ?
                (data?.status === 1 ? styles.activeCard : styles.inActiveCard) : null,
            {
                paddingTop: 18,
                borderRadius: 10,
            },
        ]}>

            {userInfo?.user.role === 'Administrator' && (
                <>
                    <TouchableOpacity style={[styles.editIcon]}
                                      onPress={() => navigation.navigate('GuestBookReview', {data})}
                    >
                        <Image
                            source={require('../../../assets/media/icons/edit.png')}
                            resizeMode={'contain'} style={{width: 25, height: 25}}
                        />
                    </TouchableOpacity>
                </>

            )}
            <View style={{paddingHorizontal: 15}}>
                <Image source={require('../../../assets/media/icons/double-qoute.png')} style={{width: 35, height: 35}}
                       resizeMode={'contain'}/>
                <TouchableOpacity onPress={() => setModalVisible(true)}>

                    <Text style={[appStyles.semiBoldText, appStyles.fs15, {
                        color: colors.secondary,
                        marginVertical: 10,
                    }]}>{data.title}</Text>
                    <Text style={[appStyles.regularText, appStyles.fs13, {color: colors.secondary}]}>
                        {data.content.length > 100 ? `${data.content.slice(0, 290)}...` : data.content}
                    </Text>

                </TouchableOpacity>
            </View>
            <View style={[appStyles.dFlexROW, appStyles.alignItemsCenter, styles.profileContainer]}>
                <View>
                    <Image
                        source={{uri: `${BASE_URL}/storage/${data.image}`}}
                        resizeMode={'cover'}
                        style={[styles.blogCardProfile]}
                    />
                </View>
                <View style={{maxWidth: '50%'}}>
                    <Text style={[appStyles.semiBoldText, appStyles.fs14, {
                        textTransform: 'capitalize',
                        color: colors.secondary,
                    }]}>{data.name}</Text>
                </View>
                <View style={[appStyles.dFlexROW, appStyles.alignItemsCenter, {gap: 5}]}>
                    <Text style={[appStyles.regularText, appStyles.fs18, {color: colors.darkBeige}]}>•</Text>
                    <Text
                        style={[appStyles.regularText, appStyles.fs13, {color: colors.darkBeige}]}>{formatDateWithYear(data.created_at)}</Text>
                </View>
            </View>
            <GuestBookModal
                modalVisible={modalVisible}
                setModalVisible={setModalVisible}
                title={data.title}
                image={data.image}
                author={data.name}
                date={formatDateWithYear(data.created_at)}
                modalText={data.content}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    profileContainer: {
        gap: 8,
        marginTop: 15,
        borderTopWidth: 1,
        borderColor: colors.grayishGreen,
        paddingHorizontal: 16,
        paddingVertical: 15,
    },
    blogCardProfile: {
        width: 35,
        height: 35,
        borderRadius: 500,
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
    editIcon: {
        position: 'absolute',
        top: 15,
        right: 15,
        width: 25,
        height: 25,
        zIndex: 1,
    },
    inActiveCard: {
        borderLeftWidth: 3,
        borderLeftColor: '#bf1919',
    },
    activeCard: {
        borderLeftWidth: 3,
        borderLeftColor: '#2a500a',
    },
});

export default GuestBookCard;
