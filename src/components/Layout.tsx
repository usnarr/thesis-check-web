import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Button, Sidebar } from 'thesis-check-design-system';
import { useTheme } from '../lib/useTheme';

export function Layout() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { theme, toggle } = useTheme();

  return (
    <div className="app">
      <Sidebar
        groups={[
          {
            items: [
              { label: 'Runs', icon: 'list', href: '/runs', current: pathname.startsWith('/runs') },
              { label: 'Evals', icon: 'chart', href: '/evals', current: pathname.startsWith('/evals') },
            ],
          },
        ]}
        onNavigate={(href, event) => {
          event.preventDefault();
          navigate(href);
        }}
        footer={
          <Button variant="quiet" size="sm" onClick={toggle}>
            {theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          </Button>
        }
      />
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}
