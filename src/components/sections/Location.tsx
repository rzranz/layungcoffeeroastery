'use client';

import { MapPin, Clock, Phone } from 'lucide-react';

export const LocationSection = () => {
  return (
    <section id="location" className="py-24 bg-white">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="font-serif text-4xl font-bold text-[#1A3C34] mb-4">Kunjungi Kami</h2>
          <p className="text-gray-600">Datang dan rasakan langsung pengalaman kopi premium di lokasi kami.</p>
        </div>

        <div className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100 flex flex-col md:flex-row">
            {/* Map Area */}
            <div className="w-full md:w-2/3 h-96 md:h-auto bg-gray-200 relative min-h-[400px]">
               <iframe 
                 src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3960.983944747234!2d107.6698663749969!3d-6.892523993106574!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e68dd6294504107%3A0x629577741d441113!2sArcamanik%2C%20Bandung%20City%2C%20West%20Java!5e0!3m2!1sen!2sid!4v1707290000000!5m2!1sen!2sid"
                 width="100%" 
                 height="100%" 
                 style={{ border: 0 }} 
                 allowFullScreen
                 loading="lazy"
                 title="Lokasi Layung Coffee"
                 className="absolute inset-0 filter grayscale hover:grayscale-0 transition-all duration-500"
               ></iframe>
            </div>

            {/* Info Area */}
            <div className="w-full md:w-1/3 p-10 flex flex-col justify-center bg-white">
                <h3 className="font-serif text-2xl font-bold text-[#1A3C34] mb-6">Layung Coffee Roastery</h3>
                <div className="space-y-6">
                    <div className="flex items-start gap-4">
                        <div className="bg-[#1A3C34]/10 p-3 rounded-full text-[#1A3C34]">
                            <MapPin size={20} />
                        </div>
                        <div>
                            <p className="font-bold text-gray-800">Alamat</p>
                            <p className="text-gray-600 text-sm">Arcamanik, Bandung, Jawa Barat</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-4">
                        <div className="bg-[#1A3C34]/10 p-3 rounded-full text-[#1A3C34]">
                            <Clock size={20} />
                        </div>
                        <div>
                            <p className="font-bold text-gray-800">Jam Operasional</p>
                            <p className="text-gray-600 text-sm">Setiap Hari: 08.00 - 22.00</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-4">
                        <div className="bg-[#1A3C34]/10 p-3 rounded-full text-[#1A3C34]">
                            <Phone size={20} />
                        </div>
                        <div>
                            <p className="font-bold text-gray-800">Kontak</p>
                            <p className="text-gray-600 text-sm">+62 812-XXXX-XXXX</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
      </div>
    </section>
  );
};