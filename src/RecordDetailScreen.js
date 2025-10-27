import React, { useEffect, useRef } from 'react';
import './App.css';
import 'leaflet/dist/leaflet.css';
import { MapContainer, TileLayer, Polyline } from 'react-leaflet';
import L from 'leaflet';

// Leaflet의 기본 아이콘이 깨지는 현상을 방지하기 위한 설정
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
});

function getMapBounds(path) {
  if (!path || path.length === 0) {
    return [[37.5665, 126.9780], [37.5665, 126.9780]];
  }
  return L.latLngBounds(path);
}

const RecordDetailScreen = ({ record }) => {
  const scrollContainerRef = useRef(null);

  useEffect(() => {
    // record가 변경될 때마다 스크롤을 최상단으로 이동
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }
  }, [record]);

  if (!record) return null;
  const { seconds, distance, startTime, path = [], calories = 0 } = record;
  const avgPace = distance > 0 ? Math.floor(seconds / distance) : 0;

  function formatTime(seconds) {
    const min = Math.floor(seconds / 60);
    const sec = seconds % 60;
    return `${min}:${sec < 10 ? '0' : ''}${sec}`;
  }

  function formatDateTime(dateStr) {
    if (!dateStr) return '-';
    const d = new Date(dateStr);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const hh = String(d.getHours()).padStart(2, '0');
    const min = String(d.getMinutes()).padStart(2, '0');
    return `${yyyy}/${mm}/${dd} ${hh}:${min}`;
  }

  const bounds = getMapBounds(path);

  return (
    <div ref={scrollContainerRef} style={{ background: '#f7f7f7', minHeight: 'calc(100vh - 128px)', paddingBottom: '64px' }}>
      <div style={{ padding: '20px 20px 16px', textAlign: 'center' }}>
        <div style={{ fontSize: '1rem' }}>{formatDateTime(startTime)}</div>
      </div>

      <div style={{ width: '100%', height: '40vh', background: '#eee' }}>
        <MapContainer bounds={bounds} style={{ height: "100%", width: "100%" }} scrollWheelZoom={false}>
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <Polyline pathOptions={{ color: '#32CD32', weight: 5 }} positions={path} />
        </MapContainer>
      </div>

      <div style={{ padding: '24px 20px 44px 20px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', width: '100%', paddingTop: 0 }}>
          <div style={{ background: '#fff', padding: '20px', borderRadius: '12px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.07)' }}>
            <div style={{ fontSize: '1rem', color: '#666', marginBottom: '8px' }}>시간</div>
            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#333' }}>{formatTime(seconds)}</div>
          </div>
          <div style={{ background: '#fff', padding: '20px', borderRadius: '12px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.07)' }}>
            <div style={{ fontSize: '1rem', color: '#666', marginBottom: '8px' }}>거리(km)</div>
            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#333' }}>
              {distance.toFixed(2)}
            </div>
          </div>
          <div style={{ background: '#fff', padding: '20px', borderRadius: '12px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.07)' }}>
            <div style={{ fontSize: '1rem', color: '#666', marginBottom: '8px' }}>평균 페이스</div>
            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#333' }}>
              {avgPace > 0 ? `${Math.floor(avgPace / 60)}'${String(avgPace % 60).padStart(2, '0')}"` : `0'00"`}
            </div>
          </div>
          <div style={{ background: '#fff', padding: '20px', borderRadius: '12px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.07)' }}>
            <div style={{ fontSize: '1rem', color: '#666', marginBottom: '8px' }}>칼로리</div>
            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#333' }}>
              {Math.round(calories)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RecordDetailScreen;
