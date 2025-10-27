import React, { useState, useMemo } from 'react';
import './App.css';

// 예시 기록 데이터
const sampleRecords = [
    { date: '2025-10-01', seconds: 1800, distance: 5.2 },
    { date: '2025-10-03', seconds: 2400, distance: 7.0 },
    { date: '2025-10-10', seconds: 1500, distance: 3.5 },
];

function formatTime(seconds) {
    const min = Math.floor(seconds / 60);
    const sec = seconds % 60;
    return `${min}:${sec < 10 ? '0' : ''}${sec}`;
}

function formatTotalTime(totalSeconds) {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}


const Calendar = ({ year, month, records, onDateClick, selectedDate }) => {
    const today = new Date();
    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

    const recordDates = new Set(records.map(r => r.date));
    const firstDay = new Date(year, month - 1, 1).getDay();
    const lastDate = new Date(year, month, 0).getDate();
    const weeks = [];
    let days = [];

    // 첫 주의 빈 날짜 채우기
    for (let i = 0; i < firstDay; i++) {
        days.push(null);
    }

    // 날짜 채우기
    for (let day = 1; day <= lastDate; day++) {
        const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        days.push({
            day,
            hasRecord: recordDates.has(dateStr),
            date: dateStr
        });
        if (days.length === 7) {
            weeks.push(days);
            days = [];
        }
    }

    // 마지막 주 나머지 채우기
    if (days.length > 0) {
        while (days.length < 7) {
            days.push(null);
        }
        weeks.push(days);
    }

    return (
        <div style={{ marginBottom: '32px', width: '100%' }}>
            <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: '3px' }}>
                <thead>
                    <tr>
                        {['일', '월', '화', '수', '목', '금', '토'].map((day, index) => (
                            <th key={index} style={{
                                padding: '10px',
                                color: index === 0 ? '#ff4444' : index === 6 ? '#4444ff' : '#333',
                                borderRadius: '8px'
                            }}>
                                {day}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {weeks.map((week, weekIndex) => (
                        <tr key={weekIndex}>
                            {week.map((day, dayIndex) => day === null ? (
                                <td key={dayIndex} style={{ padding: '10px' }} />
                            ) : (
                                <td
                                    key={dayIndex}
                                    style={{
                                        padding: '10px',
                                        textAlign: 'center',
                                        background: selectedDate === day.date ? '#b2ebf2' : (day.date === todayStr ? '#e8f5e9' : '#fff'),
                                        borderRadius: '8px',
                                        cursor: day.hasRecord ? 'pointer' : 'default',
                                        color: dayIndex === 0 ? '#ff4444' : dayIndex === 6 ? '#4444ff' : '#333',
                                        fontWeight: day.hasRecord ? '600' : 'normal',
                                        border: '2px solid transparent', // 테두리 공간을 항상 확보
                                        borderColor: selectedDate === day.date ? '#0097a7' : 'transparent'
                                    }}
                                    onClick={day.hasRecord ? () => onDateClick(day.date) : undefined}
                                >
                                    {day.day}
                                    {day.hasRecord && (
                                        <div style={{
                                            width: '4px',
                                            height: '4px',
                                            background: '#4CAF50',
                                            borderRadius: '50%',
                                            margin: '2px auto 0'
                                        }} />
                                    )}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

const daysOfWeek = ['일', '월', '화', '수', '목', '금', '토'];

const RecordListScreen = ({ records = sampleRecords, onBack, onRecordClick, profile, isDeleteMode, selectedItems, setSelectedItems }) => {
    const currentDate = new Date();
    const [year, setYear] = useState(currentDate.getFullYear());
    const [month, setMonth] = useState(currentDate.getMonth() + 1);
    const isCurrentMonth = year === currentDate.getFullYear() && month === (currentDate.getMonth() + 1);
    const [selectedDate, setSelectedDate] = useState(null);

    // 월 이동 핸들러
    const handlePrevMonth = () => {
        if (month === 1) {
            setYear(prev => prev - 1);
            setMonth(12);
        } else {
            setMonth(prev => prev - 1);
        }
    };

    const handleNextMonth = () => {
        if (isCurrentMonth) return; // 오늘이 포함된 월이면 이동 불가
        if (month === 12) {
            setYear(prev => prev + 1);
            setMonth(1);
        } else {
            setMonth(prev => prev + 1);
        }
    };

    // 현재 달에 해당하는 기록만 필터링
    const monthStr = `${year}-${String(month).padStart(2, '0')}`;
    const filteredRecords = records.filter(r => r.date.startsWith(monthStr));
    const dateRecords = selectedDate ? filteredRecords.filter(r => r.date === selectedDate) : filteredRecords;

    // 달력 날짜 클릭 시 해당 날짜 선택
    const handleDateClick = (date) => {
        setSelectedDate(date === selectedDate ? null : date);
    };

    // '오늘'로 이동하는 핸들러
    const handleGoToToday = () => {
        const today = new Date();
        setYear(today.getFullYear());
        setMonth(today.getMonth() + 1);
        setSelectedDate(null); // 오늘로 이동 시 선택된 날짜 초기화
    };

    const handleSelectItem = (startTime) => {
        setSelectedItems(prev =>
            prev.includes(startTime)
                ? prev.filter(item => item !== startTime)
                : [...prev, startTime]
        );
    };


    const monthlyStats = useMemo(() => {
        return filteredRecords.reduce(
            (acc, record) => {
                acc.totalDistance += record.distance;
                acc.totalSeconds += record.seconds;
                acc.runCount += 1;
                // 칼로리 계산 (사용자 체중 기반)
                acc.totalCalories += record.distance * (profile.weight || 70);
                return acc;
            },
            { totalDistance: 0, totalSeconds: 0, runCount: 0, totalCalories: 0 }
        );
    }, [filteredRecords]);

    const monthlyAvgPace = monthlyStats.totalDistance > 0 ? monthlyStats.totalSeconds / monthlyStats.totalDistance : 0;

    const totalStats = useMemo(() => {
        return records.reduce(
            (acc, record) => {
                acc.totalDistance += record.distance;
                acc.totalSeconds += record.seconds;
                acc.runCount += 1;
                acc.totalCalories += record.calories || 0;
                return acc;
            },
            { totalDistance: 0, totalSeconds: 0, runCount: 0, totalCalories: 0 }
        );
    }, [records]);

    const totalAvgPace = totalStats.totalDistance > 0 ? totalStats.totalSeconds / totalStats.totalDistance : 0;

    return (
        <div className="record-list-container">
            <div style={{
                width: '100%',
                padding: '20px',
                background: '#f0f2f5',
                borderRadius: '12px',
                marginBottom: '24px',
                boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
            }}>
                <h3 style={{ margin: '0 0 16px 0', fontSize: '1.2rem', fontWeight: '600', color: '#333', textAlign: 'center' }}>전체 기록</h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', textAlign: 'center' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                        <div style={{ fontSize: '0.8rem', color: '#666', marginBottom: '4px' }}>총 거리</div>
                        <div style={{ fontSize: '1.4rem', fontWeight: '600', color: '#333' }}>{totalStats.totalDistance.toFixed(2)} km</div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                        <div style={{ fontSize: '0.8rem', color: '#666', marginBottom: '4px' }}>총 시간</div>
                        <div style={{ fontSize: '1.4rem', fontWeight: '600', color: '#333' }}>{formatTotalTime(totalStats.totalSeconds)}</div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                        <div style={{ fontSize: '0.8rem', color: '#666', marginBottom: '4px' }}>평균 페이스</div>
                        <div style={{ fontSize: '1.4rem', fontWeight: '600', color: '#333' }}>
                            {totalAvgPace > 0 ? `${Math.floor(totalAvgPace / 60)}'${Math.floor(totalAvgPace % 60).toString().padStart(2, '0')}"` : `0'00"`}
                        </div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                        <div style={{ fontSize: '0.8rem', color: '#666', marginBottom: '4px' }}>총 칼로리</div>
                        <div style={{ fontSize: '1.4rem', fontWeight: '600', color: '#333' }}>{Math.round(totalStats.totalCalories)} kcal</div>
                    </div>
                </div>
            </div>
            <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '20px',
                width: '100%'
            }}>
                <div style={{ flex: 1 }}></div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <button
                        onClick={handlePrevMonth}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '8px' }}
                    >
                        <svg width="22" height="22" viewBox="0 0 28 28" style={{ display: 'block' }}>
                            <polyline points="18,6 10,14 18,22" fill="none" stroke="#666" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                    </button>
                    <h2 style={{ margin: 0, fontSize: '1.2rem', minWidth: '120px', textAlign: 'center' }}>
                        {year}년 <span style={{ display: 'inline-block', width: '26px', textAlign: 'right' }}>{month}</span>월
                    </h2>
                    <button
                        onClick={handleNextMonth}
                        style={{
                            background: 'none', border: 'none', cursor: isCurrentMonth ? 'not-allowed' : 'pointer', padding: '8px',
                            opacity: isCurrentMonth ? 0.3 : 1
                        }}
                        disabled={isCurrentMonth}
                    >
                        <svg width="22" height="22" viewBox="0 0 28 28" style={{ display: 'block' }}>
                            <polyline points="10,6 18,14 10,22" fill="none" stroke={isCurrentMonth ? '#ccc' : '#666'} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                    </button>
                </div>
                <div style={{ flex: 1, textAlign: 'right' }}>
                    {!isCurrentMonth && (
                        <button
                            onClick={handleGoToToday}
                            style={{ background: '#fff', color: '#333', border: 'none', borderRadius: '8px', padding: '6px 12px', cursor: 'pointer', fontWeight: '600', fontSize: '0.9rem', whiteSpace: 'nowrap' }}
                        >
                            오늘
                        </button>
                    )}
                </div>
            </div>

            <Calendar year={year} month={month} records={records} onDateClick={handleDateClick} selectedDate={selectedDate} />

            <div style={{
                width: '100%',
                padding: '16px',
                background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
                borderRadius: '12px',
                marginBottom: '24px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.08)'
            }}>
                <h3 style={{ margin: '0 0 12px 0', fontSize: '1.1rem', fontWeight: '600', color: '#333', textAlign: 'center' }}>{month}월 분석</h3>
                <div style={{
                    display: 'flex',
                    justifyContent: 'center',
                    gap: '8px',
                    fontSize: '0.9rem',
                    color: '#444',
                    textAlign: 'center'
                }}>
                    <span>{monthlyStats.totalDistance.toFixed(2)} km</span> / <span>{formatTotalTime(monthlyStats.totalSeconds)}</span> / <span>{monthlyAvgPace > 0 ? `${Math.floor(monthlyAvgPace / 60)}'${Math.floor(monthlyAvgPace % 60)}"` : `0'00"`}</span> / <span>{Math.round(monthlyStats.totalCalories)} kcal</span>
                </div>
            </div>
            
            <div style={{ marginBottom: '32px', width: '100%' }}>
                {dateRecords.length === 0 ? (
                    <div style={{ color: '#888', fontSize: '1.1rem', textAlign: 'center', padding: '20px' }}>
                        기록이 없습니다.
                    </div>
                ) : (
                    <div>
                        {dateRecords.slice().reverse().map((r, idx) => (
                            <div key={idx}>
                                <div
                                    onClick={() => !isDeleteMode && onRecordClick(r)}
                                    style={{
                                    background: '#fff',
                                    borderRadius: '12px',
                                    padding: '16px 12px',
                                    marginBottom: '12px',
                                    boxShadow: '0 2px 8px rgba(0,0,0,0.07)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'flex-start',
                                    cursor: isDeleteMode ? 'default' : 'pointer'
                                }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                        {isDeleteMode && (
                                            <input
                                                type="checkbox"
                                                checked={selectedItems.includes(r.startTime)}
                                                onChange={() => handleSelectItem(r.startTime)}
                                                style={{ width: '20px', height: '20px', cursor: 'pointer', accentColor: '#007AFF' }}
                                            />
                                        )}
                                        <div style={{ fontWeight: '600', fontSize: '1.1rem', minWidth: '60px', textAlign: 'center' }}>
                                            {`${daysOfWeek[new Date(r.date).getDay()]}. ${new Date(r.date).getDate()}`}
                                        </div>
                                    </div>
                                    <div style={{ color: '#555', fontSize: '0.9rem', textAlign: 'right', paddingLeft: '16px' }}>
                                        {formatTime(r.seconds)} / {r.distance.toFixed(2)} km / {r.distance > 0 ? `${Math.floor((r.seconds / r.distance) / 60)}'${String(Math.floor((r.seconds / r.distance) % 60)).padStart(2, '0')}"` : `0'00"`}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

        </div>
    );
};

export default RecordListScreen;
