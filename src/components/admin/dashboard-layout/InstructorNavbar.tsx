'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useTranslations } from 'next-intl';
import {
  CollapseButton,
  Logo,
  LogoImage,
  Nav,
  Navbar,
  NavbarFooter,
  NavbarHeader,
  NavIcon,
  NavItem,
  NavText,
  UserAvatar,
  UserAvatarImage,
  UserInfo,
  UserName,
  UserProfile,
  UserProfileLeft,
  UserRole,
  UserSettings,
} from './InstructorNavbar.styled';
import { getInstructorProfile } from '@/services/instructor/profile.api';

interface InstructorNavbarProps {
  locale: string;
  children?: React.ReactNode;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

export default function InstructorNavbar({ locale }: InstructorNavbarProps) {
  const pathname = usePathname();
  const t = useTranslations('adminInstructorShell');
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [profile, setProfile] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  
  // Fetch user profile on component mount
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        // Try to get cached data from localStorage first
        const cachedProfile = localStorage.getItem('instructor_profile');
        if (cachedProfile) {
          setProfile(JSON.parse(cachedProfile));
          setIsLoading(false);
        }

        // Fetch fresh data from API
        const apiProfile = await getInstructorProfile();
        setProfile(apiProfile);
        setIsLoading(false);
        
        // Cache the profile data
        localStorage.setItem('instructor_profile', JSON.stringify(apiProfile));
      } catch (err) {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, []);
  
  // Navigation items updated for /admin/instructor routes
  const navItems = [
    {
      name: t('dashboard'),
      href: `/${locale}/admin/instructor`,
      icon: '/images/icons/line-chart-down-01.svg',
    },
    {
      name: t('courses'),
      href: `/${locale}/admin/instructor/courses`,
      icon: '/images/icons/book.svg',
    },
    {
      name: t('reviews'),
      href: `/${locale}/admin/instructor/reviews`,
      icon: '/images/icons/star2.svg',
    },
    {
      name: t('certifications'),
      href: `/${locale}/admin/instructor/certification`,
      icon: '/images/icons/award.svg',
    },
    {
      name: t('finance'),
      href: `/${locale}/admin/instructor/finance`,
      icon: '/images/icons/chart-square.svg',
    },
  ];

  const profileLink = `/${locale}/admin/instructor/profile`;

  const isActive = (href: string) => {
    // Dashboard should only be active on exact match
    if (href === `/${locale}/admin/instructor`) {
      return pathname === href;
    }
    // For other items, check if pathname starts with the href
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <Navbar $isCollapsed={isCollapsed}>
      {/* Logo Section */}
      <NavbarHeader>
        <Logo>
          {!isCollapsed ? (
            <LogoImage src="/images/logo/logo-svg.svg" alt="Delveng" />
          ) : (
            <LogoImage src="/images/logo/icon (1).png" alt="Delveng" />
          )}
        </Logo>
        <CollapseButton onClick={() => setIsCollapsed(!isCollapsed)}>
          <Image
            src="/images/icons/Chevron Right.svg"
            alt="toggle"
            width={20}
            height={20}
            className={!isCollapsed ? 'close-nav' : 'open-nav'}
            style={{ transform: isCollapsed ? 'rotate(0deg)' : 'rotate(180deg)' }}
          />
        </CollapseButton>
      </NavbarHeader>

      {/* Navigation Items */}
      <Nav>
        {navItems.map((item) => (
          <NavItem key={item.href} href={item.href} $isActive={isActive(item.href)} $isCollapsed={isCollapsed}>
            <NavIcon>
              <Image src={item.icon} alt={item.name} width={20} height={20} />
            </NavIcon>
            <NavText $isCollapsed={isCollapsed}>{item.name}</NavText>
          </NavItem>
        ))}
      </Nav>

      {/* Footer with dynamic profile link */}
      <NavbarFooter>
        <Link href={profileLink} style={{ textDecoration: 'none' }}>
          <UserProfile as="div">
            <UserProfileLeft>
              <UserAvatar>
                <UserAvatarImage
                  src={profile?.avatar || '/images/icons/caret-up-down.svg'}
                  alt="User"
                />
              </UserAvatar>
              <UserInfo $isCollapsed={isCollapsed}>
                <UserName>
                  {isLoading ? '...' : (profile?.full_name || profile?.name || 'User')}
                </UserName>
                <UserRole>
                  {!isLoading && profile?.email}
                </UserRole>
              </UserInfo>
            </UserProfileLeft>
            <UserSettings>
              <Image src="/images/icons/caret-up-down.svg" alt="settings" width={20} height={20} />
            </UserSettings>
          </UserProfile>
        </Link>
      </NavbarFooter>
    </Navbar>
  );
}
