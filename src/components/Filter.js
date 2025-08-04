import React, {useState} from 'react';
import {ScrollView, StyleSheet, View} from 'react-native';
import FilterButton from './FilterButton';
import {useNavigation} from '@react-navigation/native';

function Filter({filterData, selectedParam,toNavigate}) {
    const [selected, setSelected] = useState(selectedParam || 'all');
    const navigation = useNavigation();

    const handleButtonClick = (slug) => {
        setSelected(slug);
        navigation.navigate(toNavigate, {blogParams: slug});
    };

    const allFilterButton = {name: 'All', slug: 'all'};
    const filtersWithAll = [allFilterButton, ...filterData];

    return (
        <View style={styles.filterContainer}>
            <ScrollView horizontal={true} showsHorizontalScrollIndicator={false} contentContainerStyle={{gap: 20}}>
                {filtersWithAll.map((category, index) => (
                    <FilterButton
                        key={index}
                        text={category.name}
                        onPress={() => handleButtonClick(category.slug)}
                        isActive={selected === category.slug}
                    />
                ))}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    filterContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        marginVertical: 20,
    },
});

export default Filter;
