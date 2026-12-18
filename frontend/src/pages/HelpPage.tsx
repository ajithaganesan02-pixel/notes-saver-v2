import React, { useState } from 'react';

export const HelpPage: React.FC = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [submitted, setSubmitted] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const faqs = [
    {
      q: '1. How do I create a new note?',
      a: 'Click "+ Add Note" in All Notes or open the editor to write title, content, category, and accent color.',
    },
    {
      q: '2. How can I edit an existing note?',
      a: 'Click the pencil edit icon on any note card to open the editing popup and save your changes.',
    },
    {
      q: '3. Are my notes automatically saved?',
      a: 'Yes! Notes are automatically saved to persistent local storage (IndexedDB) and synced to the database.',
    },
    {
      q: '4. How do I add notes to Favorites?',
      a: 'Click the star icon on any note card to pin it into your Favorites section.',
    },
    {
      q: '5. Can I restore deleted notes?',
      a: 'Yes, navigate to Trash in the left sidebar and click the restore icon to return notes to your active board.',
    },
    {
      q: '6. How do I permanently delete a note?',
      a: 'In the Trash bin, clicking the delete icon will permanently remove the note forever.',
    },
    {
      q: '7. How do I search for a specific note?',
      a: 'Use the search bar at the top or press Ctrl + K to instantly filter notes by title, body, or category.',
    },
    {
      q: '8. How can I change the application theme?',
      a: 'Click the Moon/Sun icon in the top header or visit Settings > Appearance to switch to pure black Dark Mode.',
    },
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setName('');
    setEmail('');
    setSubject('');
    setMessage('');
    setTimeout(() => setSubmitted(false), 4000);
  };

  return (
    <div id="helpView" className="module-view">
      <div className="help-center-wrap">
        {/* Help Hero Banner */}
        <div className="help-hero-box">
          <h2>How can we help you?</h2>
          <p>Find answers, learn how to use Notes Saver, or contact our support team.</p>
        </div>

        {/* 5 Help Category Cards Grid */}
        <div className="help-categories-grid">
          <div className="help-cat-card">
            <h4>🚀 Getting Started</h4>
            <ul>
              <li>• Introduction to Notes Saver</li>
              <li>• How to create your first note</li>
              <li>• How to edit a note</li>
              <li>• How to organize notes</li>
            </ul>
          </div>
          <div className="help-cat-card">
            <h4>📝 Managing Notes</h4>
            <ul>
              <li>• Create a New Note</li>
              <li>• Edit Existing Notes</li>
              <li>• Delete and Move to Trash</li>
              <li>• Search Notes (Ctrl + K)</li>
            </ul>
          </div>
          <div className="help-cat-card">
            <h4>⭐ Favorites & Trash</h4>
            <ul>
              <li>• Add Notes to Favorites</li>
              <li>• Remove from Favorites</li>
              <li>• Restore Deleted Notes</li>
              <li>• Permanently Delete Notes</li>
            </ul>
          </div>
          <div className="help-cat-card">
            <h4>🏷️ Categories</h4>
            <ul>
              <li>• Ideas, Study, Work, Personal</li>
              <li>• How to filter notes by category</li>
              <li>• Color accent customization</li>
            </ul>
          </div>
          <div className="help-cat-card">
            <h4>🔔 Reminders & Settings</h4>
            <ul>
              <li>• Schedule note reminders</li>
              <li>• End-to-End Encryption (AES-256)</li>
              <li>• Change Light/Dark Mode</li>
              <li>• Export and Import Notes</li>
            </ul>
          </div>
        </div>

        {/* FAQs Accordion */}
        <div className="faq-accordion-box">
          <h3>Frequently Asked Questions</h3>
          <div className="faq-list">
            {faqs.map((faq, idx) => (
              <div key={idx} className="faq-item">
                <button
                  className="faq-question-btn"
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                >
                  <span>{faq.q}</span>
                  <span>{openFaq === idx ? '−' : '+'}</span>
                </button>
                {openFaq === idx && (
                  <div className="faq-answer-pane" style={{ display: 'block' }}>
                    {faq.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Contact Support Form */}
        <div className="support-form-card" id="contactSupportSection">
          <h3>Contact Support</h3>
          <p>Need assistance? Submit a request and our team will get back to you.</p>

          {submitted ? (
            <div
              style={{
                background: '#ecfdf5',
                border: '1px solid #a7f3d0',
                borderRadius: '12px',
                padding: '16px',
                color: '#065f46',
                marginTop: '16px',
                fontWeight: 600,
              }}
            >
              ✅ Thank you! Your support request has been submitted successfully.
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="settings-form-row">
                <label>Full Name *</label>
                <input
                  type="text"
                  className="form-input-control"
                  required
                  placeholder="Your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="settings-form-row">
                <label>Email Address *</label>
                <input
                  type="email"
                  className="form-input-control"
                  required
                  placeholder="your.email@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="settings-form-row">
                <label>Subject *</label>
                <input
                  type="text"
                  className="form-input-control"
                  required
                  placeholder="Summary of your inquiry"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                />
              </div>
              <div className="settings-form-row">
                <label>Message *</label>
                <textarea
                  className="form-textarea-control"
                  required
                  placeholder="Describe your question or issue in detail..."
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                ></textarea>
              </div>
              <button type="submit" className="btn-primary-action" style={{ marginTop: '14px' }}>
                Submit Request
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
