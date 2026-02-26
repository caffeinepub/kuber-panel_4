import { MessageCircle, Phone, ExternalLink } from 'lucide-react';
import { SiTelegram, SiWhatsapp } from 'react-icons/si';
import BrandedHeader from '../components/BrandedHeader';
import { getSupportContacts } from '../lib/auth';

export default function ContactSupportPage() {
  const contacts = getSupportContacts();
  const telegramContact = contacts.find(c => c.type === 'telegram');
  const whatsappContact = contacts.find(c => c.type === 'whatsapp');

  const formatWhatsAppLink = (value: string) => {
    if (!value) return '';
    const cleaned = value.replace(/\D/g, '');
    return `https://wa.me/${cleaned}`;
  };

  return (
    <div className="min-h-screen bg-navy-950">
      <BrandedHeader title="Contact Support" showBack />
      <main className="max-w-md mx-auto px-4 py-6">
        {/* Header */}
        <div className="bg-navy-900 border border-gold-400/20 rounded-2xl p-5 mb-6 text-center">
          <div className="w-14 h-14 rounded-full bg-sky-900/40 border border-sky-500/30 flex items-center justify-center mx-auto mb-3">
            <Phone size={24} className="text-sky-400" />
          </div>
          <h2 className="text-white font-bold text-xl">Contact Support</h2>
          <p className="text-navy-400 text-sm mt-1">We're here to help you 24/7</p>
        </div>

        {/* Telegram */}
        <div className="bg-navy-900 border border-blue-500/20 rounded-2xl p-5 mb-4">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-xl bg-blue-900/40 border border-blue-500/30 flex items-center justify-center">
              <SiTelegram size={24} className="text-blue-400" />
            </div>
            <div>
              <h3 className="text-white font-semibold">Telegram Support</h3>
              <p className="text-navy-400 text-xs">Join our official group</p>
            </div>
          </div>
          <a
            href={telegramContact?.value || 'https://t.me/kuberpanelgroup'}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between bg-blue-900/30 border border-blue-500/30 hover:border-blue-400/60 text-blue-300 hover:text-blue-200 px-4 py-3 rounded-xl transition-all group"
          >
            <span className="text-sm font-medium">{telegramContact?.label || 'Kuber Panel Group'}</span>
            <ExternalLink size={16} className="group-hover:translate-x-0.5 transition-transform" />
          </a>
          <p className="text-navy-500 text-xs mt-2 text-center">{telegramContact?.value || 'https://t.me/kuberpanelgroup'}</p>
        </div>

        {/* WhatsApp */}
        <div className="bg-navy-900 border border-green-500/20 rounded-2xl p-5 mb-4">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-xl bg-green-900/40 border border-green-500/30 flex items-center justify-center">
              <SiWhatsapp size={24} className="text-green-400" />
            </div>
            <div>
              <h3 className="text-white font-semibold">WhatsApp Support</h3>
              <p className="text-navy-400 text-xs">Chat with our support team</p>
            </div>
          </div>
          {whatsappContact?.value ? (
            <a
              href={formatWhatsAppLink(whatsappContact.value)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between bg-green-900/30 border border-green-500/30 hover:border-green-400/60 text-green-300 hover:text-green-200 px-4 py-3 rounded-xl transition-all group"
            >
              <span className="text-sm font-medium">{whatsappContact.value}</span>
              <ExternalLink size={16} className="group-hover:translate-x-0.5 transition-transform" />
            </a>
          ) : (
            <div className="bg-navy-800 border border-navy-700 px-4 py-3 rounded-xl text-center">
              <p className="text-navy-500 text-sm">WhatsApp contact not configured yet.</p>
              <p className="text-navy-600 text-xs mt-1">Please check back later or use Telegram.</p>
            </div>
          )}
        </div>

        {/* Official Group */}
        <div className="bg-gradient-to-br from-gold-900/20 to-navy-900 border border-gold-400/20 rounded-2xl p-5 text-center">
          <p className="text-gold-300 font-semibold mb-2">Official Kuber Panel Group</p>
          <p className="text-navy-400 text-sm mb-4">Join our Telegram group for updates, announcements, and community support.</p>
          <a
            href="https://t.me/kuberpanelgroup"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-gold-500 hover:bg-gold-400 text-navy-950 font-bold px-6 py-3 rounded-xl transition-colors text-sm"
          >
            <SiTelegram size={18} />
            Join Telegram Group
          </a>
        </div>
      </main>
    </div>
  );
}
