import React from "react";
import {Image, View} from "react-native";
import appstyles from "../styles/StyleSheet";

function FullScreenLogo() {
    return (
        <View style={[appstyles.flex1, appstyles.JustifyContentCenter, appstyles.alignItemsCenter]}>
            <Image source={require("../assets/media/icons/logo.png")} style={{width: "100%"}} resizeMode="contain"/>
        </View>
    )
}

export default FullScreenLogo;
