import type { Metadata } from 'next';
import '@pix-ui/react/styles.css';
import { GeistSans } from 'geist/font/sans';
import { GeistMono } from 'geist/font/mono';
import { Provider } from '@/components/provider';
import './global.css';

// Google Tag Manager container for pixui.digitalwithdeep.com. This root layout
// wraps every route (docs, blocks and block previews), so each page loads it.
const GTM_ID = 'GTM-K2B4Q2LG';

const gtmLoader = `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${GTM_ID}');
window.gtag=window.gtag||function(){window.dataLayer.push(arguments);};`;

// Every route's link picture and canonical address resolves against the live site, not localhost.
export const metadata: Metadata = {
  metadataBase: new URL('https://pixui.digitalwithdeep.com'),
};

export default function Layout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: gtmLoader }} />
      </head>
      <body className="flex flex-col min-h-screen">
        <noscript>
          <iframe
            src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
            height="0"
            width="0"
            style={{ display: 'none', visibility: 'hidden' }}
            title="Google Tag Manager"
          />
        </noscript>
        <Provider>{children}</Provider>
      </body>
    </html>
  );
}
