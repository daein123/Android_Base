import { StyleSheet, Text, View } from 'react-native';
import { useState, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';

const days = ['일', '월', '화', '수', '목', '금', '토'];

function formatDate(dateObj) {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, '0');
    const d = String(dateObj.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

function getWeekDates(baseDate) {
    const sunday = baseDate.getDate() - baseDate.getDay();
    return Array.from({ length: 7 }, (_, i) => 
        new Date(baseDate.getFullYear(), baseDate.getMonth(), sunday + i)
    );
}

async function fetchLogs(start, end) {
    const param = new URLSearchParams({start, end});
    const res = await fetch(`http://192.168.0.2:8080/api/log/1/workouts?${param}`, {
        method: 'get'
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
}
export default function DateSelection() {
    const [logs, setLogs] = useState([]);

    const weekDates = getWeekDates(new Date());
    const start = formatDate(weekDates[0]);
    const end = formatDate(weekDates[6]);

    useFocusEffect(
        useCallback(() => {
            let ignore = false;
            fetchLogs(start, end)
                .then((date) => {if(!ignore) setLogs(date);})
                .catch((e) => console.log('일지 조회 실패', e));
            return () => { ignore = true };
        }, [start, end])
    );

    const logDates = new Set(logs.map((l) => l.logDate));

    return (
        <View>
            {/* 일월화수~토 */}
            <View style={styles.itemRow}>
                {weekDates.map((dateObj, index) => (
                    <View key={index} style={styles.rowItem}>
                        <View>
                            <Text style={styles.dateText}>{days[dateObj.getDay()]}</Text>
                        </View>
                    </View>
                ))}
            </View>
            {/* 날짜 */}
            <View style={styles.itemRow}>
                {weekDates.map((dateObj, index) => (
                    <View key={index} style={styles.rowItem}>
                        <View style={styles.circledItem}>
                            <Text style={[styles.dateText, styles.whiteText]}>{dateObj.getDate()}</Text>
                        </View>
                        {logDates.has(formatDate(dateObj)) && <View style={styles.recordCircle}></View>}
                    </View>
                ))}
            </View>

        </View>
    );
}

const styles = StyleSheet.create({
    itemRow: {
        paddingHorizontal: 15,
        paddingVertical: 5,
        flexDirection: 'row',
        justifyContent: 'center',
    },
    rowItem: {
        flex: 1,                   // 요일 행과 동일하게 7칸 균등 분할
        alignItems: 'center',      // 그 칸 안에서 원을 가운데로
    },
    circledItem: {
        width: 40,
        height: 40,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#329EFF',
        backgroundColor: '#329EFF',
        justifyContent: 'center',
        alignItems: 'center',
    },
    dateText: {
        textAlign: 'center',
    },
    whiteText: {
        color: 'white'
    },
    recordCircle: {
        width: 8,
        height: 8,
        borderRadius: 4,
        marginTop: 1,
        backgroundColor: '#329EFF'
    }
});