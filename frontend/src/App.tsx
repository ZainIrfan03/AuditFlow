import { lazy, Suspense } from 'react';
import { createBrowserRouter, Outlet, RouterProvider } from 'react-router-dom';
import { WorkspacePreviewProvider } from './contexts/WorkspacePreviewContext';
import { ButtonLink } from './components/ui/ButtonLink';
import { BrandLink } from './components/ui/BrandLink';
import { PageLoading } from './components/ui/PageLoading';
import { appointmentDetailsSegment, appointmentsRoute, auditResultRoute, auditsRoute, dashboardRoute, demoJourneyRoute, leadsRoute, notFoundContent, reportDetailsSegment, reportsRoute, sampleReportRoute, settingsRoute } from './constants/routes';
import { manualLeadContent } from './constants/leads';

const LandingPage = lazy(() => import('./features/landing/LandingPage').then((module) => ({ default: module.LandingPage })));
const ContactPage = lazy(() => import('./features/contact/ContactPage').then((module) => ({ default: module.ContactPage })));
const CreateWorkspacePage = lazy(() => import('./features/auth/CreateWorkspacePage').then((module) => ({ default: module.CreateWorkspacePage })));
const SignInPage = lazy(() => import('./features/auth/SignInPage').then((module) => ({ default: module.SignInPage })));
const DashboardPage = lazy(() => import('./features/dashboard/DashboardPage').then((module) => ({ default: module.DashboardPage })));
const DemoJourneyPage = lazy(() => import('./features/demo-journey/DemoJourneyPage').then((module) => ({ default: module.DemoJourneyPage })));
const LeadsPage = lazy(() => import('./features/leads/LeadsPage').then((module) => ({ default: module.LeadsPage })));
const AuditsPage = lazy(() => import('./features/audits/AuditsPage').then((module) => ({ default: module.AuditsPage })));
const AuditResultPage = lazy(() => import('./features/audits/AuditResultPage').then((module) => ({ default: module.AuditResultPage })));
const ReportsPage = lazy(() => import('./features/reports/ReportsPage').then((module) => ({ default: module.ReportsPage })));
const ReportDetails = lazy(() => import('./features/reports/components/ReportDetails').then((module) => ({ default: module.ReportDetails })));
const SampleReportPage = lazy(() => import('./features/reports/SampleReportPage').then((module) => ({ default: module.SampleReportPage })));
const AppointmentsPage = lazy(() => import('./features/appointments/AppointmentsPage').then((module) => ({ default: module.AppointmentsPage })));
const AppointmentDetailsPage = lazy(() => import('./features/appointments/AppointmentDetailsPage').then((module) => ({ default: module.AppointmentDetailsPage })));
const SettingsPage = lazy(() => import('./features/settings/SettingsPage').then((module) => ({ default: module.SettingsPage })));
const AddLeadPage = lazy(() => import('./features/leads/AddLeadPage').then((module) => ({ default: module.AddLeadPage })));
const LeadFormSetupPage = lazy(() => import('./features/lead-form/LeadFormSetupPage').then((module) => ({ default: module.LeadFormSetupPage })));

function NotFoundPage() {
  return <main className="pending-page"><BrandLink /><span className="eyebrow">{notFoundContent.eyebrow}</span><h1>{notFoundContent.title}</h1><p>{notFoundContent.description}</p><ButtonLink href="/">{notFoundContent.backLabel}</ButtonLink></main>;
}

const router = createBrowserRouter([{
  element: <Suspense fallback={<PageLoading />}><Outlet /></Suspense>,
  children: [
    { path: '/', element: <LandingPage /> },
    { path: '/contact', element: <ContactPage /> },
    { path: '/register', element: <CreateWorkspacePage /> },
    { path: '/login', element: <SignInPage /> },
    { path: dashboardRoute, element: <DashboardPage /> },
    { path: demoJourneyRoute, element: <DemoJourneyPage /> },
    { path: leadsRoute, element: <LeadsPage /> },
    { path: auditsRoute, element: <AuditsPage /> },
    { path: auditResultRoute, element: <AuditResultPage /> },
    { path: reportsRoute, element: <ReportsPage />, children: [{ path: reportDetailsSegment, element: <ReportDetails /> }] },
    { path: sampleReportRoute, element: <SampleReportPage /> },
    { path: appointmentsRoute, element: <AppointmentsPage />, children: [{ path: appointmentDetailsSegment, element: <AppointmentDetailsPage /> }] },
    { path: settingsRoute, element: <SettingsPage /> },
    { path: manualLeadContent.route, element: <AddLeadPage /> },
    { path: '/leads/setup', element: <LeadFormSetupPage /> },
    { path: '*', element: <NotFoundPage /> },
  ],
}]);

export function App() {
  return <WorkspacePreviewProvider><RouterProvider router={router} /></WorkspacePreviewProvider>;
}
