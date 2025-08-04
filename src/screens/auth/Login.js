import React, {useContext, useState} from 'react';
import SearchHouse from './partials/SearchHouse';
import AuthLayout from '../layouts/AuthLayout';
import LoginAccount from './partials/LoginAccount';
import LoginAdministrator from './partials/LoginAdministrator';
import LoginGuest from './partials/LoginGuest';
import {View, Text} from 'react-native';
import {AuthContext} from '../../context/AuthContext';

function Login({navigation}) {
    const [switchState, setSwitchState] = useState('SearchHouse');
    const {selectedHouse, setSelectedHouse} = useContext(AuthContext);

    function handleSwitch(text) {
        if (text === '') {
            return;
        }
        if (text === 'SearchHouse') {
            setSelectedHouse(null);
            setSwitchState('SearchHouse');
        }
        if (text === 'LoginAccount') {
            setSwitchState('LoginAccount');
        }
        if (text === 'administrator') {
            setSwitchState('administrator');
        }
        if (text === 'guest') {
            setSwitchState('guest');
        }
    }

    return (
        <AuthLayout>
            {/*{*/}
            {/*    selectedHouse && (*/}
            {/*        <View style={{padding: 10, backgroundColor: '#f5f5f5', borderRadius: 10, marginBottom: 20}}>*/}
            {/*            <Text style={{*/}
            {/*                marginTop: 2,*/}
            {/*                fontSize: 10,*/}
            {/*            }}>Name: {selectedHouse?.HouseName || 'No house selected'} ID: {selectedHouse?.id || 'N/A'}</Text>*/}
            {/*        </View>*/}
            {/*    )*/}
            {/*}*/}
            {switchState === 'SearchHouse' && <SearchHouse handleSwitch={handleSwitch} navigation={navigation}/>}
            {switchState === 'LoginAccount' && <LoginAccount handleSwitch={handleSwitch}/>}
            {switchState === 'administrator' &&
                <LoginAdministrator navigation={navigation} handleSwitch={handleSwitch}/>}
            {switchState === 'guest' && <LoginGuest handleSwitch={handleSwitch} navigation={navigation}/>}
        </AuthLayout>
    );
}

export default Login;
