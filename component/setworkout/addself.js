import { StyleSheet, Text, View, ScrollView, Pressable } from 'react-native';

import EvilIcons from '@expo/vector-icons/EvilIcons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import AntDesign from '@expo/vector-icons/AntDesign';
import { Image } from 'expo-image';
import { useEffect, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';

import { useNavigation } from '@react-navigation/native';
import exerciseImages from './imageroute';


export default function AddSelf() {
    const navigation = useNavigation(); // 화면 전환
    const [checked, setChecked] = useState(false);
    // 0: 북마크, 1: 전체, 2: 하체, 3: 가슴, 4: 등....
    const [showExerciseType, setShowExerciseType] = useState(1);
    const tabs = ['북마크', '전체', '하체', '가슴', '등', '어깨', '복근', '유산소']; // 인덱스 = showExerciseType
    const [exList, setExList] = useState([]);
    const [isHaveCheck, setIsHaveCheck] = useState(false);

    useEffect(() => {
        async function loadExercise() {
            const res = await fetch('http://192.168.0.2:8080/api/exercise');
            const data = await res.json();
            console.log(data);
            setExList(data.map((e) => {
                return { ...e, checked: false, image: exerciseImages[e.name] }
            }));
        }
        loadExercise();
    }, []);

    function updateExList(exerciseName, prop) {
        const retExList = exList.map((e) => {
            if (e.name === exerciseName) {
                if (prop === 'check') {
                    return { ...e, checked: !e.checked };
                } else {
                    const params = new URLSearchParams({ id: e.id, value: !e.bookmark });
                    fetch(`http://192.168.0.2:8080/api/exercise/updateBookMark?${params}`, {
                        method: 'post',
                        headers: { 'Content-Type': 'application/json' },
                    });
                    return { ...e, bookmark: !e.bookmark };
                }
            }
            return e;
        });
        setExList(retExList);
        if (prop === 'check') updateIsHaveCheck(retExList);
    }

    function updateIsHaveCheck(retExList) {
        let isChecked = false;
        for (var i = 0; i < retExList.length; i++) {
            if (retExList[i].checked === true) { isChecked = true; break; }
        }
        setIsHaveCheck(isChecked);
    }

    // Record.js에서 활용할 수 있도록 log, Record 객체 만들어 보내기
    function getWorkout(data) {
        const log = {
            id: data.id,
            date: data.logDate,
            memo: ""
        };
        return [exList.filter((item) => item.checked), log];
    }

    async function saveInitLog() {
        // const logId = Math.floor(Math.random() * 100000); // 5자리 무작위 숫자
        const dateObj = new Date();
        const getMonth = String(dateObj.getMonth() + 1);
        let normalMonth = getMonth.length === 1 ? "0" + getMonth : getMonth;
        const getDate = String(dateObj.getDate());
        let normalDate = getDate.length === 1 ? "0" + getDate : getDate;

        const log = {
            id: 0,
            date: dateObj.getFullYear() + "-" + normalMonth + "-" + normalDate,
            memo: ""
        };

        const res = await fetch("http://192.168.0.2:8080/api/log/initSave", {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(log),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        return data;
    }

    const visibleList = exList.filter((e) => {
        if (showExerciseType === 0) return e.bookmark;
        if (showExerciseType === 1) return true;
        return e.category === tabs[showExerciseType];
    });
    return (
        <View style={styles.container}>
            <View style={styles.searchBar}>
                <View style={styles.searchBar_input}>
                    <EvilIcons name="search" size={24} color="black" style={{ marginHorizontal: 5 }} />
                    <Text style={styles.searchBar_input_text}>찾으시는 운동을 검색해보세요.</Text>
                </View>
                <MaterialCommunityIcons name="card-search-outline" size={35} color="black" style={{ marginLeft: 10 }} />
            </View>
            <ScrollView
                style={styles.tabScroll}
                contentContainerStyle={styles.tabContainer}
                horizontal={true}
                showsHorizontalScrollIndicator={false}
            >
                {tabs.map((t, index) => (
                    t === '북마크'
                        ? <Pressable style={[styles.tabContainer_item, { backgroundColor: (showExerciseType === index ? "#2A333C" : "#ffffff") }]}><FontAwesome name="bookmark" size={19} color="#329EFF" onPress={() => setShowExerciseType(index)} /></Pressable>
                        : <Pressable style={[styles.tabContainer_item, { backgroundColor: (showExerciseType === index ? "#2A333C" : "#ffffff") }]} onPress={() => setShowExerciseType(index)}><Text style={{ color: (showExerciseType === index ? "#ffffff" : "#2A333C") }}>{t}</Text></Pressable>
                ))}
            </ScrollView>
            <View style={styles.sortContainer}>
                <Text>빈도순</Text>
                <AntDesign name="caret-down" size={20} color="black" />
            </View>
            <ScrollView contentContainerStyle={styles.exerciseContainer} showsVerticalScrollIndicator={false}>
                {visibleList.map((item) => (
                    <View key={item.name} style={styles.exerciseItem}>
                        <View style={styles.exerciseItem_left}>
                            <Pressable onPress={() => updateExList(item.name, 'check')}>
                                <Ionicons name={item.checked ? 'checkbox' : 'square-outline'} size={20} color={item.checked ? '#329EFF' : '#ccc'} />
                            </Pressable>
                            <Image source={item.image} contentFit="cover" style={{ width: 60, height: 60 }} />
                            <Text>{item.category} | {item.name}</Text>
                        </View>
                        <View style={styles.exerciseItem_right}>
                            <Text style={{ marginHorizontal: 5, fontSize: 16 }}>0</Text>
                            <FontAwesome name="bookmark" size={22} color={item.bookmark ? '#329EFF' : '#ccc'} onPress={() => updateExList(item.name, 'bookmark')} style={{ marginHorizontal: 5 }} />
                            <AntDesign name="info-circle" size={24} color="#516273" style={{ marginHorizontal: 5 }} />
                        </View>
                    </View>
                ))}
            </ScrollView>
            <View style={styles.bottomContainer}>
                <View style={styles.bottomContainer_left}>
                    <AntDesign name="plus" size={20} color="#556678" />
                </View>
                <Pressable style={[styles.bottomContainer_right, { backgroundColor: (isHaveCheck ? '#329EFF' : '#E7EBEE') }]}
                    onPress={async () => { if (isHaveCheck) navigation.navigate('Record', getWorkout(await saveInitLog())); }}>
                    <Text style={[styles.bottomContainer_right_text, { color: (isHaveCheck ? '#ffffff' : '#C2CAD4') }]}>
                        운동을 선택해 주세요
                    </Text>
                </Pressable>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        paddingHorizontal: 10,
        paddingVertical: 10,
        flex: 1,
    },
    searchBar: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        height: 40,
        marginVertical: 10,
    },
    searchBar_input: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F3F4F6',
        flex: 1,
        borderRadius: 5,
        width: '100%'
    },
    searchBar_input_text: {
        textAlign: 'center',
        fontSize: 17,
        height: '100%',
        lineHeight: 40,
        fontSize: 14,
        color: '#858d96'
    },
    tabScroll: {
        height: 30,
        flexGrow: 0,
        flexShrink: 0,
    },
    tabContainer: {
        flexDirection: 'row',
        overflow: 'hidden',
        height: 30
    },
    tabContainer_item: {
        width: 55,
        height: 28,
        borderWidth: 1,
        borderColor: '#E7EAEC',
        borderRadius: 15,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 4,
    },
    sortContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        height: 50,
        borderBottomWidth: 1,
        borderColor: '#E7EAEC'
    },
    exerciseContainer: {
        flexGrow: 1,
    },
    exerciseItem: {
        paddingVertical: 5,
        borderBottomWidth: 1,
        borderColor: '#E7EAEC',
        flexDirection: 'row',
        justifyContent: 'space-between'
    },
    exerciseItem_left: {
        flexDirection: 'row',
        alignItems: 'center'
    },
    exerciseItem_right: {
        flexDirection: 'row',
        alignItems: 'center'
    },

    bottomContainer: {
        height: 50,
        flexDirection: 'row',
        marginVertical: 10,
        gap: 5,
    },
    bottomContainer_left: {
        borderColor: '#CDD4DA',
        borderWidth: 1,
        borderRadius: 5,
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center'
    },
    bottomContainer_right: {
        flex: 4,
        borderRadius: 5,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#E7EBEE'
    },
    bottomContainer_right_text: {
        fontSize: 20,
        fontWeight: '700'
    },
});