/* ===== CONFIGURACAO DO CONTATO ==============================
   WHATSAPP ...... só números, com DDI+DDD. Ex.: '5521999999999'.
                   Vazio = esconde o WhatsApp da página.
   FORM_ENDPOINT . para onde o formulário envia (POST, resposta JSON).
                   Padrão: o painel do WordPress (menu "Mensagens"),
                   criado pelo código wordpress/mensagens-contato.php.
                   Vazio = abre o app de e-mail do visitante já preenchido.
   ============================================================ */
window.CC_CONTACT = {
  EMAIL: 'hello@cacaucosmo.com',
  WHATSAPP: '',
  FORM_ENDPOINT: '/wp-json/cacau/v1/contato'
};

window.CC_DICT = {
  't-ct-kicker':      'Contact',
  't-ct-h1':          'Let’s <span class="em">talk.</span>',
  't-ct-sub':         'Orders, gifts, partnerships, press or just a good conversation about cacao. We reply calmly &mdash; and always.',
  't-ct-ch-label':    'Channels',
  't-ct-ch-h2':       'Where to find us.',
  't-ct-ch-intro':    'Choose whichever path feels most comfortable.',
  't-ct-place-label': 'Studio',
  't-ct-note':        '&ldquo;We reply within 2 business days.&rdquo;',
  't-ct-form-label':  'Message',
  't-ct-form-h2':     'Write to us.',
  't-ct-f-nome':      'Name',
  't-ct-ph-nome':     'Your name',
  't-ct-opt':         '(optional)',
  't-ct-f-cidade':    'City',
  't-ct-f-assunto':   'Subject',
  't-ct-a1':          'Order',
  't-ct-a2':          'Corporate gifts',
  't-ct-a3':          'Wholesale &amp; partnerships',
  't-ct-a4':          'Press',
  't-ct-a5':          'Other',
  't-ct-f-msg':       'Message',
  't-ct-ph-msg':      'Tell us a little...',
  't-ct-consent':     'I agree to the <a href="/politica-de-privacidade/">Privacy Policy</a> and allow Cacau Cosmo to contact me.',
  't-ct-send':        'Send message',
  't-ct-send-wa':     'Send via WhatsApp',
  't-ct-faq-h2':      'Frequently asked questions',
  't-ct-faq-intro':   'Still have a question? <a href="#fale">Talk to us</a>.',
  't-ct-q1':          'Which bar is right for me?',
  't-ct-r1':          'If you like a smooth, creamy chocolate, start with Saturn 47%, made with oats. If you prefer semi-dark, choose Sun 70%. If you want to taste cacao at its most intense, go for Moon 100%.',
  't-ct-q2':          'What is the Circle and how do I join?',
  't-ct-r2':          'The Circle is where we share our letters, news about upcoming batches and invitations from Cacau Cosmo. To sign up, go to <a href="/#circulo">Join the Circle</a>.',
  't-ct-q3':          'Where does Cacau Cosmo’s cacao come from?',
  't-ct-r3':          'Our cacao comes from Blue Forest Cacau, in Floresta Azul, southern Bahia. There, the beans are roasted and prepared into nibs, small pieces of cacao. We use those nibs to make our chocolate in small batches, in Rio de Janeiro.',
  't-ct-q4':          'Where can I find the ingredients and allergen information?',
  't-ct-r4':          'You’ll find it on each chocolate’s page and on the packaging.',
  't-ct-q5':          'How do I check shipping and delivery time?',
  't-ct-r5':          'Enter your postcode in the cart to see the delivery options, shipping cost and delivery time for your address.',
  't-ct-q6':          'How should I store my chocolate? Can I use a wine fridge?',
  't-ct-r6':          'Keep it somewhere cool, dry and away from light, ideally between 16&nbsp;°C and 20&nbsp;°C. A wine fridge set in that range works well. Keep the chocolate in its original packaging, well closed and away from strong smells.',
  't-ct-q7':          'Do you make corporate gifts and custom kits?',
  't-ct-r7':          'Yes. Choose <a href="#fale" data-assunto="Presentes corporativos">Corporate gifts</a> in the form and tell us the occasion, how many kits you need and when you’d like to receive them.',
  't-ct-q8':          'How can I stock Cacau Cosmo in my shop?',
  't-ct-r8':          'Choose <a href="#fale" data-assunto="Revenda e parcerias">Wholesale &amp; partnerships</a> in the form. Tell us a little about your shop, where it is and which chocolates you’d like to offer.',
  't-ct-ig-h2':       'Follow the next batch.',
  't-ct-ig-cta':      'Follow on Instagram'
};
