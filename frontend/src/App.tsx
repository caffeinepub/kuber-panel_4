import { RouterProvider, createRouter, createRoute, createRootRoute, Outlet, redirect } from '@tanstack/react-router';
import SplashScreen from './pages/SplashScreen';
import LoginPage from './pages/LoginPage';
import RegistrationPage from './pages/RegistrationPage';
import UserDashboard from './pages/UserDashboard';
import AdminDashboard from './pages/AdminDashboard';
import AddBankAccountPage from './pages/AddBankAccountPage';
import FundInvestmentPage from './pages/FundInvestmentPage';
import MyCommissionPage from './pages/MyCommissionPage';
import LiveFundActivityPage from './pages/LiveFundActivityPage';
import WithdrawalPage from './pages/WithdrawalPage';
import ActivationPage from './pages/ActivationPage';
import ContactSupportPage from './pages/ContactSupportPage';
import WithdrawalHistoryPage from './pages/WithdrawalHistoryPage';
import { getAuthSession, isAdminSession } from './lib/auth';

const rootRoute = createRootRoute({
  component: () => <Outlet />,
});

const splashRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: SplashScreen,
});

const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/login',
  component: LoginPage,
});

const registerRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/register',
  component: RegistrationPage,
});

const dashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/dashboard',
  beforeLoad: () => {
    const session = getAuthSession();
    if (!session) throw redirect({ to: '/login' });
    if (isAdminSession(session)) throw redirect({ to: '/admin-dashboard' });
  },
  component: UserDashboard,
});

const adminDashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/admin-dashboard',
  beforeLoad: () => {
    const session = getAuthSession();
    if (!session) throw redirect({ to: '/login' });
    if (!isAdminSession(session)) throw redirect({ to: '/dashboard' });
  },
  component: AdminDashboard,
});

const addBankAccountRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/add-bank-account',
  beforeLoad: () => {
    const session = getAuthSession();
    if (!session) throw redirect({ to: '/login' });
  },
  component: AddBankAccountPage,
});

const fundGamingRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/fund/gaming',
  beforeLoad: () => {
    const session = getAuthSession();
    if (!session) throw redirect({ to: '/login' });
  },
  component: () => <FundInvestmentPage fundType="Gaming" commissionRate={15} />,
});

const fundStockRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/fund/stock',
  beforeLoad: () => {
    const session = getAuthSession();
    if (!session) throw redirect({ to: '/login' });
  },
  component: () => <FundInvestmentPage fundType="Stock" commissionRate={30} />,
});

const fundPoliticalRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/fund/political',
  beforeLoad: () => {
    const session = getAuthSession();
    if (!session) throw redirect({ to: '/login' });
  },
  component: () => <FundInvestmentPage fundType="Political" commissionRate={30} />,
});

const fundMixedRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/fund/mixed',
  beforeLoad: () => {
    const session = getAuthSession();
    if (!session) throw redirect({ to: '/login' });
  },
  component: () => <FundInvestmentPage fundType="Mixed" commissionRate={25} />,
});

const myCommissionRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/my-commission',
  beforeLoad: () => {
    const session = getAuthSession();
    if (!session) throw redirect({ to: '/login' });
  },
  component: MyCommissionPage,
});

const liveFundActivityRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/live-fund-activity',
  beforeLoad: () => {
    const session = getAuthSession();
    if (!session) throw redirect({ to: '/login' });
  },
  component: LiveFundActivityPage,
});

const withdrawalRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/withdrawal',
  beforeLoad: () => {
    const session = getAuthSession();
    if (!session) throw redirect({ to: '/login' });
  },
  component: WithdrawalPage,
});

const activationRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/activation',
  beforeLoad: () => {
    const session = getAuthSession();
    if (!session) throw redirect({ to: '/login' });
  },
  component: ActivationPage,
});

const contactSupportRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/contact-support',
  beforeLoad: () => {
    const session = getAuthSession();
    if (!session) throw redirect({ to: '/login' });
  },
  component: ContactSupportPage,
});

const withdrawalHistoryRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/withdrawal-history',
  beforeLoad: () => {
    const session = getAuthSession();
    if (!session) throw redirect({ to: '/login' });
  },
  component: WithdrawalHistoryPage,
});

const routeTree = rootRoute.addChildren([
  splashRoute,
  loginRoute,
  registerRoute,
  dashboardRoute,
  adminDashboardRoute,
  addBankAccountRoute,
  fundGamingRoute,
  fundStockRoute,
  fundPoliticalRoute,
  fundMixedRoute,
  myCommissionRoute,
  liveFundActivityRoute,
  withdrawalRoute,
  activationRoute,
  contactSupportRoute,
  withdrawalHistoryRoute,
]);

const router = createRouter({ routeTree });

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}
