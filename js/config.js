/* ==========================================================================
   SOUMYA ENTERPRISES — Central Company Configuration
   Update contact numbers, email, and links in this single file.
   ========================================================================== */

window.SOUMYA_CONFIG = {
  companyName: 'Soumya Enterprises',
  ownerName: 'Mr. Bhawani Singh',
  ownerShort: 'Bhawani Singh',
  phoneDisplay: '+91 99290 46909',
  phoneNumber: '9929046909',
  whatsappNumber: '919929046909',
  email: 'akshay.ku.shrama.062@gmail.com',
  locationEn: 'Jaipur, Rajasthan, India',
  locationHi: 'जयपुर, राजस्थान, भारत',
  indiamartUrl: 'https://www.indiamart.com/soumiyaenterprises/rebar-coupler.html',
  defaultWhatsappMessageEn:
    'Hello Soumya Enterprises, I am interested in your rebar coupler products. Please share product details and quotation.',
  defaultWhatsappMessageHi:
    'नमस्ते सौम्या एंटरप्राइजेज, मैं आपके रीबार कपलर उत्पादों में रुचि रखता हूँ। कृपया उत्पाद विवरण और कोटेशन साझा करें।',
  boltCouplerWhatsappMessageEn:
    'Hello Soumya Enterprises, I am interested in your Bolt Couplers. Please share available sizes, technical specifications, product details and quotation.',
  boltCouplerWhatsappMessageHi:
    'नमस्ते सौम्या एंटरप्राइजेज, मैं आपके Bolt Couplers में रुचि रखता हूँ। कृपया उपलब्ध साइज़, तकनीकी विवरण, उत्पाद जानकारी और कोटेशन साझा करें।'
};

window.SOUMYA_UTILS = {
  getTelUrl() {
    return 'tel:' + window.SOUMYA_CONFIG.phoneNumber;
  },
  getMailtoUrl() {
    return 'mailto:' + window.SOUMYA_CONFIG.email;
  },
  getWhatsAppUrl(message) {
    const text = message || window.SOUMYA_CONFIG.defaultWhatsappMessageEn;
    return (
      'https://wa.me/' +
      window.SOUMYA_CONFIG.whatsappNumber +
      '?text=' +
      encodeURIComponent(text)
    );
  }
};

