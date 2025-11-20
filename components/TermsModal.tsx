'use client';

import { useState } from 'react';

interface TermsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAgree: () => void;
}

export default function TermsModal({ isOpen, onClose, onAgree }: TermsModalProps) {
  const [isHindi, setIsHindi] = useState(false);

  if (!isOpen) return null;

  // English content
  const englishContent = {
    title: "FINAL + EXTENDED TERMS & CONDITIONS (ENGLISH)",
    lastUpdated: "Last Updated: November 2025",
    sections: [
      {
        title: "SECTION A – PLATFORM RULES",
        items: [
          { 
            subtitle: "1. About WorkSuperFast", 
            content: "WorkSuperFast is a digital platform connecting Clients (Job Owners) and Workers / Contractors. The platform only facilitates Job posting, Job acceptance, Payment request, Admin approval, and Communication between both parties. WorkSuperFast is not responsible for physical work, damages, disputes, or job quality."
          },
          { 
            subtitle: "2. Job Posting Rules", 
            content: "Clients must Post accurate job descriptions, Mention correct budget, Avoid fake or misleading posts, Agree that the admin may edit, reject, or remove jobs anytime, Not post illegal, dangerous, or fraudulent work. All jobs are manually reviewed before approval."
          },
          { 
            subtitle: "3. Admin Job Approval", 
            content: "A job appears on Search Work ONLY after admin approval. Admin may: Approve, Reject, Request more details, Ban a user for repeated violations."
          }
        ]
      },
      {
        title: "SECTION B – PAYMENT SYSTEM",
        items: [
          { 
            subtitle: "4. 100% Advance Payment Policy", 
            content: "Before work begins: Client must pay 100% advance, Worker receives 100% advance confirmation only after admin approval, No worker should start work without advance confirmation."
          },
          { 
            subtitle: "5. Payment Release Rules (Take Money)", 
            content: "When a worker clicks Take Money, they confirm: Work is fully completed, Work proof is submitted (if required), No work is pending, No amount is falsely inflated. The payout will remain Pending Approval until: Job owner verifies work, Admin gives final approval. Payment release is not automatic."
          },
          { 
            subtitle: "6. 3% Platform Commission", 
            content: "On every payment: 3% Service Fee is deducted, Admin can see both: Original Amount entered by client, Net Payout after deduction, Commission is used for: Server maintenance, Admin verification, Notification system, Platform operations."
          },
          { 
            subtitle: "7. Blocking False Payment Requests", 
            content: "WorkSuperFast may reject or block payment requests if: Job is not fully completed, Fake amount is entered, Wrong proof is submitted, Contractor is not approved, Contractor profile is incomplete, User attempts fraud."
          }
        ]
      },
      {
        title: "SECTION C – CONTRACTOR RULES",
        items: [
          { 
            subtitle: "8. Contractor Verification", 
            content: "All contractors MUST: Complete their profile, Provide valid personal details, Provide valid KYC, Accept terms before requesting payments. Fake identity or fake KYC will result in account suspension."
          },
          { 
            subtitle: "9. Contractor Payment Eligibility", 
            content: "A contractor can send a payment request only if: Contractor profile is approved, All required fields are completed (Full Name, Phone Number, Email, Address, Skill Category, ID proof, Bank details or UPI). If anything is missing → payment request will not be allowed."
          }
        ]
      },
      {
        title: "SECTION D – CLIENT RULES",
        items: [
          { 
            subtitle: "10. Visiting Charges", 
            content: "Contractors are entitled to ₹10 per kilometer—must be paid by the client."
          },
          { 
            subtitle: "11. Client Responsibilities", 
            content: "Clients must: Give correct job details, Respond to workers and admin, Approve payment honestly after completion, Not misuse the \"Pending Approval\" option. If a client abuses the system, their account may be blocked."
          }
        ]
      },
      {
        title: "SECTION E – SAFETY & LEGAL DISCLAIMER",
        items: [
          { 
            subtitle: "12. Work Damage & Responsibility", 
            content: "WorkSuperFast is NOT responsible for: Property damage, Material loss, Poor quality work, Misunderstandings between users. All such issues must be resolved between client and worker only."
          },
          { 
            subtitle: "13. Fraud Protection", 
            content: "Strict action will be taken if any user: Uploads fake work, Uses abusive behavior, Harasses contractor or client, Creates fake accounts, Submits fake payment proofs, Attempts to manipulate platform systems. Account may be banned without warning."
          }
        ]
      },
      {
        title: "SECTION F – DATA & PRIVACY",
        items: [
          { 
            subtitle: "14. Data Privacy", 
            content: "WorkSuperFast does NOT sell your data. Phone, email, and location are used ONLY for job communication. Admin may verify work for security reasons."
          },
          { 
            subtitle: "15. Document Storage", 
            content: "Any uploaded KYC or documents are securely stored and used ONLY for: Identity verification, Legal compliance, Admin approval."
          }
        ]
      },
      {
        title: "SECTION G – REFUNDS & DISPUTES",
        items: [
          { 
            subtitle: "16. Refund Policy", 
            content: "Refund is allowed ONLY when: Job is cancelled before work starts, Client and admin both approve refund, Contractor agrees in exceptional cases. No refund after job completion approval."
          },
          { 
            subtitle: "17. Work Disputes", 
            content: "Disputes are handled manually by admin. Admin decision is final."
          }
        ]
      },
      {
        title: "SECTION H – PLATFORM CONTROL",
        items: [
          { 
            subtitle: "18. Suspension & Ban Rules", 
            content: "Admin may suspend or ban any user for: Fraud, Fake documents, Threatening behavior, Abusing workers or clients, Misuse of payment system, Non-compliance with terms."
          },
          { 
            subtitle: "19. Modification of Terms", 
            content: "WorkSuperFast may update these Terms anytime without notice. Using the platform means you accept the updated terms."
          },
          { 
            subtitle: "20. Support", 
            content: "For assistance, contact via Contact Us."
          }
        ]
      }
    ]
  };

  // Hindi translation
  const hindiContent = {
    title: "FINAL COMPLETE TERMS & CONDITIONS (HINDI)",
    lastUpdated: "अंतिम अपडेट: नवंबर 2025",
    sections: [
      {
        title: "A – प्लेटफॉर्म नियम",
        items: [
          { 
            subtitle: "1. WorkSuperFast के बारे में", 
            content: "WorkSuperFast एक डिजिटल प्लेटफॉर्म है जो क्लाइंट और कॉन्ट्रैक्टर/वर्कर को जोड़ता है। केवल जॉब पोस्टिंग, जॉब स्वीकृति, पेमेंट रिक्वेस्ट, एडमिन अप्रूवल और दोनों पक्षों के बीच संचार की सुविधा देता है। WorkSuperFast भौतिक कार्य, क्षति, विवाद या नौकरी की गुणवत्ता के लिए जिम्मेदार नहीं है।"
          },
          { 
            subtitle: "2. जॉब पोस्टिंग नियम", 
            content: "क्लाइंट को सही विवरण देना अनिवार्य, गलत/फर्जी जॉब पोस्ट नहीं डाल सकते, एडमिन किसी भी पोस्ट को reject कर सकता है।"
          },
          { 
            subtitle: "3. एडमिन अप्रूवल", 
            content: "जॉब तभी Search Work में दिखेगा जब एडमिन अप्रूव करेगा।"
          }
        ]
      },
      {
        title: "B – पेमेंट सिस्टम",
        items: [
          { 
            subtitle: "4. 100% एडवांस नियम", 
            content: "काम शुरू होने से पहले क्लाइंट → 100% एडवांस देगा, वर्कर → एडवांस कन्फर्मेशन के बाद ही काम शुरू करेगा।"
          },
          { 
            subtitle: "5. पेमेंट रिक्वेस्ट नियम (Take Money)", 
            content: "वर्कर द्वारा पेमेंट रिक्वेस्ट भेजने का मतलब: काम पूरा हो चुका है, प्रूफ सही तरह दिया है, रकम सही है। Pending Approval में रहेगा जब तक: क्लाइंट अप्रूव न करे, एडमिन अंतिम स्वीकृति न दे।"
          },
          { 
            subtitle: "6. 3% प्लेटफॉर्म कमीशन", 
            content: "हर पेमेंट पर 3% कटेगा। एडमिन असली राशि और कटौती दोनों देख सकता है।"
          },
          { 
            subtitle: "7. गलत पेमेंट रिक्वेस्ट ब्लॉक", 
            content: "गलत, फर्जी या अधूरा काम → रिक्वेस्ट reject या अकाउंट block।"
          }
        ]
      },
      {
        title: "C – कॉन्ट्रैक्टर नियम",
        items: [
          { 
            subtitle: "8. कॉन्ट्रैक्टर वेरिफिकेशन", 
            content: "KYC और प्रोफ़ाइल पूरा करना अनिवार्य।"
          },
          { 
            subtitle: "9. पेमेंट रिक्वेस्ट की पात्रता", 
            content: "कॉन्ट्रैक्टर तभी Take Money क्लिक कर सकता है जब: प्रोफ़ाइल approved हो, सभी जानकारी पूरी हो, फर्जी जानकारी न हो।"
          }
        ]
      },
      {
        title: "D – क्लाइंट नियम",
        items: [
          { 
            subtitle: "10. विज़िटिंग चार्ज", 
            content: "वर्कर को ₹10 प्रति किलोमीटर दिया जाएगा।"
          },
          { 
            subtitle: "11. क्लाइंट की जिम्मेदारियाँ", 
            content: "सही जानकारी देना, समय पर approval देना, सिस्टम का दुरुपयोग न करना।"
          }
        ]
      },
      {
        title: "E – सुरक्षा एवं कानूनी",
        items: [
          { 
            subtitle: "12. कार्य से जुड़ी जिम्मेदारी", 
            content: "WorkSuperFast किसी भी: नुकसान, ब्रेकज, झगड़े, गुणवत्ता विवाद के लिए जिम्मेदार नहीं है।"
          },
          { 
            subtitle: "13. धोखाधड़ी रोकथाम", 
            content: "फर्जी काम, गलत व्यवहार, गलत पहचान → अकाउंट block।"
          }
        ]
      },
      {
        title: "F – डेटा गोपनीयता",
        items: [
          { 
            subtitle: "14. गोपनीयता", 
            content: "आपकी जानकारी सुरक्षित है और केवल काम के लिए उपयोग होती है।"
          },
          { 
            subtitle: "15. डॉक्यूमेंट संग्रहण", 
            content: "KYC और डॉक्यूमेंट केवल वेरिफिकेशन के लिए उपयोग होते हैं।"
          }
        ]
      },
      {
        title: "G – रिफंड और विवाद",
        items: [
          { 
            subtitle: "16. रिफंड नीति", 
            content: "रिफंड केवल एडमिन + क्लाइंट की अनुमति से होगा।"
          },
          { 
            subtitle: "17. विवाद समाधान", 
            content: "एडमिन का निर्णय अंतिम होगा।"
          }
        ]
      },
      {
        title: "H – प्लेटफॉर्म अधिकार",
        items: [
          { 
            subtitle: "18. अकाउंट निलंबन", 
            content: "नियमों के उल्लंघन पर एडमिन अकाउंट suspend या ban कर सकता है।"
          },
          { 
            subtitle: "19. नियमों में बदलाव", 
            content: "कभी भी नियम अपडेट किए जा सकते हैं।"
          },
          { 
            subtitle: "20. सहायता", 
            content: "किसी भी मदद के लिए Contact Us पर जाएँ।"
          }
        ]
      }
    ]
  };

  const content = isHindi ? hindiContent : englishContent;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex justify-between items-center p-6 border-b">
          <h2 className="text-2xl font-bold text-gray-900">{content.title}</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 text-2xl"
          >
            &times;
          </button>
        </div>
        
        <div className="flex justify-between items-center px-6 py-3 bg-gray-50">
          <div className="text-sm text-gray-600">{content.lastUpdated}</div>
          <button
            onClick={() => setIsHindi(!isHindi)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
          >
            {isHindi ? 'English' : 'हिंदी में देखें'}
          </button>
        </div>
        
        <div className="overflow-y-auto flex-grow p-6">
          <div className="space-y-8">
            {content.sections.map((section, index) => (
              <div key={index} className="border-b border-gray-200 pb-6 last:border-0 last:pb-0">
                <h3 className="text-xl font-bold text-gray-900 mb-4">{section.title}</h3>
                <div className="space-y-4">
                  {section.items.map((item, itemIndex) => (
                    <div key={itemIndex} className="ml-4">
                      <h4 className="font-semibold text-gray-800 mb-2">{item.subtitle}</h4>
                      <p className="text-gray-600 leading-relaxed">{item.content}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
        
        <div className="p-6 border-t bg-gray-50 flex justify-end space-x-4">
          <button
            onClick={onClose}
            className="px-6 py-3 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors font-medium"
          >
            {isHindi ? 'रद्द करें' : 'Cancel'}
          </button>
          <button
            onClick={onAgree}
            className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
          >
            {isHindi ? 'सहमत हूँ और आगे बढ़ें' : 'Agree & Continue'}
          </button>
        </div>
      </div>
    </div>
  );
}