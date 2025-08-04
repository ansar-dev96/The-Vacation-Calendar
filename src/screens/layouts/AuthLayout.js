import React from 'react';
import {
    Image,
    KeyboardAvoidingView,
    Platform,
    SafeAreaView,
    ScrollView,
    StatusBar,
    StyleSheet, Text, TouchableOpacity,
    View,
} from 'react-native';
import {colors} from '../../styles/Colors';
import appstyles from '../../styles/StyleSheet';
import appStyles from '../../styles/StyleSheet';
import {useNavigation} from '@react-navigation/native';

function AuthLayout({children}) {
    const navigation = useNavigation();

    return (
        <SafeAreaView style={[styles.container]}>
            <StatusBar barStyle="dark-content" backgroundColor={colors.white}/>
            {/*screen start here*/}

            <View style={{paddingHorizontal: 15}}>

                <TouchableOpacity
                    style={[appStyles.dFlexROW, appStyles.alignItemsCenter, {gap: 10, marginTop: 4}]}
                    onPress={() => navigation.goBack()}>
                    <Image
                        source={require('../../assets/media/icons/arrow-black.png')}
                        resizeMode={'contain'}
                        style={[{width: 42, height: 42,padding: 10,marginLeft: -10}]}
                    />
                </TouchableOpacity>
            </View>

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{flex: 1}}
                keyboardShouldPersistTaps={Platform.OS === 'android' ? 'handled' : 'always'}
                keyboardVerticalOffset={-250} // Adjust the offset as needed

            >
                <ScrollView contentContainerStyle={[appstyles.scrollViewContent]}
                            automaticallyAdjustKeyboardInsets={true} alwaysBounceVertical={false}
                            showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" >

                    <View style={[styles.innerContainer]}>
                        <Image source={require('../../assets/media/icons/logo.png')}
                               style={{width: '100%', height: Platform.OS === 'ios' ? 120 : 140}}
                               resizeMode="contain"/>
                        {children}
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        backgroundColor: colors.white,
        flex: 1,
        justifyContent: 'center',
        position: 'relative',
    },
    innerContainer: {
        width: '100%',
        justifyContent: 'center',
        paddingHorizontal: 20,
    },
});

export default AuthLayout;
