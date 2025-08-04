import {Platform, StyleSheet} from 'react-native';
import {colors} from './Colors';

const appstyles = StyleSheet.create({
    thinText: {
        fontFamily: 'Poppins-Thin',
        fontWeight: Platform.OS === 'ios' ? 100 : undefined,
    },
    lightText: {
        fontFamily: 'Poppins-Light',
        fontWeight: Platform.OS === 'ios' ? 300 : undefined,
    },
    regularText: {
        fontFamily: 'Poppins-Regular',
        fontWeight: Platform.OS === 'ios' ? 400 : undefined,
    },
    mediumText: {
        fontFamily: 'Poppins-Medium',
        fontWeight: Platform.OS === 'ios' ? 500 : undefined,
    },
    semiBoldText: {
        fontFamily: 'Poppins-SemiBold',
        fontWeight: Platform.OS === 'ios' ? 600 : undefined,
    },
    boldText: {
        fontFamily: 'Poppins-Bold',
        fontWeight: Platform.OS === 'ios' ? 700 : undefined,
    },
    bolderText: {
        fontFamily: 'Poppins-ExtraBold',
        fontWeight: Platform.OS === 'ios' ? 800 : undefined,
    },
    extraBolderText: {
        fontFamily: 'Poppins-Black',
        fontWeight: Platform.OS === 'ios' ? 900 : undefined,
    },
    italicRegularText: {
        fontFamily: 'Poppins-Italic',
        fontWeight: Platform.OS === 'ios' ? 400 : 'regular',
    },
    italicSemiBoldText: {
        fontFamily: 'Poppins-MediumItalic',
        fontWeight: Platform.OS === 'ios' ? 500 : 'medium',
    },
    dFlex: {
        display: 'flex',
    },
    dFlexROW: {
        flexDirection: 'row',
    },
    dFlexCol: {
        flexDirection: 'column',
    },
    JustifyContentBetween: {
        justifyContent: 'space-between',
    },
    JustifyContentEvenly: {
        justifyContent: 'space-evenly',
    },
    JustifyContentAround: {
        justifyContent: 'space-around',
    },
    JustifyContentCenter: {
        justifyContent: 'center',
    },
    JustifyContentStart: {
        justifyContent: 'space-start',
    },
    JustifyContentEnd: {
        justifyContent: 'flex-end',
    },
    alignItemsCenter: {
        alignItems: 'center',
    },
    alignItemsStart: {
        alignItems: 'flex-start',
    },
    alignItemsEnd: {
        alignItems: 'flex-end',
    },
    flex1: {
        flex: 1,
    },
    textCenter: {
        textAlign: 'center',
    },
    textStart: {
        textAlign: 'start',
    },
    textEnd: {
        textAlign: 'right',
    },
    overflowHidden: {
        overflow: 'hidden',
    },
    relative: {
        position: 'relative',
    },
    // font Size
    fs11: {
        fontSize: 11,
    },
    fs12: {
        fontSize: 12,
    },
    fs13: {
        fontSize: 13,
    },
    fs14: {
        fontSize: 14,
    },
    fs15: {
        fontSize: 15,
    },
    fs16: {
        fontSize: 16,
    },
    fs17: {
        fontSize: 17,
    },
    fs18: {
        fontSize: 18,
    },
    fs20: {
        fontSize: 20,
    },
    fs21: {
        fontSize: 21,
    },
    fs22: {
        fontSize: 22,
    },
    fs23: {
        fontSize: 23,
    },
    fs24: {
        fontSize: 24,
    },
    fs26: {
        fontSize: 26,
    },
    fs28: {
        fontSize: 28,
    },
    fs35: {
        fontSize: 35,
    },
    fs38: {
        fontSize: 38,
    },
    fs40: {
        fontSize: 40,
    },
    // Input Field Container
    inputFieldContainer: {
        borderWidth: 1,
        borderColor: colors.darkWhite,
        borderRadius: 12,
        paddingHorizontal: 15,
        paddingVertical: 8,
        position: 'relative',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 10,
    },
    inputField: {
        flex: 1,
        paddingVertical: 0,
        height: 40,
        fontSize: 14,
        color: colors.greyLighter,
    },
    inputLabel: {
        position: 'absolute',
        top: -10,
        left: 10,
        paddingHorizontal: 6,
        paddingVertical: 0,
        zIndex: 5001,
        backgroundColor: colors.white,
        color: colors.grey,
        fontSize: 12,
    },
    inputIcon: {
        width: 18,
        height: 18,
    },
    scrollViewContent: {
        flexGrow: 1,
        justifyContent: 'center',
    },
    inputError: {
        fontSize: 13,
        marginTop: 2,
        color: '#ff0000',
    },
    upperCase: {
        textTransform: 'uppercase',
    },
    capitalize: {
        textTransform: 'capitalize',
    },
    loaderContainer: {
        height: '90%',
        justifyContent: 'center',
        alignItems: 'center',
    },
    loaderContainerForTable: {
        // height: '60%',
        justifyContent: 'center',
        alignItems: 'center',
        paddingVertical: 40,
    },
    loaderContainer2: {
        height: '100%',
        justifyContent: 'center',
        alignItems: 'center',
    },
    shadowPropIos: {
        shadowColor: 'rgba(57,55,55,0.2)',
        shadowOffset: 22,
        shadowOpacity: 0.25,
        shadowRadius: 20,
    },
    shadowPropAndroid: {
        elevation: 10,
        shadowColor: '#171717',
        backgroundColor: '#ffffff',
        borderRadius: 10,
    },
});

export default appstyles;
