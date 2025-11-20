'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export default function PrivacyPolicy() {
  const [isHindi, setIsHindi] = useState(false);
  const [showAgreeButton, setShowAgreeButton] = useState(false);

  useEffect(() => {
    // Check if user came from job card (payment request)
    const referrer = document.referrer;
    if (referrer && referrer.includes('search-work')) {
      setShowAgreeButton(true);
    }
  }, []);

  const handleAgree = () => {
    // Get the job ID from localStorage
    const jobId = localStorage.getItem('pendingPaymentJobId');
    
    // Redirect back to search work page to complete payment request
    if (jobId) {
      window.location.href = `/search-work?agree=true&jobId=${jobId}`;
    } else {
      window.location.href = '/search-work?agree=true';
    }
  };

  // English content
  const englishContent = {
    title: "Privacy Policy – WorkSuperFast",
    lastUpdated: "Last Updated: November 2025",
    welcome: "Welcome to WorkSuperFast. Your privacy is very important to us. This Privacy Policy explains how we collect, use, and protect your personal information when you use our website and services.",
    agreement: "By accessing or using WorkSuperFast, you agree to the practices described in this policy.",
    sections: [
      {
        title: "1. Information We Collect",
        content: [
          "We collect the following types of information from our users (Clients and Workers):",
          {
            subtitle: "a. Personal Information",
            points: [
              "Name, phone number, email address, and address.",
              "Identification and KYC documents (for workers).",
              "Payment information such as bank details or UPI ID (for transactions)."
            ]
          },
          {
            subtitle: "b. Work-Related Information",
            points: [
              "Details about the type of work posted or accepted.",
              "Location of the work and related requirements."
            ]
          },
          {
            subtitle: "c. Technical Information",
            points: [
              "Device type, browser information, IP address, and cookies to improve user experience and site functionality."
            ]
          }
        ]
      },
      {
        title: "2. How We Use Your Information",
        content: [
          "We use the collected information for the following purposes:",
          "To verify and approve user accounts and KYC details.",
          "To connect clients with suitable workers based on skills and location.",
          "To process payments between clients and workers securely.",
          "To improve our services, features, and customer support.",
          "To send important updates, notifications, and promotional offers related to WorkSuperFast."
        ]
      },
      {
        title: "3. Information Sharing and Disclosure",
        content: [
          "We respect your privacy and will never sell your information. However, we may share your data in the following limited cases:",
          "With verified workers or clients for completing a job request.",
          "With payment gateways and financial institutions to process transactions.",
          "With law enforcement agencies, if required by law.",
          "With trusted service providers who help us operate our website (e.g., hosting, analytics).",
          "All third parties are required to handle your information securely and use it only for the purpose for which it was shared."
        ]
      },
      {
        title: "4. Data Protection and Security",
        content: [
          "We take strong measures to protect your data from unauthorized access, loss, or misuse.",
          "All sensitive data (like KYC documents and payment details) are stored securely and accessed only by authorized personnel.",
          "We use encryption, firewalls, and secure servers to keep your information safe.",
          "However, please note that no system is completely immune to security risks. Users share information at their own discretion."
        ]
      },
      {
        title: "5. Cookies Policy",
        content: [
          "Our website uses cookies to enhance user experience. Cookies help us:",
          "Remember your login preferences.",
          "Track how users interact with the site.",
          "Improve website performance.",
          "You can disable cookies in your browser settings, but some features may not function properly without them."
        ]
      },
      {
        title: "6. User Rights",
        content: [
          "You have full control over your data and can:",
          "Access and update your personal information.",
          "Request deletion of your account or personal data.",
          "Withdraw consent for data usage at any time (subject to legal and transaction requirements).",
          "To make such requests, please contact us through our Contact Us page."
        ]
      },
      {
        title: "7. Data Retention",
        content: [
          "We retain your data only as long as it is necessary to provide our services and comply with legal obligations. Once your account is deleted, your personal data will be permanently removed from our servers, except where retention is required by law."
        ]
      },
      {
        title: "8. Third-Party Links",
        content: [
          "WorkSuperFast may contain links to external websites. We are not responsible for the privacy practices or content of those third-party sites. Please read their privacy policies before providing any personal information."
        ]
      },
      {
        title: "9. Changes to This Policy",
        content: [
          "WorkSuperFast reserves the right to modify or update this Privacy Policy at any time. Any changes will be posted on this page with the updated date. Continued use of our website means you accept these updates."
        ]
      },
      {
        title: "10. Contact Us",
        content: [
          "If you have any questions, feedback, or concerns about this Privacy Policy or how your data is handled, please reach out to us via the Contact Us page on our website or email us at support@worksuperfast.com"
        ]
      }
    ]
  };

  // Hindi translation
  const hindiContent = {
    title: "गोपनीयता नीति – WorkSuperFast",
    lastUpdated: "अंतिम अपडेट: नवंबर 2025",
    welcome: "WorkSuperFast में आपका स्वागत है। आपकी गोपनीयता हमारे लिए बहुत महत्वपूर्ण है। यह गोपनीयता नीति समझाती है कि हम आपकी व्यक्तिगत जानकारी को कैसे एकत्र, उपयोग और सुरक्षित करते हैं जब आप हमारी वेबसाइट और सेवाओं का उपयोग करते हैं।",
    agreement: "WorkSuperFast तक पहुंचने या उपयोग करके, आप इस नीति में वर्णित प्रथाओं से सहमत होते हैं।",
    sections: [
      {
        title: "1. हम जानकारी एकत्र करते हैं",
        content: [
          "हम अपने उपयोगकर्ताओं (ग्राहक और कार्यकर्ता) से निम्नलिखित प्रकार की जानकारी एकत्र करते हैं:",
          {
            subtitle: "क. व्यक्तिगत जानकारी",
            points: [
              "नाम, फोन नंबर, ईमेल पता और पता।",
              "पहचान और KYC दस्तावेज (कार्यकर्ताओं के लिए)।",
              "भुगतान जानकारी जैसे बैंक विवरण या UPI ID (लेनदेन के लिए)।"
            ]
          },
          {
            subtitle: "ख. कार्य से संबंधित जानकारी",
            points: [
              "पोस्ट या स्वीकृत कार्य के प्रकार के बारे में विवरण।",
              "कार्य का स्थान और संबंधित आवश्यकताएं।"
            ]
          },
          {
            subtitle: "ग. तकनीकी जानकारी",
            points: [
              "उपकरण प्रकार, ब्राउज़र जानकारी, IP पता और कुकीज़ उपयोगकर्ता अनुभव और साइट कार्यक्षमता में सुधार के लिए।"
            ]
          }
        ]
      },
      {
        title: "2. हम आपकी जानकारी का उपयोग कैसे करते हैं",
        content: [
          "हम एकत्रित जानकारी का उपयोग निम्नलिखित उद्देश्यों के लिए करते हैं:",
          "उपयोगकर्ता खातों और KYC विवरण को सत्यापित और अनुमोदित करने के लिए।",
          "कौशल और स्थान के आधार पर ग्राहकों को उपयुक्त कार्यकर्ताओं से जोड़ने के लिए।",
          "ग्राहकों और कार्यकर्ताओं के बीच भुगतान को सुरक्षित रूप से संसाधित करने के लिए।",
          "हमारी सेवाओं, सुविधाओं और ग्राहक समर्थन में सुधार करने के लिए।",
          "WorkSuperFast से संबंधित महत्वपूर्ण अपडेट, सूचनाएं और प्रचार प्रस्ताव भेजने के लिए।"
        ]
      },
      {
        title: "3. जानकारी साझाकरण और प्रकटीकरण",
        content: [
          "हम आपकी गोपनीयता का सम्मान करते हैं और हम आपकी जानकारी कभी नहीं बेचेंगे। हालांकि, हम निम्नलिखित सीमित मामलों में आपका डेटा साझा कर सकते हैं:",
          "नौकरी के अनुरोध को पूरा करने के लिए सत्यापित कार्यकर्ताओं या ग्राहकों के साथ।",
          "लेनदेन को संसाधित करने के लिए भुगतान गेटवे और वित्तीय संस्थानों के साथ।",
          "कानून द्वारा आवश्यक होने पर कानून प्रवर्तन एजेंसियों के साथ।",
          "विश्वसनीय सेवा प्रदाताओं के साथ जो हमारी वेबसाइट के संचालन में मदद करते हैं (उदाहरण के लिए, होस्टिंग, विश्लेषिकी)।",
          "सभी तृतीय पक्षों को आपकी जानकारी को सुरक्षित रूप से संभालने और उसका उपयोग केवल उस उद्देश्य के लिए करने की आवश्यकता होती है जिसके लिए इसे साझा किया गया था।"
        ]
      },
      {
        title: "4. डेटा सुरक्षा और सुरक्षा",
        content: [
          "हम आपके डेटा की अनधिकृत पहुंच, हानि या दुरुपयोग से सुरक्षा के लिए मजबूत उपाय करते हैं।",
          "सभी संवेदनशील डेटा (जैसे KYC दस्तावेज और भुगतान विवरण) को सुरक्षित रूप से संग्रहीत किया जाता है और केवल अधिकृत कर्मचारियों द्वारा एक्सेस किया जाता है।",
          "हम आपकी जानकारी को सुरक्षित रखने के लिए एन्क्रिप्शन, फ़ायरवॉल और सुरक्षित सर्वर का उपयोग करते हैं।",
          "हालांकि, कृपया ध्यान दें कि कोई भी प्रणाली पूरी तरह से सुरक्षा जोखिमों के प्रति प्रतिरक्षित नहीं है। उपयोगकर्ता अपने विवेक से जानकारी साझा करते हैं।"
        ]
      },
      {
        title: "5. कुकीज़ नीति",
        content: [
          "हमारी वेबसाइट उपयोगकर्ता अनुभव को बढ़ाने के लिए कुकीज़ का उपयोग करती है। कुकीज़ हमारी मदद करती हैं:",
          "आपकी लॉगिन प्राथमिकताओं को याद रखने में।",
          "यह ट्रैक करने में कि उपयोगकर्ता साइट के साथ कैसे बातचीत करते हैं।",
          "वेबसाइट प्रदर्शन में सुधार करने में।",
          "आप अपने ब्राउज़र सेटिंग्स में कुकीज़ को अक्षम कर सकते हैं, लेकिन कुछ सुविधाएं उनके बिना ठीक से काम नहीं कर सकती हैं।"
        ]
      },
      {
        title: "6. उपयोगकर्ता अधिकार",
        content: [
          "आपके पास अपने डेटा पर पूरा नियंत्रण है और आप कर सकते हैं:",
          "अपनी व्यक्तिगत जानकारी एक्सेस और अपडेट करें।",
          "अपने खाते या व्यक्तिगत डेटा को हटाने का अनुरोध करें।",
          "किसी भी समय डेटा उपयोग के लिए सहमति वापस लें (कानूनी और लेनदेन आवश्यकताओं के अधीन)।",
          "ऐसे अनुरोध करने के लिए, कृपया हमारे संपर्क करें पृष्ठ के माध्यम से हमसे संपर्क करें।"
        ]
      },
      {
        title: "7. डेटा धारण",
        content: [
          "हम केवल तब तक आपका डेटा धारण करते हैं जब तक कि हमारी सेवाएं प्रदान करना और कानूनी दायित्वों का पालन करना आवश्यक हो। एक बार जब आपका खाता हटा दिया जाता है, तो आपका व्यक्तिगत डेटा हमारे सर्वर से स्थायी रूप से हटा दिया जाएगा, सिवाय जहां कानून द्वारा धारण की आवश्यकता होती है।"
        ]
      },
      {
        title: "8. तृतीय-पक्ष लिंक",
        content: [
          "WorkSuperFast में बाहरी वेबसाइटों के लिंक हो सकते हैं। हम उन तृतीय-पक्ष साइटों की गोपनीयता प्रथाओं या सामग्री के लिए जिम्मेदार नहीं हैं। कृपया किसी भी व्यक्तिगत जानकारी प्रदान करने से पहले उनकी गोपनीयता नीतियों को पढ़ें।"
        ]
      },
      {
        title: "9. इस नीति में परिवर्तन",
        content: [
          "WorkSuperFast किसी भी समय इस गोपनीयता नीति को संशोधित या अद्यतन करने का अधिकार सुरक्षित रखता है। किसी भी परिवर्तन को अद्यतन तिथि के साथ इस पृष्ठ पर पोस्ट किया जाएगा। हमारी वेबसाइट के निरंतर उपयोग का अर्थ है कि आप इन अपडेट को स्वीकार करते हैं।"
        ]
      },
      {
        title: "10. हमसे संपर्क करें",
        content: [
          "यदि आपके पास इस गोपनीयता नीति या आपके डेटा को संभाले जाने के बारे में कोई प्रश्न, प्रतिक्रिया या चिंताएं हैं, तो कृपया हमारी वेबसाइट पर संपर्क करें पृष्ठ के माध्यम से या हमें support@worksuperfast.com पर ईमेल करें"
        ]
      }
    ]
  };

  const content = isHindi ? hindiContent : englishContent;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <section className="py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <div className="flex justify-between items-center mb-6">
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
                {content.title}
              </h1>
              <button
                onClick={() => setIsHindi(!isHindi)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
              >
                {isHindi ? 'English' : 'हिंदी में देखें'}
              </button>
            </div>
            <div className="text-sm text-gray-500 mb-4">
              {content.lastUpdated}
            </div>
            <p className="text-xl text-gray-600 mb-4">
              {content.welcome}
            </p>
            <p className="text-lg text-gray-600">
              {content.agreement}
            </p>
          </div>
          
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="bg-white rounded-xl shadow-lg p-8 mb-8"
          >
            <div className="prose prose-lg max-w-none">
              <div className="space-y-8">
                {content.sections.map((section, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    viewport={{ once: true }}
                    className="border-b border-gray-200 pb-8 last:border-0 last:pb-0"
                  >
                    <h2 className="text-xl font-bold text-gray-900 mb-4">{section.title}</h2>
                    <div className="space-y-3">
                      {section.content.map((item, itemIndex) => (
                        <div key={itemIndex}>
                          {typeof item === 'string' ? (
                            <p className="text-gray-600 leading-relaxed ml-4">{item}</p>
                          ) : (
                            <div className="ml-4">
                              <h3 className="font-semibold text-gray-800 mt-2">{item.subtitle}</h3>
                              <ul className="list-disc list-inside space-y-1 mt-1">
                                {item.points.map((point, pointIndex) => (
                                  <li key={pointIndex} className="text-gray-600">{point}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </motion.div>
          
          <div className="text-center mt-12">
            <p className="text-gray-500 text-sm">
              {isHindi 
                ? "WorkSuperFast का उपयोग करके, आप स्वीकार करते हैं कि आपने इस गोपनीयता नीति को पढ़ लिया है, समझा है और इससे सहमत हैं।" 
                : "By using WorkSuperFast, you acknowledge that you have read, understood, and agree to this Privacy Policy."}
            </p>
            
            {showAgreeButton && (
              <div className="mt-6">
                <button
                  onClick={handleAgree}
                  className="px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium text-lg"
                >
                  {isHindi ? 'मैं सहमत हूँ' : 'I Agree'}
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
      
      <Footer />
    </div>
  );
}