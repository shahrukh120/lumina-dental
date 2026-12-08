import React from 'react';

const H = ({ children }: { children: React.ReactNode }) => (
  <h3 className="text-lg font-bold text-slate-900 mt-8">{children}</h3>
);

const PrivacyPolicy: React.FC = () => {
  return (
    <div className="pt-32 pb-24 bg-slate-50 min-h-screen">
      <div className="max-w-3xl mx-auto px-6 bg-white p-8 sm:p-12 rounded-[2rem] shadow-sm border border-slate-100">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Privacy Policy</h1>
        <p className="text-slate-400 text-sm mb-8">Last updated: December 8, 2026</p>

        <div className="space-y-5 text-slate-600 leading-relaxed">
          <p>
            MaxoDent Dental Care Clinic ("we", "our", or "us") is committed to protecting your privacy.
            This policy explains what information we handle at our clinics, on our website
            (maxodent.co.in) and in the <strong>MaxoDent Android app</strong>, and how we use it.
            The MaxoDent app is published on Google Play by SK ByteLabs on behalf of MaxoDent Dental Care Clinic.
          </p>

          <H>At the clinic</H>
          <p>When you visit us for treatment, we may collect:</p>
          <ul className="list-disc pl-5 space-y-2">
            <li><strong>Personal details:</strong> name, phone number, email address and age.</li>
            <li><strong>Medical history:</strong> dental records, allergies, medications and X-rays.</li>
          </ul>

          <H>On our website and app</H>
          <p>You do not need an account to use our website or app. We only handle the following:</p>
          <ul className="list-disc pl-5 space-y-3">
            <li>
              <strong>Patient reviews:</strong> if you choose to write a review, we store the name, optional
              occupation, review text and star rating you enter. Reviews are <strong>shown publicly</strong> on
              our website and app. We keep only the most recent reviews.
            </li>
            <li>
              <strong>AI assistant (chat):</strong> messages you type are sent through our server to Google's
              Gemini AI service to generate a reply. <strong>We do not store your chat messages.</strong> Google
              processes them under its own terms. Please don't share sensitive personal or medical details in the
              chat — for clinical advice, contact the clinic directly.
            </li>
            <li>
              <strong>Appointment request form:</strong> the details you type are used to prepare a WhatsApp
              message on your own device. They are <strong>not sent to or stored on our servers</strong>. When you
              send the message, WhatsApp's privacy policy applies.
            </li>
            <li>
              <strong>Calls, WhatsApp and maps:</strong> these buttons open your phone's dialer, WhatsApp or Google
              Maps. Those apps handle your data under their own policies.
            </li>
            <li>
              <strong>Analytics:</strong> our website uses Vercel Web Analytics, which counts page visits in
              aggregate without cookies. The app does not use any analytics or advertising tools.
            </li>
            <li>
              <strong>App permissions:</strong> the app only uses internet and network-status access, to load
              clinic information and to tell you when you're offline. It does not access your location, contacts,
              camera, photos or files.
            </li>
          </ul>

          <H>How we use your information</H>
          <ul className="list-disc pl-5 space-y-2">
            <li>Providing accurate dental diagnosis and treatment.</li>
            <li>Scheduling and confirming appointments (via WhatsApp or phone).</li>
            <li>Showing patient reviews to help others choose their care.</li>
            <li>Processing payments and billing at the clinic.</li>
            <li>Complying with medical record-keeping laws.</li>
          </ul>

          <H>Sharing</H>
          <p>
            We do not sell your data or share it with advertisers. We use trusted service providers only to run our
            website and app: hosting (Vercel, Render), database storage (MongoDB), image hosting (Cloudinary) and AI
            replies (Google Gemini). All data is transmitted over encrypted (HTTPS) connections.
          </p>

          <H>Data security</H>
          <p>
            Clinical records are kept in secure digital systems and locked physical archives, with access restricted
            to authorised medical staff only.
          </p>

          <H>Keeping and deleting your data</H>
          <p>
            You can ask us at any time to remove a review you submitted, or to access or correct your information,
            by emailing or calling us (details below). We will remove reviews promptly. Clinical records are kept for
            as long as the law requires. Step-by-step instructions:{' '}
            <a href="/delete-data" className="text-indigo-700 underline">Request deletion of your data</a>.
          </p>

          <H>Children</H>
          <p>
            Our website and app are intended for adults. Treatment information about children should be provided by
            a parent or guardian.
          </p>

          <H>Changes to this policy</H>
          <p>We may update this policy from time to time. The "Last updated" date above shows the latest version.</p>

          <H>Contact us</H>
          <p>
            MaxoDent Dental Care Clinic, Ballia, Uttar Pradesh, India<br />
            Email: <a href="mailto:mdsulemanarchie@gmail.com" className="text-indigo-700 underline">mdsulemanarchie@gmail.com</a><br />
            Phone / WhatsApp: <a href="tel:+918791785177" className="text-indigo-700 underline">+91 87917 85177</a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPolicy;
