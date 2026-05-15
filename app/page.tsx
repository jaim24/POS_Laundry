'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import {
  Shirt,
  Clock,
  Sparkles,
  Phone,
  MapPin,
  CheckCircle,
  Zap,
  Shield,
  Heart,
  ArrowRight
} from 'lucide-react';
import { useState, useEffect } from 'react';
import ThemeToggle from '@/components/ThemeToggle';

interface Service {
  id: string;
  name: string;
  unit: string;
  price: number;
  isActive: boolean;
}

export default function LandingPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [isVisible, setIsVisible] = useState(false);

  const fetchServices = async () => {
    try {
      const response = await fetch('/api/services');
      const data = await response.json();
      setServices(data.services.filter((s: Service) => s.isActive));
    } catch (error) {
      console.error('Fetch services error:', error);
    }
  };

  useEffect(() => {
    queueMicrotask(() => void fetchServices());
    // Trigger animations after mount
    setTimeout(() => setIsVisible(true), 100);
  }, []);

  return (
    <div className="min-h-screen bg-[var(--background)]">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-[var(--surface)]/80 backdrop-blur-lg border-b border-[var(--border-light)] animate-slideDown">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2 text-[var(--primary)] animate-fadeIn">
              <Shirt className="w-8 h-8 animate-bounce-slow" />
              <span className="font-bold text-xl tracking-tight" style={{ fontFamily: 'var(--font-display)' }}>
                CleanFlow
              </span>
            </div>
            <div className="flex items-center gap-4 animate-fadeIn" style={{ animationDelay: '0.2s' }}>
              <ThemeToggle />
              <Link href="/login">
                <Button variant="ghost" size="small">
                  Login
                </Button>
              </Link>
              <a href="#contact">
                <Button variant="primary" size="small" className="hidden sm:flex">
                  Hubungi Kami
                </Button>
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-50 via-white to-blue-50 dark:from-indigo-950/20 dark:via-[var(--background)] dark:to-blue-950/20 animate-gradient"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-32">
          <div className={`text-center transition-all duration-1000 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-[var(--text-primary)] mb-6 animate-fadeInUp" style={{ fontFamily: 'var(--font-display)' }}>
              Laundry Profesional
              <br />
              <span className="text-[var(--primary)] animate-gradient-text">Cepat & Terpercaya</span>
            </h1>
            <p className="text-lg sm:text-xl text-[var(--text-secondary)] mb-8 max-w-2xl mx-auto animate-fadeInUp" style={{ animationDelay: '0.2s' }}>
              Layanan laundry berkualitas dengan teknologi modern. Pakaian bersih, wangi, dan rapi dalam waktu singkat.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fadeInUp" style={{ animationDelay: '0.4s' }}>
              <a href="#services">
                <Button variant="primary" size="large" className="w-full sm:w-auto hover:scale-105 transition-transform">
                  Lihat Layanan
                  <ArrowRight className="w-5 h-5 ml-2 animate-bounce-horizontal" />
                </Button>
              </a>
              <a href="#contact">
                <Button variant="secondary" size="large" className="w-full sm:w-auto hover:scale-105 transition-transform">
                  <Phone className="w-5 h-5 mr-2 animate-ring" />
                  Hubungi Kami
                </Button>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 sm:py-24 bg-[var(--surface)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 animate-fadeInUp">
            <h2 className="text-3xl sm:text-4xl font-bold text-[var(--text-primary)] mb-4" style={{ fontFamily: 'var(--font-display)' }}>
              Mengapa Pilih Kami?
            </h2>
            <p className="text-lg text-[var(--text-secondary)] max-w-2xl mx-auto">
              Kami berkomitmen memberikan layanan terbaik untuk pakaian Anda
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="p-6 text-center hover:shadow-lg transition-all hover:scale-105 hover:-translate-y-2 animate-fadeInUp" style={{ animationDelay: '0.1s' }}>
              <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4 animate-float">
                <Zap className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-[var(--text-primary)] mb-2">Cepat & Efisien</h3>
              <p className="text-sm text-[var(--text-secondary)]">
                Proses laundry cepat dengan hasil maksimal dalam 1-2 hari
              </p>
            </Card>

            <Card className="p-6 text-center hover:shadow-lg transition-all hover:scale-105 hover:-translate-y-2 animate-fadeInUp" style={{ animationDelay: '0.2s' }}>
              <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4 animate-float" style={{ animationDelay: '0.2s' }}>
                <Shield className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-[var(--text-primary)] mb-2">Aman & Terpercaya</h3>
              <p className="text-sm text-[var(--text-secondary)]">
                Pakaian Anda ditangani dengan hati-hati oleh tenaga profesional
              </p>
            </Card>

            <Card className="p-6 text-center hover:shadow-lg transition-all hover:scale-105 hover:-translate-y-2 animate-fadeInUp" style={{ animationDelay: '0.3s' }}>
              <div className="w-16 h-16 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center mx-auto mb-4 animate-float" style={{ animationDelay: '0.4s' }}>
                <Sparkles className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-[var(--text-primary)] mb-2">Hasil Berkualitas</h3>
              <p className="text-sm text-[var(--text-secondary)]">
                Pakaian bersih, wangi, dan rapi seperti baru
              </p>
            </Card>

            <Card className="p-6 text-center hover:shadow-lg transition-all hover:scale-105 hover:-translate-y-2 animate-fadeInUp" style={{ animationDelay: '0.4s' }}>
              <div className="w-16 h-16 bg-pink-100 text-pink-600 rounded-full flex items-center justify-center mx-auto mb-4 animate-float" style={{ animationDelay: '0.6s' }}>
                <Heart className="w-8 h-8 animate-pulse-slow" />
              </div>
              <h3 className="text-lg font-bold text-[var(--text-primary)] mb-2">Layanan Ramah</h3>
              <p className="text-sm text-[var(--text-secondary)]">
                Tim kami siap melayani dengan senyuman dan profesional
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 animate-fadeInUp">
            <h2 className="text-3xl sm:text-4xl font-bold text-[var(--text-primary)] mb-4" style={{ fontFamily: 'var(--font-display)' }}>
              Layanan & Harga
            </h2>
            <p className="text-lg text-[var(--text-secondary)] max-w-2xl mx-auto">
              Pilihan layanan lengkap dengan harga terjangkau
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service, index) => (
              <Card key={service.id} className="p-6 hover:shadow-lg transition-all hover:scale-105 hover:-translate-y-2 animate-fadeInUp" style={{ animationDelay: `${index * 0.1}s` }}>
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-[var(--text-primary)] mb-1">
                      {service.name}
                    </h3>
                    <p className="text-sm text-[var(--text-secondary)]">
                      Per {service.unit}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center animate-spin-slow">
                    <Shirt className="w-6 h-6" />
                  </div>
                </div>
                <div className="text-3xl font-bold text-[var(--primary)] mb-4 animate-pulse-slow">
                  Rp {service.price.toLocaleString('id-ID')}
                </div>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)] animate-slideInLeft" style={{ animationDelay: '0.1s' }}>
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    Cuci bersih & wangi
                  </div>
                  <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)] animate-slideInLeft" style={{ animationDelay: '0.2s' }}>
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    Setrika rapi
                  </div>
                  <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)] animate-slideInLeft" style={{ animationDelay: '0.3s' }}>
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    Packing plastik
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {services.length === 0 && (
            <div className="text-center py-12 animate-fadeIn">
              <p className="text-[var(--text-secondary)]">Informasi layanan akan segera tersedia</p>
            </div>
          )}
        </div>
      </section>

      {/* Process Section */}
      <section className="py-16 sm:py-24 bg-[var(--surface)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 animate-fadeInUp">
            <h2 className="text-3xl sm:text-4xl font-bold text-[var(--text-primary)] mb-4" style={{ fontFamily: 'var(--font-display)' }}>
              Cara Kerja
            </h2>
            <p className="text-lg text-[var(--text-secondary)] max-w-2xl mx-auto">
              Proses mudah dan praktis untuk laundry Anda
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="text-center animate-fadeInUp" style={{ animationDelay: '0.1s' }}>
              <div className="w-16 h-16 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold animate-bounce-slow">
                1
              </div>
              <h3 className="text-lg font-bold text-[var(--text-primary)] mb-2">Hubungi Kami</h3>
              <p className="text-sm text-[var(--text-secondary)]">
                Telepon atau datang langsung ke outlet kami
              </p>
            </div>

            <div className="text-center animate-fadeInUp" style={{ animationDelay: '0.2s' }}>
              <div className="w-16 h-16 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold animate-bounce-slow" style={{ animationDelay: '0.2s' }}>
                2
              </div>
              <h3 className="text-lg font-bold text-[var(--text-primary)] mb-2">Antar Pakaian</h3>
              <p className="text-sm text-[var(--text-secondary)]">
                Serahkan pakaian kotor Anda kepada kami
              </p>
            </div>

            <div className="text-center animate-fadeInUp" style={{ animationDelay: '0.3s' }}>
              <div className="w-16 h-16 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold animate-bounce-slow" style={{ animationDelay: '0.4s' }}>
                3
              </div>
              <h3 className="text-lg font-bold text-[var(--text-primary)] mb-2">Proses Laundry</h3>
              <p className="text-sm text-[var(--text-secondary)]">
                Kami cuci, setrika, dan packing dengan rapi
              </p>
            </div>

            <div className="text-center animate-fadeInUp" style={{ animationDelay: '0.4s' }}>
              <div className="w-16 h-16 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold animate-bounce-slow" style={{ animationDelay: '0.6s' }}>
                4
              </div>
              <h3 className="text-lg font-bold text-[var(--text-primary)] mb-2">Ambil Pakaian</h3>
              <p className="text-sm text-[var(--text-secondary)]">
                Pakaian bersih siap diambil atau diantar
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 animate-fadeInUp">
            <h2 className="text-3xl sm:text-4xl font-bold text-[var(--text-primary)] mb-4" style={{ fontFamily: 'var(--font-display)' }}>
              Hubungi Kami
            </h2>
            <p className="text-lg text-[var(--text-secondary)] max-w-2xl mx-auto">
              Kami siap melayani Anda setiap hari
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="p-6 text-center hover:shadow-lg transition-all hover:scale-105 animate-fadeInUp" style={{ animationDelay: '0.1s' }}>
              <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4 animate-ring">
                <Phone className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-[var(--text-primary)] mb-2">Telepon</h3>
              <p className="text-[var(--text-secondary)] mb-2">Hubungi kami untuk informasi lebih lanjut</p>
              <a href="tel:+6281234567890" className="text-[var(--primary)] font-medium hover:underline">
                +62 812-3456-7890
              </a>
            </Card>

            <Card className="p-6 text-center hover:shadow-lg transition-all hover:scale-105 animate-fadeInUp" style={{ animationDelay: '0.2s' }}>
              <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4 animate-float">
                <MapPin className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-[var(--text-primary)] mb-2">Alamat</h3>
              <p className="text-[var(--text-secondary)] mb-2">Kunjungi outlet kami</p>
              <p className="text-[var(--primary)] font-medium">
                Jl. Contoh No. 123<br />Jakarta Selatan
              </p>
            </Card>

            <Card className="p-6 text-center hover:shadow-lg transition-all hover:scale-105 animate-fadeInUp" style={{ animationDelay: '0.3s' }}>
              <div className="w-16 h-16 bg-purple-100 text-purple-600 rounded-full flex items-center justify-center mx-auto mb-4 animate-spin-slow">
                <Clock className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-[var(--text-primary)] mb-2">Jam Operasional</h3>
              <p className="text-[var(--text-secondary)] mb-2">Buka setiap hari</p>
              <p className="text-[var(--primary)] font-medium">
                Senin - Minggu<br />08:00 - 20:00 WIB
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 sm:py-24 bg-gradient-to-br from-indigo-600 to-blue-600 text-white animate-gradient">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center animate-fadeInUp">
          <h2 className="text-3xl sm:text-4xl font-bold mb-4" style={{ fontFamily: 'var(--font-display)' }}>
            Siap Mencoba Layanan Kami?
          </h2>
          <p className="text-lg mb-8 opacity-90">
            Percayakan pakaian Anda kepada kami dan rasakan perbedaannya
          </p>
          <a href="tel:+6281234567890">
            <Button
              variant="secondary"
              size="large"
              className="bg-white text-indigo-600 hover:bg-gray-100 hover:scale-110 transition-transform animate-pulse-slow"
            >
              <Phone className="w-5 h-5 mr-2 animate-ring" />
              Hubungi Sekarang
            </Button>
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-[var(--surface)] border-t border-[var(--border-light)] py-8 animate-fadeIn">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2 text-[var(--primary)]">
              <Shirt className="w-6 h-6 animate-bounce-slow" />
              <span className="font-bold text-lg" style={{ fontFamily: 'var(--font-display)' }}>
                CleanFlow
              </span>
            </div>
            <p className="text-sm text-[var(--text-secondary)] text-center">
              © 2026 CleanFlow Laundry. All rights reserved.
            </p>
            <Link href="/login" className="text-sm text-[var(--primary)] hover:underline">
              Staff Login
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
