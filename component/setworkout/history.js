import { StyleSheet, Text, View, ScrollView, Pressable } from 'react-native';
import Checkbox from 'expo-checkbox';

import AntDesign from '@expo/vector-icons/AntDesign';
import { useEffect, useState } from 'react';
import { useNavigation } from '@react-navigation/native';

export default function History() {
    const navigation = useNavigation();
    const [exercises, setExercises] = useState([]);
    const [histories, setHistories] = useState([]);
    const [openHistory, setOpenHistory] = useState({});
    const [checkedHistory, setCheckedHistory] = useState({});
    const [result, setResult] = useState({
        date: new Date(),
        id: 1,
        memo: "",
        record: []
    });
    window.checkedHistory = checkedHistory;
    useEffect(() => {
        let ignore = false;
        async function load() {
            const userId = 1;
            const [historyRes, exerciseRes] = await Promise.all([
                fetch(`http://192.168.0.2:8080/api/getHistories/${userId}`),
                fetch('http://192.168.0.2:8080/api/exercise')
            ]);
            if (!historyRes.ok || !exerciseRes.ok) throw new Error("조회 실패");
            const historyData = await historyRes.json();
            const exerciseData = await exerciseRes.json();
            if (!ignore) {
                setHistories(historyData);
                setExercises(exerciseData);
                const openHistoryInit = {};
                for (const h of historyData) {
                    openHistoryInit[h.id] = true;
                }
                setOpenHistory(openHistoryInit);
            }
            window.historyObj = historyData;
        }
        load().catch((e) => console.log('history 조회 실패', e));
        return () => { ignore = true; };
    }, []);
    const dayArr = ["일", "월", "화", "수", "목", "금", "토"];
    return (
        <View style={styles.container}>
            <Text style={styles.container_title}>이전 운동 기록을 선택해주세요.</Text>
            <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
                {histories.map((item, index) => {
                    const dateObj = new Date(item.date);
                    const month = dateObj.getMonth() + 1;
                    const date = dateObj.getDate();
                    const day = dayArr[dateObj.getDay()];

                    const dateText = month + "월 "
                        + date + "일 "
                        + "(" + day + ") "
                        + 1 + "회차";
                    const categoryArr = [];
                    for (const record of item.record) {
                        const category = exercises.filter((ex) => ex.id == record.exerciseId)[0].category;
                        if (categoryArr.indexOf(category) == -1) categoryArr.push(category);
                    }
                    const typeText = categoryArr.join("  ·  ");
                    // console.log(item);
                    return (
                        <View key={index} style={styles.htyPressContainer}>
                            <Pressable style={styles.htyContainer} onPress={() => toggleHistory(item.id)}>
                                <View style={styles.htyContainer_left}>
                                    <Text style={{ fontSize: 15, fontWeight: '500', paddingBottom: 5 }}>{dateText}</Text>
                                    <Text style={{ fontSize: 13, fontWeight: '300' }}>{typeText}</Text>
                                </View>
                                <View style={styles.htyContainer_right}>
                                    <AntDesign name={openHistory[item.id] ? "up" : "down"} size={20} color="black" />
                                </View>
                            </Pressable>
                            <View style={styles.subContainer}>
                                <View style={styles.horizonLine}></View>
                                <View style={styles.subContent}>
                                    <View style={styles.subHtyLeft}>
                                        <Checkbox color='#c6c6c6c4' style={{ width: 20, height: 20 }} 
                                        onValueChange={(value) => {toggleCheckAll(value, item)}}
                                        value={checkedHistory[item.id]?.length === item.record.length ? true : false} />
                                    </View>
                                    <View style={styles.subHtyRight}>
                                        <Text>전체 체크</Text>
                                    </View>
                                </View>
                            </View>
                            {openHistory[item.id] && (
                                <View style={styles.subContainer}>
                                    <View style={styles.horizonLine}></View>
                                    {(item.record).map((recordItem, recordIdx) => {
                                        const exerciseObj = exercises.filter((ex) => ex.id === recordItem.exerciseId)[0];
                                        // console.log(recordItem);
                                        return (
                                            <View key={recordIdx} style={styles.subContent}>
                                                <View style={styles.subHtyLeft}>
                                                    <Checkbox color='#c6c6c6c4' style={{ width: 20, height: 20 }}
                                                    onValueChange={(value) => {toggleCheck(value, item, recordIdx)}}
                                                    value={checkedHistory[item.id] && checkedHistory[item.id].indexOf(recordIdx) != -1 ? true : false} />
                                                </View>
                                                <View style={styles.subHtyRight}>
                                                    <View style={styles.subHtyRight_title}>
                                                        <Text>{exerciseObj.category}</Text>
                                                        <Text>|</Text>
                                                        <Text>{exerciseObj.name}</Text>
                                                    </View>
                                                    <View style={styles.subHtyRight_content}>
                                                        {(recordItem.set).map((s) => {
                                                            return (<Text style={styles.subHtyRight_content_text}>{s.sortOrder}세트 {s.weight}kg {s.rep}회</Text>);
                                                        })
                                                        }
                                                    </View>
                                                </View>
                                            </View>
                                        );
                                    })}
                                </View>
                            )}
                        </View>
                    )
                })}
            </ScrollView>
            <Pressable style={[styles.selectionButton, {backgroundColor: Object.keys(checkedHistory).length === 0 ? '#E7EBEE' : '#329EFF' }]}
                onPress={async () => {if (Object.keys(checkedHistory).length != 0) navigation.navigate('Record', getHistory(await saveInitLog()))}}>
                <Text style={[styles.selectionButton_text, {color: Object.keys(checkedHistory).length === 0 ? '#C3CAD2' : '#ffffff' }]}>운동을 선택해주세요</Text>
            </Pressable>
        </View>
    );
    function toggleHistory(historyId) {
        setOpenHistory((prev) => ({ ...prev, [historyId]: !prev[historyId] }));
    }
    function toggleCheckAll(state, logObj) {
        console.log(logObj);
        const recordIdxArr = (logObj.record).map((r, idx) => idx);
        if (state === true) {
            setCheckedHistory({ ...checkedHistory, [logObj.id]: recordIdxArr });
        } else {
            setCheckedHistory((prev) => {
                const { [logObj.id]: removed, ...rest } = prev;
                return rest;
            });
        }
    }
    function toggleCheck(state, logObj, recordIdx) {
        setCheckedHistory((prev) => {
            const checkedArr = prev[logObj.id] || [];
            const nextArr = state
                ? [...checkedArr, recordIdx]
                : checkedArr.filter((idx) => idx !== recordIdx);
            if (nextArr.length === 0) {
                const {[logObj.id]: removed, ...rest} = prev;
                return rest;
            }
            return { ...prev, [logObj.id]: nextArr };
        });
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
    
    function getHistory(data) {
        const log = {
            id: data.id,
            date: data.logDate,
            memo: ""
        };
        let history = histories.filter((h) => checkedHistory[h.id] );
        let result = history.flatMap((h) => {
            let rObj = h.record.filter((r, idx) => checkedHistory[h.id].indexOf(idx) !== -1);
            const record = rObj.map((r, idx) => {
                let ex = exercises.find((e) => e.id === r.exerciseId);
                return {...ex, set: r.set};
            });
            return record;
        });
        return [result, log, true];
    }
    
}

const styles = StyleSheet.create({
    scrollContainer: {
        paddingVertical: 5,
    },
    container: {
        flex: 1
    },
    container_title: {
        paddingHorizontal: 20,
        paddingVertical: 20,
        marginTop: 10,
        fontSize: 17,
        fontWeight: '600'
    },
    htyPressContainer: {
        marginHorizontal: 20,
        backgroundColor: '#F3F4F6',
        marginBottom: 10,
        borderRadius: 10
    },
    htyContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        height: 70,
        alignItems: 'center'
    },
    htyContainer_left: {
        paddingLeft: 15,
    },
    htyContainer_right: {
        paddingHorizontal: 20,
    },
    subContainer: {
        marginHorizontal: 20
    },
    horizonLine: {
        flex: 1,
        borderWidth: 1,
        borderTopColor: '#ffffff',
        borderColor: '#c6c6c6c4',
        marginBottom: 5,
        marginTop: 5,
    },
    subContent: {
        flexDirection: 'row',
        gap: 10,
        marginVertical: 5
    },
    subHtyRight: {
        flexDirection: 'column'
    },
    subHtyRight_title: {
        flexDirection: 'row',
        gap: 5,
        marginBottom: 5
    },
    subHtyRight_content: {
        gap: 2
    },
    subHtyRight_content_text: {
        color: '#969EA9'
    },
    selectionButton: {
        marginVertical: 10,
        marginHorizontal: 20,
        height: 50,
        backgroundColor: '#E7EBEE',
        borderRadius: 5,
        alignItems: 'center',
        justifyContent: 'center'
    },
    selectionButton_text: {
        fontSize: 16,
        fontWeight: 600,
        color: '#C3CAD2'
    }
});