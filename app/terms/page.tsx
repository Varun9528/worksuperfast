'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export default function Terms() {
  const [isHindi, setIsHindi] = useState(false);

  // English content
  const englishContent = {
    title: "Terms and Conditions – WorkSuperFast",
    welcome: "Welcome to WorkSuperFast. By accessing or using our website and services, you agree to comply with the following Terms and Conditions. Please read them carefully before using our platform.",
    sections: [
      {
        title: "1. About WorkSuperFast",
        content: "WorkSuperFast is an online platform designed to connect people who need work done (“Clients”) with skilled professionals or contractors (“Workers”) from various fields. Clients can post work on the platform, which will be reviewed and approved by the admin team. Once approved, the work will appear on the Search Work page for workers to view and accept."
      },
      {
        title: "2. Work Posting and Approval",
        content: "All work posts submitted by users will undergo analysis and verification by the admin team before approval. Work that violates our policies or involves illegal activity will be rejected."
      },
      {
        title: "3. Work Completion and Payment",
        content: "After the work is completed: The client must click on the “Take Money” option to request payment release. The admin team will verify that the work has been completed satisfactorily. Once verified, the worker will receive the agreed payment amount."
      },
      {
        title: "4. Advance Payment Policy",
        content: "Clients are required to pay 100% of the work amount in advance before work begins. Workers also receive 100% advance payment once the work is approved by the admin and confirmed for execution."
      },
      {
        title: "5. Responsibility and Liability",
        content: "This platform is created for managing and coordinating work only. WorkSuperFast is not responsible for any physical damage, loss, or breakage of materials or property during the work. Such responsibility lies between the client and the worker. Workers are expected to perform tasks professionally and ethically."
      },
      {
        title: "6. Registration and Verification",
        content: "All workers must be registered on WorkSuperFast before accepting any job. It is mandatory for every worker to submit their personal details and KYC documents for verification purposes."
      },
      {
        title: "7. Visiting Charges",
        content: "Workers are entitled to receive a visiting charge of ₹10 per kilometer, which must be paid by the client."
      },
      {
        title: "8. Add Contractor Page",
        content: "WorkSuperFast provides an “Add Contractor” page where skilled professionals from any field can register themselves and showcase their services for clients to find and hire."
      },
      {
        title: "9. Service Availability",
        content: "Our services are available to all customers across various fields and locations, subject to availability of registered workers in the area."
      },
      {
        title: "10. Prohibited Activities",
        content: "Users are strictly prohibited from: Posting fake or misleading work. Sharing false information or impersonating others. Using the platform for any unlawful purpose."
      },
      {
        title: "11. Modification of Terms",
        content: "WorkSuperFast reserves the right to modify, update, or change these Terms and Conditions at any time without prior notice. Continued use of the platform after changes implies acceptance of the updated terms."
      },
      {
        title: "12. Contact and Support",
        content: "For any queries, complaints, or assistance, please reach out to our Contact Us page."
      }
    ],
    lastUpdated: "Last updated: November 2025"
  };

  // Hindi translation
  const hindiContent = {
    title: "नियम एवं शर्तें – WorkSuperFast",
    welcome: "WorkSuperFast में आपका स्वागत है। हमारी वेबसाइट और सेवाओं तक पहुंचने या उनका उपयोग करके, आप निम्नलिखित नियमों और शर्तों का पालन करने के लिए सहमत होते हैं। कृपया हमारे प्लेटफॉर्म का उपयोग करने से पहले उन्हें ध्यान से पढ़ें।",
    sections: [
      {
        title: "1. WorkSuperFast के बारे में",
        content: "WorkSuperFast एक ऑनलाइन प्लेटफॉर्म है जो काम करने वाले लोगों (\"ग्राहक\") को विभिन्न क्षेत्रों के कुशल पेशेवरों या ठेकेदारों (\"कार्यकर्ता\") से जोड़ने के लिए डिज़ाइन किया गया है। ग्राहक प्लेटफॉर्म पर काम पोस्ट कर सकते हैं, जिसकी समीक्षा और अनुमोदन व्यवस्थापक टीम द्वारा किया जाएगा। एक बार अनुमोदित होने के बाद, कार्य कार्यकर्ताओं के लिए देखने और स्वीकार करने के लिए खोज कार्य पृष्ठ पर दिखाई देगा।"
      },
      {
        title: "2. कार्य पोस्टिंग और अनुमोदन",
        content: "उपयोगकर्ताओं द्वारा सबमिट किए गए सभी कार्य पोस्ट को अनुमोदन से पहले व्यवस्थापक टीम द्वारा विश्लेषण और सत्यापन के अधीन किया जाएगा। हमारी नीतियों का उल्लंघन करने वाले या अवैध गतिविधि वाले कार्य को अस्वीकार कर दिया जाएगा।"
      },
      {
        title: "3. कार्य पूरा होना और भुगतान",
        content: "कार्य पूरा होने के बाद: ग्राहक को भुगतान रिलीज़ के लिए \"पैसा लें\" विकल्प पर क्लिक करना होगा। व्यवस्थापक टीम यह सत्यापित करेगी कि कार्य संतोषजनक रूप से पूरा हो गया है। एक बार सत्यापित होने के बाद, कार्यकर्ता को सहमत भुगतान राशि प्राप्त होगी।"
      },
      {
        title: "4. अग्रिम भुगतान नीति",
        content: "कार्य शुरू होने से पहले ग्राहकों को कार्य राशि का 100% अग्रिम भुगतान करना आवश्यक है। कार्यकर्ताओं को भी 100% अग्रिम भुगतान प्राप्त होता है जैसे ही कार्य का प्रशासन द्वारा अनुमोदन हो जाता है और निष्पादन के लिए पुष्टि हो जाती है।"
      },
      {
        title: "5. जिम्मेदारी और देयता",
        content: "यह प्लेटफॉर्म केवल कार्य के प्रबंधन और समन्वय के लिए बनाया गया है। WorkSuperFast कार्य के दौरान सामग्री या संपत्ति के किसी भी भौतिक क्षति, हानि या टूट-फूट के लिए जिम्मेदार नहीं है। ऐसी जिम्मेदारी ग्राहक और कार्यकर्ता के बीच है। कार्यकर्ताओं से उम्मीद है कि वे कार्यों को पेशेवर और नैतिक रूप से करेंगे।"
      },
      {
        title: "6. पंजीकरण और सत्यापन",
        content: "कोई भी कार्य स्वीकार करने से पहले सभी कार्यकर्ताओं को WorkSuperFast पर पंजीकृत होना आवश्यक है। सत्यापन उद्देश्यों के लिए हर कार्यकर्ता के अपने व्यक्तिगत विवरण और KYC दस्तावेज जमा करना अनिवार्य है।"
      },
      {
        title: "7. यात्रा शुल्क",
        content: "कार्यकर्ताओं को ₹10 प्रति किलोमीटर का यात्रा शुल्क प्राप्त करने का हक है, जो ग्राहक द्वारा भुगतान किया जाना चाहिए।"
      },
      {
        title: "8. ठेकेदार जोड़ें पृष्ठ",
        content: "WorkSuperFast एक \"ठेकेदार जोड़ें\" पृष्ठ प्रदान करता है जहां किसी भी क्षेत्र के कुशल पेशेवर खुद को पंजीकृत कर सकते हैं और ग्राहकों को खोजने और किराए पर लेने के लिए अपनी सेवाओं को प्रदर्शित कर सकते हैं।"
      },
      {
        title: "9. सेवा उपलब्धता",
        content: "हमारी सेवाएं विभिन्न क्षेत्रों और स्थानों में सभी ग्राहकों के लिए उपलब्ध हैं, जो क्षेत्र में पंजीकृत कार्यकर्ताओं की उपलब्धता के अधीन है।"
      },
      {
        title: "10. निषिद्ध गतिविधियाँ",
        content: "उपयोगकर्ताओं को निम्नलिखित से सख्ती से निषेध किया जाता है: नकली या भ्रामक कार्य पोस्ट करना। गलत जानकारी साझा करना या दूसरों का अनुकरण करना। प्लेटफॉर्म का उपयोग किसी भी अवैध उद्देश्य के लिए करना।"
      },
      {
        title: "11. नियमों में संशोधन",
        content: "WorkSuperFast किसी भी समय पूर्व सूचना के बिना इन नियमों और शर्तों को संशोधित, अद्यतन या परिवर्तित करने का अधिकार सुरक्षित रखता है। परिवर्तनों के बाद प्लेटफॉर्म का निरंतर उपयोग अद्यतन नियमों की स्वीकृति को प्रकट करता है।"
      },
      {
        title: "12. संपर्क और समर्थन",
        content: "किसी भी प्रश्न, शिकायत या सहायता के लिए, कृपया हमारे संपर्क करें पृष्ठ पर पहुंचें।"
      }
    ],
    lastUpdated: "अंतिम अपडेट: नवंबर 2025"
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
            <p className="text-xl text-gray-600 mb-4">
              {content.welcome}
            </p>
            <div className="text-sm text-gray-500">
              {content.lastUpdated}
            </div>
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
                  <div key={index} className="border-b border-gray-200 pb-8 last:border-0 last:pb-0">
                    <h2 className="text-xl font-bold text-gray-900 mb-4">{section.title}</h2>
                    <p className="text-gray-600 leading-relaxed">{section.content}</p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
          
          <div className="text-center mt-12">
            <p className="text-gray-500 text-sm">
              {isHindi 
                ? "WorkSuperFast का उपयोग करके, आप स्वीकार करते हैं कि आपने इन नियमों और शर्तों को पढ़ लिया है, समझा है और इनसे सहमत हैं।" 
                : "By using WorkSuperFast, you acknowledge that you have read, understood, and agree to these Terms and Conditions."}
            </p>
          </div>
        </div>
      </section>
      
      <Footer />
    </div>
  );
}