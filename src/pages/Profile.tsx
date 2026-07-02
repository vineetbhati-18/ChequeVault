import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { db, doc, updateDoc } from '../firebase/config';
import Card from '../components/UI/Card';
import Input from '../components/UI/Input';
import Button from '../components/UI/Button';
import { User, Mail, Phone, Palette, Shield } from 'lucide-react';

export const Profile: React.FC = () => {
  const { currentUser, refreshUserProfile } = useAuth();
  const { showToast } = useToast();

  const [displayName, setDisplayName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [avatarColor, setAvatarColor] = useState('#10b981');
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (currentUser) {
      setDisplayName(currentUser.displayName || '');
      setPhoneNumber(currentUser.phoneNumber || '');
      setAvatarColor(currentUser.photoURL || '#10b981');
    }
  }, [currentUser]);

  const avatarColors = [
    { name: 'Emerald', hex: '#10b981' },
    { name: 'Ocean Sky', hex: '#0284c7' },
    { name: 'Classic Navy', hex: '#1e3a5f' },
    { name: 'Amethyst Violet', hex: '#7c3aed' },
    { name: 'Warm Amber', hex: '#d97706' },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    if (!displayName.trim()) {
      showToast('Display Name is required', 'error');
      return;
    }

    setUpdating(true);
    try {
      const docRef = doc(db, 'users', currentUser.uid);
      await updateDoc(docRef, {
        displayName: displayName.trim(),
        phoneNumber: phoneNumber.trim(),
        photoURL: avatarColor
      });
      await refreshUserProfile();
      showToast('Profile updated successfully', 'success');
    } catch (err: any) {
      console.error(err);
      showToast('Failed to update profile details', 'error');
    } finally {
      setUpdating(false);
    }
  };

  const getInitials = (name: string) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  };

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
      {/* Responsive layout patch */}
      <style dangerouslySetInnerHTML={{__html: `
        @media (max-width: 900px) {
          .profile-grid-container {
            grid-template-columns: 1fr !important;
          }
        }
      `}} />
      <div className="profile-grid-container" style={{ display: 'grid', gridTemplateColumns: 'inherit', gap: 'inherit', gridColumn: 'span 2' }}>
        
        {/* Profile Card Summary */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <Card>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', padding: '1rem 0' }}>
              <div 
                style={{ 
                  width: '96px', 
                  height: '96px', 
                  borderRadius: '50%', 
                  backgroundColor: avatarColor, 
                  color: '#ffffff', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  fontSize: '2.25rem', 
                  fontWeight: 700, 
                  marginBottom: '1.25rem',
                  boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
                  transition: 'background-color 0.3s ease'
                }}
              >
                {getInitials(displayName)}
              </div>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', fontFamily: 'Outfit, sans-serif' }}>
                {displayName || 'ChequeVault User'}
              </h3>
              <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1.5rem' }}>
                {currentUser?.email}
              </p>
              
              <div 
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '0.5rem', 
                  padding: '0.4rem 0.8rem', 
                  borderRadius: '20px', 
                  backgroundColor: 'rgba(16, 185, 129, 0.08)',
                  color: 'var(--emerald-primary)',
                  fontSize: '0.8rem',
                  fontWeight: 600
                }}
              >
                <Shield size={14} /> Active Account Verified
              </div>
            </div>
          </Card>

          <Card title="Portal Information">
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.9rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Status</span>
                <strong style={{ color: 'var(--emerald-primary)' }}>Standard Tier</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>MFA Status</span>
                <span style={{ color: 'var(--text-secondary)' }}>Mock Configured</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>User Reference</span>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>{currentUser?.uid.substring(0, 12)}...</span>
              </div>
            </div>
          </Card>
        </div>

        {/* Profile Editing Form */}
        <Card title="Update Profile Details" subtitle="Edit your banking identity information">
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <Input
              label="Email Address"
              type="email"
              value={currentUser?.email || ''}
              disabled
              icon={<Mail size={16} />}
              title="Email address changes require contacting administration."
            />

            <Input
              label="Display Name"
              type="text"
              value={displayName}
              onChange={e => setDisplayName(e.target.value)}
              placeholder="e.g. Jane Doe"
              icon={<User size={16} />}
              disabled={updating}
              required
            />

            <Input
              label="Phone Number"
              type="tel"
              value={phoneNumber}
              onChange={e => setPhoneNumber(e.target.value)}
              placeholder="e.g. +1 555 0199"
              icon={<Phone size={16} />}
              disabled={updating}
            />

            <div className="form-group">
              <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <Palette size={16} /> Theme Avatar Accent Color
              </label>
              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
                {avatarColors.map((color, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => setAvatarColor(color.hex)}
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      backgroundColor: color.hex,
                      border: avatarColor === color.hex ? '3px solid var(--text-primary)' : '1px solid var(--border-color)',
                      cursor: 'pointer',
                      boxShadow: avatarColor === color.hex ? '0 0 0 2px var(--emerald-primary)' : 'none',
                      transition: 'transform 0.2s ease'
                    }}
                    title={color.name}
                    aria-label={`Select avatar theme color: ${color.name}`}
                  />
                ))}
              </div>
            </div>

            <Button 
              type="submit" 
              loading={updating}
              style={{ alignSelf: 'flex-start', marginTop: '0.5rem', minWidth: '150px' }}
            >
              Save Details
            </Button>
          </form>
        </Card>

      </div>
    </div>
  );
};

export default Profile;
