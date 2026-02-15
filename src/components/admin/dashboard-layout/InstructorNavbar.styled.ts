import Link from 'next/link';
import { styled } from 'styled-components';

export const InstructorNavbarCon = styled.div`
  display: flex;
  padding: 12px;
  gap: 12px;
`;

export const Navbar = styled.div<{ $isCollapsed: boolean }>`
  background: #fff;
  color: white;
  display: flex;
  flex-direction: column;
  transition: width 0.3s ease;
  height: calc(100vh - 24px);
  z-index: 1000;
  width: ${(props) => (props.$isCollapsed ? '100px' : '270px')};
  position: sticky;
  top: 12px;
  border-radius: 16px;
  border: 1px solid var(--colors-border-border-tertiary, #f5f5f5);
`;

export const NavbarHeader = styled.div`
  padding: 12px 8px;
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

export const Logo = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  font-weight: bold;
  font-size: 18px;
`;

export const LogoImage = styled.img`
  height: 50px;
`;

export const CollapseButton = styled.button`
  background: none;
  border: none;
  color: white;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  transition: background 0.2s ease;
  img.open-nav {
    transform: rotate(180deg);
  }
`;

export const Nav = styled.nav`
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px 8px;
`;

export const NavItem = styled(Link)<{ $isActive: boolean; $isCollapsed: boolean }>`
  display: flex;
  align-items: center;
  justify-content: ${(props) => (props.$isCollapsed ? 'center' : 'flex-start')};
  gap: 8px;
  padding: 12px 20px;
  color: ${(props) => (props.$isActive ? 'white' : '#0d0d0d')};
  text-decoration: none;
  transition: all 0.2s ease;
  background: ${(props) => (props.$isActive ? '#FF7F24' : 'transparent')};
  font-family: Montserrat;
  font-weight: ${(props) => (props.$isActive ? '600' : '400')};
  font-style: SemiBold;
  font-size: 16px;
  line-height: 150%;

  &:hover {
    opacity: 0.6;
  }
  border-radius: 12px;
  padding: 12px;
  img {
    filter: ${(props) => (props.$isActive ? 'invert(1) ' : 'invert(0)')};
  }
`;

export const NavIcon = styled.span`
  font-size: 18px;
  min-width: 24px;
  text-align: center;
`;

export const NavText = styled.span<{ $isCollapsed: boolean }>`
  display: ${(props) => (props.$isCollapsed ? 'none' : 'block')};
`;

export const NavbarFooter = styled.div`
  padding: 8px;
`;

export const UserProfile = styled.a`
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-width: 1px;
  gap: 17px;
  opacity: 1;
  border-radius: 6px;
  padding: 8px;
  background: var(--colors-background-bg-secondary, #fcfcfc);
  border: 1px solid var(--colors-border-border-tertiary, #f5f5f5);
`;

export const UserProfileLeft = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

export const UserAvatar = styled.div`
  width: 48px;
  height: 48px;
  opacity: 1;
  border-radius: 4px;
`;

export const UserAvatarImage = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
`;

export const UserInfo = styled.div<{ $isCollapsed: boolean }>`
  display: flex;
  flex-direction: column;
  display: ${(props) => (props.$isCollapsed ? 'none' : 'flex')};
`;

export const UserName = styled.span`
  font-family: Montserrat, sans-serif;
  font-weight: 500;
  font-style: Medium;
  font-size: 16px;
  line-height: 24px;
  color: #0d0d0d;
`;

export const UserRole = styled.span`
  font-family: Montserrat, sans-serif;
  font-weight: 400;
  font-style: Regular;
  font-size: 14px;
  line-height: 20px;
  color: #999999;
`;

export const UserSettings = styled.div``;

export const InstructorFooter = styled.footer`
  font-family: Montserrat;
  font-weight: 500;
  font-style: Medium;
  font-size: 14px;
  line-height: 125%;
  text-align: center;
  color: #6e7485;
  height: 60px;
  border-top-left-radius: 12px;
  border-top-right-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #ffffff;
  border: 1px solid var(--colors-border-border-tertiary, #f5f5f5);
`;
