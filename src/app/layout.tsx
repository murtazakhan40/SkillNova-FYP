import type { Metadata } from "next";
import { Inter, Outfit, Plus_Jakarta_Sans, Great_Vibes, Cinzel, Noto_Nastaliq_Urdu } from "next/font/google";
import "./globals.css";
import { PreferencesProvider } from "@/components/providers/PreferencesProvider";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700", "800", "900"],
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700", "800"],
});

const greatVibes = Great_Vibes({
  variable: "--font-cert-script",
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
});

const cinzel = Cinzel({
  variable: "--font-cert-serif",
  subsets: ["latin"],
  weight: ["600", "700", "800", "900"],
  display: "swap",
});

const notoUrdu = Noto_Nastaliq_Urdu({
  variable: "--font-urdu",
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://skillnovaacademy.com";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: "SkillNova Academy | Web-Based Learning Management Platform",
    template: "%s | SkillNova Academy",
  },
  description:
    "A full-stack, state-of-the-art Web-based Learning Management Platform engineered for modern computer science education. Lead Instructor: Murtaza Wazir. BS CS Final Year Project.",
  keywords: [
    "SkillNova Academy",
    "SkillNova",
    "Learning Management System",
    "LMS",
    "Computer Science Courses",
    "Web Development",
    "Full-Stack Next.js",
    "Murtaza Wazir",
    "Pakistan",
  ],
  authors: [
    {
      name: "Murtaza Wazir",
      url: `${appUrl}/about`,
    },
  ],
  creator: "Murtaza Wazir",
  publisher: "SkillNova Academy",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: appUrl,
    siteName: "SkillNova Academy",
    title: "SkillNova Academy | Web-Based Learning Management Platform",
    description:
      "A full-stack, state-of-the-art Web-based Learning Management Platform engineered for modern computer science education.",
    images: [
      {
        url: "/murtaza-wazir.jpg",
        width: 800,
        height: 800,
        alt: "SkillNova Academy - Murtaza Wazir",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "SkillNova Academy | Web-Based Learning Management Platform",
    description:
      "A full-stack, state-of-the-art Web-based Learning Management Platform engineered for modern computer science education.",
    images: ["/murtaza-wazir.jpg"],
  },
  alternates: {
    canonical: appUrl,
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      dir="ltr"
      suppressHydrationWarning
      className={`${inter.variable} ${outfit.variable} ${plusJakarta.variable} ${greatVibes.variable} ${cinzel.variable} ${notoUrdu.variable} h-full antialiased font-sans`}
    >
      <head suppressHydrationWarning>
        <script
          suppressHydrationWarning
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var t = localStorage.getItem('sn_theme');
                  if (t === 'dark') {
                    document.documentElement.dataset.theme = 'dark';
                    document.documentElement.classList.add('dark');
                  }
                  var l = localStorage.getItem('sn_lang');
                  if (l === 'ur') {
                    document.documentElement.lang = 'ur';
                    document.documentElement.dir = 'rtl';
                  }

                  // Filter out hydration noise triggered by third-party browser extensions (e.g., bis_use / bis_skin_checked)
                  var origError = console.error;
                  console.error = function() {
                    var args = Array.prototype.slice.call(arguments);
                    var msg = args
                      .map(function(a) {
                        try {
                          return typeof a === 'object' ? JSON.stringify(a) : String(a);
                        } catch (e) {
                          return String(a);
                        }
                      })
                      .join(' ');

                    if (
                      msg.includes('bis_skin_checked') ||
                      msg.includes('bis_register') ||
                      msg.includes('bis_use') ||
                      msg.includes('__processed_')
                    ) {
                      return;
                    }
                    return origError.apply(console, args);
                  };

                  // MutationObserver to strip extension attributes before hydration settles
                  var cleanNode = function(node) {
                    if (node && node.nodeType === 1) {
                      if (node.hasAttribute('bis_skin_checked')) node.removeAttribute('bis_skin_checked');
                      if (node.hasAttribute('bis_register')) node.removeAttribute('bis_register');
                    }
                  };

                  var observer = new MutationObserver(function(mutations) {
                    for (var i = 0; i < mutations.length; i++) {
                      var m = mutations[i];
                      if (m.type === 'attributes') {
                        if (
                          m.attributeName === 'bis_skin_checked' ||
                          m.attributeName === 'bis_register' ||
                          (m.attributeName && m.attributeName.indexOf('__processed_') === 0)
                        ) {
                          m.target.removeAttribute(m.attributeName);
                        }
                      } else if (m.type === 'childList') {
                        for (var j = 0; j < m.addedNodes.length; j++) {
                          var n = m.addedNodes[j];
                          cleanNode(n);
                          if (n.querySelectorAll) {
                            var sub = n.querySelectorAll('[bis_skin_checked], [bis_register]');
                            for (var k = 0; k < sub.length; k++) {
                              cleanNode(sub[k]);
                            }
                          }
                        }
                      }
                    }
                  });

                  if (document.documentElement) {
                    observer.observe(document.documentElement, {
                      attributes: true,
                      subtree: true,
                      childList: true,
                      attributeFilter: ['bis_skin_checked', 'bis_register']
                    });
                  }
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body 
        suppressHydrationWarning
        className="min-h-full flex flex-col bg-[#F8FAFC] text-[#0F172A]"
      >
        <PreferencesProvider>
          {children}
        </PreferencesProvider>
      </body>
    </html>
  );
}
