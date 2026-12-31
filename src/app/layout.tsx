import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
    title: 'Jokenpô Roguelike: A Torre dos Bosses',
    description:
        'Suba a Torre dos Bosses em um Jokenpô Roguelike tático com peças limitadas, cartas mágicas, relíquias e progresso salvo na nuvem.'
};

export default function RootLayout({
    children
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="pt-BR" className="dark">
            <head>
                <link rel="preconnect" href="https://fonts.googleapis.com" />
                <link
                    rel="preconnect"
                    href="https://fonts.gstatic.com"
                    crossOrigin="anonymous"
                />
                <link
                    rel="stylesheet"
                    href="https://fonts.googleapis.com/css2?family=Cinzel:wght@700;900&family=Inter:wght@400;500;600;700;800&display=swap"
                />
            </head>
            <body className="min-h-[100dvh] flex flex-col items-center justify-center p-2 sm:p-4 select-none">
                {children}
            </body>
        </html>
    );
}
