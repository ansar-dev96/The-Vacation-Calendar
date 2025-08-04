import React, {useState} from 'react';
import {KeyboardAvoidingView, Platform, ScrollView, StatusBar, StyleSheet, View} from 'react-native';
import {SafeAreaView} from 'react-native-safe-area-context';
import {colors} from '../../styles/Colors';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
import Sidebar from '../../components/Sidebar';

function AppLayout({children, title, backBtn, scrollViewRef}) {
    const [sidebar, setSidebar] = useState(false);
    return (
        <SafeAreaView
            style={[styles.container, {backgroundColor: colors.secondary}]}
            edges={['top']}>
            <StatusBar
                barStyle="light-content"
                backgroundColor={colors.secondary}
                translucent={true}
            />
            <Header title={title} backBtn={backBtn} setSidebar={setSidebar}/>
            {sidebar && <Sidebar sidebar={sidebar} setSidebar={setSidebar}/>}
            {/*screen start here*/}
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={{flex: 1}}
                keyboardShouldPersistTaps={Platform.OS === 'android' ? 'handled' : 'always'}
                keyboardVerticalOffset={-250} // Adjust the offset as needed
            >
                <ScrollView
                    keyboardShouldPersistTaps="handled"
                    automaticallyAdjustKeyboardInsets={true} showsVerticalScrollIndicator={false}
                    style={styles.scrollView}
                    contentContainerStyle={styles.contentContainer}
                    nestedScrollEnabled={true}
                    ref={scrollViewRef}>
                    {children}
                </ScrollView>
            </KeyboardAvoidingView>
            <View
                style={[
                    Platform.OS === 'ios'
                        ? styles.shadowPropIos
                        : styles.shadowPropAndroid,
                ]}>
                <Footer/>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        position: 'relative',
    },
    scrollView: {
        flex: 1,
        backgroundColor: colors.white,
    },
    contentContainer: {
        flexGrow: 1,
        paddingHorizontal: 15,
        paddingVertical: 15,
    },
    shadowPropIos: {
        shadowColor: 'rgba(57,55,55,0.39)',
        shadowOffset: {width: 0, height: -5},
        shadowOpacity: 0.8,
        shadowRadius: 25,
        backgroundColor: '#ffffff',
    },
    shadowPropAndroid: {
        elevation: 50,
        shadowOffset: {width: 0, height: -5},
        shadowOpacity: 0.9,
        backgroundColor: '#ffffff',
    },
});

export default AppLayout;
