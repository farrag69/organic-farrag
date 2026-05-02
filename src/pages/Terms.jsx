import React from 'react';
import { ChevronLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import './Legal.css';

const Terms = () => {
  const navigate = useNavigate();

  return (
    <div className="legal-page">
      <div className="legal-header">
        <button className="legal-back" onClick={() => navigate(-1)}>
          <ChevronLeft size={22} />
        </button>
        <div>
          <h1 className="legal-title">Terms & Conditions</h1>
          <p className="legal-subtitle">Last updated: April 27, 2026</p>
        </div>
      </div>

      <div className="legal-content">
        <section>
          <h2>1. Acceptance of Terms</h2>
          <p>By accessing or using the Organic application, you agree to be bound by these Terms and Conditions. If you disagree with any part of the terms, you may not access the service.</p>
        </section>

        <section>
          <h2>2. Account Registration</h2>
          <p>To use our services, you must create an account with a valid phone number. You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account.</p>
        </section>

        <section>
          <h2>3. Orders & Delivery</h2>
          <p>All orders placed through Organic are subject to product availability. We reserve the right to cancel or limit the quantity of any order. Delivery times are estimates and may vary based on location and demand.</p>
          <p>Currently, we only support <strong>Cash on Delivery</strong> as a payment method. Payment is due upon receipt of your order.</p>
        </section>

        <section>
          <h2>4. Product Information</h2>
          <p>We strive to ensure all product descriptions, prices, and images are accurate. However, we do not warrant that all information is complete or error-free. Prices are subject to change without notice.</p>
        </section>

        <section>
          <h2>5. Cancellation & Returns</h2>
          <p>Orders may be cancelled before they are dispatched for delivery. Once dispatched, cancellations cannot be accepted. If you receive a damaged or incorrect product, please contact our support team within 24 hours of delivery.</p>
        </section>

        <section>
          <h2>6. Prohibited Activities</h2>
          <p>You agree not to: use the service for any unlawful purpose, attempt to gain unauthorized access to any portion of the service, or engage in any conduct that restricts or inhibits any other user from using the service.</p>
        </section>

        <section>
          <h2>7. Limitation of Liability</h2>
          <p>Organic shall not be liable for any indirect, incidental, special, or consequential damages resulting from your use or inability to use the service, even if we have been advised of the possibility of such damages.</p>
        </section>

        <section>
          <h2>8. Changes to Terms</h2>
          <p>We reserve the right to modify these terms at any time. We will notify users of any significant changes. Your continued use of the service after such modifications constitutes acceptance of the updated terms.</p>
        </section>

        <section>
          <h2>9. Contact Us</h2>
          <p>If you have any questions about these Terms & Conditions, please contact us at <a href="mailto:support@organic.dtagdev.com">support@organic.dtagdev.com</a>.</p>
        </section>
      </div>
    </div>
  );
};

export default Terms;
