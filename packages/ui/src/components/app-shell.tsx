import { useState, type ReactNode } from 'react';
import {
  AppBar,
  Avatar,
  BottomNavigation,
  BottomNavigationAction,
  Box,
  Button,
  Divider,
  Link as MuiLink,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Paper,
  Toolbar,
  Typography,
} from '@mui/material';
import LogoutIcon from '@mui/icons-material/Logout';
import { Link, useLocation } from 'react-router';
import { Brand } from './brand';
import { Notifications } from './notifications';

export type NavItem = {
  label: string;
  to: string;
  icon: ReactNode;
  /** Other places that belong to this entry */
  also?: string[];
};

type Props = {
  /** At most five: they all fit on a phone, and nobody has to search */
  nav: NavItem[];
  user: { firstName: string; lastName: string; user: { email: string } };
  onLogout: () => void;
  children: ReactNode;
};

const SIDEBAR = 240;

/** The frame around every signed-in page, the same in all three apps */
export function AppShell({ nav, user, onLogout, children }: Props) {
  const { pathname } = useLocation();
  const [menu, setMenu] = useState<HTMLElement | null>(null);

  // The longest match: /dashboard is a prefix of everything else
  const current = nav
    .flatMap((i) => [i.to, ...(i.also ?? [])].map((at) => ({ at, to: i.to })))
    .filter(({ at }) => pathname === at || pathname.startsWith(`${at}/`))
    .sort((a, b) => b.at.length - a.at.length)[0]?.to;

  return (
    <Box sx={{ minHeight: '100dvh', bgcolor: 'background.default' }}>
      <MuiLink
        href="#main"
        sx={{
          position: 'fixed',
          top: -100,
          left: 8,
          zIndex: 'tooltip',
          bgcolor: 'background.paper',
          p: 2,
          '&:focus': { top: 8 },
        }}
      >
        Skip to the page
      </MuiLink>

      <AppBar
        position="sticky"
        color="inherit"
        elevation={0}
        sx={{
          bgcolor: 'background.paper',
          backgroundImage: 'none',
          borderBottom: 1,
          borderColor: 'divider',
        }}
      >
        <Toolbar sx={{ gap: 1, minHeight: 64 }}>
          <MuiLink
            component={Link}
            to="/dashboard"
            underline="none"
            aria-label="Smart Landlord, home"
          >
            <Brand />
          </MuiLink>
          <Box sx={{ flexGrow: 1 }} />
          <Notifications />
          <Button
            color="inherit"
            onClick={(e) => setMenu(e.currentTarget)}
            aria-haspopup="menu"
            aria-label={`Your account, ${user.firstName} ${user.lastName}`}
            sx={{ minWidth: 44, px: 1, gap: 1 }}
          >
            <Avatar
              sx={{
                width: 32,
                height: 32,
                fontSize: '0.875rem',
                fontWeight: 600,
                bgcolor: 'primary.main',
                color: 'primary.contrastText',
              }}
            >
              {user.firstName.charAt(0)}
              {user.lastName.charAt(0)}
            </Avatar>
            <Box
              component="span"
              sx={{ display: { xs: 'none', sm: 'inline' } }}
            >
              {user.firstName}
            </Box>
          </Button>
          <Menu
            anchorEl={menu}
            open={Boolean(menu)}
            onClose={() => setMenu(null)}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            transformOrigin={{ vertical: 'top', horizontal: 'right' }}
          >
            <Box component="li" sx={{ px: 2, py: 1 }}>
              <Typography sx={{ fontWeight: 600 }}>
                {user.firstName} {user.lastName}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {user.user.email}
              </Typography>
            </Box>
            <Divider component="li" sx={{ my: 0.5 }} />
            <MenuItem
              sx={{ minHeight: 44 }}
              onClick={() => {
                setMenu(null);
                onLogout();
              }}
            >
              <LogoutIcon fontSize="small" sx={{ mr: 1.5 }} /> Log out
            </MenuItem>
          </Menu>
        </Toolbar>
      </AppBar>

      <Box
        component="nav"
        aria-label="Main"
        sx={{
          display: { xs: 'none', md: 'block' },
          position: 'fixed',
          top: 65,
          bottom: 0,
          width: SIDEBAR,
          bgcolor: 'background.paper',
          borderRight: 1,
          borderColor: 'divider',
          p: 1.5,
        }}
      >
        <List disablePadding>
          {nav.map((item) => (
            <li key={item.to}>
              <ListItemButton
                component={Link}
                to={item.to}
                selected={item.to === current}
                aria-current={item.to === current ? 'page' : undefined}
                sx={{
                  minHeight: 48,
                  borderRadius: 1,
                  mb: 0.5,
                  '&.Mui-selected': {
                    color: 'primary.main',
                    '& .MuiListItemIcon-root': { color: 'primary.main' },
                    '& .MuiTypography-root': { fontWeight: 700 },
                  },
                }}
              >
                <ListItemIcon sx={{ minWidth: 40 }}>{item.icon}</ListItemIcon>
                <ListItemText primary={item.label} />
              </ListItemButton>
            </li>
          ))}
        </List>
      </Box>

      <Box
        component="main"
        id="main"
        tabIndex={-1}
        sx={{
          ml: { md: `${SIDEBAR}px` },
          px: { xs: 2, sm: 3, lg: 5 },
          pt: { xs: 2, sm: 4 },
          // Room for the bottom bar on phones
          pb: { xs: 12, md: 6 },
          '&:focus-visible': { outline: 'none' },
        }}
      >
        <Box sx={{ maxWidth: 1120, mx: 'auto' }}>{children}</Box>
      </Box>

      {nav.length > 1 && (
        <Paper
          component="nav"
          aria-label="Main"
          square
          sx={{
            display: { xs: 'block', md: 'none' },
            position: 'fixed',
            left: 0,
            right: 0,
            bottom: 0,
            zIndex: 'appBar',
            borderTop: 1,
            borderColor: 'divider',
            pb: 'env(safe-area-inset-bottom)',
          }}
        >
          <BottomNavigation
            showLabels
            value={current ?? false}
            sx={{ height: 64, bgcolor: 'transparent' }}
          >
            {nav.map((item) => (
              <BottomNavigationAction
                key={item.to}
                component={Link}
                to={item.to}
                value={item.to}
                label={item.label}
                icon={item.icon}
                aria-current={item.to === current ? 'page' : undefined}
                sx={{
                  minWidth: 0,
                  px: 0.5,
                  '& .MuiBottomNavigationAction-label': {
                    fontSize: '0.75rem',
                    '&.Mui-selected': { fontSize: '0.75rem', fontWeight: 700 },
                  },
                }}
              />
            ))}
          </BottomNavigation>
        </Paper>
      )}
    </Box>
  );
}
