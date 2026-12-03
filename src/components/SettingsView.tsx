import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  Download,
  Moon,
  RotateCcw,
  Save,
  Sun,
  Upload,
  User,
} from 'lucide-react';
import type { AppSettings, Task, ThemeMode } from '../types/task';

interface SettingsViewProps {
  settings: AppSettings;
  theme: ThemeMode;
  taskCount: number;
  trashCount: number;
  onUpdateSettings: (next: AppSettings) => void;
  onThemeChange: (theme: ThemeMode) => void;
  onExportJSON: () => void;
  onExportCSV: () => void;
  onImportFile: (file: File) => void;
  onManualBackupSave: () => void;
  onResetApplication: () => void;
  tasks: Task[];
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  theme,
  taskCount,
  trashCount,
  onUpdateSettings,
  onThemeChange,
  onExportJSON,
  onExportCSV,
  onImportFile,
  onManualBackupSave,
  onResetApplication,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImportFile(file);
      e.target.value = '';
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#111827] dark:text-[#F8FAFC]">
          Settings & Data Management
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Configure your workspace profile, theme preferences, notifications, and LocalStorage backups.
        </p>
      </div>

      {/* User Profile */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <div className="flex items-center gap-2.5">
          <User className="w-4 h-4 text-[#2563EB]" />
          <h2 className="font-display text-base font-bold text-[#111827] dark:text-[#F8FAFC]">
            User Profile
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="settings-name"
              className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5"
            >
              Display Name
            </label>
            <input
              id="settings-name"
              type="text"
              value={settings.userName}
              onChange={(e) => onUpdateSettings({ ...settings, userName: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-[#111827] dark:text-[#F8FAFC]"
            />
          </div>
          <div>
            <label
              htmlFor="settings-role"
              className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5"
            >
              Workspace Role
            </label>
            <input
              id="settings-role"
              type="text"
              value={settings.userRole}
              onChange={(e) => onUpdateSettings({ ...settings, userRole: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-[#111827] dark:text-[#F8FAFC]"
            />
          </div>
        </div>
      </section>

      {/* Theme Preferences */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <h2 className="font-display text-base font-bold text-[#111827] dark:text-[#F8FAFC]">
          Theme Preferences
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onThemeChange('light')}
            className={`flex items-center gap-3 p-4 rounded-xl border text-left transition-all cursor-pointer ${
              theme === 'light'
                ? 'border-[#2563EB] bg-blue-50/70 dark:bg-blue-950/30 ring-2 ring-[#2563EB]/20'
                : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <Sun className="w-5 h-5 text-[#F59E0B]" />
            <div>
              <div className="text-sm font-semibold text-[#111827] dark:text-[#F8FAFC]">
                Light Mode
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Crisp slate & daylight surfaces
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onThemeChange('dark')}
            className={`flex items-center gap-3 p-4 rounded-xl border text-left transition-all cursor-pointer ${
              theme === 'dark'
                ? 'border-[#2563EB] bg-blue-50/70 dark:bg-blue-950/30 ring-2 ring-[#2563EB]/20'
                : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <Moon className="w-5 h-5 text-[#2563EB]" />
            <div>
              <div className="text-sm font-semibold text-[#111827] dark:text-[#F8FAFC]">
                Dark Mode
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Low-glare charcoal workspace
              </div>
            </div>
          </button>
        </div>
      </section>

      {/* Auto Save, Notifications & Timer Preferences */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-5">
        <div className="flex items-center gap-2.5">
          <Bell className="w-4 h-4 text-[#2563EB]" />
          <h2 className="font-display text-base font-bold text-[#111827] dark:text-[#F8FAFC]">
            Workspace Behavior & Timer
          </h2>
        </div>

        <div className="space-y-4">
          <label className="flex items-center justify-between gap-4 cursor-pointer">
            <div>
              <div className="text-sm font-medium text-[#111827] dark:text-[#F8FAFC]">
                Auto Save to LocalStorage
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Automatically persist every task edit and completion change immediately
              </div>
            </div>
            <input
              type="checkbox"
              checked={settings.autoSave}
              onChange={(e) => onUpdateSettings({ ...settings, autoSave: e.target.checked })}
              className="w-4 h-4 rounded text-[#2563EB] focus:ring-[#2563EB]"
            />
          </label>

          <label className="flex items-center justify-between gap-4 pt-3 border-t border-slate-100 dark:border-slate-800 cursor-pointer">
            <div>
              <div className="text-sm font-medium text-[#111827] dark:text-[#F8FAFC]">
                Toast Notifications
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">
                Show animated confirmation toasts for task, import, and export actions
              </div>
            </div>
            <input
              type="checkbox"
              checked={settings.notificationsEnabled}
              onChange={(e) =>
                onUpdateSettings({ ...settings, notificationsEnabled: e.target.checked })
              }
              className="w-4 h-4 rounded text-[#2563EB] focus:ring-[#2563EB]"
            />
          </label>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
            <div>
              <label
                htmlFor="set-focus"
                className="block text-xs text-slate-500 dark:text-slate-400 mb-1"
              >
                Focus (min)
              </label>
              <input
                id="set-focus"
                type="number"
                min={5}
                max={90}
                value={settings.pomodoroFocusMinutes}
                onChange={(e) =>
                  onUpdateSettings({
                    ...settings,
                    pomodoroFocusMinutes: Math.max(5, Number(e.target.value) || 25),
                  })
                }
                className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm tabular-nums"
              />
            </div>

            <div>
              <label
                htmlFor="set-short"
                className="block text-xs text-slate-500 dark:text-slate-400 mb-1"
              >
                Short Break (min)
              </label>
              <input
                id="set-short"
                type="number"
                min={1}
                max={30}
                value={settings.pomodoroShortBreakMinutes}
                onChange={(e) =>
                  onUpdateSettings({
                    ...settings,
                    pomodoroShortBreakMinutes: Math.max(1, Number(e.target.value) || 5),
                  })
                }
                className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm tabular-nums"
              />
            </div>

            <div>
              <label
                htmlFor="set-long"
                className="block text-xs text-slate-500 dark:text-slate-400 mb-1"
              >
                Long Break (min)
              </label>
              <input
                id="set-long"
                type="number"
                min={5}
                max={60}
                value={settings.pomodoroLongBreakMinutes}
                onChange={(e) =>
                  onUpdateSettings({
                    ...settings,
                    pomodoroLongBreakMinutes: Math.max(5, Number(e.target.value) || 15),
                  })
                }
                className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm tabular-nums"
              />
            </div>

            <div>
              <label
                htmlFor="set-retention"
                className="block text-xs text-slate-500 dark:text-slate-400 mb-1"
              >
                Trash Retention (days)
              </label>
              <input
                id="set-retention"
                type="number"
                min={1}
                max={90}
                value={settings.trashRetentionDays}
                onChange={(e) =>
                  onUpdateSettings({
                    ...settings,
                    trashRetentionDays: Math.max(1, Number(e.target.value) || 30),
                  })
                }
                className="w-full px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm tabular-nums"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Data Management & Backup Options */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-base font-bold text-[#111827] dark:text-[#F8FAFC]">
              Data Management & Backups
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              Currently storing {taskCount} active tasks and {trashCount} trashed items locally.
            </p>
          </div>
          <button
            type="button"
            onClick={onManualBackupSave}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer self-start"
          >
            <Save className="w-3.5 h-3.5" />
            Save Snapshot Now
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          <button
            type="button"
            onClick={onExportJSON}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-[#2563EB] hover:bg-blue-700 text-white cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Export JSON
          </button>

          <button
            type="button"
            onClick={onExportCSV}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#111827] dark:text-[#F8FAFC] hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[#111827] dark:text-[#F8FAFC] hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            Import JSON / CSV
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,.csv"
            onChange={handleFileChange}
            className="hidden"
            aria-label="Import tasks file"
          />
        </div>
      </section>

      {/* Reset Application */}
      <section className="rounded-2xl bg-red-50/50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/60 p-6 space-y-3">
        <div className="flex items-center gap-2 text-[#EF4444]">
          <AlertTriangle className="w-5 h-5" />
          <h2 className="font-display text-base font-bold">Reset Application</h2>
        </div>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
          Clear all saved tasks, recycle bin items, analytics history, and restore default settings.
        </p>

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-[#EF4444] hover:bg-red-600 text-white cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Application Data
          </button>
        ) : (
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <span className="text-xs font-semibold text-[#EF4444]">
              Are you sure? This action cannot be undone.
            </span>
            <button
              type="button"
              onClick={() => {
                onResetApplication();
                setConfirmReset(false);
              }}
              className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-[#EF4444] text-white hover:bg-red-600 cursor-pointer"
            >
              Confirm Reset
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="px-3.5 py-1.5 rounded-lg text-xs font-medium bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
