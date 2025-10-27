import React, { useState, useEffect, useMemo, useRef } from 'react';
import './App.css';
import DefaultProfileIcon from './DefaultProfileIcon';

const ProfileScreen = ({ profile, onSave, onBack }) => {
    const [weight, setWeight] = useState(profile.weight || '');
    const [height, setHeight] = useState(profile.height || '');
    const [nickname, setNickname] = useState(profile.nickname || '');
    const [image, setImage] = useState(profile.image || null);
    const fileInputRef = useRef(null);

    useEffect(() => {
        setWeight(profile.weight || '');
        setHeight(profile.height || '');
        setNickname(profile.nickname || '');
        setImage(profile.image || null);
    }, [profile]);

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setImage(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const bmi = useMemo(() => {
        const w = Number(weight);
        const h = Number(height);
        if (w > 0 && h > 0) {
            const bmiValue = w / ((h / 100) * (h / 100));
            return bmiValue.toFixed(1);
        }
        return null;
    }, [weight, height]);

    const getBmiCategory = (bmiValue) => {
        if (!bmiValue) return '';
        const bmiNum = Number(bmiValue);
        if (bmiNum < 18.5) return '저체중';
        if (bmiNum < 25) return '정상';
        if (bmiNum < 30) return '과체중';
        return '비만';
    };

    const handleSave = () => {
        const newWeight = Number(weight);
        const newHeight = Number(height);
        if (isNaN(newWeight) || newWeight <= 0) {
            alert('올바른 체중을 입력해주세요.');
            return;
        }
        if (isNaN(newHeight) || newHeight <= 0) {
            alert('올바른 키를 입력해주세요.');
            return;
        }
        const newProfile = { ...profile, weight: newWeight, height: newHeight, image, nickname };
        onSave(newProfile);
        alert('저장되었습니다.');
        onBack();
    };

    return (
        <div style={{ padding: '20px', background: '#f7f7f7', paddingBottom: '84px' }}>

            <div style={{ background: '#fff', padding: '20px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.07)' }}>
                <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                    <div onClick={() => fileInputRef.current.click()} style={{ cursor: 'pointer', display: 'inline-block' }}>
                        {image ? (
                            <img
                                src={image}
                                alt="프로필"
                                style={{
                                    width: '120px',
                                    height: '120px',
                                    borderRadius: '50%',
                                    objectFit: 'cover',
                                    border: '3px solid #f0f0f0'
                                }}
                            />
                        ) : (
                            <DefaultProfileIcon size={120} />
                        )}
                    </div>
                    <input
                        type="file"
                        ref={fileInputRef}
                        style={{ display: 'none' }}
                        accept="image/*"
                        onChange={handleImageChange}
                    />
                </div>

                <div style={{ marginBottom: '20px' }}>
                    <label htmlFor="nickname" style={{ display: 'block', fontWeight: '600', marginBottom: '8px' }}>
                        닉네임
                    </label>
                    <input
                        type="text"
                        id="nickname"
                        value={nickname}
                        onChange={(e) => setNickname(e.target.value)}
                        placeholder="닉네임을 입력하세요"
                        style={{
                            width: '100%',
                            padding: '12px',
                            fontSize: '1rem',
                            border: '1px solid #ddd',
                            borderRadius: '8px'
                        }}
                    />
                </div>

                <div style={{ marginBottom: '20px' }}>
                    <label htmlFor="height" style={{ display: 'block', fontWeight: '600', marginBottom: '8px' }}>
                        키 (cm)
                    </label>
                    <input
                        type="number"
                        id="height"
                        value={height}
                        onChange={(e) => setHeight(e.target.value)}
                        placeholder="예: 175"
                        style={{
                            width: '100%',
                            padding: '12px',
                            fontSize: '1rem',
                            border: '1px solid #ddd',
                            borderRadius: '8px'
                        }}
                    />
                </div>

                <div style={{ marginBottom: '20px' }}>
                    <label htmlFor="weight" style={{ display: 'block', fontWeight: '600', marginBottom: '8px' }}>
                        체중 (kg)
                    </label>
                    <input
                        type="number"
                        id="weight"
                        value={weight}
                        onChange={(e) => setWeight(e.target.value)}
                        placeholder="예: 70"
                        style={{
                            width: '100%',
                            padding: '12px',
                            fontSize: '1rem',
                            border: '1px solid #ddd',
                            borderRadius: '8px'
                        }}
                    />
                </div>

                {bmi && (
                    <div style={{ marginTop: '24px', marginBottom: '24px', textAlign: 'center' }}>
                        <div style={{ fontSize: '1rem', color: '#666', marginBottom: '8px' }}>
                            체질량지수 (BMI)
                        </div>
                        <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#333' }}>
                            {bmi}
                        </div>
                        <div style={{ fontSize: '1rem', color: '#555', marginTop: '4px', fontWeight: '600' }}>
                            {getBmiCategory(bmi)}
                        </div>
                    </div>
                )}

                <button onClick={handleSave} className="start-button" style={{ width: '100%', marginTop: '16px' }}>
                    저장하기
                </button>
            </div>
        </div>
    );
};

export default ProfileScreen;