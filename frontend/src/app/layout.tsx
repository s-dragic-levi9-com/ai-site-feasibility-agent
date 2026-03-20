import '@/styles/globals.css'

export const metadata = {
  title: 'AI Site Feasibility Agent',
  description: 'Quick site assessment for commercial solar projects',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
