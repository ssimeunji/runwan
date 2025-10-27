import React, { useState, useEffect, useMemo, useRef } from 'react';
import './App.css';
import RunningScreen from './RunningScreen';
import RecordDetailScreen from './RecordDetailScreen';
import RecordListScreen from './RecordListScreen';
import ProfileScreen from './ProfileScreen';
import DefaultProfileIcon from './DefaultProfileIcon';

function BottomNav({ onHome, onRun, onRecord, activeScreen }) {
  return (
    <div style={{
      position: 'fixed',
      left: 0,
      right: 0,
      bottom: 0,
      background: '#fff',
      borderTop: '1px solid #eaeaea',
      display: 'flex',
      justifyContent: 'space-around',
      alignItems: 'center',
      height: '64px',
      zIndex: 1001,
      boxShadow: '0 -2px 4px rgba(0,0,0,0.05)'
    }}>
      <button style={{
        background: 'none',
        border: 'none',
        fontSize: '1.2rem',
        fontWeight: activeScreen === 'main' ? '700' : '600',
        color: activeScreen === 'main' ? '#007AFF' : '#aaa',
        cursor: 'pointer',
        transform: activeScreen === 'main' ? 'scale(0.95)' : 'none',
        transition: 'transform 0.1s ease'
      }} onClick={onHome}>홈</button>
      <button style={{
        background: 'none',
        border: 'none',
        fontSize: '1.2rem',
        fontWeight: activeScreen === 'running' ? '700' : '600',
        color: activeScreen === 'running' ? '#32CD32' : '#aaa',
        cursor: 'pointer',
        transform: activeScreen === 'running' ? 'scale(0.95)' : 'none',
        transition: 'transform 0.1s ease'
      }} onClick={onRun}>러닝</button>
      <button style={{
        background: 'none',
        border: 'none',
        fontSize: '1.2rem',
        fontWeight: (activeScreen === 'recordList' || activeScreen === 'recordDetail') ? '700' : '600',
        color: (activeScreen === 'recordList' || activeScreen === 'recordDetail') ? '#333' : '#aaa',
        cursor: 'pointer',
        transform: (activeScreen === 'recordList' || activeScreen === 'recordDetail') ? 'scale(0.95)' : 'none',
        transition: 'transform 0.1s ease'
      }} onClick={onRecord}>기록</button>
    </div>
  );
}

function TopBanner({ title, onBack, children }) {
  return (
    <div style={{
      height: '64px',
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      background: '#ffffff',
      borderBottom: '1px solid #eaeaea',
      padding: '16px 0',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1002,
      boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
    }}>
      {onBack && (
        <button
          onClick={onBack}
          style={{
            position: 'absolute',
            left: 16,
            background: 'none',
            border: 'none',
            fontSize: '1.5rem',
            cursor: 'pointer',
            padding: '8px',
            color: '#333',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          &lt;
        </button>
      )}
      <h1 style={{
        margin: 0,
        fontSize: '1.2rem',
        fontWeight: '600',
        color: '#333'
      }}>{title}</h1>
      {children}
    </div>
  );
}

function App() {
  const [screen, setScreen] = useState('main');
  const [lastRecord, setLastRecord] = useState(null);
  const [isDeleteMode, setIsDeleteMode] = useState(false);
  const [selectedItems, setSelectedItems] = useState([]);

  const quotes = [
    "오늘의 한 걸음이 내일의 기록을 만듭니다.",
    "가장 힘든 순간은 포기하기 직전입니다.",
    "당신은 당신이 생각하는 것보다 강합니다.",
    "최고의 러닝은 아직 시작되지 않았습니다.",
    "달리기는 세상을 발 밑에 두는 것입니다."
  ];
  const [motivationalQuote, setMotivationalQuote] = useState(quotes[0]);

  const [allRecords, setAllRecords] = useState(() => {
    try {
      const savedRecords = localStorage.getItem('runwan-records');
      return savedRecords ? JSON.parse(savedRecords) : [];
    } catch (error) {
      console.error("Failed to parse records from localStorage", error);
      return [];
    }
  });

  const [profile, setProfile] = useState(() => {
    try {
      const savedProfile = localStorage.getItem('runwan-profile');
      // 기본값 설정
      return savedProfile ? JSON.parse(savedProfile) : { nickname: '사용자', weight: 70, height: 175, image: null, gender: 'male', age: 30 };
    } catch (error) {
      console.error("Failed to parse profile from localStorage", error);
      return { nickname: '사용자', weight: 70, height: 175, image: null, gender: 'male', age: 30 };
    }
  });

  const monthlyStats = useMemo(() => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const monthStr = `${year}-${month}`;

    return allRecords
      .filter(record => record.date && record.date.startsWith(monthStr))
      .reduce(
        (acc, record) => {
          acc.totalDistance += record.distance || 0;
          acc.runCount += 1;
          return acc;
        },
        { totalDistance: 0, runCount: 0 }
      );
  }, [allRecords]);

  // allRecords 상태가 변경될 때마다 로컬 스토리지에 저장합니다.
  useEffect(() => {
    try {
      localStorage.setItem('runwan-records', JSON.stringify(allRecords));
    } catch (error) {
      console.error("Failed to save records to localStorage", error);
    }
  }, [allRecords]);

  // 화면(screen)이 변경될 때마다 스크롤을 최상단으로 이동
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [screen]);

  // profile 상태가 변경될 때마다 로컬 스토리지에 저장합니다.
  useEffect(() => {
    try {
      localStorage.setItem('runwan-profile', JSON.stringify(profile));
    } catch (error) {
      console.error("Failed to save profile to localStorage", error);
    }
  }, [profile]);

  // 홈 화면에서 응원 문구 랜덤으로 변경
  useEffect(() => {
    if (screen === 'main') {
      const intervalId = setInterval(() => {
        const randomIndex = Math.floor(Math.random() * quotes.length);
        setMotivationalQuote(quotes[randomIndex]);
      }, 5000); // 5초 간격

      return () => clearInterval(intervalId); // 컴포넌트 언마운트 시 인터벌 정리
    }
  }, [screen]);

  const handleStartRun = () => {
    setIsDeleteMode(false);
    setScreen('running');
  };

  const handleViewHistory = () => {
    setIsDeleteMode(false);
    setScreen('recordList');
  };

  const handleBackToMain = () => {
    setIsDeleteMode(false);
    setScreen('main');
  };

  // 러닝 종료 시 기록 상세 화면으로 이동
  const handleFinishRun = (record) => {
    setLastRecord(record);
    setAllRecords((prev) => [...prev, { ...record, date: new Date().toISOString().slice(0, 10) }]);
    setScreen('recordDetail');
  };

  // 기록 목록에서 특정 기록 클릭 시 상세 화면으로 이동
  const handleViewRecordDetail = (record) => {
    setLastRecord(record);
    setScreen('recordDetail');
  };

  // 기록 삭제
  const handleRecordDelete = (recordsToDelete) => {
    if (window.confirm(`${recordsToDelete.length}개의 기록을 삭제하시겠습니까?`)) {
    setAllRecords(prevRecords =>
      prevRecords.filter(record => !recordsToDelete.includes(record.startTime))
    );
      setIsDeleteMode(false);
      setSelectedItems([]);
    }
  };

  const handleViewProfile = () => {
    setScreen('profile');
  };

  const handleSaveProfile = (newProfile) => {
    setProfile(newProfile);
  };

  const handleToggleDeleteMode = () => {
    // 삭제 모드로 전환하거나, 선택된 항목이 있을 경우 삭제를 실행합니다.
    if (!isDeleteMode) {
      setIsDeleteMode(true);
    } else {
      if (selectedItems.length > 0) {
        handleRecordDelete(selectedItems);
      } else {
        // 선택된 항목이 없으면 삭제 모드를 해제합니다.
        setIsDeleteMode(false);
      }
    }
  };

  if (screen === 'running') {
    return <>
      <TopBanner title="러닝 진행 중" />
      <div style={{ height: '64px' }} />
      <RunningScreen onFinish={handleFinishRun} profile={profile} />
      <BottomNav onHome={handleBackToMain} onRun={handleStartRun} onRecord={handleViewHistory} activeScreen={screen} />
    </>;
  }

  if (screen === 'recordDetail') {
    return <>
      <TopBanner title="기록 상세" onBack={handleViewHistory} />
      <div style={{ height: '64px' }} />
      <RecordDetailScreen record={lastRecord} />
      <BottomNav onHome={handleBackToMain} onRun={handleStartRun} onRecord={handleViewHistory} activeScreen={screen} />
    </>;
  }

  if (screen === 'recordList') {
    return <>
      <TopBanner title="전체 기록">
        <div style={{ position: 'absolute', right: 16 }}>
          <button
            onClick={handleToggleDeleteMode}
            style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '8px' }}
          >
            {isDeleteMode ? (
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#007AFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#d32f2f" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line>
              </svg>
            )}
          </button>
        </div>
      </TopBanner>
      <div style={{ height: '64px' }} />
      <RecordListScreen
        records={allRecords}
        onBack={handleBackToMain}
        onRecordClick={handleViewRecordDetail}
        profile={profile}
        isDeleteMode={isDeleteMode}
        selectedItems={selectedItems}
        setSelectedItems={setSelectedItems}
      />
      <BottomNav onHome={handleBackToMain} onRun={handleStartRun} onRecord={handleViewHistory} activeScreen={screen} />
    </>;
  }

  if (screen === 'profile') {
    return <>
      <TopBanner title="내 정보" onBack={handleBackToMain} />
      <div style={{ height: '64px' }} />
      <ProfileScreen profile={profile} onSave={handleSaveProfile} onBack={handleBackToMain} />
      <BottomNav onHome={handleBackToMain} onRun={handleStartRun} onRecord={handleViewHistory} activeScreen={screen} />
    </>;
  }

  return (
    <>
      <TopBanner title="Run Wan" />
      <div style={{ height: '64px' }} />
      <div className="main-container">
        <div onClick={handleViewProfile} style={{ cursor: 'pointer', display: 'inline-block' }}>
          {profile.image ? (
            <img
              src={profile.image}
              alt="프로필"
              style={{
                width: '150px',
                height: '150px',
                borderRadius: '50%',
                objectFit: 'cover',
                border: '4px solid #f0f0f0',
                boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
              }}
            />
          ) : (
            <DefaultProfileIcon size={150} />
          )}
        </div>
        <div style={{ marginTop: '16px', fontSize: '1.5rem', fontWeight: '600', color: '#333' }}>{profile.nickname || '사용자'}님</div>
        <div style={{ marginTop: '24px', fontSize: '1.1rem', color: '#666', fontStyle: 'italic', height: '40px' }}>
          "{motivationalQuote}"
        </div>
      </div>
      <BottomNav onHome={handleBackToMain} onRun={handleStartRun} onRecord={handleViewHistory} activeScreen={screen} />
    </>
  );
}

export default App;
