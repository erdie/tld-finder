import "@/app/globals.css"
import { Google_Sans_Flex, Google_Sans_Code } from "next/font/google"
import { ThemeProvider } from "@/components/theme-provider"
import { WebMCPProvider } from "@/components/webmcp-provider"
import type { Metadata, Viewport } from "next"
import { getBaseUrl } from "@/lib/site-config"

const googleSansFlex = Google_Sans_Flex({
    subsets: ["latin"],
    display: "swap",
    variable: "--font-sans",
})

const googleSansCode = Google_Sans_Code({
    subsets: ["latin"],
    display: "swap",
    variable: "--font-mono",
})

const baseUrl = getBaseUrl();

export const viewport: Viewport = {
    themeColor: [
        { media: "(prefers-color-scheme: light)", color: "#f6faf6" },
        { media: "(prefers-color-scheme: dark)", color: "#101511" },
    ],
    width: "device-width",
    initialScale: 1,
    colorScheme: "dark light",
};

export const metadata: Metadata = {
    metadataBase: new URL(baseUrl),
    title: {
        default: "TLD Finder - Search Top-Level Domains, Registry Managers & WHOIS",
        template: "%s | TLD Finder"
    },
    description: "Search and explore 1,500+ IANA top-level domain extensions (.com, .dev, .id), discover registry operators, generate creative domain hacks, and run live WHOIS & RDAP domain lookups.",
    keywords: [
        "TLD finder",
        "top level domain finder",
        "WHOIS lookup",
        "RDAP lookup",
        "IANA root zone",
        "domain hacks",
        "TLD manager search",
        "gTLD finder",
        "ccTLD finder",
        "domain registry search"
    ],
    authors: [{ name: "Erdiawan", url: "https://erdiawan.com" }],
    creator: "Erdiawan",
    publisher: "TLD Finder",
    alternates: {
        canonical: "/",
    },
    robots: {
        index: true,
        follow: true,
        googleBot: {
            index: true,
            follow: true,
            "max-video-preview": -1,
            "max-image-preview": "large",
            "max-snippet": -1,
        },
    },
    openGraph: {
        type: "website",
        locale: "en_US",
        url: baseUrl,
        title: "TLD Finder - Search Top-Level Domains, Registry Managers & WHOIS",
        description: "Explore 1,500+ IANA top-level domains, discover registry managers, generate domain hacks, and run live WHOIS/RDAP lookups.",
        siteName: "TLD Finder",
        images: [
            {
                url: `${baseUrl}/og-image.png`,
                width: 1200,
                height: 630,
                alt: "TLD Finder - Top-Level Domain Registry Explorer & WHOIS Lookup",
            },
        ],
    },
    twitter: {
        card: "summary_large_image",
        title: "TLD Finder - Search Top-Level Domains & WHOIS",
        description: "Discover registry operators, generate domain hacks, and run live WHOIS/RDAP lookups.",
        images: [`${baseUrl}/og-image.png`],
    },
}

const jsonLd = [
    {
        "@context": "https://schema.org",
        "@type": "WebSite",
        "name": "TLD Finder",
        "url": baseUrl,
        "potentialAction": {
            "@type": "SearchAction",
            "target": `${baseUrl}/?q={search_term_string}`,
            "query-input": "required name=search_term_string"
        }
    },
    {
        "@context": "https://schema.org",
        "@type": "WebApplication",
        "name": "TLD Finder",
        "applicationCategory": "UtilitiesApplication",
        "operatingSystem": "All",
        "description": "Interactive search engine for 1,500+ IANA top-level domains, TLD registry managers, WHOIS/RDAP records, and domain hacks."
    },
    {
        "@context": "https://schema.org",
        "@type": "DataCatalog",
        "name": "IANA Root Zone Database",
        "description": "Comprehensive delegation records, registry operators, and contact details for all active top-level domains.",
        "url": "https://www.iana.org/domains/root/db"
    }
]

export default function RootLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <html
            lang="en"
            className={`dark ${googleSansFlex.variable} ${googleSansCode.variable}`}
            suppressHydrationWarning
        >
            <head>
                {/* LLM & Agentic Discovery links */}
                <link rel="alternate" type="text/markdown" href="/llms.txt" title="LLM Content" />
                <link rel="alternate" type="text/markdown" href="/llms-full.txt" title="Full LLM Content" />

                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
                />
            </head>
            <body className="font-sans antialiased" suppressHydrationWarning>
                <ThemeProvider
                    attribute="class"
                    defaultTheme="dark"
                    enableSystem={false}
                    disableTransitionOnChange
                >
                    <WebMCPProvider />
                    {children}
                </ThemeProvider>
            </body>
        </html>
    )
}

