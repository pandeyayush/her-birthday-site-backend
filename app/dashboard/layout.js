export const metadata = {
  title: 'Madam Ji Analytics - Admin Dashboard',
  description: 'Track user interaction data, visits, and timelines.',
};

export default function DashboardLayout({ children }) {
  return (
    <div className="min-h-screen bg-[#09070f] text-[#f3f4f6] font-sans antialiased selection:bg-[#ff6b9d] selection:text-white">
      {children}
    </div>
  );
}
