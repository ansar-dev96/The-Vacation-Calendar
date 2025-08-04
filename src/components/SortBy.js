import React, {useState} from 'react';
import {Platform, Text, View} from 'react-native';
import appStyles from '../styles/StyleSheet';
import {colors} from '../styles/Colors';
import DropDownPicker from 'react-native-dropdown-picker';

function SortBy() {
    const [open, setOpen] = useState(false);
    const [items, setItems] = useState([
        {label: 'Oldest', value: 'oldest'},
        {label: 'Newest', value: 'newest'},
    ]);
    const [value, setValue] = useState(items[0].value);

    return (
        <View style={[appStyles.flex1, appStyles.dFlexROW, appStyles.alignItemsCenter, {gap: 10, marginLeft: Platform.OS === 'ios' ? 0 : 22}]}>
            <Text style={[appStyles.regularText, appStyles.fs17, {color: colors.darkGray}]}>Sort by</Text>
            <DropDownPicker
                open={open}
                value={value}
                items={items}
                setOpen={setOpen}
                setValue={setValue}
                setItems={setItems}
                defaultValue={value}
                searchable={false}
                onChangeValue={(val) => console.log('Selected value:', val)}
                listMode='SCROLLVIEW'
                textStyle={{
                    ...appStyles.fs12,
                    ...appStyles.regularText,
                    color: colors.secondary,
                }}
                style={{
                    width: 110,
                    borderWidth: 1,
                    borderColor: colors.darkWhite,
                    paddingHorizontal: 15,
                    paddingVertical: 10,
                }}
                dropDownContainerStyle={{
                    backgroundColor: colors.white,
                    borderColor: colors.darkWhite,
                    borderWidth: 1,
                    width: 110,
                }}
            />
        </View>
    );
}

export default SortBy;
