import { NavLink } from 'react-router-dom';

export default function AdminTabsLayout({ title, tabs, children }) {
  return (
    <div className="space-y-4 bg-white text-black">
      <h1 className="text-lg font-semibold text-black">{title}</h1>

      <nav className="flex gap-5 border-b border-slate-200 overflow-x-auto">
        {tabs.map((tab) => (
          <NavLink
            key={tab.path}
            to={tab.path}
            className={({ isActive }) =>
              `pb-2.5 text-sm border-b-2 transition whitespace-nowrap ${
                isActive
                  ? 'border-blue-600 text-blue-600 font-medium'
                  : 'border-transparent text-slate-600 hover:text-black'
              }`
            }
          >
            {tab.label}
          </NavLink>
        ))}
      </nav>

      <div>{children}</div>
    </div>
  );
}
