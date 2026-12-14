import './globals.css';

export const metadata = {
  title: 'Vendas das Lojas',
  description: 'Registro de vendas das lojas',
  robots: { index: false, follow: false },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#1f4d3a',
};

export default function RootLayout({ children }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
