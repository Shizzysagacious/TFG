import { NavLink } from 'react-router-dom';
import { House, Users, UserCircle } from '@phosphor-icons/react';

export default function BottomTabBar() {
  return (
    <nav className="tab-bar">
      <div className="tab-bar-inner">
        <NavLink
          to="/"
          end
          className={({ isActive }) => `tab-item ${isActive ? 'active' : ''}`}
          id="tab-home"
        >
          <House size={24} weight="fill" />
          <span className="tab-item-label">Home</span>
        </NavLink>

        <NavLink
          to="/friends"
          className={({ isActive }) => `tab-item ${isActive ? 'active' : ''}`}
          id="tab-friends"
        >
          <Users size={24} weight="fill" />
          <span className="tab-item-label">Friends</span>
        </NavLink>

        <NavLink
          to="/profile"
          className={({ isActive }) => `tab-item ${isActive ? 'active' : ''}`}
          id="tab-profile"
        >
          <UserCircle size={24} weight="fill" />
          <span className="tab-item-label">Profile</span>
        </NavLink>
      </div>
    </nav>
  );
}
