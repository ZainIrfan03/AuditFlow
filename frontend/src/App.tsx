import { lazy, Suspense } from 'react';
import { createBrowserRouter, Outlet, RouterProvider } from 'react-router-dom';
import { SampleOnlyRoute } from './components/layout/SampleOnlyRoute';
import { WorkspaceGate } from './components/layout/WorkspaceGate';
import { workspaceReportsContent } from './constants/workspace-reports';
import { appointmentContent } from './constants/appointments';
import { DemoWorkspaceProvider } from './contexts/DemoWorkspaceProvider';
import { ButtonLink } from './components/ui/ButtonLink';
import { BrandLink } from './components/ui/BrandLink';
import { PageLoading } from './components/ui/PageLoading';
import { appointmentDetailsSegment, appointmentsRoute, auditResultRoute, auditsRoute, confirmRegistrationRoute, dashboardRoute, demoJourneyRoute, leadsRoute, notFoundContent, publicFormRoute, registerRoute, reportDetailsSegment, reportsRoute, resetPasswordRoute, sampleReportRoute, settingsRoute, signInRoute } from './constants/routes';
import { useDocumentTitle } from './hooks/useDocumentTitle';
import { manualLeadContent } from './constants/leads';

const LandingPage = lazy(() => import('./features/landing/LandingPage').then((module) => ({ default: module.LandingPage })));
const ContactPage = lazy(() => import('./features/contact/ContactPage').then((module) => ({ default: module.ContactPage })));
const CreateWorkspacePage = lazy(() => import('./features/auth/CreateWorkspacePage').then((module) => ({ default: module.CreateWorkspacePage })));
const SignInPage = lazy(() => import('./features/auth/SignInPage').then((module) => ({ default: module.SignInPage })));
const ConfirmRegistrationPage = lazy(() => import('./features/auth/ConfirmRegistrationPage').then((module) => ({ default: module.ConfirmRegistrationPage })));
const ResetPasswordPage = lazy(() => import('./features/auth/ResetPasswordPage').then((module) => ({ default: module.ResetPasswordPage })));
const PublicFormPage = lazy(() => import('./features/public-form/PublicFormPage').then((module) => ({ default: module.PublicFormPage })));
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
  useDocumentTitle(notFoundContent.title);
  return <main className="pending-page"><BrandLink /><span className="eyebrow">{notFoundContent.eyebrow}</span><h1>{notFoundContent.title}</h1><p>{notFoundContent.description}</p><ButtonLink href="/">{notFoundContent.backLabel}</ButtonLink></main>;
}

const router = createBrowserRouter([{
  element: <Suspense fallback={<PageLoading />}><Outlet /></Suspense>,
  children: [
    { path: '/', element: <LandingPage /> },
    { path: '/contact', element: <ContactPage /> },
    { path: registerRoute, element: <CreateWorkspacePage /> },
    { path: confirmRegistrationRoute, element: <ConfirmRegistrationPage /> },
    { path: signInRoute, element: <SignInPage /> },
    { path: resetPasswordRoute, element: <ResetPasswordPage /> },
    { path: publicFormRoute, element: <PublicFormPage /> },
    { path: sampleReportRoute, element: <SampleReportPage /> },
    { element: <WorkspaceGate />, children: [
      { path: dashboardRoute, element: <DashboardPage /> },
      { path: demoJourneyRoute, element: <DemoJourneyPage /> },
      { path: leadsRoute, element: <LeadsPage /> },
      { path: manualLeadContent.route, element: <AddLeadPage /> },
      { path: '/leads/setup', element: <LeadFormSetupPage /> },
      { path: settingsRoute, element: <SettingsPage /> },
      { path: auditsRoute, element: <AuditsPage /> },
      { path: auditResultRoute, element: <AuditResultPage /> },
      { element: <SampleOnlyRoute title={workspaceReportsContent.title} path={reportsRoute} />, children: [
        { path: reportsRoute, element: <ReportsPage />, children: [{ path: reportDetailsSegment, element: <ReportDetails /> }] },
      ] },
      { element: <SampleOnlyRoute title={appointmentContent.title} path={appointmentsRoute} />, children: [
        { path: appointmentsRoute, element: <AppointmentsPage />, children: [{ path: appointmentDetailsSegment, element: <AppointmentDetailsPage /> }] },
      ] },
    ] },
    { path: '*', element: <NotFoundPage /> },
  ],
}]);

export function App() {
  return <DemoWorkspaceProvider><RouterProvider router={router} /></DemoWorkspaceProvider>;
}
