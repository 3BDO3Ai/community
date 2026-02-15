// Main content wrapper for dashboard
'use client';

import InstructorTopBar from './InstructorTopBar';

const MainContentWrapperCon = {
  minHeight: '100vh',
  flex: 1,
  overflowY: 'auto' as const,
  transition: 'margin-left 0.3s ease',
  display: 'flex',
  flexDirection: 'column' as const,
  gap: '12px',
};

interface MainContentProps {
  isCollapsed: boolean;
  children: React.ReactNode;
}

export default function MainContentWrapper({ isCollapsed: _isCollapsed, children }: MainContentProps) {
  return (
    <div style={MainContentWrapperCon}>
      <InstructorTopBar />
      <main className="flex-1 overflow-auto p-2">{children}</main>
    </div>
  );
}
