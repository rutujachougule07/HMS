import React, { useState } from 'react';
import { useData } from '../context/DataContext';
import { useLanguage } from '../context/LanguageContext';
import { Star, Send, MessageSquare, ShieldCheck, CheckCircle2, HelpCircle } from 'lucide-react';

export default function Feedback() {
  const { showToast } = useData();
  const { t } = useLanguage();
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [department, setDepartment] = useState('Cardiology');
  const [feedback, setFeedback] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!feedback.trim()) return;

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setSubmitted(true);
      showToast('Thank you! Your feedback has been shared with medical management.', 'success');
      setTimeout(() => {
        setSubmitted(false);
        setFeedback('');
        setRating(5);
      }, 2500);
    }, 500);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div>
        <h1 style={{ fontSize: '24px', fontWeight: 800, color: '#1E293B' }}>
          {t.feedbackHeading || 'Feedback & Patient Support'}
        </h1>
        <p style={{ fontSize: '14px', color: '#64748B' }}>
          {t.feedbackSubtitle || 'Your clinical experience helps us continuously elevate our standards of care across INOCARE 360.'}
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
        {/* Feedback Submission Card */}
        <div className="card" style={{ padding: '28px' }}>
          <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#1E293B', marginBottom: '8px' }}>
            Submit Care Feedback
          </h3>
          <p style={{ fontSize: '13px', color: '#64748B', marginBottom: '20px' }}>
            Rate your recent consultation, doctor communication, or hospital facility experience.
          </p>

          {submitted ? (
            <div style={{ textAlign: 'center', padding: '36px 0' }}>
              <div
                style={{
                  width: '56px',
                  height: '56px',
                  borderRadius: '50%',
                  backgroundColor: '#E8F5E9',
                  color: '#43A047',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '0 auto 14px auto',
                }}
              >
                <CheckCircle2 size={32} />
              </div>
              <h4 style={{ fontSize: '18px', fontWeight: 700, color: '#1E293B' }}>Feedback Submitted!</h4>
              <p style={{ fontSize: '14px', color: '#64748B', marginTop: '4px' }}>
                Thank you for contributing to healthcare excellence at Inocare 360.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              {/* Star Rating */}
              <div style={{ marginBottom: '20px' }}>
                <label className="form-label">Overall Experience Rating</label>
                <div style={{ display: 'flex', gap: '8px', marginTop: '6px' }}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      style={{
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        padding: '4px',
                      }}
                    >
                      <Star
                        size={28}
                        fill={(hoverRating || rating) >= star ? '#F59E0B' : 'transparent'}
                        color={(hoverRating || rating) >= star ? '#F59E0B' : '#CBD5E1'}
                      />
                    </button>
                  ))}
                  <span style={{ fontSize: '14px', fontWeight: 700, color: '#1E293B', alignSelf: 'center', marginLeft: '8px' }}>
                    {rating} out of 5 Stars
                  </span>
                </div>
              </div>

              {/* Department */}
              <div className="form-group">
                <label className="form-label">Hospital Department / Service</label>
                <select
                  className="form-input"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                >
                  <option value="Cardiology">Cardiology</option>
                  <option value="Neurology">Neurology</option>
                  <option value="Pediatrics">Pediatrics</option>
                  <option value="Orthopedics">Orthopedics</option>
                  <option value="Dermatology">Dermatology</option>
                  <option value="General Medicine">General Medicine & Outpatient</option>
                  <option value="Diagnostic Laboratory">Diagnostic Laboratory</option>
                  <option value="Pharmacy & E-Prescription">Pharmacy & E-Prescription</option>
                </select>
              </div>

              {/* Comments */}
              <div className="form-group">
                <label className="form-label">Your Comments & Experience Details</label>
                <textarea
                  className="form-input"
                  rows={4}
                  placeholder="Share details regarding doctor attentiveness, waiting time, staff courtesy..."
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  required
                  style={{ resize: 'vertical' }}
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: '100%', padding: '12px', gap: '8px' }}
                disabled={isSubmitting}
              >
                <Send size={16} />
                {isSubmitting ? 'Submitting Feedback...' : 'Submit Feedback'}
              </button>
            </form>
          )}
        </div>

        {/* Support & Tickets Info Card */}
        <div className="card" style={{ padding: '28px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#1E293B', marginBottom: '8px' }}>
              Need Clinical Assistance?
            </h3>
            <p style={{ fontSize: '13px', color: '#64748B', marginBottom: '20px' }}>
              Our patient advocacy desk is available 24 hours a day to assist with insurance authorization, billing clarifications, or urgent appointments.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ background: '#F8FAFF', padding: '14px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
                <div style={{ fontWeight: 700, fontSize: '14px', color: '#0D47A1' }}>Emergency Triage Hotline</div>
                <div style={{ fontSize: '13px', color: '#1E293B', marginTop: '2px' }}>1800-360-CARE (2273) • Toll Free</div>
              </div>

              <div style={{ background: '#F8FAFF', padding: '14px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
                <div style={{ fontWeight: 700, fontSize: '14px', color: '#43A047' }}>Patient Advocacy Email</div>
                <div style={{ fontSize: '13px', color: '#1E293B', marginTop: '2px' }}>advocate@inocare360.com</div>
              </div>

              <div style={{ background: '#F8FAFF', padding: '14px', borderRadius: '12px', border: '1px solid #E2E8F0' }}>
                <div style={{ fontWeight: 700, fontSize: '14px', color: '#00BFA5' }}>Average Resolution Time</div>
                <div style={{ fontSize: '13px', color: '#1E293B', marginTop: '2px' }}>Under 2 hours for standard patient inquiries</div>
              </div>
            </div>
          </div>

          <div
            style={{
              paddingTop: '20px',
              borderTop: '1px solid #F1F5F9',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '12px',
              color: '#64748B',
            }}
          >
            <ShieldCheck size={16} color="#43A047" />
            <span>All feedback is encrypted and handled in compliance with medical confidentiality standards.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
