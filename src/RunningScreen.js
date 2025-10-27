import React, { useState, useRef, useEffect } from 'react';
import './App.css';


function formatTime(seconds) {
  const min = Math.floor(seconds / 60);
  const sec = seconds % 60;
  return `${min}:${sec < 10 ? '0' : ''}${sec}`;
}

// Haversine 공식으로 두 지점 간의 거리를 계산하는 함수 (단위: km)
function getDistanceFromLatLonInKm(lat1, lon1, lat2, lon2) {
  const R = 6371; // 지구 반지름 (km)
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function deg2rad(deg) {
  return deg * (Math.PI / 180);
}

const RunningScreen = ({ onFinish, profile }) => {
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [showPausePopup, setShowPausePopup] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [distance, setDistance] = useState(0);
  const [pace, setPace] = useState(0);
  const [currentPace, setCurrentPace] = useState(0);
  const [startTime, setStartTime] = useState(null);
  const [calories, setCalories] = useState(0);
  const timerRef = useRef(null);
  const locationWatcherRef = useRef(null);
  const lastPositionRef = useRef(null);
  const lastPositionTimestampRef = useRef(null);
  const [path, setPath] = useState([]);

  const startTracking = () => {
    // 1초마다 시간 업데이트
    timerRef.current = setInterval(() => {
      setSeconds((prev) => prev + 1);
    }, 1000);

    // 위치 추적 시작
    // --- 테스트를 위한 GPS 시뮬레이션 ---
    locationWatcherRef.current = setInterval(() => {
      const now = Date.now();
      const { latitude: prevLat, longitude: prevLon } = lastPositionRef.current;

      // 약간의 위치 변화를 시뮬레이션 (약 10m 이동)
      const baseIncrement = 0.00009; // 기본 이동 거리 (약 10m)
      const latIncrement = baseIncrement + (Math.random() - 0.5) * 0.00005; // 위도에 무작위성 추가
      const lonIncrement = baseIncrement + (Math.random() - 0.5) * 0.00005; // 경도에 무작위성 추가
      const latitude = prevLat + latIncrement;
      const longitude = prevLon + lonIncrement;

      setPath((prevPath) => [...prevPath, [latitude, longitude]]);

      const newDistance = getDistanceFromLatLonInKm(prevLat, prevLon, latitude, longitude);
      const timeDelta = (now - lastPositionTimestampRef.current) / 1000; // seconds

      if (newDistance > 0 && timeDelta > 0) {
        const currentPaceValue = timeDelta / newDistance; // seconds per km
        setCurrentPace(currentPaceValue);
      }

      setDistance((prev) => prev + newDistance);

      lastPositionRef.current = { latitude, longitude };
      lastPositionTimestampRef.current = now;
    }, 3000); // 3초마다 위치 업데이트
  };

  const handleStart = () => {
    // 테스트를 위해 Geolocation API 지원 여부 확인을 주석 처리합니다.
    // if (!navigator.geolocation) {
    //   alert("이 브라우저에서는 위치 정보 서비스를 지원하지 않습니다.");
    //   return;
    // }

    // 시뮬레이션 시작 위치 설정 (서울 시청)
    const startLat = 37.5665;
    const startLon = 126.9780;
    lastPositionRef.current = { latitude: startLat, longitude: startLon };
    lastPositionTimestampRef.current = Date.now();
    setPath([[startLat, startLon]]);

    setIsRunning(true);
    setIsPaused(false);
    setShowPausePopup(false);
    setStartTime(new Date().toISOString());
  };

  const handleStop = () => {
    setIsPaused(true);
    setShowPausePopup(true);
    clearInterval(timerRef.current);
    timerRef.current = null;
    if (locationWatcherRef.current) {
      clearInterval(locationWatcherRef.current);
      locationWatcherRef.current = null;
    }
  };

  const handleResume = () => {
    setIsPaused(false);
    setShowPausePopup(false);
    setIsRunning(true);
  };

  const handleFinish = () => {
    setIsRunning(false);
    setIsPaused(false);
    setShowPausePopup(false);
    clearInterval(timerRef.current);
    timerRef.current = null;
    if (locationWatcherRef.current) {
      clearInterval(locationWatcherRef.current);
      locationWatcherRef.current = null;
    }
    setPath([]); // 경로 초기화
    lastPositionRef.current = null;
    lastPositionTimestampRef.current = null;
    // 기록 데이터 전달
    onFinish({ seconds, distance, startTime, path, calories });
  };

  // 타이머 및 위치 추적 라이프사이클 관리
  useEffect(() => {
    if (isRunning && !isPaused) {
      startTracking();
    } else {
      clearInterval(timerRef.current);
      if (locationWatcherRef.current) {
        clearInterval(locationWatcherRef.current);
        locationWatcherRef.current = null;
      }
    }

    return () => clearInterval(timerRef.current);
  }, [isRunning, isPaused]);

  // 페이스 및 칼로리 계산
  useEffect(() => {
    if (distance > 0 && seconds > 0) {
      setPace(seconds / distance);
    }
    const userWeight = profile.weight || 70;
    setCalories(distance * userWeight * 1.036);
  }, [seconds, distance, profile.weight]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: 'calc(100vh - 128px)' }}>
      <div style={{
        flexGrow: 1,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-around',
        padding: '20px',
        background: '#f7f7f7',
      }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', width: '100%', textAlign: 'center' }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '1rem', color: '#666', marginBottom: '4px' }}>소요시간</div>
            <div style={{ fontSize: '2.5rem', fontWeight: '600', color: '#333' }}>{formatTime(seconds)}</div>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '1rem', color: '#666', marginBottom: '4px' }}>이동거리</div>
            <div style={{ fontSize: '2.5rem', fontWeight: '600', color: '#333' }}>
              {distance.toFixed(2)}
              <span style={{ fontSize: '1rem', marginLeft: '4px' }}>km</span>
            </div>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '1rem', color: '#666', marginBottom: '4px' }}>소모 칼로리</div>
            <div style={{ fontSize: '2.5rem', fontWeight: '600', color: '#333' }}>
              {Math.round(calories)}
              <span style={{ fontSize: '1rem', marginLeft: '4px' }}>kcal</span>
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-around', width: '100%', textAlign: 'center', marginTop: '24px', paddingTop: '24px', borderTop: '1px solid #eee' }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '1rem', color: '#666', marginBottom: '4px' }}>평균 페이스</div>
            <div style={{ fontSize: '2.2rem', fontWeight: '600', color: '#333' }}>
              {pace > 0 ? formatTime(Math.floor(pace)) : "0:00"}
            </div>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '1rem', color: '#666', marginBottom: '4px' }}>현재 페이스</div>
            <div style={{ fontSize: '2.2rem', fontWeight: '600', color: '#333' }}>
              {currentPace > 0 ? formatTime(Math.floor(currentPace)) : "0:00"}
            </div>
          </div>
        </div>
      </div>

      <div style={{ padding: '0 24px 44px 24px', background: '#f7f7f7' }}>
        {!isRunning && !isPaused ? (
          <button className="start-button" onClick={handleStart} aria-label="러닝 시작" style={{ width: '80px', height: '80px', borderRadius: '50%', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="40" height="40" viewBox="0 0 40 40">
              <polygon points="14,10 30,20 14,30" fill="white" />
            </svg>
          </button>
        ) : null}
        {isRunning ? (
          <button className="history-button" onClick={handleStop} aria-label="러닝 정지" style={{ width: '80px', height: '80px', borderRadius: '50%', margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#ff4d4d' }}>
            <svg width="40" height="40" viewBox="0 0 40 40">
              <rect x="10" y="8" width="6" height="24" rx="2" fill="white" />
              <rect x="24" y="8" width="6" height="24" rx="2" fill="white" />
            </svg>
          </button>
        ) : null}
      </div>

      {showPausePopup && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          background: 'rgba(0,0,0,0.6)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999
        }}>
          <div style={{
            background: '#fff',
            borderRadius: '18px',
            padding: '32px 24px',
            boxShadow: '0 4px 24px rgba(0,0,0,0.15)',
            textAlign: 'center',
            width: '80vw',
            maxWidth: '300px'
          }}>
            <div style={{ fontSize: '1.2rem', fontWeight: '600', marginBottom: '28px', color: '#333' }}>
              운동을 잠시 정지하고 있습니다.
            </div>
            <div style={{ display: 'flex', gap: '16px', justifyContent: 'center' }}>
              <button className="start-button" onClick={handleResume} style={{ flex: 1 }}>
                재개
              </button>
              <button className="history-button" onClick={handleFinish} style={{ flex: 1, background: '#888' }}>
                종료
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RunningScreen;
