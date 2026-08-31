import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, Dropdown, Space, Drawer } from 'antd';
import { MenuOutlined, CloseOutlined } from '@ant-design/icons';
import { useAuth } from '../../contexts/AuthContext';
import { 
  HomeOutlined, 
  HeartOutlined, 
  CalendarOutlined, 
  FileImageOutlined, 
  BookOutlined, 
  InfoCircleOutlined, 
  UserOutlined, 
  LogoutOutlined,
  PlusOutlined,
  MessageOutlined,
  SettingOutlined,
  DownOutlined
} from '@ant-design/icons';

const Navbar = () => {
  const navigate = useNavigate();
  const { user, logout, isAdmin } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    window.location.reload();
  };

  const publicMenuItems = [
    { label: <Link to="/">首页</Link>, icon: <HomeOutlined /> },
    { label: <Link to="/adopt">领养中心</Link>, icon: <HeartOutlined /> },
    { label: <Link to="/events">活动中心</Link>, icon: <CalendarOutlined /> },
    { label: <Link to="/media">照片视频</Link>, icon: <FileImageOutlined /> },
    { label: <Link to="/care-guides">饲养指南</Link>, icon: <BookOutlined /> },
    { label: <Link to="/about">关于我们</Link>, icon: <InfoCircleOutlined /> },
  ];

  const adminMenuItems = [
    { label: <Link to="/admin/finance">财务管理</Link> },
    { label: <Link to="/admin/events">活动管理</Link> },
    { label: <Link to="/admin/recycle">回收站</Link> },
    { label: <Link to="/admin/guides">指南管理</Link> },
  ];

  const loggedInMenuItems = [
    ...publicMenuItems,
    { label: <Link to="/suggestions">建议区</Link>, icon: <MessageOutlined /> },
  ];

  const userDropdownItems = [
    { key: 'profile', label: '个人中心', icon: <UserOutlined /> },
    { type: 'divider' },
    { key: 'logout', label: '退出登录', icon: <LogoutOutlined />, danger: true },
  ];

  const currentMenuItems = user ? loggedInMenuItems : publicMenuItems;

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 no-underline text-xl font-bold text-orange-500">
            <span className="text-2xl">🐾</span>
            <span className="hidden sm:inline">爱心救助站</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-1">
            {currentMenuItems.map((item, idx) => (
              <Link
                key={idx}
                to={item.label?.props?.to || '#'}
                className="px-3 py-2 text-gray-600 hover:text-orange-500 transition-colors rounded-lg hover:bg-orange-50 flex items-center gap-1.5"
                onClick={() => setMobileMenuOpen(false)}
              >
                {item.icon}
                <span>{item.label?.props?.children}</span>
              </Link>
            ))}
          </div>

          {/* Mobile Menu Toggle */}
          <Button
            type="text"
            className="lg:hidden"
            icon={mobileMenuOpen ? <CloseOutlined /> : <MenuOutlined />}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          />

          {/* Actions */}
          <div className="flex items-center gap-3">
            {user ? (
              <>
                {/* Publish Dropdown */}
                <Dropdown
                  menu={{
                    items: [
                      { label: <Link to="/create-post">发布救助</Link>, icon: <PlusOutlined /> },
                      { label: '发布领养', icon: <HeartOutlined /> },
                      { label: '发布义卖', icon: <HeartOutlined /> },
                    ]
                  }}
                >
                  <Button type="primary" className="bg-orange-500 border-orange-500">
                    <PlusOutlined /> 发布
                    <DownOutlined />
                  </Button>
                </Dropdown>

                {/* Admin Menu */}
                {isAdmin && (
                  <Dropdown menu={{ items: adminMenuItems }}>
                    <Button icon={<SettingOutlined />} className="bg-green-500 text-white border-green-500">
                      管理后台
                    </Button>
                  </Dropdown>
                )}

                {/* User Dropdown */}
                <Dropdown
                  menu={{
                    items: userDropdownItems,
                    onClick: ({ key }) => {
                      if (key === 'logout') handleLogout();
                    }
                  }}
                >
                  <Button type="text" className="flex items-center gap-2">
                    <UserOutlined />
                    <span className="hidden sm:inline">{user.username}</span>
                  </Button>
                </Dropdown>
              </>
            ) : (
              <Space>
                <Button onClick={() => navigate('/login')}>登录</Button>
                <Button
                  type="primary"
                  onClick={() => navigate('/register')}
                  className="bg-orange-500 border-orange-500"
                >
                  注册
                </Button>
              </Space>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      <Drawer
        title="导航菜单"
        placement="left"
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        className="lg:hidden"
        width={280}
      >
        <div className="flex flex-col gap-2">
          {currentMenuItems.map((item, idx) => (
            <Link
              key={idx}
              to={item.label?.props?.to || '#'}
              className="px-4 py-3 text-gray-600 hover:text-orange-500 transition-colors rounded-lg hover:bg-orange-50 flex items-center gap-3"
              onClick={() => setMobileMenuOpen(false)}
            >
              {item.icon}
              <span>{item.label?.props?.children}</span>
            </Link>
          ))}
        </div>
      </Drawer>
    </nav>
  );
};

export default Navbar;
