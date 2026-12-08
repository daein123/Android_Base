import { StyleSheet, Text, View, ScrollView, Pressable } from 'react-native';

import AntDesign from '@expo/vector-icons/AntDesign';
import { useEffect, useState } from 'react';

export default function History() {
    const [exercises, setExercises] = new useState([]);
    const [histories, setHistories] = new useState([]);
    useEffect(() => {
        let ignore = false;
        async function load() {
            const userId = 1;
            const [histroyRes, exerciseRes] = await Promise.all([
                fetch(`http://192.168.0.2:8080/api/getHistories/${userId}`),
                fetch('http://192.168.0.2:8080/api/exercise')
            ]);
            if (!histroyRes.ok || !exerciseRes.ok) throw new Error("조회 실패");
            const historyData = await histroyRes.json();
            const exerciseData = await exerciseRes.json();
            if (!ignore) {
                setHistories(historyData);
                setExercises(exerciseData);
            }
        }
        load().catch((e) => console.log('history 조회 실패', e));
        return () => { ignore = true; };
    },[]);
    const htyObj = [
        {
            month: 9,
            date: 1,
            day: '화',
            frequency: 1,
            type: [0, 1, 2]
        },
        {
            month: 9,
            date: 2,
            day: '수',
            frequency: 2,
            type: [3, 4]
        },
        {
            month: 9,
            date: 3,
            day: '목',
            frequency: 1,
            type: [5]
        },
        {
            month: 9,
            date: 4,
            day: '금',
            frequency: 3,
            type: [2, 4, 6]
        },
        {
            month: 9,
            date: 5,
            day: '토',
            frequency: 1,
            type: [7]
        },
        {
            month: 9,
            date: 6,
            day: '일',
            frequency: 2,
            type: [3, 5]
        }
    ];
    const dayArr = ["월", "화", "수", "목", "금", "토", "일"];
    return (
        <View style={styles.container}>
            <Text style={styles.container_title}>이전 운동 기록을 선택해주세요.</Text>
            <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
                {histories.map((item, index) => {
                    const dateObj = new Date(item.date);
                    const month = dateObj.getMonth() + 1;
                    const date = dateObj.getDate();
                    const day = dayArr[dateObj.getDay() - 1];

                    const dateText = month + "월 "
                        + date + "일 "
                        + "(" + day + ") "
                        + 1 + "회차";
                    const categoryArr = [];
                    for(const record of item.record) {
                        const category = exercises[record.exerciseId - 1].category;
                        if(categoryArr.indexOf(category) == -1) categoryArr.push(category); 
                    }
                    const typeText = categoryArr.map((category, index) => { return index != categoryArr.length - 1 ? category + "  ·  " : category});
                    return (
                        <View key={index} style={styles.htyContainer}>
                            <View style={styles.htyContainer_left}>
                                <Text style={{ fontSize: 17, fontWeight: '500', paddingBottom: 5 }}>{dateText}</Text>
                                <Text style={{ fontSize: 17, fontWeight: '250' }}>{typeText}</Text>
                            </View>
                            <View style={styles.htyContainer_right}>
                                <AntDesign name="down" size={20} color="black" />
                            </View>
                        </View>
                    )
                })}
            </ScrollView>
        </View>
    );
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
    htyContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginHorizontal: 20,
        height: 90,
        backgroundColor: '#F3F4F6',
        borderRadius: 15,
        marginBottom: 10,
        alignItems: 'center'
    },
    htyContainer_left: {
        paddingLeft: 15,
    },
    htyContainer_right: {
        paddingHorizontal: 20,
    },
});