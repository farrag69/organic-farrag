import React from 'react';
import { ChevronLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import './Legal.css';

const Privacy = () => {
  const navigate = useNavigate();

  return (
    <div className="legal-page">
      <div className="legal-header">
        <button className="legal-back" onClick={() => navigate(-1)}>
          <ChevronLeft size={22} />
        </button>
        <div>
          <h1 className="legal-title">Privacy Policy</h1>
          <p className="legal-subtitle">Last updated: April 27, 2026</p>
        </div>
      </div>

      <div className="legal-content">
        <section>
          <h2>1. Information We Collect</h2>
          <p>We collect information you provide directly, including:</p>
          <ul>
            <li>Name and phone number when you register</li>
            <li>Email address (optional)</li>
            <li>Delivery addresses you add to your account</li>
            <li>Order history and preferences</li>
          </ul>
        </section>

        <section>
          <h2>2. How We Use Your Information</h2>
          <p>We use the information we collect to:</p>
          <ul>
            <li>Process and deliver your orders</li>
            <li>Send order confirmations and updates</li>
            <li>Improve our products and services</li>
            <li>Respond to your comments and questions</li>
            <li>Send promotional communications (with your consent)</li>
          </ul>
        </section>

        <section>
          <h2>3. Information Sharing</h2>
          <p>We do not sell, trade, or otherwise transfer your personally identifiable information to outside parties. This does not include trusted third parties who assist us in operating our service, as long as those parties agree to keep this information confidential.</p>
        </section>

        <section>
          <h2>4. Data Security</h2>
          <p>We implement appropriate security measures to protect your personal information. Your account password is encrypted and stored securely. However, no method of transmission over the internet is 100% secure, and we cannot guarantee absolute security.</p>
        </section>

        <section>
          <h2>5. Cookies</h2>
          <p>Our application uses local storage to maintain your session and preferences. We do not use third-party tracking cookies.</p>
        </section>

        <section>
          <h2>6. Your Rights</h2>
          <p>You have the right to:</p>
          <ul>
            <li>Access and update your personal information via your Profile</li>
            <li>Delete your account and associated data by contacting us</li>
            <li>Opt out of promotional communications</li>
          </ul>
        </section>

        <section>
          <h2>7. Children's Privacy</h2>
          <p>Our service is not directed to children under the age of 13. We do not knowingly collect personal information from children under 13.</p>
        </section>

        <section>
          <h2>8. Changes to This Policy</h2>
          <p>We may update this Privacy Policy from time to time. We will notify you of any changes by posting the new policy on this page with an updated date.</p>
        </section>

        <section>
          <h2>9. Contact Us</h2>
          <p>If you have any questions about this Privacy Policy, please contact us at <a href="mailto:support@organic.dtagdev.com">support@organic.dtagdev.com</a>.</p>
        </section>
      </div>
    </div>
  );
};

export default Privacy;
