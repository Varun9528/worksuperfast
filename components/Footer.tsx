'use client';

import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="bg-gradient-to-r from-gray-900 to-blue-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 md:py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
          <div className="col-span-1 sm:col-span-2">
            <div className="flex items-center mb-4">
              <div className="bg-white rounded-2xl shadow-xl p-2 transform transition-transform hover:scale-105">
                <img src="/logo/logo-png.png" alt="WorkSuperFast Logo" className="h-32 sm:h-36 w-auto rounded-xl" />
              </div>
            </div>
            <p className="text-gray-300 mb-4 sm:mb-6 text-sm sm:text-base max-w-md">
              Connect with skilled contractors and find work opportunities across India. Fast, secure, and reliable work platform.
            </p>
            <div className="flex space-x-3 sm:space-x-4">
              <a href="https://www.facebook.com/share/1FikND5Yoj/" target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-white rounded-full flex items-center justify-center hover:bg-blue-100 transition-all cursor-pointer shadow-md hover:shadow-lg transform hover:-translate-y-1">
                <i className="ri-facebook-fill text-blue-600 text-xl"></i>
              </a>
              <a href="https://www.instagram.com/worksuperfast?utm_source=qr&igsh=dDJkZnp1OGQwNXZ4" target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-white rounded-full flex items-center justify-center hover:bg-pink-100 transition-all cursor-pointer shadow-md hover:shadow-lg transform hover:-translate-y-1">
                <i className="ri-instagram-fill text-pink-600 text-xl"></i>
              </a>
              <a href="https://in.linkedin.com/in/work-superfast-1652a2399" target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-white rounded-full flex items-center justify-center hover:bg-blue-100 transition-all cursor-pointer shadow-md hover:shadow-lg transform hover:-translate-y-1">
                <i className="ri-linkedin-fill text-blue-600 text-xl"></i>
              </a>
            </div>
            <div className="mt-4 text-sm text-gray-300">
              <p className="font-medium">Created by Varun Tirole</p>
              <p className="text-blue-300 hover:text-blue-100 transition-colors">https://worksuperfast.com/</p>
            </div>
          </div>

          <div>
            <h3 className="font-bold mb-3 sm:mb-4 text-lg text-blue-300 border-b border-blue-800 pb-2">Quick Links</h3>
            <ul className="space-y-2 text-gray-300">
              <li><Link href="/search-work" className="hover:text-white transition-colors cursor-pointer text-sm sm:text-base hover:underline">Search Work</Link></li>
              <li><Link href="/post-work" className="hover:text-white transition-colors cursor-pointer text-sm sm:text-base hover:underline">Post Work</Link></li>
              <li><Link href="/add-contractor" className="hover:text-white transition-colors cursor-pointer text-sm sm:text-base hover:underline">Add Contractor</Link></li>
              <li><Link href="/refer-earn" className="hover:text-white transition-colors cursor-pointer text-sm sm:text-base hover:underline">Refer & Earn</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-bold mb-3 sm:mb-4 text-lg text-blue-300 border-b border-blue-800 pb-2">Support</h3>
            <ul className="space-y-2 text-gray-300">
              <li><Link href="/about" className="hover:text-white transition-colors cursor-pointer text-sm sm:text-base hover:underline">About Us</Link></li>
              <li><Link href="/contact" className="hover:text-white transition-colors cursor-pointer text-sm sm:text-base hover:underline">Contact</Link></li>
              <li><Link href="/terms" className="hover:text-white transition-colors cursor-pointer text-sm sm:text-base hover:underline">Terms & Conditions</Link></li>
              <li><Link href="/privacy" className="hover:text-white transition-colors cursor-pointer text-sm sm:text-base hover:underline">Privacy Policy</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-blue-800 mt-8 pt-8 text-center text-gray-400">
          <p className="text-sm">&copy; 2025 WorkSuperFast. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}