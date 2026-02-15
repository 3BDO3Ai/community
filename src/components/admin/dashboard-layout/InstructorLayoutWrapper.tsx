'use client';

import { useState } from 'react';
import InstructorNavbar from './InstructorNavbar';
import MainContentWrapper from './MainContent';
import { InstructorFooter, InstructorNavbarCon } from './InstructorNavbar.styled';

interface InstructorLayoutWrapperProps {
  locale: string;
  children: React.ReactNode;
}

export default function InstructorLayoutWrapper({
  locale,
  children,
}: InstructorLayoutWrapperProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <div style={{ background: '#f2f2f2' }}>
      <InstructorNavbarCon>
        <InstructorNavbar
          locale={locale}
          isCollapsed={isCollapsed}
          onToggleCollapse={() => setIsCollapsed(!isCollapsed)}
        />
        <MainContentWrapper isCollapsed={isCollapsed}>{children}</MainContentWrapper>
      </InstructorNavbarCon>
      <InstructorFooter>© {new Date().getFullYear()} - Delveng. All rights reserved</InstructorFooter>
    </div>
  );
}
