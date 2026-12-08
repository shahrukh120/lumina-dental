import React, { useEffect } from 'react';
import { whatsappLink } from '../constants/clinic';

// Public "request data deletion" page — linked from the Google Play
// Data safety section. Must name the app/developer, show the steps, and say
// what is deleted or kept.
const DeleteData: React.FC = () => {
  useEffect(() => {
    document.title = 'Delete your data · MaxoDent';
  }, []);

  return (
    <div className="pt-32 pb-24 bg-slate-50 min-h-screen">
      <div className="max-w-3xl mx-auto px-6 bg-white p-8 sm:p-12 rounded-[2rem] shadow-sm border border-slate-100">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Request deletion of your data</h1>
        <p className="text-slate-400 text-sm mb-8">
          MaxoDent Dental Care Clinic app &amp; website · published on Google Play by SK ByteLabs
        </p>

        <div className="space-y-5 text-slate-600 leading-relaxed">
          <p>
            You can ask us to delete the data you shared through the <strong>MaxoDent</strong> app or
            website at any time. No account is needed.
          </p>

          <h2 className="text-lg font-bold text-slate-900 mt-8">How to request deletion</h2>
          <ol className="list-decimal pl-5 space-y-2">
            <li>
              Send us a message on WhatsApp at{' '}
              <a href={whatsappLink('Hi, I would like to request deletion of my data from the MaxoDent app.')}
                 target="_blank" rel="noopener noreferrer" className="text-indigo-700 underline">+91 87917 85177</a>, or email{' '}
              <a href="mailto:mdsulemanarchie@gmail.com?subject=Data%20deletion%20request%20(MaxoDent%20app)"
                 className="text-indigo-700 underline">mdsulemanarchie@gmail.com</a> with the subject
              "Data deletion request".
            </li>
            <li>Tell us the <strong>name</strong> you used and roughly <strong>what you posted</strong> (e.g. your review text), so we can find it.</li>
            <li>We delete the data and confirm back to you — promptly, and within 30 days at the latest.</li>
          </ol>

          <h2 className="text-lg font-bold text-slate-900 mt-8">What we delete</h2>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong>Patient reviews</strong> you submitted: your name, optional occupation, review text and star
              rating — permanently removed from our database and from the app/website.
            </li>
          </ul>

          <h2 className="text-lg font-bold text-slate-900 mt-8">Data we never store</h2>
          <ul className="list-disc pl-5 space-y-2">
            <li><strong>AI assistant chats</strong> — messages are processed to generate a reply and are not stored by us.</li>
            <li><strong>Appointment request form</strong> — the details only prepare a WhatsApp message on your phone; they are not sent to our servers.</li>
          </ul>

          <h2 className="text-lg font-bold text-slate-900 mt-8">What we may keep</h2>
          <p>
            Clinical records from treatment at our clinics (outside the app) are kept for as long as medical
            record-keeping laws require. Messages you send us on WhatsApp or by email are kept in those services
            under their own policies.
          </p>

          <p className="pt-4 text-sm">
            See also our <a href="/privacy" className="text-indigo-700 underline">Privacy Policy</a>.
          </p>
        </div>
      </div>
    </div>
  );
};

export default DeleteData;
