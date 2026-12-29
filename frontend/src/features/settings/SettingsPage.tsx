import type { KeyboardEvent } from 'react';
import { ArrowUpRight, Info } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { WorkspaceLayout } from '../../components/layout/WorkspaceLayout';
import { InputField } from '../../components/ui/InputField';
import { SelectField } from '../../components/ui/SelectField';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { UnsavedChangesDialog } from '../../components/ui/UnsavedChangesDialog';
import { settingsAccountField, settingsContent, settingsProfileFields, settingsSections, workspaceTimeZones } from '../../constants/settings';
import { liveWorkspaceContent } from '../../constants/live-workspace';
import { passwordSection } from '../../constants/password';
import { useUnsavedChanges } from '../../hooks/useUnsavedChanges';
import { ChangePasswordForm } from './components/ChangePasswordForm';
import { SettingsBranding } from './components/SettingsBranding';
import { useWorkspaceSettingsForm } from './hooks/useWorkspaceSettingsForm';
import './styles/settings.css';

const settingsTabs = [...settingsSections, passwordSection];

export function SettingsPage() {
  const form = useWorkspaceSettingsForm();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeIndex = Math.max(0, settingsTabs.findIndex(({ id }) => id === searchParams.get('section')));
  const isPasswordOpen = settingsTabs[activeIndex].id === passwordSection.id;
  const { errors, isDirty, isSubmitting } = form.formState;
  const blocker = useUnsavedChanges(isDirty);
  const { isLive, workspaceSettings: { bookingUrl } } = form.workspace;
  const [agencyName, brandColor, logoDataUrl] = form.watch(['agencyName', 'brandColor', 'logoDataUrl']);
  const hasErrors = Boolean(Object.keys(errors).length);

  function selectSection(index: number) {
    setSearchParams(index === 0 ? {} : { section: settingsTabs[index].id }, { replace: true });
  }

  function handleTabKeys(event: KeyboardEvent<HTMLDivElement>) {
    const total = settingsTabs.length;
    const positions: Record<string, number> = {
      ArrowRight: (activeIndex + 1) % total, ArrowLeft: (activeIndex + total - 1) % total, Home: 0, End: total - 1,
    };
    const nextPosition = positions[event.key];
    if (typeof nextPosition !== 'number') return;
    event.preventDefault();
    selectSection(nextPosition);
    event.currentTarget.querySelectorAll('button')[nextPosition]?.focus();
  }

  const submitSettings = form.handleSubmit(form.saveSettings, (invalidFields) => {
    const sectionIndex = settingsSections.findIndex(({ fields }) => fields.some((field) => invalidFields[field]));
    if (sectionIndex >= 0) selectSection(sectionIndex);
  });

  return (
    <WorkspaceLayout pageTitle={settingsContent.title} hideSearch searchQuery="" onSearchChange={() => {}}>
      <div className="settings-page">
        <header className="settings-heading"><h1>{settingsContent.title}</h1><p>{settingsContent.description}</p></header>
        <div className="settings-tabs" role="tablist" aria-label={settingsContent.navigation} onKeyDown={handleTabKeys}>
          {settingsTabs.map(({ id, title, icon: Icon }, index) => (
            <button key={id} id={`settings-tab-${id}`} type="button" role="tab" aria-selected={activeIndex === index}
              aria-controls={`settings-panel-${id}`} tabIndex={activeIndex === index ? 0 : -1} onClick={() => selectSection(index)}>
              <Icon size={17} aria-hidden="true" />{title}
            </button>
          ))}
        </div>
        <form onSubmit={submitSettings} noValidate hidden={isPasswordOpen}>
          {settingsSections.map(({ id, title, description, icon: Icon }, index) => (
            <section key={id} id={`settings-panel-${id}`} className="settings-panel" role="tabpanel" aria-labelledby={`settings-tab-${id}`} hidden={activeIndex !== index}>
              <header className="settings-panel-heading"><span><Icon size={22} aria-hidden="true" /></span><div><h2>{title}</h2><p>{description}</p></div></header>
              {id === 'profile' && (
                <div className="settings-fields">
                  {settingsProfileFields.map(({ name, ...field }) => <InputField key={name} {...field} {...form.register(name)} error={errors[name]?.message} />)}
                </div>
              )}
              {id === 'branding' && (
                <SettingsBranding branding={{ agencyName, brandColor, logoDataUrl }} register={form.register} colorError={errors.brandColor?.message}
                  logoError={form.logoError || errors.logoDataUrl?.message} isUploading={form.isUploadingLogo} onUpload={form.uploadLogo} onRemove={form.removeLogo} />
              )}
              {id === 'calendly' && (
                <div className="settings-calendly">
                  <StatusBadge tone={bookingUrl ? 'success' : 'neutral'}>{bookingUrl ? settingsContent.bookingReady : settingsContent.bookingMissing}</StatusBadge>
                  <InputField label={settingsContent.bookingUrl} {...form.register('bookingUrl')} type="url" maxLength={2048}
                    placeholder={settingsContent.bookingPlaceholder} hint={settingsContent.bookingHint} error={errors.bookingUrl?.message} />
                  {bookingUrl && <a className="settings-external" href={bookingUrl} target="_blank" rel="noopener noreferrer">{settingsContent.bookingTest}<ArrowUpRight size={15} aria-hidden="true" /></a>}
                  <p className="settings-note"><Info size={16} aria-hidden="true" />{settingsContent.bookingIntegrationNote}</p>
                </div>
              )}
              {id === 'account' && (
                <>
                  <div className="settings-fields">
                    <InputField {...settingsAccountField} {...form.register(settingsAccountField.name)} error={errors.fullName?.message} />
                    <div>
                      <SelectField label={settingsContent.timeZone} options={workspaceTimeZones} {...form.register('timeZone')} error={errors.timeZone?.message} />
                      <p className="input-field-hint">{settingsContent.timeZoneHint}</p>
                    </div>
                  </div>
                  <p className="settings-note settings-account-note"><Info size={16} aria-hidden="true" />{settingsContent.accountNote}</p>
                </>
              )}
            </section>
          ))}
          <div className="settings-save">
            <div role="status">{isDirty ? settingsContent.unsaved : form.hasSaved ? isLive ? liveWorkspaceContent.settingsSaved : settingsContent.saved : ''}</div>
            <div className="settings-save-actions">
              {isDirty && <button className="button button--secondary" type="button" onClick={form.discardSettings}>{settingsContent.discard}</button>}
              <button className="button button--primary" type="submit" disabled={!isDirty || isSubmitting || form.isUploadingLogo}>{settingsContent.save}</button>
            </div>
          </div>
          {hasErrors && <p className="input-field-error" role="alert">{errors.root?.message ?? settingsContent.invalid}</p>}
        </form>
        <section id={`settings-panel-${passwordSection.id}`} className="settings-panel" role="tabpanel" aria-labelledby={`settings-tab-${passwordSection.id}`} hidden={!isPasswordOpen}>
          <header className="settings-panel-heading"><span><passwordSection.icon size={22} aria-hidden="true" /></span><div><h2>{passwordSection.title}</h2><p>{passwordSection.description}</p></div></header>
          <ChangePasswordForm />
        </section>
        {!isPasswordOpen && <p className="settings-note"><Info size={15} aria-hidden="true" />{isLive ? liveWorkspaceContent.settingsNote : settingsContent.demoNote}</p>}
      </div>
      {blocker.state === 'blocked' && <UnsavedChangesDialog onStay={blocker.reset} onLeave={blocker.proceed} />}
    </WorkspaceLayout>
  );
}
