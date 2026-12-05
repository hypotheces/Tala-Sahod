/* ============ TalaSahod – payroll estimator (multi-page web app) ============ */
(function () {
  'use strict';
  document.documentElement.classList.add('js');

  /* =========================================================
     HELPERS
     ========================================================= */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const r2 = n => Math.round((n + Number.EPSILON) * 100) / 100;
  const peso = n => '₱' + Number(n).toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const num = n => Number(n).toLocaleString('en-PH', { maximumFractionDigits: 2 });
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
  const sum = (arr, k) => r2(arr.reduce((a, r) => a + (Number(r[k]) || 0), 0));
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { /* ignore */ } }
  };
  const toDate = iso => new Date(iso + 'T00:00:00');
  const LOCALES = { en: 'en-PH', fil: 'fil-PH', ceb: 'fil-PH', ilo: 'fil-PH', hil: 'fil-PH', fr: 'fr-FR', id: 'id-ID', pt: 'pt-BR', es: 'es-ES', zh: 'zh-CN', ja: 'ja-JP', ko: 'ko-KR' };
  const locale = () => ((customLangs.find(c => c.code === lang) || {}).locale) || LOCALES[lang] || 'en-PH';
  const fmtD = iso => toDate(iso).toLocaleDateString(locale(), { month: 'short', day: 'numeric', year: 'numeric' });
  const fmtDT = iso => new Date(iso).toLocaleString(locale(), { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  const periodKey = r => r.start + '|' + r.end;
  const periodLabel = (s, e) => fmtD(s) + ' – ' + fmtD(e);
  const emailOk = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

  let toastTimer;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
  }

  /* =========================================================
     LANGUAGES (English / Filipino)
     ========================================================= */
  const I18N = {
    en: {
      brand: 'TalaSahod', lang: 'Language', theme_dark: 'Dark', theme_light: 'Light', theme_toggle: 'Light / Dark',
      nav_home: 'Home', nav_features: 'Features', nav_how: 'How it works', nav_faq: 'FAQ', nav_login: 'Log in', nav_signup: 'Sign up', nav_dashboard: 'Dashboard',
      nav_calculate: 'Calculate', nav_employees: 'Employees', nav_runs: 'Payroll runs', nav_reports: 'Reports', nav_tools: 'Pay tools', nav_rules: 'Rules', nav_settings: 'Settings', nav_help: 'Help', nav_logout: 'Log out',
      hero_badge: 'Payroll estimates made simple', hero_title_a: 'TalaSahod', hero_title_b: 'Payroll Estimator',
      hero_lead: 'Compute gross pay and take-home pay, keep employee records, print payslips and review payroll reports, all in one place.',
      get_started: 'Get started free', open_dashboard: 'Open dashboard', sample_slip: 'Sample payslip',
      s_regular: 'Regular pay', s_ot: 'Overtime', s_allow: 'Allowance', s_gross: 'Gross pay', s_ded: 'Deductions', s_net: 'Take-home',
      strip1: 'Free to use', strip2: 'Saved in a secure database', strip3: 'English & Filipino', strip4: 'Dark & light mode',
      feat_title: 'Everything you need for payroll estimates', feat_sub: 'A complete toolkit, from employee records to printable payslips.',
      f1t: 'Employee records', f1d: 'Keep names, positions, departments and hourly rates in one searchable list.',
      f2t: 'Pay calculator', f2d: 'Regular hours, overtime, allowances and deductions with checked inputs and an itemized result.',
      f3t: 'Payslips', f3d: 'Open a clean payslip for any saved run and print it or save it as a PDF.',
      f4t: 'Payroll runs', f4d: 'Save results by pay period, filter, search and export everything to CSV.',
      f5t: 'Reports & charts', f5d: 'See monthly totals, deductions, and summaries by department and employee.',
      f6t: 'Pay tools', f6d: 'Convert monthly, daily and hourly rates and estimate 13th month pay.',
      f7t: 'Configurable rules', f7d: 'Set overtime multipliers and choose SSS, PhilHealth, Pag-IBIG and tax rules.',
      f8t: 'Backup & restore', f8d: 'Download all your data as a file and restore it any time, or move to another device.',
      how_title: 'How it works',
      h1t: 'Create your account', h1d: 'Sign up or log in to open your private workspace.',
      h2t: 'Add employees and set rules', h2d: 'Save each hourly rate, then choose overtime multipliers and deduction rules.',
      h3t: 'Calculate pay', h3d: 'Pick an employee and pay period, enter hours and allowances. Inputs are validated for you.',
      h4t: 'Review and report', h4d: 'Save to a payroll run, print payslips, and check dashboard and report summaries.',
      how_note: 'Overtime multipliers and deductions vary by company and by law. This is an estimate, so always follow your employer\'s payroll policy.',
      faq_title: 'Frequently asked questions',
      q1: 'Is TalaSahod free?', a1: 'Yes. Create an account and use every feature at no cost.',
      q2: 'Where is my data stored?', a2: 'In the server database, linked to your account, so you can log in from any device. You can also download a backup copy in Settings.',
      q3: 'Are the computations official?', a3: 'No. They are estimates based on the rules you set. Withholding tax is a flat percentage, a simplification of real tax tables.',
      q4: 'Can I export my payroll?', a4: 'Yes. Export payroll runs and reports to CSV, print payslips as PDF, or download a full JSON backup.',
      cta_title: 'Ready to compute payroll?', cta_text: 'Create your free account and get your first payslip in minutes.',
      foot_credit: 'Developed by Princes Garcia | 1-BSIT-D', foot_copy: 'Estimates only; not intended as financial or legal advice.',
      /* auth */
      google_btn: 'Continue with Google', google_btn_note: 'or', err_google: 'Google sign-in failed. Please try again.', err_google_off: 'Google sign-in is not set up yet. Add your Firebase config in script.js (FIREBASE_CONFIG).', login_title: 'Welcome back', login_sub: 'Log in to your payroll workspace.', signup_title: 'Create your account', signup_sub: 'It takes less than a minute.',
      email: 'Email', password: 'Password', confirm_pw: 'Confirm password', full_name: 'Full name', remember: 'Keep me signed in',
      show: 'Show', hide: 'Hide', login_btn: 'Log in', signup_btn: 'Create account', no_account: 'No account yet?', have_account: 'Already registered?',
      ph_pw: 'Your password', ph_pw_new: 'At least 6 characters', ph_repeat: 'Repeat password', back_home: '← Back to home',
      auth_side_h: 'Payroll, without the headache.', auth_side_p: 'Estimate pay for any period and keep every payslip organized.',
      auth_b1: 'Itemized gross-to-net breakdowns', auth_b2: 'Employee records and payroll runs', auth_b3: 'Reports, charts and CSV export',
      err_name: 'Please enter your full name.', err_email: 'Please enter a valid email address.', err_pw_len: 'Password must be at least 6 characters.',
      err_pw_match: 'Passwords do not match.', err_exists: 'That email is already registered. Try logging in.', err_login_empty: 'Enter your email and password.',
      err_login_bad: 'Incorrect email or password.', err_locked: 'Too many attempts. Please wait {s} seconds.',
      pw_weak: 'Weak', pw_fair: 'Fair', pw_good: 'Good', pw_strong: 'Strong', pw_strength: 'Password strength',
      toast_created: 'Account created. Welcome!', toast_signed: 'Signed in successfully.', toast_out: 'You have been logged out.',
      /* app chrome */
      good_morning: 'Good morning', good_afternoon: 'Good afternoon', good_evening: 'Good evening', signed_as: 'Signed in as', menu: 'Menu',
      /* dashboard */
      dash_sub: 'Here is an overview of your payroll.', new_calc: 'New calculation',
      st_emp: 'Employees', st_slips: 'Payslips saved', st_gross: 'Total gross', st_net: 'Total take-home', st_ded: 'Total deductions', st_last: 'Latest take-home',
      quick: 'Quick actions', q_calc: 'Calculate pay', q_calc_s: 'Create a payslip', q_emp: 'Add employee', q_emp_s: 'Manage records', q_runs: 'Payroll runs', q_runs_s: 'View and export', q_rep: 'Reports', q_rep_s: 'Charts and totals',
      chart_title: 'Take-home pay by pay period', chart_empty: 'Save a payroll run to see your chart.', recent: 'Recent payslips', activity: 'Recent activity', no_activity: 'No activity yet.',
      lg_net: 'Take-home', lg_gross: 'Gross', view_all: 'View all', onboard_t: 'Get started in 3 steps', onboard_d: 'Add your employees, calculate a payslip, then save it to a payroll run. Want to see how it looks first?', load_demo: 'Load demo data',
      /* calculate */
      calc_title: 'Calculate pay', calc_sub: 'Enter hours and allowances to estimate gross and take-home pay.',
      employee: 'Employee', sel_emp: '— Select employee —', p_start: 'Period start', p_end: 'Period end', hr_rate: 'Hourly rate (₱)', reg_hours: 'Regular hours', ot_hours: 'Overtime hours', ot_rate: 'Overtime rate', bonus: 'Bonus / allowances (₱)',
      deductions: 'Deductions', ded_hint: '(from your Rules; adjust for this pay if needed)', calc_btn: 'Calculate pay', sample_btn: 'Load sample data', reset: 'Reset',
      results_empty: 'Results will appear here.<br>Complete the form and select <b>Calculate Pay</b>.', earnings: 'Earnings', total_ded: 'Total deductions', take_home: 'Take-home pay', net_take_home: 'Net take-home pay',
      save_run: 'Save to payroll run', saved: 'Saved', view_slip: 'View payslip', hrs: 'hrs', pct_gross: '{n}% of gross', fixed_amt: 'Fixed amount', no_ded: 'No deductions applied.',
      e_pick_emp: 'Please choose an employee.', e_add_emp_first: 'Add an employee first (Employees page).', e_start: 'Pick a start date.', e_end: 'Pick an end date.', e_end_before: 'End date must be on or after the start date.', e_92: 'A pay period can be at most 92 days.',
      e_rate: 'Enter an hourly rate greater than 0.', e_rate_high: 'That rate looks too high. Please check it.', e_hours_neg: 'Hours cannot be negative.', e_amt_neg: 'Amount cannot be negative.', e_need_hours: 'Enter regular or overtime hours.',
      e_hours_over: 'Total hours ({h}) exceed the {m} hours in this period.', e_neg: 'Cannot be negative.', e_pct: 'A percentage must be between 0 and 100.', e_fix: 'Please fix the {n} highlighted field(s) below.',
      e_ded_over: 'Deductions ({d}) are more than gross pay ({g}). Lower or turn off a deduction.', no_ded_rules: 'No deduction rules yet. Add some on the Rules page.',
      dup_confirm: '{n} already has a saved payslip for {p}. Replace it?', toast_saved_run: 'Saved to payroll run',
      /* employees */
      emp_title: 'Employees', emp_sub: 'Manage your team and their hourly rates.', add_emp: 'Add employee', edit_emp: 'Edit employee', search: 'Search…', all_depts: 'All departments',
      th_employee: 'Employee', th_position: 'Position', th_dept: 'Department', th_rate: 'Hourly rate', th_status: 'Status', th_period: 'Period', th_hours: 'Hours', th_gross: 'Gross', th_ded: 'Deductions', th_net: 'Take-home', th_slips: 'Slips', th_month: 'Month', th_amount: 'Amount',
      edit: 'Edit', delete: 'Delete', cancel: 'Cancel', save_changes: 'Save changes', add: 'Add', active: 'Active', inactive: 'Inactive', status: 'Status', hired: 'Date hired',
      emp_id: 'Employee ID', optional: '(optional)', position: 'Position', dept: 'Department', ph_name: 'Juan Dela Cruz', ph_empid: 'Auto: EMP-001', ph_pos: 'Cashier', ph_dept: 'Sales',
      no_emp: 'No employees yet.', e_emp_name: 'Please enter the employee\'s name.', e_emp_dup: 'That employee ID is already in use.', toast_emp_add: 'Employee added', toast_emp_edit: 'Employee updated', toast_emp_del: 'Employee deleted',
      del_emp_confirm: 'Delete {n}? Their saved payslips will be kept.', no_match: 'No matches found.',
      /* runs */
      runs_title: 'Payroll runs', runs_sub: 'Saved payslips, grouped by pay period.', all_periods: 'All pay periods', export_csv: 'Export CSV', clear_runs: 'Clear all runs', payslip: 'Payslip',
      totals: 'Totals', slips_view: 'Payslips in this view', by_period: 'Summary by pay period', by_emp: 'Summary by employee', no_runs: 'No payroll runs saved yet.<br>Calculate a pay, then select <b>Save to payroll run</b>.', nothing_sum: 'Nothing to summarize yet.',
      st_paid: 'Employees paid', toast_csv: 'CSV downloaded', nothing_export: 'Nothing to export yet.', del_run_confirm: 'Delete the saved payslip for {n} ({p})?', clear_confirm: 'Delete ALL saved payroll runs? This cannot be undone.',
      toast_run_del: 'Payslip deleted', toast_runs_clear: 'All payroll runs cleared', none_to_clear: 'No payroll runs to clear.',
      /* payslip */
      slip_company: 'Company', gen: 'Generated', slip_preview: 'Payslip (preview, not saved)', slip_title: 'Payslip', print_slip: 'Print / Save as PDF', close: 'Close',
      slip_foot: 'This payslip is an estimate based on the rules set in TalaSahod and is not an official payroll document.', slip_no_company: 'Your company name',
      /* reports */
      rep_title: 'Reports', rep_sub: 'Totals and breakdowns for a selected year.', year: 'Year', monthly: 'Monthly totals', by_dept: 'By department', ded_break: 'Deduction breakdown', no_dept: 'No department', rep_empty: 'No saved payroll runs in this year.',
      /* tools */
      tools_title: 'Pay tools', tools_sub: 'Handy calculators related to payroll.', conv_title: 'Rate converter', conv_hint: 'Convert between monthly, daily and hourly pay.',
      from: 'Convert from', monthly_pay: 'Monthly salary', daily_pay: 'Daily rate', hourly_pay: 'Hourly rate', amount: 'Amount (₱)', days_month: 'Working days per month', hours_day: 'Hours per day',
      th_title: '13th month pay estimate', th_hint: '13th month pay is total basic salary earned in the year divided by 12. Basic pay here comes from your saved runs, or enter your own total.',
      manual_basic: 'Total basic salary earned (₱, optional)', basic_total: 'Basic pay from saved runs', th_est: '13th month estimate', th_manual: 'Using your manual total', pick_emp_year: 'Choose an employee to estimate from saved runs.',
      /* rules */
      rules_title: 'Rules', rules_sub: 'Overtime multipliers and deduction rules used in calculations.', ot_rates: 'Overtime rates', ot_help: 'Name each situation and its multiplier (for example 1.25 means 125% of the hourly rate).',
      ded_rules: 'Deduction rules', ded_help: 'Turn rules on or off, and choose a fixed ₱ amount or a % of gross pay. Withholding tax here is a flat percentage, a simplification of real tax tables.',
      add_ot: '+ Add overtime rate', add_ded: '+ Add deduction', save_rules: 'Save rules', restore_defaults: 'Restore defaults', ph_label: 'Label (e.g. Ordinary day)', ph_dedname: 'Name (e.g. SSS)', on: 'On', fixed_opt: '₱ fixed', pct_opt: '% of gross',
      r_label: 'Give each overtime rate a label.', r_mult: 'An overtime multiplier must be between 1 and 10.', r_keep: 'Keep at least one overtime rate.', r_unique: 'Each overtime multiplier should be different so it can be selected clearly.',
      r_dname: 'Give each deduction a name.', r_dup: '"{n}" appears twice. Use unique names.', r_dneg: 'Deduction values cannot be negative.', toast_rules: 'Rules saved', restore_confirm: 'Restore the default overtime rates and deduction rules?', toast_restored: 'Default rules restored',
      ot_ordinary: 'Ordinary day', ot_rest: 'Rest day / special holiday', ot_custom: 'Custom', ot_reg_hol: 'Regular holiday', ot_rest_hol: 'Rest day + regular holiday',
      /* settings */
      set_title: 'Settings', set_sub: 'Manage your profile, preferences and data.', profile: 'Profile', save: 'Save', toast_profile: 'Profile updated', company: 'Company', company_name: 'Company name (shown on payslips)', toast_company: 'Company saved',
      change_pw: 'Change password', cur_pw: 'Current password', new_pw: 'New password', e_cur_pw: 'Current password is incorrect.', toast_pw: 'Password changed',
      prefs: 'Preferences', data_title: 'Your data', data_help: 'Everything is stored in the server database under your account. Download a backup copy any time, or restore one (including a backup from the older browser-only version).',
      backup: 'Download backup', restore: 'Restore from backup', toast_backup: 'Backup downloaded', restore_confirm2: 'Replace ALL current data with this backup?', toast_restore: 'Backup restored', e_restore: 'That file is not a valid TalaSahod backup.',
      wipe_runs: 'Delete all payroll runs', danger: 'Danger zone', del_account: 'Delete account', del_account_confirm: 'Delete your account and ALL its data? This cannot be undone.', toast_deleted: 'Account deleted',
      storage_note: 'Changes are saved automatically to your account in the cloud, so they follow you to any device. Download a backup to keep your own copy.', err_server: 'Cannot reach the database. Check your internet connection and the Firebase setup in script.js (FIREBASE_CONFIG).', err_save: 'Could not save to the server. Please check your connection.', err_generic: 'Something went wrong. Please try again.', err_recent: 'For security, please log out, log in again, then retry.',
      forgot_pw: 'Forgot password?', reset_title: 'Reset your password', reset_help: 'Enter your account email and we will send you a link to choose a new password.', reset_btn: 'Send reset link',
      reset_sent: 'If an account exists for that email, a reset link is on its way. Check your inbox and spam folder.',
      offline_on: 'You are offline. Changes are saved on this device and will sync when you are back online.', online_back: 'Back online. Syncing your changes…',
      photo_upload: 'Upload photo', photo_remove: 'Remove', photo_or_avatar: 'Or pick an avatar', photo_err: 'Please choose an image file (JPG, PNG or WebP).', photo_read: 'That image could not be read. Try another one.',
      set_tab_account: 'Account', set_tab_workspace: 'Workspace', set_tab_data: 'Data & backup', set_tab_danger: 'Danger zone',
      set_profile_help: 'Your name and photo, shown across the app.', set_pw_help: 'Use at least 6 characters.', set_company_help: 'Printed at the top of every payslip.', set_prefs_help: 'Language and appearance.',
      set_backup: 'Backup & restore', set_backup_help: 'Everything is saved to your account automatically. Download a copy to keep for yourself, or restore one from a file.',
      set_sample: 'Sample data', set_sample_help: 'Fill your account with demo employees and payslips so you can try the app.',
      danger_help: 'These actions cannot be undone.', danger_runs_help: 'Removes every saved payslip. Employees are kept.', danger_acct_help: 'Permanently deletes your account and all of its data.',
      gs_ph: 'Search employees or pages…', gs_page: 'Page', gs_none: 'No matches', dash_team: 'Your team', dash_edit_profile: 'Edit profile',
      pal_title: 'Color theme', pal_help: 'Pick the colors of your workspace. Works in light and dark mode.', pal_rose: 'Pink & Black', pal_orchid: 'Purple & Pink', pal_violet: 'Purple & Black', pal_ocean: 'Ocean Blue', pal_emerald: 'Emerald Green', pal_sunset: 'Sunset Orange', pal_custom: 'Custom', pal_custom_lbl: 'Pick your own color', pal_custom_help: 'Choose any color and the whole app will follow it.',
      calc_step_period: 'Pay period', calc_step_emp: 'Employees', calc_mode_one: 'One employee', calc_mode_multi: 'Multiple employees',
      calc_add: 'Add another employee', calc_add_all: 'Add all employees', calc_rm: 'Remove employee', e_dup_emp: 'This employee is already in the list.',
      save_all: 'Save all to payroll run',
      install_app: 'Install app', net_online: 'Online', net_offline: 'Offline', net_syncing: 'Saving…',
      net_online_tip: 'Connected. Changes are saved to your account.', net_offline_tip: 'No internet. Changes are kept on this device and sync when you reconnect.', net_syncing_tip: 'Saving your changes…',
      ph_title: 'Government contributions and tax estimate', ph_hint: 'Estimate the employee share of SSS, PhilHealth, Pag-IBIG and withholding tax from a basic salary.',
      ph_salary: 'Basic salary (₱)', ph_period: 'Salary is paid', ph_monthly: 'Monthly', ph_semi: 'Twice a month (semi-monthly)',
      ph_note: 'Estimates from the 2025–2026 schedules: SSS 5% employee share (MSC ₱5,000–₱35,000), PhilHealth 5% shared equally (₱10,000–₱100,000), Pag-IBIG 2% up to ₱10,000, and TRAIN tax brackets. Always verify with the agencies and BIR.',
      ph_empty: 'Enter a salary to see the estimate.', ph_sss_sub: 'MSC {m} · employer {er}', ph_er: 'employer {er}', ph_tax: 'Withholding tax', ph_taxable: 'taxable {n}', ph_total: 'Total deductions', ph_net: 'Estimated take-home', toast_saved_runs: '{n} payslips saved to payroll run',
      /* help */
      help_title: 'Help center', help_sub: 'Quick answers and a short guide.', guide: 'Quick guide', g1: 'Add employees on the Employees page.', g2: 'Check overtime and deduction rules on the Rules page.', g3: 'Go to Calculate, pick an employee and pay period, then enter hours.',
      g4: 'Save the result to a payroll run and open or print the payslip.', g5: 'Use Reports and the Dashboard to review totals.', about_t: 'About', about_d: 'TalaSahod is a school project that estimates pay for work periods. It is not an official payroll system.',
      /* log */
      log_emp_add: 'Added employee {n}', log_emp_edit: 'Updated employee {n}', log_emp_del: 'Deleted employee {n}', log_run_save: 'Saved payslip for {n} ({p})', log_run_del: 'Deleted payslip for {n}', log_runs_clear: 'Cleared all payroll runs',
      log_rules: 'Updated pay rules', log_demo: 'Loaded demo data', log_restore: 'Restored a backup', toast_demo: 'Demo data loaded',
      confirm: 'Confirm', yes_delete: 'Yes, continue', not_found: 'Page not found', go_dash: 'Go to dashboard',
      lang_add: 'Add a language', lang_edit: 'Edit language', lang_custom: 'Your languages',
      lang_add_help: 'Type the translation for each line below, or download the file, translate it with any tool, and import it back. Lines you leave blank stay in English.',
      lang_name: 'Language name', lang_locale: 'Locale code (optional)', lang_locale_help: 'Used for date and number formats, for example "ceb", "es" or "ja". Leave it blank to use the default.',
      lang_download: 'Download file', lang_import: 'Import file', lang_filter: 'Filter lines…', lang_save: 'Save language', lang_progress: '{n} of {total} lines translated',
      lang_err_name: 'Enter a language name (at least 2 characters).', lang_err_dup: 'That language name is already in the list.', lang_err_locale: 'That locale code is not valid. Try something like "es" or "ceb", or leave it blank.',
      lang_err_ph: '{n} line(s) are missing a placeholder (the part in curly braces) from the English text. Fix the highlighted lines or clear them.', lang_err_empty: 'Translate at least one line first.',
      lang_err_file: 'That file is not a valid TalaSahod language file.', lang_err_max: 'You can add up to 8 custom languages. Delete one first.',
      lang_imported: '{n} lines imported', lang_saved: 'Language saved', lang_deleted: 'Language deleted', lang_del_confirm: 'Delete the language "{n}"? You can add it again later.',
      lang_more: 'More languages (auto-translate)', lang_more_help: 'Pick any of 100+ languages. The whole app is translated automatically by Google Translate, so wording may not be perfect and some payroll terms may look odd. It needs an internet connection.',
      lang_more_off: 'Back to the original', lang_more_offline: 'Could not load the translator. Check your internet connection and try again.', lang_more_note: 'Translations by Google Translate. Loaded only when you open this window.', lang_more_pick: '— Choose a language —'
    },
    fil: {
      brand: 'TalaSahod', lang: 'Wika', theme_dark: 'Madilim', theme_light: 'Maliwanag', theme_toggle: 'Maliwanag / Madilim',
      nav_home: 'Home', nav_features: 'Mga Tampok', nav_how: 'Paano gumagana', nav_faq: 'Mga Tanong', nav_login: 'Mag-log in', nav_signup: 'Mag-sign up', nav_dashboard: 'Dashboard',
      nav_calculate: 'Kalkulahin', nav_employees: 'Mga Empleyado', nav_runs: 'Payroll runs', nav_reports: 'Mga Ulat', nav_tools: 'Mga Gamit', nav_rules: 'Mga Patakaran', nav_settings: 'Mga Setting', nav_help: 'Tulong', nav_logout: 'Mag-log out',
      hero_badge: 'Madaling pagtantya ng sahod', hero_title_a: 'TalaSahod', hero_title_b: 'Payroll Estimator',
      hero_lead: 'Kalkulahin ang gross pay at take-home pay, magtago ng talaan ng empleyado, mag-print ng payslip at tingnan ang mga ulat, lahat sa iisang lugar.',
      get_started: 'Magsimula nang libre', open_dashboard: 'Buksan ang dashboard', sample_slip: 'Halimbawang payslip',
      s_regular: 'Regular na sahod', s_ot: 'Overtime', s_allow: 'Allowance', s_gross: 'Gross pay', s_ded: 'Mga bawas', s_net: 'Take-home',
      strip1: 'Libreng gamitin', strip2: 'Naka-save sa ligtas na database', strip3: 'English at Filipino', strip4: 'Madilim at maliwanag na mode',
      feat_title: 'Lahat ng kailangan mo sa pagtantya ng sahod', feat_sub: 'Kumpletong gamit, mula sa talaan ng empleyado hanggang sa napi-print na payslip.',
      f1t: 'Talaan ng empleyado', f1d: 'Itago ang pangalan, posisyon, departamento at hourly rate sa isang listahang mahahanap.',
      f2t: 'Pay calculator', f2d: 'Regular na oras, overtime, allowance at bawas na may sinusuring input at detalyadong resulta.',
      f3t: 'Payslip', f3d: 'Magbukas ng malinis na payslip para sa anumang naka-save na run at i-print o i-save bilang PDF.',
      f4t: 'Payroll runs', f4d: 'I-save ang resulta kada pay period, mag-filter, maghanap at i-export sa CSV.',
      f5t: 'Mga ulat at chart', f5d: 'Tingnan ang buwanang kabuuan, mga bawas, at buod kada departamento at empleyado.',
      f6t: 'Mga gamit sa sahod', f6d: 'I-convert ang buwanan, arawan at oras na sahod at tantyahin ang 13th month pay.',
      f7t: 'Naaayos na patakaran', f7d: 'Itakda ang overtime multiplier at piliin ang SSS, PhilHealth, Pag-IBIG at buwis.',
      f8t: 'Backup at restore', f8d: 'I-download ang lahat ng data bilang file at ibalik anumang oras, o ilipat sa ibang device.',
      how_title: 'Paano ito gumagana',
      h1t: 'Gumawa ng account', h1d: 'Mag-sign up o mag-log in para buksan ang iyong pribadong workspace.',
      h2t: 'Magdagdag ng empleyado at magtakda ng patakaran', h2d: 'I-save ang hourly rate, pagkatapos piliin ang overtime multiplier at mga bawas.',
      h3t: 'Kalkulahin ang sahod', h3d: 'Pumili ng empleyado at pay period, ilagay ang oras at allowance. Sinusuri namin ang mga input.',
      h4t: 'Suriin at mag-ulat', h4d: 'I-save sa payroll run, mag-print ng payslip, at tingnan ang dashboard at mga ulat.',
      how_note: 'Magkakaiba ang overtime multiplier at bawas ayon sa kumpanya at batas. Tantya lamang ito, kaya sundin palagi ang patakaran ng iyong employer.',
      faq_title: 'Mga madalas itanong',
      q1: 'Libre ba ang TalaSahod', a1: 'Oo. Gumawa ng account at gamitin ang lahat ng tampok nang walang bayad.',
      q2: 'Saan naka-save ang aking data?', a2: 'Sa database ng server, nakakabit sa iyong account, kaya makakapag-log in ka mula sa anumang device. Puwede ka ring mag-download ng backup sa Settings.',
      q3: 'Opisyal ba ang mga kalkulasyon?', a3: 'Hindi. Mga tantya ito batay sa mga patakarang itinakda mo. Flat na porsyento ang withholding tax, mas simple kaysa sa totoong tax table.',
      q4: 'Maaari ko bang i-export ang payroll?', a4: 'Oo. I-export ang payroll runs at ulat sa CSV, i-print ang payslip bilang PDF, o mag-download ng buong JSON backup.',
      cta_title: 'Handa ka na bang magkalkula ng sahod?', cta_text: 'Gumawa ng libreng account at makuha ang una mong payslip sa ilang minuto.',
      foot_credit: 'Binuo ni Princes Garcia | 1-BSIT-D', foot_copy: 'Mga tantya lamang; hindi payong pinansyal o legal.',
      google_btn: 'Magpatuloy gamit ang Google', google_btn_note: 'o', err_google: 'Nabigo ang Google sign-in. Pakisubukang muli.', err_google_off: 'Hindi pa naka-set up ang Google sign-in. Idagdag ang iyong Firebase config sa script.js (FIREBASE_CONFIG).', login_title: 'Maligayang pagbabalik', login_sub: 'Mag-log in sa iyong payroll workspace.', signup_title: 'Gumawa ng account', signup_sub: 'Wala pang isang minuto.',
      email: 'Email', password: 'Password', confirm_pw: 'Kumpirmahin ang password', full_name: 'Buong pangalan', remember: 'Manatiling naka-sign in',
      show: 'Ipakita', hide: 'Itago', login_btn: 'Mag-log in', signup_btn: 'Gumawa ng account', no_account: 'Wala pang account?', have_account: 'May account na?',
      ph_pw: 'Iyong password', ph_pw_new: 'Hindi bababa sa 6 na karakter', ph_repeat: 'Ulitin ang password', back_home: '← Bumalik sa home',
      auth_side_h: 'Payroll na walang sakit ng ulo.', auth_side_p: 'Tantyahin ang sahod sa anumang period at panatilihing maayos ang bawat payslip.',
      auth_b1: 'Detalyadong gross-to-net na hati', auth_b2: 'Talaan ng empleyado at payroll runs', auth_b3: 'Mga ulat, chart at CSV export',
      err_name: 'Pakilagay ang iyong buong pangalan.', err_email: 'Maglagay ng wastong email address.', err_pw_len: 'Dapat hindi bababa sa 6 na karakter ang password.',
      err_pw_match: 'Hindi magkatugma ang mga password.', err_exists: 'Rehistrado na ang email na iyan. Subukang mag-log in.', err_login_empty: 'Ilagay ang email at password.',
      err_login_bad: 'Mali ang email o password.', err_locked: 'Napakaraming subok. Maghintay ng {s} segundo.',
      pw_weak: 'Mahina', pw_fair: 'Katamtaman', pw_good: 'Maayos', pw_strong: 'Malakas', pw_strength: 'Lakas ng password',
      toast_created: 'Nagawa na ang account. Maligayang pagdating!', toast_signed: 'Matagumpay na naka-sign in.', toast_out: 'Naka-log out ka na.',
      good_morning: 'Magandang umaga', good_afternoon: 'Magandang hapon', good_evening: 'Magandang gabi', signed_as: 'Naka-sign in bilang', menu: 'Menu',
      dash_sub: 'Narito ang buod ng iyong payroll.', new_calc: 'Bagong kalkulasyon',
      st_emp: 'Mga empleyado', st_slips: 'Naka-save na payslip', st_gross: 'Kabuuang gross', st_net: 'Kabuuang take-home', st_ded: 'Kabuuang bawas', st_last: 'Pinakahuling take-home',
      quick: 'Mabilisang aksyon', q_calc: 'Kalkulahin ang sahod', q_calc_s: 'Gumawa ng payslip', q_emp: 'Magdagdag ng empleyado', q_emp_s: 'Ayusin ang talaan', q_runs: 'Payroll runs', q_runs_s: 'Tingnan at i-export', q_rep: 'Mga ulat', q_rep_s: 'Chart at kabuuan',
      chart_title: 'Take-home pay kada pay period', chart_empty: 'Mag-save ng payroll run para makita ang chart.', recent: 'Mga kamakailang payslip', activity: 'Kamakailang aktibidad', no_activity: 'Wala pang aktibidad.',
      lg_net: 'Take-home', lg_gross: 'Gross', view_all: 'Tingnan lahat', onboard_t: 'Magsimula sa 3 hakbang', onboard_d: 'Magdagdag ng empleyado, kalkulahin ang payslip, at i-save sa payroll run. Gusto mo bang makita muna kung paano ito?', load_demo: 'I-load ang demo data',
      calc_title: 'Kalkulahin ang sahod', calc_sub: 'Ilagay ang oras at allowance para tantyahin ang gross at take-home pay.',
      employee: 'Empleyado', sel_emp: '— Pumili ng empleyado —', p_start: 'Simula ng period', p_end: 'Wakas ng period', hr_rate: 'Hourly rate (₱)', reg_hours: 'Regular na oras', ot_hours: 'Oras ng overtime', ot_rate: 'Overtime rate', bonus: 'Bonus / allowance (₱)',
      deductions: 'Mga bawas', ded_hint: '(mula sa iyong Patakaran; ayusin para sa sahod na ito kung kailangan)', calc_btn: 'Kalkulahin', sample_btn: 'I-load ang sample', reset: 'I-reset',
      results_empty: 'Dito lalabas ang resulta.<br>Kumpletuhin ang form at piliin ang <b>Kalkulahin</b>.', earnings: 'Kita', total_ded: 'Kabuuang bawas', take_home: 'Take-home pay', net_take_home: 'Netong take-home pay',
      save_run: 'I-save sa payroll run', saved: 'Naka-save', view_slip: 'Tingnan ang payslip', hrs: 'oras', pct_gross: '{n}% ng gross', fixed_amt: 'Takdang halaga', no_ded: 'Walang bawas.',
      e_pick_emp: 'Pumili ng empleyado.', e_add_emp_first: 'Magdagdag muna ng empleyado (pahina ng Mga Empleyado).', e_start: 'Pumili ng petsa ng simula.', e_end: 'Pumili ng petsa ng wakas.', e_end_before: 'Dapat kapareho o pagkatapos ng simula ang petsa ng wakas.', e_92: 'Hanggang 92 araw lamang ang isang pay period.',
      e_rate: 'Maglagay ng hourly rate na higit sa 0.', e_rate_high: 'Mukhang masyadong mataas ang rate. Pakisuri.', e_hours_neg: 'Hindi maaaring negatibo ang oras.', e_amt_neg: 'Hindi maaaring negatibo ang halaga.', e_need_hours: 'Maglagay ng regular o overtime na oras.',
      e_hours_over: 'Lampas ang kabuuang oras ({h}) sa {m} oras ng period na ito.', e_neg: 'Hindi maaaring negatibo.', e_pct: 'Dapat nasa 0 hanggang 100 ang porsyento.', e_fix: 'Pakiayos ang {n} may markang field sa ibaba.',
      e_ded_over: 'Mas malaki ang bawas ({d}) kaysa gross pay ({g}). Bawasan o patayin ang isang bawas.', no_ded_rules: 'Wala pang patakaran sa bawas. Magdagdag sa pahina ng Mga Patakaran.',
      dup_confirm: 'May naka-save nang payslip si {n} para sa {p}. Palitan?', toast_saved_run: 'Na-save sa payroll run',
      emp_title: 'Mga Empleyado', emp_sub: 'Pamahalaan ang iyong koponan at ang kanilang hourly rate.', add_emp: 'Magdagdag ng empleyado', edit_emp: 'I-edit ang empleyado', search: 'Maghanap…', all_depts: 'Lahat ng departamento',
      th_employee: 'Empleyado', th_position: 'Posisyon', th_dept: 'Departamento', th_rate: 'Hourly rate', th_status: 'Katayuan', th_period: 'Period', th_hours: 'Oras', th_gross: 'Gross', th_ded: 'Bawas', th_net: 'Take-home', th_slips: 'Payslip', th_month: 'Buwan', th_amount: 'Halaga',
      edit: 'I-edit', delete: 'Burahin', cancel: 'Kanselahin', save_changes: 'I-save ang pagbabago', add: 'Idagdag', active: 'Aktibo', inactive: 'Hindi aktibo', status: 'Katayuan', hired: 'Petsa ng pagkakatanggap',
      emp_id: 'ID ng empleyado', optional: '(opsyonal)', position: 'Posisyon', dept: 'Departamento', ph_name: 'Juan Dela Cruz', ph_empid: 'Awtomatiko: EMP-001', ph_pos: 'Kahera', ph_dept: 'Benta',
      no_emp: 'Wala pang empleyado.', e_emp_name: 'Pakilagay ang pangalan ng empleyado.', e_emp_dup: 'Ginagamit na ang ID na iyan.', toast_emp_add: 'Naidagdag ang empleyado', toast_emp_edit: 'Na-update ang empleyado', toast_emp_del: 'Nabura ang empleyado',
      del_emp_confirm: 'Burahin si {n}? Mananatili ang kanyang mga naka-save na payslip.', no_match: 'Walang nahanap.',
      runs_title: 'Payroll runs', runs_sub: 'Mga naka-save na payslip, nakagrupo kada pay period.', all_periods: 'Lahat ng pay period', export_csv: 'I-export sa CSV', clear_runs: 'Burahin lahat ng run', payslip: 'Payslip',
      totals: 'Kabuuan', slips_view: 'Mga payslip sa view na ito', by_period: 'Buod kada pay period', by_emp: 'Buod kada empleyado', no_runs: 'Wala pang naka-save na payroll run.<br>Kalkulahin ang sahod, pagkatapos piliin ang <b>I-save sa payroll run</b>.', nothing_sum: 'Wala pang ibubuod.',
      st_paid: 'Mga binayarang empleyado', toast_csv: 'Na-download ang CSV', nothing_export: 'Wala pang ie-export.', del_run_confirm: 'Burahin ang naka-save na payslip ni {n} ({p})?', clear_confirm: 'Burahin LAHAT ng naka-save na payroll run? Hindi na ito mababawi.',
      toast_run_del: 'Nabura ang payslip', toast_runs_clear: 'Nabura lahat ng payroll run', none_to_clear: 'Walang payroll run na buburahin.',
      slip_company: 'Kumpanya', gen: 'Ginawa', slip_preview: 'Payslip (preview, hindi pa naka-save)', slip_title: 'Payslip', print_slip: 'I-print / I-save bilang PDF', close: 'Isara',
      slip_foot: 'Tantya lamang ang payslip na ito batay sa mga patakaran sa TalaSahod at hindi opisyal na dokumento ng payroll.', slip_no_company: 'Pangalan ng iyong kumpanya',
      rep_title: 'Mga Ulat', rep_sub: 'Kabuuan at hati para sa napiling taon.', year: 'Taon', monthly: 'Buwanang kabuuan', by_dept: 'Kada departamento', ded_break: 'Hati ng mga bawas', no_dept: 'Walang departamento', rep_empty: 'Walang naka-save na payroll run sa taong ito.',
      tools_title: 'Mga Gamit sa Sahod', tools_sub: 'Mga kapaki-pakinabang na calculator na kaugnay ng payroll.', conv_title: 'Rate converter', conv_hint: 'I-convert ang buwanan, arawan at oras na sahod.',
      from: 'I-convert mula sa', monthly_pay: 'Buwanang sahod', daily_pay: 'Arawang rate', hourly_pay: 'Hourly rate', amount: 'Halaga (₱)', days_month: 'Araw ng trabaho kada buwan', hours_day: 'Oras kada araw',
      th_title: 'Tantya ng 13th month pay', th_hint: 'Ang 13th month pay ay kabuuang basic na sahod sa taon na hinati sa 12. Galing sa mga naka-save mong run ang basic pay, o ilagay ang sarili mong kabuuan.',
      manual_basic: 'Kabuuang basic na sahod (₱, opsyonal)', basic_total: 'Basic pay mula sa naka-save na run', th_est: 'Tantya ng 13th month', th_manual: 'Gamit ang iyong ibinigay na kabuuan', pick_emp_year: 'Pumili ng empleyado para tantyahin mula sa naka-save na run.',
      rules_title: 'Mga Patakaran', rules_sub: 'Mga overtime multiplier at patakaran sa bawas na ginagamit sa kalkulasyon.', ot_rates: 'Mga overtime rate', ot_help: 'Pangalanan ang bawat sitwasyon at multiplier nito (halimbawa 1.25 ay 125% ng hourly rate).',
      ded_rules: 'Mga patakaran sa bawas', ded_help: 'I-on o i-off ang patakaran, at pumili ng takdang ₱ o % ng gross pay. Flat na porsyento ang withholding tax dito, mas simple kaysa sa totoong tax table.',
      add_ot: '+ Magdagdag ng overtime rate', add_ded: '+ Magdagdag ng bawas', save_rules: 'I-save ang patakaran', restore_defaults: 'Ibalik ang default', ph_label: 'Label (hal. Ordinaryong araw)', ph_dedname: 'Pangalan (hal. SSS)', on: 'On', fixed_opt: '₱ takda', pct_opt: '% ng gross',
      r_label: 'Lagyan ng label ang bawat overtime rate.', r_mult: 'Dapat nasa 1 hanggang 10 ang overtime multiplier.', r_keep: 'Magtira ng kahit isang overtime rate.', r_unique: 'Dapat magkakaiba ang bawat overtime multiplier para malinaw na mapili.',
      r_dname: 'Lagyan ng pangalan ang bawat bawas.', r_dup: 'Dalawang beses lumabas ang "{n}". Gumamit ng natatanging pangalan.', r_dneg: 'Hindi maaaring negatibo ang halaga ng bawas.', toast_rules: 'Na-save ang patakaran', restore_confirm: 'Ibalik ang default na overtime rate at patakaran sa bawas?', toast_restored: 'Naibalik ang default na patakaran',
      ot_ordinary: 'Ordinaryong araw', ot_rest: 'Araw ng pahinga / special holiday', ot_custom: 'Custom', ot_reg_hol: 'Regular holiday', ot_rest_hol: 'Araw ng pahinga + regular holiday',
      set_title: 'Mga Setting', set_sub: 'Pamahalaan ang profile, kagustuhan at data.', profile: 'Profile', save: 'I-save', toast_profile: 'Na-update ang profile', company: 'Kumpanya', company_name: 'Pangalan ng kumpanya (lalabas sa payslip)', toast_company: 'Na-save ang kumpanya',
      change_pw: 'Palitan ang password', cur_pw: 'Kasalukuyang password', new_pw: 'Bagong password', e_cur_pw: 'Mali ang kasalukuyang password.', toast_pw: 'Napalitan ang password',
      prefs: 'Mga kagustuhan', data_title: 'Iyong data', data_help: 'Naka-save ang lahat sa database ng server sa ilalim ng iyong account. Mag-download ng backup anumang oras, o ibalik ang isa (kasama ang backup mula sa lumang bersyong browser lang).',
      backup: 'I-download ang backup', restore: 'Ibalik mula sa backup', toast_backup: 'Na-download ang backup', restore_confirm2: 'Palitan ang LAHAT ng kasalukuyang data ng backup na ito?', toast_restore: 'Naibalik ang backup', e_restore: 'Hindi wastong backup ng TalaSahod ang file na iyon.',
      wipe_runs: 'Burahin lahat ng payroll run', danger: 'Mapanganib na bahagi', del_account: 'Burahin ang account', del_account_confirm: 'Burahin ang iyong account at LAHAT ng data nito? Hindi na ito mababawi.', toast_deleted: 'Nabura ang account',
      storage_note: 'Awtomatikong sine-save ang mga pagbabago sa iyong account sa cloud, kaya nasa anumang device mo ito. Mag-download ng backup para may sariling kopya.', err_server: 'Hindi maabot ang database. Suriin ang iyong internet at ang Firebase setup sa script.js (FIREBASE_CONFIG).', err_save: 'Hindi makapag-save sa server. Pakisuri ang iyong koneksyon.', err_generic: 'May nangyaring mali. Pakisubukang muli.', err_recent: 'Para sa seguridad, mag-log out at mag-log in muli, saka subukan ulit.',
      forgot_pw: 'Nakalimutan ang password?', reset_title: 'I-reset ang password', reset_help: 'Ilagay ang email ng iyong account at magpapadala kami ng link para pumili ng bagong password.', reset_btn: 'Ipadala ang reset link',
      reset_sent: 'Kung may account sa email na iyan, may padalang reset link. Tingnan ang inbox at spam folder.',
      offline_on: 'Offline ka. Naka-save sa device na ito ang mga pagbabago at magsi-sync kapag online ka na ulit.', online_back: 'Online na ulit. Sini-sync ang iyong mga pagbabago…',
      photo_upload: 'Mag-upload ng larawan', photo_remove: 'Alisin', photo_or_avatar: 'O pumili ng avatar', photo_err: 'Pumili ng image file (JPG, PNG o WebP).', photo_read: 'Hindi mabasa ang larawan. Subukan ang iba.',
      set_tab_account: 'Account', set_tab_workspace: 'Workspace', set_tab_data: 'Data at backup', set_tab_danger: 'Mapanganib',
      set_profile_help: 'Ang iyong pangalan at larawan, makikita sa buong app.', set_pw_help: 'Gumamit ng hindi bababa sa 6 na karakter.', set_company_help: 'Nakalimbag sa itaas ng bawat payslip.', set_prefs_help: 'Wika at itsura.',
      set_backup: 'Backup at restore', set_backup_help: 'Awtomatikong naka-save ang lahat sa iyong account. Mag-download ng kopya para sa sarili mo, o ibalik ang isa mula sa file.',
      set_sample: 'Sample na data', set_sample_help: 'Punuin ang account ng demo na empleyado at payslip para masubukan ang app.',
      danger_help: 'Hindi na mababawi ang mga aksyong ito.', danger_runs_help: 'Binubura ang lahat ng naka-save na payslip. Mananatili ang mga empleyado.', danger_acct_help: 'Permanenteng binubura ang iyong account at lahat ng data nito.',
      gs_ph: 'Maghanap ng empleyado o pahina…', gs_page: 'Pahina', gs_none: 'Walang tugma', dash_team: 'Iyong koponan', dash_edit_profile: 'I-edit ang profile',
      pal_title: 'Kulay ng tema', pal_help: 'Piliin ang kulay ng iyong workspace. Gumagana sa light at dark mode.', pal_rose: 'Pink at Itim', pal_orchid: 'Lila at Pink', pal_violet: 'Lila at Itim', pal_ocean: 'Asul na Dagat', pal_emerald: 'Luntiang Esmeralda', pal_sunset: 'Kahel na Paglubog', pal_custom: 'Sariling kulay', pal_custom_lbl: 'Pumili ng sarili mong kulay', pal_custom_help: 'Pumili ng kahit anong kulay at susundin ito ng buong app.',
      calc_step_period: 'Panahon ng sahod', calc_step_emp: 'Mga empleyado', calc_mode_one: 'Isang empleyado', calc_mode_multi: 'Maraming empleyado',
      calc_add: 'Magdagdag pa ng empleyado', calc_add_all: 'Idagdag lahat ng empleyado', calc_rm: 'Alisin ang empleyado', e_dup_emp: 'Nasa listahan na ang empleyadong ito.',
      save_all: 'I-save lahat sa payroll run',
      install_app: 'I-install ang app', net_online: 'Online', net_offline: 'Offline', net_syncing: 'Nagse-save…',
      net_online_tip: 'Konektado. Naka-save ang mga pagbabago sa iyong account.', net_offline_tip: 'Walang internet. Nasa device ang mga pagbabago at magsi-sync kapag bumalik ang koneksyon.', net_syncing_tip: 'Sine-save ang iyong mga pagbabago…',
      ph_title: 'Tantya ng kontribusyon sa gobyerno at buwis', ph_hint: 'Tantyahin ang bahagi ng empleyado sa SSS, PhilHealth, Pag-IBIG at withholding tax mula sa basic na sahod.',
      ph_salary: 'Basic na sahod (₱)', ph_period: 'Paraan ng pagbabayad', ph_monthly: 'Buwanan', ph_semi: 'Dalawang beses isang buwan',
      ph_note: 'Tantya mula sa 2025–2026 na iskedyul: SSS 5% bahagi ng empleyado (MSC ₱5,000–₱35,000), PhilHealth 5% hati, Pag-IBIG 2% hanggang ₱10,000, at TRAIN na buwis. Laging i-verify sa mga ahensya at BIR.',
      ph_empty: 'Maglagay ng sahod para makita ang tantya.', ph_sss_sub: 'MSC {m} · employer {er}', ph_er: 'employer {er}', ph_tax: 'Withholding tax', ph_taxable: 'taxable {n}', ph_total: 'Kabuuang bawas', ph_net: 'Tantyang take-home', toast_saved_runs: '{n} payslip ang na-save sa payroll run',
      help_title: 'Tulong', help_sub: 'Mabilis na sagot at maikling gabay.', guide: 'Mabilis na gabay', g1: 'Magdagdag ng empleyado sa pahina ng Mga Empleyado.', g2: 'Suriin ang overtime at mga bawas sa pahina ng Mga Patakaran.', g3: 'Pumunta sa Kalkulahin, pumili ng empleyado at pay period, saka ilagay ang oras.',
      g4: 'I-save ang resulta sa payroll run at buksan o i-print ang payslip.', g5: 'Gamitin ang Mga Ulat at Dashboard para suriin ang kabuuan.', about_t: 'Tungkol dito', about_d: 'Ang TalaSahod ay proyekto sa paaralan na tumatantya ng sahod sa isang work period. Hindi ito opisyal na payroll system.',
      log_emp_add: 'Nagdagdag ng empleyadong {n}', log_emp_edit: 'Na-update ang empleyadong {n}', log_emp_del: 'Binura ang empleyadong {n}', log_run_save: 'Na-save ang payslip ni {n} ({p})', log_run_del: 'Binura ang payslip ni {n}', log_runs_clear: 'Binura lahat ng payroll run',
      log_rules: 'Na-update ang mga patakaran sa sahod', log_demo: 'Na-load ang demo data', log_restore: 'Nagbalik ng backup', toast_demo: 'Na-load ang demo data',
      confirm: 'Kumpirmahin', yes_delete: 'Oo, ituloy', not_found: 'Hindi mahanap ang pahina', go_dash: 'Pumunta sa dashboard',
      lang_add: 'Magdagdag ng wika', lang_edit: 'I-edit ang wika', lang_custom: 'Mga wika mo',
      lang_add_help: 'I-type ang salin ng bawat linya sa ibaba, o i-download ang file, isalin gamit ang anumang tool, at i-import ulit. Mananatiling Ingles ang mga linyang iniwang blangko.',
      lang_name: 'Pangalan ng wika', lang_locale: 'Locale code (opsyonal)', lang_locale_help: 'Para sa format ng petsa at numero, halimbawa "ceb", "es" o "ja". Iwanang blangko para sa default.',
      lang_download: 'I-download ang file', lang_import: 'I-import ang file', lang_filter: 'I-filter ang mga linya…', lang_save: 'I-save ang wika', lang_progress: '{n} sa {total} linya ang naisalin',
      lang_err_name: 'Maglagay ng pangalan ng wika (hindi bababa sa 2 karakter).', lang_err_dup: 'Nasa listahan na ang pangalang iyon.', lang_err_locale: 'Hindi wasto ang locale code. Subukan ang "es" o "ceb", o iwanang blangko.',
      lang_err_ph: '{n} linya ang kulang ng placeholder (ang nasa loob ng kulot na bracket) mula sa tekstong Ingles. Ayusin ang naka-highlight o burahin ang laman.', lang_err_empty: 'Magsalin muna ng kahit isang linya.',
      lang_err_file: 'Hindi wastong language file ng TalaSahod ang file na iyon.', lang_err_max: 'Hanggang 8 custom na wika lang ang maaaring idagdag. Burahin muna ang isa.',
      lang_imported: '{n} linya ang na-import', lang_saved: 'Na-save ang wika', lang_deleted: 'Nabura ang wika', lang_del_confirm: 'Burahin ang wikang "{n}"? Maaari mo itong idagdag ulit.',
      lang_more: 'Iba pang wika (auto-translate)', lang_more_help: 'Pumili sa mahigit 100 wika. Awtomatikong isasalin ng Google Translate ang buong app, kaya maaaring hindi perpekto ang mga salita at may mga terminong kakaiba. Kailangan ng internet.',
      lang_more_off: 'Ibalik sa orihinal', lang_more_offline: 'Hindi ma-load ang tagasalin. Tingnan ang internet at subukan ulit.', lang_more_note: 'Salin mula sa Google Translate. Nilo-load lang kapag binuksan mo ang window na ito.', lang_more_pick: '— Pumili ng wika —'
    }
  };
  // Extra languages live in languages.js (window.MKB_LANGS = [{code, name}], window.MKB_I18N = {code: {...}})
  Object.assign(I18N, window.MKB_I18N || {});

  /* ---------- languages added by the user (saved on this device) ---------- */
  const CL_KEY = 'mkb_custom_langs', CL_MAX = 8;
  const cleanStr = x => String(x).replace(/[<>]/g, '').trim().slice(0, 2000);
  const phSig = x => (String(x).match(/\{[a-z0-9_]+\}/gi) || []).sort().join('|');            // {n}, {p}… must survive translation
  const goodTag = tag => { try { return tag ? Intl.getCanonicalLocales(tag)[0] : ''; } catch (e) { return null; } };
  function cleanStrings(obj) {
    const out = {};
    Object.keys(I18N.en).forEach(k => {
      const v = obj && obj[k];
      if (typeof v !== 'string') return;
      const c = cleanStr(v);
      if (c && c !== I18N.en[k] && phSig(c) === phSig(I18N.en[k])) out[k] = c;
    });
    return out;
  }
  function loadCustomLangs() {
    const raw = store.get(CL_KEY, []);
    if (!Array.isArray(raw)) return [];
    return raw.filter(c => c && /^x-[a-z0-9-]{1,24}$/.test(c.code) && typeof c.name === 'string' && c.strings && typeof c.strings === 'object')
      .slice(0, CL_MAX).map(c => ({ code: c.code, name: cleanStr(c.name).slice(0, 40), locale: goodTag(c.locale) || '', strings: cleanStrings(c.strings) }));
  }
  let customLangs = loadCustomLangs();
  let LANGS = [];
  function rebuildLangs() {
    customLangs.forEach(c => { I18N[c.code] = c.strings; });
    LANGS = [{ code: 'en', name: 'English' }, { code: 'fil', name: 'Filipino' }].concat(window.MKB_LANGS || []).filter(l => I18N[l.code] && !l.code.startsWith('x-'))
      .concat(customLangs.map(c => ({ code: c.code, name: c.name })));
  }
  rebuildLangs();
  function detectLang() {
    const saved = store.get('mkb_lang', null);
    if (saved && I18N[saved]) return saved;
    const n = String(navigator.language || 'en').toLowerCase();
    const pref = n.startsWith('tl') ? 'fil' : n.slice(0, 2);
    return I18N[pref] ? pref : 'en';
  }
  let lang = detectLang();
  function t(k, v) {
    let s = (I18N[lang] && I18N[lang][k] != null) ? I18N[lang][k] : (I18N.en[k] != null ? I18N.en[k] : k);
    if (v) Object.keys(v).forEach(x => { s = s.split('{' + x + '}').join(v[x]); });
    return s;
  }
  function setLang(l) {
    lang = l; store.set('mkb_lang', l);
    document.documentElement.lang = l;
    closeModal(true);
    render();
  }
  const langOptions = () => LANGS.map(l => `<option value="${esc(l.code)}" ${lang === l.code ? 'selected' : ''}>${esc(l.name)}</option>`).join('') + `<option value="__more">🌐 ${esc(t('lang_more'))}</option>`;
  const langSelect = () => `<select class="lang-select" data-lang aria-label="${esc(t('lang'))}">${langOptions()}</select>`;
  const themeBtn = () => `<button type="button" class="pill-btn" data-act="theme" title="${esc(t('theme_toggle'))}">${document.documentElement.getAttribute('data-theme') === 'dark' ? esc(t('theme_light')) : esc(t('theme_dark'))}</button>`;

  /* ---------- theme ---------- */
  const root = document.documentElement;
  root.setAttribute('data-theme', store.get('mkb_theme', 'light'));
  root.setAttribute('data-palette', store.get('mkb_palette', 'rose'));
  const applyCustomColor = hex => {
    if (!/^#[0-9a-f]{6}$/i.test(hex)) hex = '#e0306f';
    root.style.setProperty('--custom', hex);
    root.style.setProperty('--custom-rgb', [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)).join(','));
  };
  applyCustomColor(store.get('mkb_custom', '#e0306f'));
  root.lang = lang;

  /* =========================================================
     DATABASE LAYER (browser local storage, per account)
     ========================================================= */
  const DEFAULT_RULES = () => ({
    otOptions: [
      { id: 'ot1', label: 'Ordinary day', key: 'ot_ordinary', mult: 1.25 },
      { id: 'ot2', label: 'Rest day / special holiday', key: 'ot_rest', mult: 1.3 },
      { id: 'ot3', label: 'Custom', key: 'ot_custom', mult: 1.5 },
      { id: 'ot4', label: 'Regular holiday', key: 'ot_reg_hol', mult: 2 },
      { id: 'ot5', label: 'Rest day + regular holiday', key: 'ot_rest_hol', mult: 2.6 }
    ],
    deductions: [
      { id: 'sss', name: 'SSS', mode: 'percent', value: 5, enabled: true },
      { id: 'philhealth', name: 'PhilHealth', mode: 'percent', value: 2.5, enabled: true },
      { id: 'pagibig', name: 'Pag-IBIG', mode: 'fixed', value: 200, enabled: true },
      { id: 'tax', name: 'Withholding tax', mode: 'percent', value: 5, enabled: true },
      { id: 'other', name: 'Other deductions', mode: 'fixed', value: 0, enabled: false }
    ]
  });
  const otLabel = o => (o.key && I18N.en[o.key] === o.label) ? t(o.key) : o.label;

  /* =========================================================
     FIREBASE BACKEND  (Firebase Authentication + Cloud Firestore)
     ---------------------------------------------------------
     SETUP: see FIREBASE_SETUP.md, then paste your web-app config below
     (Firebase console -> Project settings -> Your apps -> Web app -> SDK config).
     Accounts live in Firebase Auth; each user's payroll data is one Firestore
     document at users/{uid}, so it follows the account to any browser or device.
     api() keeps the same calls and response shapes the rest of the app uses.
     ========================================================= */
  const FIREBASE_CONFIG = {
    apiKey: "AIzaSyAVEE3NwLPyx-uqFUhUD6AYatIeP9Tr6-0",
    authDomain: "talasahod-653b1.firebaseapp.com",
    projectId: "talasahod-653b1",
    storageBucket: "talasahod-653b1.firebasestorage.app",
    messagingSenderId: "386691009544",
    appId: "1:386691009544:web:5e774085953aa62f0755bd"
  };
  const fbReady = () => !!FIREBASE_CONFIG.apiKey && !String(FIREBASE_CONFIG.apiKey).startsWith('PASTE_');
  const FB_VER = '10.14.1';
  let fbPromise = null;
  function fb() {
    if (!fbReady()) return Promise.reject(new Error('not-configured'));
    if (fbPromise) return fbPromise;
    const base = 'https://www.gstatic.com/firebasejs/' + FB_VER + '/';
    fbPromise = Promise.all([import(base + 'firebase-app.js'), import(base + 'firebase-auth.js'), import(base + 'firebase-firestore.js')])
      .then(([appM, A, F]) => {
        const app = appM.initializeApp(FIREBASE_CONFIG);
        const auth = A.getAuth(app);
        let db;
        try {   // keeps a copy of your data on this device and queues changes made offline
          db = F.initializeFirestore(app, { localCache: F.persistentLocalCache({ tabManager: F.persistentMultipleTabManager() }) });
        } catch (e) { db = F.getFirestore(app); }
        // resolves once Firebase has restored any saved login
        const ready = new Promise(res => { const off = A.onAuthStateChanged(auth, () => { off(); res(); }); });
        return { auth, db, A, F, ready };
      })
      .catch(e => { fbPromise = null; throw e; });
    return fbPromise;
  }

  const DB_KEY = 'mkb_db';   // old browser-only storage, read once to migrate existing data
  function legacyData(email) {
    const d = store.get(DB_KEY, null), u = d && d.users && d.users[String(email || '').toLowerCase()];
    return u && u.data && ((u.data.employees || []).length || (u.data.runs || []).length) ? u.data : null;
  }
  const cleanData = d => JSON.parse(JSON.stringify(normData(d)));   // Firestore rejects undefined values

  // Loads the user's cloud profile; creates it on first sign-in (bringing over any old local data).
  async function loadProfile(x, fu, nameHint) {
    const ref = x.F.doc(x.db, 'users', fu.uid);
    let snap;
    if (navigator.onLine === false) {   // offline: use the copy saved on this device
      try { snap = await x.F.getDocFromCache(ref); } catch (e) { throw Object.assign(new Error('offline'), { code: 'unavailable' }); }
    } else snap = await x.F.getDoc(ref);
    const fallback = nameHint || fu.displayName || String(fu.email || '').split('@')[0];
    if (snap.exists()) {
      const p = snap.data();
      return { name: p.name || fallback, photo: p.photo || '', data: normData(p.data) };
    }
    const data0 = normData(legacyData(fu.email));
    await x.F.setDoc(ref, { name: fallback, photo: '', email: fu.email || '', data: cleanData(data0), created: x.F.serverTimestamp() });
    return { name: fallback, photo: '', data: data0 };
  }

  function fbError(e, route) {
    const c = (e && e.code) || '';
    if (c === 'auth/email-already-in-use') return { ok: false, status: 409, error: 'exists' };
    if (c === 'auth/invalid-email') return { ok: false, status: 400, error: 'email' };
    if (c === 'auth/weak-password') return { ok: false, status: 400, error: 'password' };
    if (c === 'auth/too-many-requests') return { ok: false, status: 429, retryAfter: 60 };
    if (c === 'auth/popup-closed-by-user' || c === 'auth/cancelled-popup-request') return { ok: false, status: 499, error: 'cancelled' };
    if (c === 'auth/requires-recent-login') return { ok: false, status: 403, error: 'recent' };
    if (c === 'auth/network-request-failed' || c === 'unavailable') return { ok: false, status: 0, error: 'network' };
    if (['auth/invalid-credential', 'auth/wrong-password', 'auth/user-not-found', 'auth/invalid-login-credentials'].includes(c))
      return route === 'POST /api/password' ? { ok: false, status: 400, error: 'current' } : { ok: false, status: 401, error: 'login' };
    if (c === 'permission-denied') return { ok: false, status: 500, error: 'rules' };
    return { ok: false, status: 500, error: 'storage' };
  }

  async function api(method, url, body) {
    body = body || {};
    const route = method + ' ' + url;
    let x;
    try { x = await fb(); } catch (e) { return { ok: false, status: 0, error: 'config' }; }
    const { auth, db, A, F } = x;
    try {
      await x.ready;
      const fu = auth.currentUser;
      switch (route) {
        case 'GET /api/me': {
          if (!fu) return { ok: false, status: 401 };
          const p = await loadProfile(x, fu);
          return { ok: true, status: 200, user: { email: fu.email, name: p.name, photo: p.photo }, data: p.data };
        }
        case 'POST /api/signup': {
          const email = String(body.email || '').trim().toLowerCase(), name = String(body.name || '').trim();
          if (!emailOk(email)) return { ok: false, status: 400, error: 'email' };
          if (name.length < 2) return { ok: false, status: 400, error: 'name' };
          if (String(body.password || '').length < 6) return { ok: false, status: 400, error: 'password' };
          await A.setPersistence(auth, A.browserLocalPersistence);
          const cred = await A.createUserWithEmailAndPassword(auth, email, body.password);
          try { await A.updateProfile(cred.user, { displayName: name }); } catch (e) { /* name is also stored in Firestore */ }
          const p = await loadProfile(x, cred.user, name);
          return { ok: true, status: 201, user: { email, name: p.name, photo: p.photo }, data: p.data };
        }
        case 'POST /api/login': {
          const email = String(body.email || '').trim().toLowerCase();
          await A.setPersistence(auth, body.remember ? A.browserLocalPersistence : A.browserSessionPersistence);
          const cred = await A.signInWithEmailAndPassword(auth, email, String(body.password || ''));
          const p = await loadProfile(x, cred.user);
          return { ok: true, status: 200, user: { email: cred.user.email, name: p.name, photo: p.photo }, data: p.data };
        }
        case 'POST /api/google': {
          await A.setPersistence(auth, A.browserLocalPersistence);
          const cred = await A.signInWithPopup(auth, new A.GoogleAuthProvider());
          const p = await loadProfile(x, cred.user);
          return { ok: true, status: 200, user: { email: cred.user.email, name: p.name, photo: p.photo }, data: p.data };
        }
        case 'POST /api/reset': {
          const email = String(body.email || '').trim().toLowerCase();
          if (!emailOk(email)) return { ok: false, status: 400, error: 'email' };
          await A.sendPasswordResetEmail(auth, email);
          return { ok: true, status: 200 };
        }
        case 'POST /api/logout':
          await A.signOut(auth);
          return { ok: true, status: 200 };
        case 'PUT /api/data':
          if (!fu) return { ok: false, status: 401 };
          {
            // Offline, the write is stored on this device and sent automatically when the connection returns.
            const w = F.updateDoc(F.doc(db, 'users', fu.uid), { data: cleanData(body.data), updated: F.serverTimestamp() });
            w.catch(() => { /* handled below or after the timeout */ });
            await Promise.race([w, new Promise(r => setTimeout(r, 4000))]);
          }
          return { ok: true, status: 200 };
        case 'PUT /api/profile': {
          if (!fu) return { ok: false, status: 401 };
          const name = String(body.name || '').trim();
          if (name.length < 2) return { ok: false, status: 400, error: 'name' };
          const photo = String(body.photo || '');
          if (photo && !/^a:\d{1,2}$/.test(photo) && !(photo.startsWith('data:image/jpeg;base64,') && photo.length < 80000)) return { ok: false, status: 400, error: 'photo' };
          await F.updateDoc(F.doc(db, 'users', fu.uid), { name, photo });
          try { await A.updateProfile(fu, { displayName: name }); } catch (e) { /* ignore */ }
          return { ok: true, status: 200, user: { email: fu.email, name, photo } };
        }
        case 'POST /api/password': {
          if (!fu) return { ok: false, status: 401 };
          const next = String(body.next || '');
          if (next.length < 6) return { ok: false, status: 400, error: 'password' };
          if (fu.providerData.some(p => p.providerId === 'password')) {
            await A.reauthenticateWithCredential(fu, A.EmailAuthProvider.credential(fu.email, String(body.current || '')));
            await A.updatePassword(fu, next);
          } else {
            await A.linkWithCredential(fu, A.EmailAuthProvider.credential(fu.email, next));   // Google account adds a password
          }
          return { ok: true, status: 200 };
        }
        case 'DELETE /api/account': {
          if (!fu) return { ok: false, status: 401 };
          await F.deleteDoc(F.doc(db, 'users', fu.uid));
          await A.deleteUser(fu);
          return { ok: true, status: 200 };
        }
        default:
          return { ok: false, status: 404 };
      }
    } catch (e) {
      } catch (e) {
      console.error('Firebase error:', route, e.code, e.message);
      return fbError(e, route);
    }
  }

  let user = null;      // { email, name }
  let data = null;      // { employees, runs, rules, settings, log }
  let current = null;   // latest calculation (unsaved or just saved)
  let draft = {};       // calculator form values kept while navigating
  const ui = { empQ: '', empDept: '', runPeriod: 'all', runQ: '', repYear: '' };

  function normData(d) {
    d = d || {};
    return {
      employees: Array.isArray(d.employees) ? d.employees : [],
      runs: Array.isArray(d.runs) ? d.runs : [],
      rules: d.rules && Array.isArray(d.rules.otOptions) && Array.isArray(d.rules.deductions) ? d.rules : DEFAULT_RULES(),
      settings: d.settings && typeof d.settings === 'object' ? d.settings : { company: '' },
      log: Array.isArray(d.log) ? d.log : []
    };
  }
  function setSession(res) {
    user = { email: res.user.email, name: res.user.name, photo: res.user.photo || '' };
    data = normData(res.data);
  }
  // Changes are sent to the server shortly after they happen (one request at a time).
  let saveTimer = null, saving = false, dirty = false;
  function saveData() {
    if (!user) return;
    dirty = true;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(pushData, 250);
  }
  async function pushData() {
    if (saving || !user || !dirty) return;
    saving = true; dirty = false; setNet('syncing');
    const res = await api('PUT', '/api/data', { data });
    saving = false; setNet('online');
    if (!res.ok) {
      if (res.status === 401) { user = null; data = null; toast(t('err_login_bad')); go('/login'); return; }
      dirty = true; toast(t('err_save'));
      clearTimeout(saveTimer); saveTimer = setTimeout(pushData, 4000);
      return;
    }
    if (dirty) pushData();
  }
  async function flushData() {
    clearTimeout(saveTimer);
    while (saving) await new Promise(r => setTimeout(r, 50));
    if (dirty) await pushData();
  }
  // If the tab is hidden with a change still waiting, send it right away (best effort).
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden' && dirty && user && !saving) { clearTimeout(saveTimer); pushData(); }
  });
  function logAct(k, v) {
    data.log.unshift({ k, v: v || {}, at: new Date().toISOString() });
    data.log = data.log.slice(0, 40);
  }

  /* =========================================================
     MODALS (generic) + confirm dialog
     ========================================================= */
  let askResolve = null;
  function openModal(html, wide) {
    const m = $('#modal');
    m.innerHTML = `<div class="modal-backdrop" data-act="close-modal"></div>
      <div class="modal-card${wide ? ' wide' : ''}" role="dialog" aria-modal="true"><button class="modal-close" data-act="close-modal" aria-label="${esc(t('close'))}">×</button>${html}</div>`;
    m.hidden = false;
    const f = $('input:not([type=hidden]):not([type=file]), select', m);
    if (f) setTimeout(() => f.focus(), 30);
  }
  function closeModal(silent) {
    const m = $('#modal');
    if (m.hidden) return;
    m.hidden = true; m.innerHTML = '';
    if (askResolve) { const r = askResolve; askResolve = null; if (!silent) r(false); else r(false); }
  }
  function ask(msg, okLabel) {
    return new Promise(res => {
      askResolve = res;
      openModal(`<h3 class="mt">${esc(t('confirm'))}</h3><p>${esc(msg)}</p>
        <div class="actions"><button type="button" class="btn danger" data-act="ask-yes">${esc(okLabel || t('yes_delete'))}</button><button type="button" class="btn ghost" data-act="close-modal">${esc(t('cancel'))}</button></div>`);
    });
  }

  /* =========================================================
     ROUTER
     ========================================================= */
  const APP_PAGES = ['dashboard', 'calculate', 'employees', 'runs', 'reports', 'tools', 'rules', 'settings', 'help'];
  const NAV_ICONS = { dashboard: 'D', calculate: '₱', employees: 'E', runs: 'R', reports: 'P', tools: 'T', rules: '§', settings: 'S', help: '?' };
  const go = p => { if (location.hash === '#' + p) render(); else location.hash = '#' + p; };
  const routePath = () => { const h = location.hash.replace(/^#/, ''); return h || '/'; };
  let pendingScroll = null;

  function render() {
    closeMenus();
    let p = routePath();
    const app = $('#app');
    document.title = t('brand') + ' – Payroll Estimator';
    if (p.startsWith('/app')) {
      if (!user) { go('/login'); return; }
      const page = p.split('/')[2] || 'dashboard';
      if (!APP_PAGES.includes(page)) { app.innerHTML = notFound(); return; }
      app.innerHTML = appShell(page);
      afterAppRender(page);
      window.scrollTo(0, 0);
    } else if (p === '/login' || p === '/signup') {
      if (user) { go('/app/dashboard'); return; }
      app.innerHTML = authPage(p === '/signup' ? 'signup' : 'login');
      setupGoogle();
    } else if (p === '/') {
      app.innerHTML = homePage();
      setupReveal();
      if (pendingScroll) { const id = pendingScroll; pendingScroll = null; setTimeout(() => { const el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: 'smooth' }); }, 30); }
      else window.scrollTo(0, 0);
    } else {
      app.innerHTML = notFound();
    }
  }
  function notFound() {
    return `<div class="section" style="text-align:center;padding-top:120px"><h2>${esc(t('not_found'))}</h2><p class="muted" style="margin:10px 0 20px">404</p><a class="btn" href="#${user ? '/app/dashboard' : '/'}">${esc(user ? t('go_dash') : t('nav_home'))}</a></div>`;
  }
  function closeMenus() { const n = $('.nav'); if (n) n.classList.remove('open'); const a = $('.app'); if (a) a.classList.remove('side-open'); }

  /* =========================================================
     PUBLIC PAGES
     ========================================================= */
  function publicNav() {
    return `<header class="nav">
      <a href="#/" class="brand"><span class="brand-mark">₱</span>${esc(t('brand'))}</a>
      <nav class="nav-links" aria-label="Main">
        <a href="#/" data-scroll="top">${esc(t('nav_home'))}</a>
        <a href="#/" data-scroll="features">${esc(t('nav_features'))}</a>
        <a href="#/" data-scroll="how">${esc(t('nav_how'))}</a>
        <a href="#/" data-scroll="faq">${esc(t('nav_faq'))}</a>
      </nav>
      <div class="nav-actions">
        ${langSelect()}${themeBtn()}
        ${user
          ? `<a class="btn small" href="#/app/dashboard">${esc(t('nav_dashboard'))}</a>`
          : `<a class="btn small ghost" href="#/login">${esc(t('nav_login'))}</a><a class="btn small" href="#/signup">${esc(t('nav_signup'))}</a>`}
        <button type="button" class="pill-btn menu-btn" data-act="toggle-nav" aria-label="${esc(t('menu'))}">☰</button>
      </div>
    </header>`;
  }
  function footer() {
    return `<footer class="footer-wrap"><div class="footer-card">
      <div class="footer-links"><a href="#/" data-scroll="features">${esc(t('nav_features'))}</a><a href="#/" data-scroll="faq">${esc(t('nav_faq'))}</a>${user ? '' : `<a href="#/login">${esc(t('nav_login'))}</a><a href="#/signup">${esc(t('nav_signup'))}</a>`}</div>
      <p class="credits">${esc(t('foot_credit'))}</p>
      <p class="copy">© ${new Date().getFullYear()} ${esc(t('brand'))} · ${esc(t('foot_copy'))}</p></div></footer>`;
  }
  function homePage() {
    const feats = [['₱', 'f1'], ['⌗', 'f2'], ['≣', 'f3'], ['▤', 'f4'], ['◔', 'f5'], ['⚒', 'f6'], ['§', 'f7'], ['⇅', 'f8']];
    return `${publicNav()}
    <main id="top">
      <div class="hero-wrap"><section class="hero">
        <div>
          <span class="badge">${esc(t('hero_badge'))}</span>
          <h1><span>${esc(t('hero_title_a'))}</span> ${esc(t('hero_title_b'))}</h1>
          <p class="lead">${esc(t('hero_lead'))}</p>
          <div class="hero-btns">
            ${user ? `<a class="btn big" href="#/app/dashboard">${esc(t('open_dashboard'))}</a>`
                   : `<a class="btn big" href="#/signup">${esc(t('get_started'))}</a><a class="btn big ghost" href="#/login">${esc(t('nav_login'))}</a>`}
          </div>
        </div>
        <div class="slip-frame" aria-hidden="true"><div class="slip">
          <div class="slip-top"><span>${esc(t('sample_slip'))}</span><small>Nov 16 – 30</small></div>
          <div class="slip-row"><span>${esc(t('s_regular'))}</span><b>₱10,560.00</b></div>
          <div class="slip-row"><span>${esc(t('s_ot'))}</span><b>₱825.00</b></div>
          <div class="slip-row"><span>${esc(t('s_allow'))}</span><b>₱515.00</b></div>
          <div class="slip-row gross"><span>${esc(t('s_gross'))}</span><b>₱11,900.00</b></div>
          <div class="slip-row ded"><span>${esc(t('s_ded'))}</span><b>−₱1,628.00</b></div>
          <div class="slip-net"><span>${esc(t('s_net'))}</span><b>₱10,272.00</b></div>
        </div></div>
      </section></div>

      <div class="strip reveal"><div><b>₱0</b><span>${esc(t('strip1'))}</span></div><div><b>100%</b><span>${esc(t('strip2'))}</span></div><div><b>EN · FIL</b><span>${esc(t('strip3'))}</span></div><div><b>☾ ☀</b><span>${esc(t('strip4'))}</span></div></div>

      <section id="features" class="section reveal">
        <h2 class="title">${esc(t('feat_title'))}<i></i></h2>
        <p class="sub">${esc(t('feat_sub'))}</p>
        <div class="grid3">${feats.map(f => `<article class="soft-card"><div class="feat-ico">${f[0]}</div><h3>${esc(t(f[1] + 't'))}</h3><p>${esc(t(f[1] + 'd'))}</p></article>`).join('')}</div>
      </section>

      <section id="how" class="band lavender reveal">
        <h2 class="title">${esc(t('how_title'))}<i></i></h2>
        <ol class="timeline">${[1, 2, 3, 4].map(i => `<li><div><h3>${esc(t('h' + i + 't'))}</h3><p>${esc(t('h' + i + 'd'))}</p></div></li>`).join('')}</ol>
        <p class="note">${esc(t('how_note'))}</p>
      </section>

      <section id="faq" class="section reveal">
        <h2 class="title">${esc(t('faq_title'))}<i></i></h2>
        <div class="faq">${[1, 2, 3, 4].map(i => `<details><summary>${esc(t('q' + i))}</summary><p>${esc(t('a' + i))}</p></details>`).join('')}</div>
      </section>

      <section class="section reveal"><div class="cta">
        <h2>${esc(t('cta_title'))}</h2><p>${esc(t('cta_text'))}</p>
        <a class="btn big" href="#${user ? '/app/dashboard' : '/signup'}">${esc(user ? t('open_dashboard') : t('get_started'))}</a>
      </div></section>
    </main>${footer()}`;
  }
  function setupReveal() {
    const reveals = $$('.reveal');
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver(entries => {
        entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
      }, { threshold: 0.1 });
      reveals.forEach(el => io.observe(el));
    } else reveals.forEach(el => el.classList.add('in'));
  }

  /* ---------- auth pages ---------- */
  function authPage(mode) {
    const login = mode === 'login';
    return `<div class="auth-page">
      <aside class="auth-side">
        <a href="#/" class="brand"><span class="brand-mark">₱</span>${esc(t('brand'))}</a>
        <div><h2>${esc(t('auth_side_h'))}</h2><p>${esc(t('auth_side_p'))}</p>
          <ul><li>${esc(t('auth_b1'))}</li><li>${esc(t('auth_b2'))}</li><li>${esc(t('auth_b3'))}</li></ul></div>
        <small class="muted">${esc(t('foot_credit'))}</small>
      </aside>
      <section class="auth-main">
        <div class="auth-top"><a class="pill-btn" href="#/" style="display:inline-flex;align-items:center">${esc(t('back_home'))}</a>${langSelect()}${themeBtn()}</div>
        <div class="auth-box">
          <h1>${esc(login ? t('login_title') : t('signup_title'))}</h1>
          <p class="muted">${esc(login ? t('login_sub') : t('signup_sub'))}</p>
          <p id="authMsg" class="auth-msg" role="alert"></p>
          <div class="google-wrap"><div id="googleBtn" class="google-btn-slot"></div></div>
          <div class="or-divider"><span>${esc(t('google_btn_note'))}</span></div>
          ${login ? `
          <form id="loginForm" novalidate>
            <div class="field"><label for="loginEmail">${esc(t('email'))}</label><input id="loginEmail" type="email" autocomplete="email" placeholder="you@email.com"></div>
            <div class="field"><label for="loginPass">${esc(t('password'))}</label>
              <div class="pass"><input id="loginPass" type="password" autocomplete="current-password" placeholder="${esc(t('ph_pw'))}"><button type="button" data-act="toggle-pass" data-target="loginPass">${esc(t('show'))}</button></div></div>
            <div class="row-between"><label class="chk"><input type="checkbox" id="loginRemember" checked><span>${esc(t('remember'))}</span></label><button type="button" class="link" data-act="forgot">${esc(t('forgot_pw'))}</button></div>
            <button class="btn big full" type="submit">${esc(t('login_btn'))}</button>
            <p class="switch">${esc(t('no_account'))} <a class="link" href="#/signup">${esc(t('nav_signup'))}</a></p>
          </form>` : `
          <form id="signupForm" novalidate>
            <div class="field"><label for="signupName">${esc(t('full_name'))}</label><input id="signupName" type="text" autocomplete="name" placeholder="${esc(t('ph_name'))}"></div>
            <div class="field"><label for="signupEmail">${esc(t('email'))}</label><input id="signupEmail" type="email" autocomplete="email" placeholder="you@email.com"></div>
            <div class="field"><label for="signupPass">${esc(t('password'))}</label>
              <div class="pass"><input id="signupPass" type="password" autocomplete="new-password" placeholder="${esc(t('ph_pw_new'))}"><button type="button" data-act="toggle-pass" data-target="signupPass">${esc(t('show'))}</button></div>
              <div class="meter" aria-hidden="true"><i id="pwBar"></i></div><span class="meter-label" id="pwLabel">${esc(t('pw_strength'))}</span></div>
            <div class="field"><label for="signupPass2">${esc(t('confirm_pw'))}</label><input id="signupPass2" type="password" autocomplete="new-password" placeholder="${esc(t('ph_repeat'))}"></div>
            <button class="btn big full" type="submit">${esc(t('signup_btn'))}</button>
            <p class="switch">${esc(t('have_account'))} <a class="link" href="#/login">${esc(t('nav_login'))}</a></p>
          </form>`}
        </div>
      </section>
    </div>`;
  }
  const setAuthMsg = (m, ok) => { const e = $('#authMsg'); if (e) { e.textContent = m; e.classList.toggle('ok', !!ok); } };
  function pwScore(p) {
    let s = 0;
    if (p.length >= 6) s++;
    if (p.length >= 10) s++;
    if (/[a-z]/.test(p) && /[A-Z]/.test(p)) s++;
    if (/\d/.test(p) && /[^A-Za-z0-9]/.test(p)) s++;
    return Math.min(s, 4);
  }
  function updatePwMeter(p) {
    const s = p ? Math.max(1, pwScore(p)) : 0;
    const bar = $('#pwBar'), lab = $('#pwLabel');
    if (!bar) return;
    bar.style.width = (s * 25) + '%';
    bar.style.background = ['var(--danger)', 'var(--danger)', 'var(--warn)', 'var(--lav)', 'var(--ok)'][s];
    lab.textContent = s ? t('pw_strength') + ': ' + t(['', 'pw_weak', 'pw_fair', 'pw_good', 'pw_strong'][s]) : t('pw_strength');
  }
  const authBusy = (form, on) => { const b = $('button[type=submit]', form); if (b) b.disabled = on; };

  async function doSignup(e) {
    e.preventDefault();
    const name = $('#signupName').value.trim();
    const email = $('#signupEmail').value.trim().toLowerCase();
    const p1 = $('#signupPass').value, p2 = $('#signupPass2').value;
    if (name.length < 2) return setAuthMsg(t('err_name'));
    if (!emailOk(email)) return setAuthMsg(t('err_email'));
    if (p1.length < 6) return setAuthMsg(t('err_pw_len'));
    if (p1 !== p2) return setAuthMsg(t('err_pw_match'));
    authBusy(e.target, true);
    const res = await api('POST', '/api/signup', { name, email, password: p1 });
    authBusy(e.target, false);
    if (!res.ok) {
      return setAuthMsg(res.status === 0 ? t('err_server') : res.error === 'exists' ? t('err_exists') : res.error === 'email' ? t('err_email')
        : res.error === 'name' ? t('err_name') : res.error === 'password' ? t('err_pw_len') : t('err_generic'));
    }
    setSession(res);
    current = null; draft = {};
    toast(t('toast_created'));
    go('/app/dashboard');
  }
  async function doLogin(e) {
    e.preventDefault();
    const email = $('#loginEmail').value.trim().toLowerCase();
    const pw = $('#loginPass').value;
    if (!emailOk(email) || !pw) return setAuthMsg(t('err_login_empty'));
    authBusy(e.target, true);
    const res = await api('POST', '/api/login', { email, password: pw, remember: $('#loginRemember').checked });
    authBusy(e.target, false);
    if (!res.ok) {
      return setAuthMsg(res.status === 0 ? t('err_server') : res.status === 429 ? t('err_locked', { s: res.retryAfter || 30 }) : res.status === 401 ? t('err_login_bad') : t('err_generic'));
    }
    setSession(res);
    current = null; draft = {};
    toast(t('toast_signed'));
    go('/app/dashboard');
  }
  /* =========================================================
     GOOGLE SIGN-IN (Firebase Authentication popup)
     Enable the Google provider in Firebase console -> Authentication -> Sign-in method.
     ========================================================= */
  const GOOGLE_G_SVG = '<svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.4-4.1 7-10.1 7-17.6z"/><path fill="#FBBC05" d="M10.5 28.7c-.5-1.5-.8-3-.8-4.7s.3-3.2.8-4.7l-7.9-6.1C.9 16.4 0 20.1 0 24s.9 7.6 2.6 10.8l7.9-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.3-8.3 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z"/></svg>';
  function setupGoogle() {
    const slot = $('#googleBtn');
    if (!slot) return;
    slot.innerHTML = `<button type="button" class="btn ghost full g-fallback" data-act="${fbReady() ? 'google-signin' : 'google-off'}">${GOOGLE_G_SVG}<span>${esc(t('google_btn'))}</span></button>`;
    if (fbReady()) fb().catch(() => { /* reported when the user tries to sign in */ });   // preload so the popup opens instantly
  }
  async function googleSignIn(btn) {
    btn.disabled = true;
    const res = await api('POST', '/api/google', {});
    btn.disabled = false;
    if (!res.ok) { if (res.status === 499) return; return setAuthMsg(res.status === 0 ? t('err_server') : t('err_google')); }
    setSession(res);
    current = null; draft = {};
    toast(t('toast_signed'));
    go('/app/dashboard');
  }

  function openReset() {
    const pre = ($('#loginEmail') && $('#loginEmail').value.trim()) || '';
    openModal(`<h3 class="mt">${esc(t('reset_title'))}</h3><p class="muted" style="margin-bottom:14px">${esc(t('reset_help'))}</p>
      <form id="resetForm" novalidate>
        <div class="field"><label for="resetEmail">${esc(t('email'))}</label><input id="resetEmail" type="email" autocomplete="email" placeholder="you@email.com" value="${esc(pre)}"></div>
        <p id="resetMsg" class="form-error" role="alert"></p>
        <div class="actions"><button type="submit" class="btn big">${esc(t('reset_btn'))}</button><button type="button" class="btn ghost" data-act="close-modal">${esc(t('cancel'))}</button></div>
      </form>`);
  }
  async function submitReset(e) {
    e.preventDefault();
    const msg = $('#resetMsg'), email = $('#resetEmail').value.trim().toLowerCase();
    msg.style.color = '';
    if (!emailOk(email)) { msg.textContent = t('err_email'); return; }
    const btn = $('button[type=submit]', e.target); btn.disabled = true;
    const res = await api('POST', '/api/reset', { email });
    btn.disabled = false;
    if (!res.ok) {
      msg.textContent = res.status === 0 ? t('err_server') : res.status === 429 ? t('err_locked', { s: res.retryAfter || 60 }) : res.error === 'email' ? t('err_email') : t('err_generic');
      return;
    }
    msg.style.color = 'var(--ok)';
    msg.textContent = t('reset_sent');
  }

  async function logout() {
    await flushData();
    await api('POST', '/api/logout', {});
    user = null; data = null; current = null; draft = {};
    toast(t('toast_out'));
    go('/');
  }

  /* =========================================================
     APP SHELL
     ========================================================= */
  function appShell(page) {
    const initial = user.name.trim().charAt(0).toUpperCase() || '?';
    return `<div class="app">
      <aside class="sidebar" aria-label="Sidebar">
        <a href="#/" class="brand"><span class="brand-mark">₱</span>${esc(t('brand'))}</a>
        ${APP_PAGES.map(p => `<a class="side-link${p === page ? ' active' : ''}" href="#/app/${p}"><span class="ico">${NAV_ICONS[p]}</span>${esc(t('nav_' + p))}</a>`).join('')}
        <div class="side-foot"><button type="button" class="side-link side-out" data-act="logout"><span class="ico">⏻</span>${esc(t('nav_logout'))}</button><div class="credit">${esc(t('foot_credit'))}</div></div>
      </aside>
      <div class="side-scrim" data-act="toggle-side"></div>
      <div class="main">
        <header class="topbar">
          <div style="display:flex;align-items:center;gap:10px"><button type="button" class="pill-btn menu-btn" data-act="toggle-side" aria-label="${esc(t('menu'))}">☰</button><h1>${esc(t('nav_' + page))}</h1></div>
          <div class="gsearch"><span class="gs-ico" aria-hidden="true">⌕</span><input id="gSearch" type="search" autocomplete="off" placeholder="${esc(t('gs_ph'))}" aria-label="${esc(t('gs_ph'))}"><div id="gResults" class="gs-results" hidden></div></div>
          <div class="top-actions"><span id="netStatus" class="net-pill" role="status" aria-live="polite"></span><button type="button" class="pill-btn" id="installBtn" data-act="install" hidden>${esc(t('install_app'))}</button>${langSelect()}${themeBtn()}
            <div class="userbox"><button type="button" class="avatar" data-act="toggle-user" aria-label="Account">${avatarHTML(user.photo, user.name)}</button>
              <div class="usermenu" id="userMenu" hidden>
                <div class="who who-cell">${avatarHTML(user.photo, user.name, 'sm')}<div><b>${esc(user.name)}</b><small>${esc(user.email)}</small></div></div>
                <a href="#/app/settings">${esc(t('nav_settings'))}</a><a href="#/app/help">${esc(t('nav_help'))}</a><a href="#/">${esc(t('nav_home'))}</a>
                <button type="button" data-act="logout">${esc(t('nav_logout'))}</button>
              </div></div>
          </div>
        </header>
        <main class="content">${pageHTML(page)}</main>
      </div></div>`;
  }
  function pageHTML(page) {
    return ({ dashboard: dashView, calculate: calcView, employees: empView, runs: runsView, reports: repView, tools: toolsView, rules: rulesView, settings: settingsView, help: helpView })[page]();
  }
  /* ---------- top bar search (pages + employees) ---------- */
  function gsUpdate(inp) {
    const box = $('#gResults'), q = inp.value.trim().toLowerCase();
    if (!q) { box.hidden = true; box.innerHTML = ''; return; }
    const pages = APP_PAGES.filter(p => t('nav_' + p).toLowerCase().includes(q)).map(p => ({ go: p, label: t('nav_' + p), sub: t('gs_page') }));
    const emps = data.employees.filter(e => (e.name + ' ' + e.code + ' ' + (e.position || '')).toLowerCase().includes(q)).slice(0, 5).map(e => ({ go: 'employees', q: e.name, label: e.name, sub: e.code + (e.position ? ' · ' + e.position : ''), photo: e.photo }));
    const items = pages.slice(0, 4).concat(emps);
    box.innerHTML = items.length ? items.map(i => `<button type="button" data-act="gs-go" data-go="${esc(i.go)}" data-q="${esc(i.q || '')}">${i.q ? avatarHTML(i.photo, i.label, 'sm') : '<i class="pic sm init">›</i>'}<span><b>${esc(i.label)}</b><small>${esc(i.sub)}</small></span></button>`).join('') : `<p class="gs-none">${esc(t('gs_none'))}</p>`;
    box.hidden = false;
  }
  function gsGo(el) {
    ui.empQ = el.dataset.q || '';
    const same = location.hash === '#/app/' + el.dataset.go;
    location.hash = '#/app/' + el.dataset.go;
    if (same) render();
  }
  document.addEventListener('mousedown', e => { if (!e.target.closest('.gsearch')) { const b = $('#gResults'); if (b) b.hidden = true; } });
  document.addEventListener('keydown', e => {
    if (e.target && e.target.id === 'gSearch') {
      if (e.key === 'Enter') { const f = $('#gResults button'); if (f) { e.preventDefault(); gsGo(f); } }
      if (e.key === 'Escape') { e.target.value = ''; gsUpdate(e.target); }
    }
  });

  /* ---------- connection / sync status ---------- */
  let netState = '';
  function setNet(s) {
    if (s) netState = s;
    const el = $('#netStatus'); if (!el) return;
    const st = navigator.onLine === false ? 'offline' : (netState === 'syncing' ? 'syncing' : 'online');
    el.className = 'net-pill ' + st;
    el.innerHTML = '<i></i>' + esc(t('net_' + st));
    el.title = t('net_' + st + '_tip');
  }
  let installEvt = null;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; const b = $('#installBtn'); if (b) b.hidden = false; });
  window.addEventListener('appinstalled', () => { installEvt = null; const b = $('#installBtn'); if (b) b.hidden = true; });
  function afterAppRender(page) {
    setNet(); { const b = $('#installBtn'); if (b) b.hidden = !installEvt; }
    if (page === 'calculate') { renderResults(); }
    if (page === 'employees') renderEmpBody();
    if (page === 'runs') renderRunsBody();
    if (page === 'tools') { updateConv(); updateTh(); updatePh(); }
  }

  /* ---------- shared pay helpers ---------- */
  function compute(v) {
    const regularPay = r2(v.regHours * v.rate);
    const otPay = r2(v.otHours * v.rate * v.otMult);
    const allowance = r2(v.bonus);
    const gross = r2(regularPay + otPay + allowance);
    const deductions = v.deductions.map(d => ({ id: d.id, name: d.name, mode: d.mode, value: d.value, amount: r2(d.mode === 'percent' ? gross * d.value / 100 : d.value) }));
    const totalDed = r2(deductions.reduce((a, d) => a + d.amount, 0));
    return { regularPay, otPay, allowance, gross, deductions, totalDed, net: r2(gross - totalDed) };
  }
  function earningsRows(r) {
    return `
      <tr><td>${esc(t('s_regular'))}<span class="calc-note">${num(r.regHours)} ${esc(t('hrs'))} × ${peso(r.rate)}</span></td><td>${peso(r.regularPay)}</td></tr>
      <tr><td>${esc(t('s_ot'))}<span class="calc-note">${num(r.otHours)} ${esc(t('hrs'))} × ${peso(r.rate)} × ${Number(r.otMult).toFixed(2)}${r.otLabel ? ' (' + esc(r.otLabel) + ')' : ''}</span></td><td>${peso(r.otPay)}</td></tr>
      <tr><td>${esc(t('bonus'))}</td><td>${peso(r.allowance)}</td></tr>
      <tr class="total"><td>${esc(t('s_gross'))}</td><td>${peso(r.gross)}</td></tr>`;
  }
  function deductionRowsHTML(r) {
    const rows = r.deductions.map(d => `<tr class="neg"><td>${esc(d.name)}<span class="calc-note">${d.mode === 'percent' ? esc(t('pct_gross', { n: num(d.value) })) : esc(t('fixed_amt'))}</span></td><td>−${peso(d.amount)}</td></tr>`).join('');
    return (rows || `<tr><td colspan="2" class="calc-note">${esc(t('no_ded'))}</td></tr>`) + `<tr class="total neg"><td>${esc(t('total_ded'))}</td><td>−${peso(r.totalDed)}</td></tr>`;
  }
  const itemizedTable = r => `<table class="itemized"><tr class="group"><td colspan="2">${esc(t('earnings'))}</td></tr>${earningsRows(r)}<tr class="group"><td colspan="2">${esc(t('deductions'))}</td></tr>${deductionRowsHTML(r)}</table>`;

  /* ---------- charts ---------- */
  function barChart(rows) {
    // rows: [{label, a (take-home), b (gross)}]
    const W = 640, H = 230, pl = 46, pb = 28, pt = 10, pr = 8;
    const max = Math.max(...rows.map(r => r.b), 1);
    const ih = H - pb - pt, iw = W - pl - pr, bw = iw / rows.length;
    const grid = [0, .5, 1].map(f => { const y = pt + ih - ih * f; return `<line x1="${pl}" x2="${W - pr}" y1="${y}" y2="${y}"/><text x="${pl - 6}" y="${y + 4}" text-anchor="end">${shortNum(max * f)}</text>`; }).join('');
    const bars = rows.map((r, i) => {
      const x = pl + i * bw, w = Math.min(bw * 0.7, 46), cx = x + (bw - w) / 2;
      const hb = ih * r.b / max, ha = ih * r.a / max;
      return `<rect class="bar2" x="${cx}" y="${pt + ih - hb}" width="${w}" height="${Math.max(hb, 0)}" rx="5"><title>${esc(r.label)}: ${peso(r.b)}</title></rect>
        <rect class="bar" x="${cx + w * 0.15}" y="${pt + ih - ha}" width="${w * 0.7}" height="${Math.max(ha, 0)}" rx="5"><title>${esc(r.label)}: ${peso(r.a)}</title></rect>
        <text x="${x + bw / 2}" y="${H - 8}" text-anchor="middle">${esc(r.label)}</text>`;
    }).join('');
    return `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Bar chart"><defs><linearGradient id="barGrad" x1="0" x2="1" y1="0" y2="1"><stop offset="0" style="stop-color:var(--chart-a)"/><stop offset="1" style="stop-color:var(--chart-b)"/></linearGradient></defs>${grid}${bars}</svg>`;
  }
  function shortNum(n) { return n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e3 ? Math.round(n / 1e3) + 'k' : String(Math.round(n)); }
  function hbars(items) {
    const max = Math.max(...items.map(i => i.v), 1);
    return items.map(i => `<div class="hbar"><div class="hbar-top"><span>${esc(i.label)}</span><b>${peso(i.v)}</b></div><div class="hbar-track"><i style="width:${Math.max(2, i.v / max * 100)}%"></i></div></div>`).join('');
  }

  /* =========================================================
     DASHBOARD
     ========================================================= */
  function dashView() {
    const runs = data.runs, hour = new Date().getHours();
    const greet = hour < 12 ? t('good_morning') : hour < 18 ? t('good_afternoon') : t('good_evening');
    const periods = Array.from(new Set(runs.map(periodKey))).sort().slice(-6);
    const rows = periods.map(k => { const rs = runs.filter(r => periodKey(r) === k), p = k.split('|'); return { label: toDate(p[1]).toLocaleDateString(locale(), { month: 'short', day: 'numeric' }), a: sum(rs, 'net'), b: sum(rs, 'gross') }; });
    const recent = runs.slice().sort((a, b) => (b.savedAt || '').localeCompare(a.savedAt || '')).slice(0, 5);
    const last = recent[0];
    const empty = !data.employees.length && !runs.length;
    const team = data.employees.slice(0, 5);
    return `<div class="dash"><div class="dash-main">
      <div class="greeting"><div><h2>${esc(greet)}, ${esc(user.name.split(' ')[0])}!</h2><p>${esc(t('dash_sub'))}</p></div><a class="btn" href="#/app/calculate">${esc(t('new_calc'))}</a></div>
      ${empty ? `<div class="panel" style="margin-bottom:20px"><h3 class="sub-h first">${esc(t('onboard_t'))}</h3><p class="muted">${esc(t('onboard_d'))}</p><div class="actions"><a class="btn" href="#/app/employees">${esc(t('add_emp'))}</a><button type="button" class="btn ghost" data-act="demo">${esc(t('load_demo'))}</button></div></div>` : ''}
      <div class="stats s3">
        <div class="stat"><small>${esc(t('st_emp'))}</small><b>${data.employees.length}</b></div>
        <div class="stat"><small>${esc(t('st_slips'))}</small><b>${runs.length}</b></div>
        <div class="stat hl"><small>${esc(t('st_last'))}</small><b>${last ? peso(last.net) : '—'}</b></div>
        <div class="stat"><small>${esc(t('st_gross'))}</small><b>${peso(sum(runs, 'gross'))}</b></div>
        <div class="stat"><small>${esc(t('st_ded'))}</small><b>${peso(sum(runs, 'totalDed'))}</b></div>
        <div class="stat hl"><small>${esc(t('st_net'))}</small><b>${peso(sum(runs, 'net'))}</b></div>
      </div>
      <div class="panel"><h3 class="sub-h first">${esc(t('chart_title'))}</h3>
        ${rows.length ? `<div class="legend"><span><i></i>${esc(t('lg_net'))}</span><span><i class="l2"></i>${esc(t('lg_gross'))}</span></div>${barChart(rows)}` : `<div class="empty">${esc(t('chart_empty'))}</div>`}</div>
      <div class="panel" style="margin-top:20px"><div class="toolbar" style="margin-bottom:8px"><h3 class="sub-h first" style="margin:0">${esc(t('recent'))}</h3><a class="link" href="#/app/runs">${esc(t('view_all'))}</a></div>
        ${recent.length ? `<div class="table-wrap"><table class="data"><tbody>${recent.map(r => `<tr><td><div class="who-cell">${avatarHTML(empPhoto(r.employeeId), r.name, 'sm')}<div>${esc(r.name)}<small>${periodLabel(r.start, r.end)}</small></div></div></td><td class="num"><b>${peso(r.net)}</b></td><td><div class="row-actions"><button type="button" data-act="run-slip" data-id="${esc(r.id)}">${esc(t('payslip'))}</button></div></td></tr>`).join('')}</tbody></table></div>` : `<div class="empty">${esc(t('no_runs'))}</div>`}</div>
    </div>
    <aside class="dash-side">
      <div class="panel profile-card">
        ${avatarHTML(user.photo, user.name, 'xl')}
        <h3>${esc(user.name)}</h3><p class="muted">${esc(data.settings.company || user.email)}</p>
        <div class="pc-stats"><div><b>${data.employees.length}</b><small>${esc(t('st_emp'))}</small></div><div><b>${runs.length}</b><small>${esc(t('st_slips'))}</small></div></div>
        <a class="btn small" href="#/app/settings">${esc(t('dash_edit_profile'))}</a>
      </div>
      <div class="panel"><div class="toolbar" style="margin-bottom:10px"><h3 class="sub-h first" style="margin:0">${esc(t('dash_team'))}</h3><a class="link" href="#/app/employees">${esc(t('view_all'))}</a></div>
        ${team.length ? `<ul class="team-list">${team.map(e => `<li><a href="#/app/employees"><span class="who-cell">${avatarHTML(e.photo, e.name, 'sm')}<span><b>${esc(e.name)}</b><small>${esc(e.position || e.code)}</small></span></span><em>${peso(e.rate)}/h</em></a></li>`).join('')}</ul>` : `<div class="empty">${esc(t('no_emp'))}</div>`}</div>
      <div class="panel"><h3 class="sub-h first">${esc(t('quick'))}</h3>
        <div class="quick">
          <a href="#/app/calculate">${esc(t('q_calc'))}<small>${esc(t('q_calc_s'))}</small></a>
          <a href="#/app/employees">${esc(t('q_emp'))}<small>${esc(t('q_emp_s'))}</small></a>
          <a href="#/app/runs">${esc(t('q_runs'))}<small>${esc(t('q_runs_s'))}</small></a>
          <a href="#/app/reports">${esc(t('q_rep'))}<small>${esc(t('q_rep_s'))}</small></a>
        </div></div>
      <div class="panel"><h3 class="sub-h first">${esc(t('activity'))}</h3>
        ${data.log.length ? `<ul class="activity">${data.log.slice(0, 6).map(l => `<li><div>${esc(t('log_' + l.k, l.v))}<small>${esc(fmtDT(l.at))}</small></div></li>`).join('')}</ul>` : `<div class="empty">${esc(t('no_activity'))}</div>`}</div>
    </aside></div>`;
  }

  /* =========================================================
     CALCULATE
     ========================================================= */
  function activeEmployees() { return data.employees.filter(e => e.status !== 'inactive'); }
  const MAX_ROWS = 30;
  const readVal = el => el.value.trim() === '' ? 0 : Number(el.value);
  function empOptionsHTML(sel, others) {
    return `<option value="">${esc(t('sel_emp'))}</option>` + activeEmployees().map(e =>
      `<option value="${esc(e.id)}" ${sel === e.id ? 'selected' : ''} ${others.includes(e.id) ? 'disabled' : ''}>${esc(e.name)} (${esc(e.code)})</option>`).join('');
  }
  function empCardHTML(row, i, rows) {
    const others = rows.filter((_, j) => j !== i).map(r => r.employeeId).filter(Boolean);
    const emp = data.employees.find(e => e.id === row.employeeId);
    const canRemove = !!draft.multi && rows.length > 1;
    const inp = (cls, label, ph, val) => `<div class="field"><label>${esc(label)}</label><input class="${cls}" type="number" min="0" step="0.01" inputmode="decimal" placeholder="${ph}" aria-label="${esc(label)}" value="${esc(val || '')}"><small class="field-err"></small></div>`;
    return `<div class="emp-card">
      <div class="emp-card-head">
        <span class="r-av">${avatarHTML(emp && emp.photo, emp ? emp.name : '')}</span>
        <div class="field emp-pick"><select class="r-emp" aria-label="${esc(t('employee'))}">${empOptionsHTML(row.employeeId || '', others)}</select><small class="field-err"></small></div>
        ${canRemove ? `<button type="button" class="icon-btn" data-act="calc-rm" aria-label="${esc(t('calc_rm'))}" title="${esc(t('calc_rm'))}">×</button>` : ''}
      </div>
      <div class="emp-grid">
        ${inp('r-rate', t('hr_rate'), '0.00', row.rate)}
        ${inp('r-reg', t('reg_hours'), '0', row.reg)}
        ${inp('r-ot', t('ot_hours'), '0', row.ot)}
        <div class="field w3"><label>${esc(t('ot_rate'))}</label><select class="r-mult" aria-label="${esc(t('ot_rate'))}">${data.rules.otOptions.map(o => `<option value="${o.mult}" ${String(o.mult) === String(row.mult) ? 'selected' : ''}>${Number(o.mult).toFixed(2)}× ${esc(otLabel(o))}</option>`).join('')}</select><small class="field-err"></small></div>
        <div class="field w3"><label>${esc(t('bonus'))}</label><input class="r-bonus" type="number" min="0" step="0.01" inputmode="decimal" placeholder="0.00" aria-label="${esc(t('bonus'))}" value="${esc(row.bonus || '')}"><small class="field-err"></small></div>
      </div>
    </div>`;
  }
  const rowsHTML = rows => rows.map((r, i) => empCardHTML(r, i, rows)).join('');
  function refreshRows() {
    $('#empRows').innerHTML = rowsHTML(draft.rows);
    $('#multiTools').hidden = !draft.multi;
    $$('.seg [data-mode]').forEach(b => b.classList.toggle('active', (b.dataset.mode === 'multi') === !!draft.multi));
  }
  function refreshEmpOptions() {
    const sels = $$('#empRows .r-emp');
    sels.forEach(s => {
      const others = sels.filter(o => o !== s).map(o => o.value).filter(Boolean);
      $$('option', s).forEach(o => { o.disabled = !!o.value && others.includes(o.value); });
    });
  }
  function onEmpPick(sel) {
    const card = sel.closest('.emp-card'), emp = data.employees.find(x => x.id === sel.value);
    $('.r-rate', card).value = emp ? emp.rate : '';
    $('.r-av', card).innerHTML = avatarHTML(emp && emp.photo, emp ? emp.name : '');
    refreshEmpOptions();
    captureDraft();
  }
  function calcView() {
    const d = draft;
    if (!Array.isArray(d.rows) || !d.rows.length) d.rows = [{}];
    if (!d.multi) d.rows = d.rows.slice(0, 1);
    return `<div class="page-head"><div><h2>${esc(t('calc_title'))}</h2><p>${esc(t('calc_sub'))}</p></div></div>
    <div class="calc-grid">
      <form id="calcForm" class="panel" novalidate>
        <section class="calc-step">
          <h3 class="step-h"><span class="step-n">1</span>${esc(t('calc_step_period'))}</h3>
          <div class="row2">
            <div class="field"><label for="c-start">${esc(t('p_start'))}</label><input id="c-start" type="date" value="${esc(d.start || '')}"><small class="field-err" id="err-c-start"></small></div>
            <div class="field"><label for="c-end">${esc(t('p_end'))}</label><input id="c-end" type="date" value="${esc(d.end || '')}"><small class="field-err" id="err-c-end"></small></div>
          </div>
        </section>
        <section class="calc-step">
          <h3 class="step-h"><span class="step-n">2</span>${esc(t('calc_step_emp'))}</h3>
          <div class="seg" role="group" aria-label="${esc(t('calc_step_emp'))}">
            <button type="button" data-act="calc-mode" data-mode="one" class="${d.multi ? '' : 'active'}">${esc(t('calc_mode_one'))}</button>
            <button type="button" data-act="calc-mode" data-mode="multi" class="${d.multi ? 'active' : ''}">${esc(t('calc_mode_multi'))}</button>
          </div>
          <div id="empRows">${rowsHTML(d.rows)}</div>
          <div class="multi-tools" id="multiTools" ${d.multi ? '' : 'hidden'}>
            <button type="button" class="btn small ghost" data-act="calc-add">+ ${esc(t('calc_add'))}</button>
            <button type="button" class="btn small ghost" data-act="calc-add-all">${esc(t('calc_add_all'))}</button>
          </div>
        </section>
        <section class="calc-step">
          <h3 class="step-h"><span class="step-n">3</span>${esc(t('deductions'))} <small class="hint">${esc(t('ded_hint'))}</small></h3>
          <div id="deductionRows">${data.rules.deductions.map(r => {
            const o = (d.ded && d.ded[r.id]) || { on: r.enabled, mode: r.mode, value: r.value };
            return `<div class="ded-row" data-id="${esc(r.id)}">
              <label class="chk"><input type="checkbox" class="ded-on" ${o.on ? 'checked' : ''}><span>${esc(r.name)}</span></label>
              <select class="ded-mode" aria-label="${esc(r.name)}"><option value="fixed" ${o.mode === 'fixed' ? 'selected' : ''}>₱</option><option value="percent" ${o.mode === 'percent' ? 'selected' : ''}>%</option></select>
              <input class="ded-val" type="number" min="0" step="0.01" inputmode="decimal" value="${esc(o.value)}" aria-label="${esc(r.name)}">
              <small class="field-err"></small></div>`;
          }).join('') || `<p class="hint block">${esc(t('no_ded_rules'))}</p>`}</div>
        </section>
        <p id="formError" class="form-error" role="alert"></p>
        <div class="actions">
          <button type="submit" class="btn big">${esc(t('calc_btn'))}</button>
          <button type="button" class="btn ghost" data-act="calc-sample">${esc(t('sample_btn'))}</button>
          <button type="button" class="btn ghost" data-act="calc-reset">${esc(t('reset'))}</button>
        </div>
      </form>
      <aside class="panel"><div id="results"></div></aside>
    </div>`;
  }
  function captureDraft() {
    if (!$('#calcForm')) return;
    draft = {
      multi: !!draft.multi, start: $('#c-start').value, end: $('#c-end').value, ded: {},
      rows: $$('#empRows .emp-card').map(c => ({ employeeId: $('.r-emp', c).value, rate: $('.r-rate', c).value, reg: $('.r-reg', c).value, ot: $('.r-ot', c).value, mult: $('.r-mult', c).value, bonus: $('.r-bonus', c).value }))
    };
    $$('#deductionRows .ded-row').forEach(row => { draft.ded[row.dataset.id] = { on: $('.ded-on', row).checked, mode: $('.ded-mode', row).value, value: $('.ded-val', row).value }; });
  }
  function clearErrors() {
    $$('#calcForm .field-err').forEach(s => { s.textContent = ''; });
    $$('#calcForm .invalid').forEach(i => i.classList.remove('invalid'));
    $('#formError').textContent = '';
  }
  function validateCalc() {
    clearErrors();
    let bad = 0;
    const failEl = (input, msg) => { bad++; input.classList.add('invalid'); const f = input.closest('.field'), e = f && $('.field-err', f); if (e) e.textContent = msg; };
    const s = $('#c-start').value, en = $('#c-end').value;
    let days = 0;
    if (!s) failEl($('#c-start'), t('e_start'));
    if (!en) failEl($('#c-end'), t('e_end'));
    if (s && en) {
      days = Math.round((toDate(en) - toDate(s)) / 864e5) + 1;
      if (days < 1) { failEl($('#c-end'), t('e_end_before')); days = 0; }
      else if (days > 92) { failEl($('#c-end'), t('e_92')); days = 0; }
    }
    const seen = new Set(), rows = [];
    $$('#empRows .emp-card').forEach(card => {
      const sel = $('.r-emp', card), emp = data.employees.find(e => e.id === sel.value);
      if (!emp) failEl(sel, activeEmployees().length ? t('e_pick_emp') : t('e_add_emp_first'));
      else if (seen.has(emp.id)) failEl(sel, t('e_dup_emp'));
      else seen.add(emp.id);
      const rateEl = $('.r-rate', card), regEl = $('.r-reg', card), otEl = $('.r-ot', card), bonusEl = $('.r-bonus', card), multEl = $('.r-mult', card);
      const rate = readVal(rateEl), reg = readVal(regEl), ot = readVal(otEl), bonus = readVal(bonusEl);
      let ok = true;
      const f2 = (el, msg) => { failEl(el, msg); ok = false; };
      if (!(rate > 0)) f2(rateEl, t('e_rate')); else if (rate > 100000) f2(rateEl, t('e_rate_high'));
      if (!Number.isFinite(reg) || reg < 0) f2(regEl, t('e_hours_neg'));
      if (!Number.isFinite(ot) || ot < 0) f2(otEl, t('e_hours_neg'));
      if (!Number.isFinite(bonus) || bonus < 0) f2(bonusEl, t('e_amt_neg'));
      if (ok) {
        if (reg + ot === 0) f2(regEl, t('e_need_hours'));
        else if (days && reg + ot > days * 24) f2(otEl, t('e_hours_over', { h: num(reg + ot), m: days * 24 }));
      }
      if (emp && ok) {
        const opt = data.rules.otOptions.find(o => String(o.mult) === multEl.value);
        rows.push({ employeeId: emp.id, name: emp.name, code: emp.code, position: emp.position || '', dept: emp.dept || '', rate, regHours: reg, otHours: ot, otMult: Number(multEl.value), otLabel: opt ? otLabel(opt) : '', bonus });
      }
    });
    const deductions = [];
    $$('#deductionRows .ded-row').forEach(row => {
      if (!$('.ded-on', row).checked) return;
      const id = row.dataset.id, rule = data.rules.deductions.find(d => d.id === id);
      const mode = $('.ded-mode', row).value, input = $('.ded-val', row), value = readVal(input), err = $('.field-err', row);
      if (!Number.isFinite(value) || value < 0) { bad++; err.textContent = t('e_neg'); input.classList.add('invalid'); }
      else if (mode === 'percent' && value > 100) { bad++; err.textContent = t('e_pct'); input.classList.add('invalid'); }
      else deductions.push({ id, name: rule ? rule.name : id, mode, value });
    });
    if (bad) {
      $('#formError').textContent = t('e_fix', { n: bad });
      const fb = $('#calcForm .invalid'); if (fb) fb.focus();
      return null;
    }
    return { start: s, end: en, deductions, rows };
  }
  function renderResults() {
    const box = $('#results'); if (!box) return;
    if (!current || !current.length) { box.innerHTML = `<div class="empty">${esc(t('results_empty'))}</div>`; return; }
    const multi = current.length > 1, allSaved = current.every(c => c.saved);
    const head = c => `<div class="who-cell">${avatarHTML(empPhoto(c.employeeId), c.name, 'md')}<div><h3 class="res-title">${esc(c.name)}</h3>
      <p class="res-meta" style="margin:0">${esc(c.code)}${c.position ? ' · ' + esc(c.position) : ''} · ${periodLabel(c.start, c.end)}</p></div></div>`;
    const saveBtn = `<button type="button" class="btn" data-act="calc-save" ${allSaved ? 'disabled' : ''}>${esc(allSaved ? t('saved') : multi ? t('save_all') : t('save_run'))}</button>`;
    if (!multi) {
      const c = current[0];
      box.innerHTML = `<div style="margin-bottom:12px">${head(c)}</div>${itemizedTable(c)}
        <div class="net-box"><span>${esc(t('take_home'))}</span><b>${peso(c.net)}</b></div>
        <div class="actions">${saveBtn}<button type="button" class="btn ghost" data-act="calc-slip" data-i="0">${esc(t('view_slip'))}</button></div>`;
      return;
    }
    box.innerHTML = `<div class="cards4">${[[t('st_emp'), current.length], [t('st_gross'), peso(sum(current, 'gross'))], [t('st_ded'), peso(sum(current, 'totalDed'))], [t('st_net'), peso(sum(current, 'net'))]].map(x => `<div class="stat mini"><small>${esc(x[0])}</small><b>${x[1]}</b></div>`).join('')}</div>
      ${current.map((c, i) => `<details class="res-card"><summary><span class="who-cell">${avatarHTML(empPhoto(c.employeeId), c.name, 'sm')}<span><b>${esc(c.name)}</b><small class="muted" style="display:block">${esc(c.code)}${c.saved ? ' · ' + esc(t('saved')) : ''}</small></span></span><span class="res-net">${peso(c.net)}</span></summary>
        <div class="res-body">${itemizedTable(c)}<div class="actions"><button type="button" class="btn ghost small" data-act="calc-slip" data-i="${i}">${esc(t('view_slip'))}</button></div></div></details>`).join('')}
      <div class="actions">${saveBtn}</div>`;
  }
  function submitCalc(e) {
    e.preventDefault();
    captureDraft();
    const v = validateCalc(); if (!v) return;
    const list = [];
    for (const r of v.rows) {
      const full = Object.assign({}, r, { start: v.start, end: v.end, deductions: v.deductions });
      const c = compute(full);
      if (c.net < 0) { $('#formError').textContent = (v.rows.length > 1 ? r.name + ': ' : '') + t('e_ded_over', { d: peso(c.totalDed), g: peso(c.gross) }); return; }
      list.push(Object.assign({}, full, c, { saved: false }));
    }
    current = list;
    renderResults();
    if (window.matchMedia('(max-width: 1000px)').matches) $('#results').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  async function saveRun() {
    if (!current) return;
    let n = 0;
    for (const c of current) {
      if (c.saved) continue;
      const dup = data.runs.findIndex(r => r.employeeId === c.employeeId && r.start === c.start && r.end === c.end);
      if (dup >= 0) {
        if (!(await ask(t('dup_confirm', { n: c.name, p: periodLabel(c.start, c.end) }), t('save_run')))) continue;
        closeModal(true);
        data.runs.splice(dup, 1);
      }
      const rec = Object.assign({}, c, { id: uid(), savedAt: new Date().toISOString() });
      delete rec.saved;
      data.runs.push(rec);
      logAct('run_save', { n: rec.name, p: periodLabel(rec.start, rec.end) });
      c.saved = true; c.id = rec.id; c.savedAt = rec.savedAt;
      n++;
    }
    if (n) { saveData(); toast(n > 1 ? t('toast_saved_runs', { n }) : t('toast_saved_run')); }
    renderResults();
  }
  function sampleCalc() {
    let emps = activeEmployees().slice(0, 2);
    if (!emps.length) {
      const emp = { id: uid(), name: 'Juan Dela Cruz', code: 'EMP-SAMPLE', position: 'Sample employee', dept: '', rate: 110, status: 'active' };
      data.employees.push(emp); saveData(); emps = [emp];
    }
    draft = { multi: emps.length > 1, start: '2026-11-16', end: '2026-11-30', ded: {},
      rows: emps.map((e, i) => ({ employeeId: e.id, rate: String(e.rate), reg: i ? '88' : '96', ot: i ? '2' : '6', mult: '1.25', bonus: i ? '0' : '515' })) };
    render();
    $('#calcForm').requestSubmit();
  }

  /* =========================================================
     EMPLOYEES
     ========================================================= */
  /* =========================================================
     PHOTOS & AVATARS
     A photo is resized to a small 128px JPEG and stored with the record; an avatar is just a code like "a:3".
     ========================================================= */
  const AVATARS = [['🐱', '#f9c5d8'], ['🐶', '#ffe1a8'], ['🦊', '#ffc9a0'], ['🐼', '#d9e2f2'], ['🐨', '#d4d8e0'], ['🐰', '#f6d4ea'],
    ['🦄', '#e4d4fa'], ['🐸', '#cdeccb'], ['🐥', '#fff0a6'], ['🌸', '#fbd0e0'], ['⭐', '#fde9a2'], ['🚀', '#c9dcf8']];
  function avatarHTML(photo, name, cls) {
    cls = cls || '';
    const n = String(name || '').trim(), init = n ? n.charAt(0).toUpperCase() : '?';
    if (photo && String(photo).startsWith('data:image/')) return `<i class="pic ${cls}"><img src="${esc(photo)}" alt=""></i>`;
    const m = /^a:(\d+)$/.exec(photo || '');
    if (m && AVATARS[+m[1]]) return `<i class="pic ${cls}" style="background:${AVATARS[+m[1]][1]}">${AVATARS[+m[1]][0]}</i>`;
    return `<i class="pic init ${cls}">${esc(init)}</i>`;
  }
  const empPhoto = id => { const e = data && data.employees.find(x => x.id === id); return e && e.photo ? e.photo : ''; };
  function pickerHTML(photo, nameSrc, nameVal) {
    photo = photo || '';
    return `<div class="photo-picker" data-name-src="${esc(nameSrc)}">
      <div class="pp-top">
        <button type="button" class="pp-preview" data-act="pp-upload" aria-label="${esc(t('photo_upload'))}">${avatarHTML(photo, nameVal, 'lg')}<span class="pp-cam">📷</span></button>
        <div class="pp-btns"><button type="button" class="btn small" data-act="pp-upload">${esc(t('photo_upload'))}</button><button type="button" class="btn small ghost" data-act="pp-remove">${esc(t('photo_remove'))}</button></div>
      </div>
      <p class="hint">${esc(t('photo_or_avatar'))}</p>
      <div class="pp-avatars">${AVATARS.map((a, i) => `<button type="button" data-act="pp-avatar" data-val="a:${i}" class="${photo === 'a:' + i ? 'sel' : ''}" aria-label="Avatar ${i + 1}">${avatarHTML('a:' + i, '')}</button>`).join('')}</div>
      <input type="hidden" class="pp-value" value="${esc(photo)}">
      <input type="file" class="pp-file" accept="image/*" hidden>
    </div>`;
  }
  function pickerSet(p, val) {
    $('.pp-value', p).value = val;
    const src = p.dataset.nameSrc, nameEl = src ? $(src) : null;
    $('.pp-preview', p).innerHTML = avatarHTML(val, nameEl ? nameEl.value : '', 'lg') + '<span class="pp-cam">📷</span>';
    $$('.pp-avatars button', p).forEach(b => b.classList.toggle('sel', b.dataset.val === val));
  }
  function resizeImage(file, size) {
    return new Promise((resolve, reject) => {
      if (!file || !/^image\//.test(file.type) || file.size > 15e6) return reject(new Error('type'));
      const url = URL.createObjectURL(file), img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas'); c.width = c.height = size;
        const ctx = c.getContext('2d'), s = Math.min(img.width, img.height);
        ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, size, size);
        ctx.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, size, size);   // centered square crop
        URL.revokeObjectURL(url);
        resolve(c.toDataURL('image/jpeg', 0.78));
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('read')); };
      img.src = url;
    });
  }
  async function handlePhotoFile(inp) {
    const f = inp.files[0]; inp.value = '';
    if (!f) return;
    const p = inp.closest('.photo-picker');
    try { pickerSet(p, await resizeImage(f, 128)); } catch (e) { toast(t(e.message === 'type' ? 'photo_err' : 'photo_read')); }
  }

  function empView() {
    const depts = Array.from(new Set(data.employees.map(e => e.dept).filter(Boolean))).sort();
    return `<div class="page-head"><div><h2>${esc(t('emp_title'))}</h2><p>${esc(t('emp_sub'))}</p></div><button type="button" class="btn" data-act="emp-add">+ ${esc(t('add_emp'))}</button></div>
    <div class="panel">
      <div class="toolbar"><div class="filters">
        <div class="field inline"><input class="search" id="empQ" data-filter="empQ" type="search" placeholder="${esc(t('search'))}" value="${esc(ui.empQ)}" aria-label="${esc(t('search'))}"></div>
        <div class="field inline"><select id="empDept" data-filter="empDept" aria-label="${esc(t('dept'))}"><option value="">${esc(t('all_depts'))}</option>${depts.map(d => `<option value="${esc(d)}" ${ui.empDept === d ? 'selected' : ''}>${esc(d)}</option>`).join('')}</select></div>
      </div></div>
      <div id="empBody" class="table-wrap"></div></div>`;
  }
  function renderEmpBody() {
    const wrap = $('#empBody'); if (!wrap) return;
    if (!data.employees.length) { wrap.innerHTML = `<div class="empty">${esc(t('no_emp'))}<br><button type="button" class="btn" data-act="emp-add">+ ${esc(t('add_emp'))}</button></div>`; return; }
    const q = ui.empQ.trim().toLowerCase();
    const list = data.employees.filter(e => (!ui.empDept || e.dept === ui.empDept) && (!q || [e.name, e.code, e.position, e.dept].join(' ').toLowerCase().includes(q)))
      .sort((a, b) => a.name.localeCompare(b.name));
    if (!list.length) { wrap.innerHTML = `<div class="empty">${esc(t('no_match'))}</div>`; return; }
    wrap.innerHTML = `<table class="data"><thead><tr><th>${esc(t('th_employee'))}</th><th>${esc(t('th_position'))}</th><th>${esc(t('th_dept'))}</th><th class="num">${esc(t('th_rate'))}</th><th>${esc(t('th_status'))}</th><th></th></tr></thead><tbody>` +
      list.map(e => `<tr><td><div class="who-cell">${avatarHTML(e.photo, e.name, 'sm')}<div>${esc(e.name)}<small>${esc(e.code)}</small></div></div></td><td>${esc(e.position || '—')}</td><td>${esc(e.dept || '—')}</td><td class="num">${peso(e.rate)}</td>
        <td><span class="tag ${e.status === 'inactive' ? 'off' : 'ok'}">${esc(e.status === 'inactive' ? t('inactive') : t('active'))}</span></td>
        <td><div class="row-actions"><button type="button" data-act="emp-edit" data-id="${esc(e.id)}">${esc(t('edit'))}</button><button type="button" class="del" data-act="emp-del" data-id="${esc(e.id)}">${esc(t('delete'))}</button></div></td></tr>`).join('') + '</tbody></table>';
  }
  function empModal(emp) {
    const e = emp || { name: '', code: '', position: '', dept: '', rate: '', status: 'active', hired: '' };
    openModal(`<h3 class="mt">${esc(emp ? t('edit_emp') : t('add_emp'))}</h3>
      <form id="empForm" novalidate>
        <input type="hidden" id="empEditId" value="${esc(emp ? emp.id : '')}">
        ${pickerHTML(e.photo, '#empName', e.name)}
        <div class="field"><label for="empName">${esc(t('full_name'))}</label><input id="empName" type="text" maxlength="60" placeholder="${esc(t('ph_name'))}" autocomplete="off" value="${esc(e.name)}"><small class="field-err" id="err-empName"></small></div>
        <div class="row2">
          <div class="field"><label for="empCode">${esc(t('emp_id'))} <small class="hint">${esc(t('optional'))}</small></label><input id="empCode" type="text" maxlength="20" placeholder="${esc(t('ph_empid'))}" autocomplete="off" value="${esc(e.code)}"><small class="field-err" id="err-empCode"></small></div>
          <div class="field"><label for="empRole">${esc(t('position'))} <small class="hint">${esc(t('optional'))}</small></label><input id="empRole" type="text" maxlength="40" placeholder="${esc(t('ph_pos'))}" autocomplete="off" value="${esc(e.position)}"></div>
        </div>
        <div class="row2">
          <div class="field"><label for="empDeptIn">${esc(t('dept'))} <small class="hint">${esc(t('optional'))}</small></label><input id="empDeptIn" type="text" maxlength="40" placeholder="${esc(t('ph_dept'))}" autocomplete="off" value="${esc(e.dept)}"></div>
          <div class="field"><label for="empHired">${esc(t('hired'))} <small class="hint">${esc(t('optional'))}</small></label><input id="empHired" type="date" value="${esc(e.hired || '')}"></div>
        </div>
        <div class="row2">
          <div class="field"><label for="empRate">${esc(t('hr_rate'))}</label><input id="empRate" type="number" min="0" step="0.01" inputmode="decimal" placeholder="0.00" value="${esc(e.rate)}"><small class="field-err" id="err-empRate"></small></div>
          <div class="field"><label for="empStatus">${esc(t('status'))}</label><select id="empStatus"><option value="active" ${e.status !== 'inactive' ? 'selected' : ''}>${esc(t('active'))}</option><option value="inactive" ${e.status === 'inactive' ? 'selected' : ''}>${esc(t('inactive'))}</option></select></div>
        </div>
        <div class="actions"><button type="submit" class="btn big">${esc(emp ? t('save_changes') : t('add'))}</button><button type="button" class="btn ghost" data-act="close-modal">${esc(t('cancel'))}</button></div>
      </form>`);
  }
  function submitEmp(e) {
    e.preventDefault();
    $$('#empForm .field-err').forEach(s => { s.textContent = ''; });
    $$('#empForm .invalid').forEach(i => i.classList.remove('invalid'));
    const editId = $('#empEditId').value;
    const photo = $('#empForm .pp-value').value;
    const name = $('#empName').value.trim();
    let code = $('#empCode').value.trim();
    const position = $('#empRole').value.trim(), dept = $('#empDeptIn').value.trim(), hired = $('#empHired').value, status = $('#empStatus').value;
    const rateRaw = $('#empRate').value.trim(), rate = Number(rateRaw);
    let bad = false;
    const fail = (id, errId, msg) => { bad = true; $('#' + errId).textContent = msg; $('#' + id).classList.add('invalid'); };
    if (name.length < 2) fail('empName', 'err-empName', t('e_emp_name'));
    if (!rateRaw || !(rate > 0)) fail('empRate', 'err-empRate', t('e_rate'));
    else if (rate > 100000) fail('empRate', 'err-empRate', t('e_rate_high'));
    if (code && data.employees.some(x => x.code.toLowerCase() === code.toLowerCase() && x.id !== editId)) fail('empCode', 'err-empCode', t('e_emp_dup'));
    if (bad) return;
    if (!code) {
      let n = data.employees.length + 1;
      const used = new Set(data.employees.map(x => x.code.toLowerCase()));
      do { code = 'EMP-' + String(n++).padStart(3, '0'); } while (used.has(code.toLowerCase()));
    }
    if (editId) {
      const emp = data.employees.find(x => x.id === editId);
      if (emp) Object.assign(emp, { name, code, position, dept, hired, status, photo, rate: r2(rate) });
      logAct('emp_edit', { n: name }); toast(t('toast_emp_edit'));
    } else {
      data.employees.push({ id: uid(), name, code, position, dept, hired, status, photo, rate: r2(rate) });
      logAct('emp_add', { n: name }); toast(t('toast_emp_add'));
    }
    saveData();
    closeModal(true);
    render();
  }

  /* =========================================================
     PAYROLL RUNS
     ========================================================= */
  function filteredRuns() {
    const q = ui.runQ.trim().toLowerCase();
    return data.runs
      .filter(r => (ui.runPeriod === 'all' || periodKey(r) === ui.runPeriod) && (!q || (r.name + ' ' + r.code).toLowerCase().includes(q)))
      .sort((a, b) => b.start.localeCompare(a.start) || b.end.localeCompare(a.end) || a.name.localeCompare(b.name));
  }
  const allKeys = () => Array.from(new Set(data.runs.map(periodKey))).sort().reverse();
  function runsView() {
    const keys = allKeys();
    if (ui.runPeriod !== 'all' && !keys.includes(ui.runPeriod)) ui.runPeriod = 'all';
    return `<div class="page-head"><div><h2>${esc(t('runs_title'))}</h2><p>${esc(t('runs_sub'))}</p></div>
      <div class="actions tight"><button type="button" class="btn small" data-act="runs-export">${esc(t('export_csv'))}</button><button type="button" class="btn small danger" data-act="runs-clear">${esc(t('clear_runs'))}</button></div></div>
    <div class="panel">
      <div class="toolbar"><div class="filters">
        <div class="field inline"><select id="runPeriod" data-filter="runPeriod" aria-label="${esc(t('p_start'))}"><option value="all">${esc(t('all_periods'))}</option>${keys.map(k => { const p = k.split('|'); return `<option value="${esc(k)}" ${ui.runPeriod === k ? 'selected' : ''}>${esc(periodLabel(p[0], p[1]))}</option>`; }).join('')}</select></div>
        <div class="field inline"><input class="search" id="runQ" data-filter="runQ" type="search" placeholder="${esc(t('search'))}" value="${esc(ui.runQ)}" aria-label="${esc(t('search'))}"></div>
      </div></div>
      <div id="runsBody"></div></div>`;
  }
  function renderRunsBody() {
    const body = $('#runsBody'); if (!body) return;
    const list = filteredRuns(), all = ui.runPeriod === 'all', keys = allKeys();
    const people = new Set(list.map(r => r.employeeId)).size;
    let html = `<div class="cards4">${[[t('st_slips'), list.length], [t('st_paid'), people], [t('st_gross'), peso(sum(list, 'gross'))], [t('st_ded'), peso(sum(list, 'totalDed'))], [t('st_net'), peso(sum(list, 'net'))]].map(c => `<div class="stat mini"><small>${esc(c[0])}</small><b>${c[1]}</b></div>`).join('')}</div>
      <h3 class="sub-h">${esc(t('slips_view'))}</h3>`;
    if (!list.length) html += `<div class="empty">${data.runs.length ? esc(t('no_match')) : t('no_runs')}</div>`;
    else html += `<div class="table-wrap"><table class="data"><thead><tr><th>${esc(t('th_employee'))}</th>${all ? `<th>${esc(t('th_period'))}</th>` : ''}<th class="num">${esc(t('th_hours'))}</th><th class="num">${esc(t('th_gross'))}</th><th class="num">${esc(t('th_ded'))}</th><th class="num">${esc(t('th_net'))}</th><th></th></tr></thead><tbody>` +
      list.map(r => `<tr><td><div class="who-cell">${avatarHTML(empPhoto(r.employeeId), r.name, 'sm')}<div>${esc(r.name)}<small>${esc(r.code)}</small></div></div></td>${all ? `<td>${periodLabel(r.start, r.end)}</td>` : ''}
        <td class="num">${num(r.regHours)}${r.otHours ? ' + ' + num(r.otHours) + ' OT' : ''}</td><td class="num">${peso(r.gross)}</td><td class="num">${peso(r.totalDed)}</td><td class="num"><b>${peso(r.net)}</b></td>
        <td><div class="row-actions"><button type="button" data-act="run-slip" data-id="${esc(r.id)}">${esc(t('payslip'))}</button><button type="button" class="del" data-act="run-del" data-id="${esc(r.id)}">${esc(t('delete'))}</button></div></td></tr>`).join('') +
      `</tbody><tfoot><tr><td colspan="${all ? 3 : 2}">${esc(t('totals'))}</td><td class="num">${peso(sum(list, 'gross'))}</td><td class="num">${peso(sum(list, 'totalDed'))}</td><td class="num">${peso(sum(list, 'net'))}</td><td></td></tr></tfoot></table></div>`;
    html += `<div class="grid-2" style="margin-top:6px"><div><h3 class="sub-h">${esc(t('by_period'))}</h3>`;
    html += !data.runs.length ? `<div class="empty">${esc(t('nothing_sum'))}</div>` : `<div class="table-wrap"><table class="data"><thead><tr><th>${esc(t('th_period'))}</th><th class="num">${esc(t('th_slips'))}</th><th class="num">${esc(t('th_gross'))}</th><th class="num">${esc(t('th_net'))}</th></tr></thead><tbody>` +
      keys.map(k => { const rs = data.runs.filter(r => periodKey(r) === k), p = k.split('|'); return `<tr><td>${periodLabel(p[0], p[1])}</td><td class="num">${rs.length}</td><td class="num">${peso(sum(rs, 'gross'))}</td><td class="num">${peso(sum(rs, 'net'))}</td></tr>`; }).join('') + '</tbody></table></div>';
    html += `</div><div><h3 class="sub-h">${esc(t('by_emp'))}</h3>`;
    if (!list.length) html += `<div class="empty">${esc(t('nothing_sum'))}</div>`;
    else {
      const byEmp = {}; list.forEach(r => { (byEmp[r.employeeId] = byEmp[r.employeeId] || []).push(r); });
      html += `<div class="table-wrap"><table class="data"><thead><tr><th>${esc(t('th_employee'))}</th><th class="num">${esc(t('th_slips'))}</th><th class="num">${esc(t('th_gross'))}</th><th class="num">${esc(t('th_net'))}</th></tr></thead><tbody>` +
        Object.values(byEmp).map(rs => `<tr><td>${esc(rs[0].name)}<small>${esc(rs[0].code)}</small></td><td class="num">${rs.length}</td><td class="num">${peso(sum(rs, 'gross'))}</td><td class="num">${peso(sum(rs, 'net'))}</td></tr>`).join('') + '</tbody></table></div>';
    }
    body.innerHTML = html + '</div></div>';
  }
  function csvCell(v) {
    let s = v == null ? '' : v;
    if (typeof s === 'string' && /^[=+\-@\t\r]/.test(s)) s = "'" + s;
    s = String(s);
    return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }
  function downloadFile(name, text, type) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type }));
    a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  function exportCsv(list, fname) {
    if (!list.length) return toast(t('nothing_export'));
    const dedNames = [];
    list.forEach(r => r.deductions.forEach(d => { if (!dedNames.includes(d.name)) dedNames.push(d.name); }));
    const head = ['Period start', 'Period end', 'Employee ID', 'Name', 'Position', 'Department', 'Hourly rate', 'Regular hours', 'OT hours', 'OT multiplier', 'Regular pay', 'Overtime pay', 'Allowances', 'Gross pay'].concat(dedNames, ['Total deductions', 'Take-home pay']);
    const rows = list.map(r => [r.start, r.end, r.code, r.name, r.position, r.dept || '', r.rate, r.regHours, r.otHours, r.otMult, r.regularPay, r.otPay, r.allowance, r.gross]
      .concat(dedNames.map(n => { const d = r.deductions.find(x => x.name === n); return d ? d.amount : 0; }), [r.totalDed, r.net]));
    downloadFile(fname, '﻿' + [head].concat(rows).map(row => row.map(csvCell).join(',')).join('\r\n'), 'text/csv;charset=utf-8');
    toast(t('toast_csv'));
  }

  /* ---------- payslip ---------- */
  function slipHTML(r) {
    const when = r.savedAt ? new Date(r.savedAt) : new Date();
    const company = (data.settings.company || '').trim();
    return `<div class="slip-doc">
      <h2>${esc(company || t('brand'))}</h2>
      ${company ? `<p class="company">${esc(t('brand'))}</p>` : ''}
      <p class="tagline">${esc(r.id ? t('slip_title') : t('slip_preview'))}</p>
      <div class="slip-meta">
        <div><span>${esc(t('th_employee'))}</span><div class="who-cell">${avatarHTML(empPhoto(r.employeeId), r.name, 'sm')}${esc(r.name)}</div></div><div><span>${esc(t('emp_id'))}</span>${esc(r.code)}</div>
        <div><span>${esc(t('position'))}</span>${esc(r.position || '—')}</div><div><span>${esc(t('dept'))}</span>${esc(r.dept || '—')}</div>
        <div><span>${esc(t('th_period'))}</span>${periodLabel(r.start, r.end)}</div><div><span>${esc(t('th_rate'))}</span>${peso(r.rate)}</div>
        <div><span>${esc(t('gen'))}</span>${when.toLocaleDateString(locale(), { month: 'short', day: 'numeric', year: 'numeric' })}</div>
      </div>
      ${itemizedTable(r)}
      <div class="net-box"><span>${esc(t('net_take_home'))}</span><b>${peso(r.net)}</b></div>
      <p class="slip-foot">${esc(t('slip_foot'))}</p></div>
      <div class="actions slip-actions"><button type="button" class="btn" data-act="print">${esc(t('print_slip'))}</button><button type="button" class="btn ghost" data-act="close-modal">${esc(t('close'))}</button></div>`;
  }
  const openSlip = r => openModal(slipHTML(r), true);

  /* =========================================================
     REPORTS
     ========================================================= */
  function repView() {
    const years = Array.from(new Set(data.runs.map(r => r.end.slice(0, 4)))).sort().reverse();
    if (!ui.repYear || (years.length && !years.includes(ui.repYear))) ui.repYear = years[0] || String(new Date().getFullYear());
    const runs = data.runs.filter(r => r.end.slice(0, 4) === ui.repYear);
    const head = `<div class="page-head"><div><h2>${esc(t('rep_title'))}</h2><p>${esc(t('rep_sub'))}</p></div>
      <div class="actions tight"><div class="field inline" style="min-width:120px"><select id="repYear" data-filter="repYear" aria-label="${esc(t('year'))}">${(years.length ? years : [ui.repYear]).map(y => `<option value="${y}" ${y === ui.repYear ? 'selected' : ''}>${y}</option>`).join('')}</select></div>
      <button type="button" class="btn small" data-act="rep-export">${esc(t('export_csv'))}</button></div></div>`;
    if (!runs.length) return head + `<div class="panel"><div class="empty">${esc(t('rep_empty'))}</div></div>`;
    const months = Array.from({ length: 12 }, (_, i) => {
      const key = ui.repYear + '-' + String(i + 1).padStart(2, '0'), rs = runs.filter(r => r.end.slice(0, 7) === key);
      return { label: new Date(+ui.repYear, i, 1).toLocaleDateString(locale(), { month: 'short' }), a: sum(rs, 'net'), b: sum(rs, 'gross'), n: rs.length };
    });
    const dedTotals = {}; runs.forEach(r => r.deductions.forEach(d => { dedTotals[d.name] = r2((dedTotals[d.name] || 0) + d.amount); }));
    const byDept = {}; runs.forEach(r => { const k = r.dept || t('no_dept'); (byDept[k] = byDept[k] || []).push(r); });
    const byEmp = {}; runs.forEach(r => { (byEmp[r.employeeId] = byEmp[r.employeeId] || []).push(r); });
    return head + `<div class="stats">
        <div class="stat"><small>${esc(t('st_slips'))}</small><b>${runs.length}</b></div>
        <div class="stat"><small>${esc(t('st_gross'))}</small><b>${peso(sum(runs, 'gross'))}</b></div>
        <div class="stat"><small>${esc(t('st_ded'))}</small><b>${peso(sum(runs, 'totalDed'))}</b></div>
        <div class="stat"><small>${esc(t('st_net'))}</small><b>${peso(sum(runs, 'net'))}</b></div></div>
      <div class="panel"><h3 class="sub-h first">${esc(t('monthly'))}</h3><div class="legend"><span><i></i>${esc(t('lg_net'))}</span><span><i class="l2"></i>${esc(t('lg_gross'))}</span></div>${barChart(months)}</div>
      <div class="grid-2" style="margin-top:20px">
        <div class="panel"><h3 class="sub-h first">${esc(t('ded_break'))}</h3>${hbars(Object.keys(dedTotals).map(k => ({ label: k, v: dedTotals[k] })).sort((a, b) => b.v - a.v))}</div>
        <div class="panel"><h3 class="sub-h first">${esc(t('by_dept'))}</h3><div class="table-wrap"><table class="data"><thead><tr><th>${esc(t('th_dept'))}</th><th class="num">${esc(t('th_slips'))}</th><th class="num">${esc(t('th_gross'))}</th><th class="num">${esc(t('th_net'))}</th></tr></thead><tbody>${Object.keys(byDept).sort().map(k => `<tr><td>${esc(k)}</td><td class="num">${byDept[k].length}</td><td class="num">${peso(sum(byDept[k], 'gross'))}</td><td class="num">${peso(sum(byDept[k], 'net'))}</td></tr>`).join('')}</tbody></table></div></div>
      </div>
      <div class="panel" style="margin-top:20px"><h3 class="sub-h first">${esc(t('by_emp'))}</h3><div class="table-wrap"><table class="data"><thead><tr><th>${esc(t('th_employee'))}</th><th class="num">${esc(t('th_slips'))}</th><th class="num">${esc(t('th_gross'))}</th><th class="num">${esc(t('th_ded'))}</th><th class="num">${esc(t('th_net'))}</th></tr></thead><tbody>${Object.values(byEmp).sort((a, b) => sum(b, 'net') - sum(a, 'net')).map(rs => `<tr><td>${esc(rs[0].name)}<small>${esc(rs[0].code)}</small></td><td class="num">${rs.length}</td><td class="num">${peso(sum(rs, 'gross'))}</td><td class="num">${peso(sum(rs, 'totalDed'))}</td><td class="num"><b>${peso(sum(rs, 'net'))}</b></td></tr>`).join('')}</tbody></table></div></div>`;
  }

  /* =========================================================
     PAY TOOLS
     ========================================================= */
  function toolsView() {
    const years = Array.from(new Set(data.runs.map(r => r.end.slice(0, 4)).concat([String(new Date().getFullYear())]))).sort().reverse();
    return `<div class="page-head"><div><h2>${esc(t('tools_title'))}</h2><p>${esc(t('tools_sub'))}</p></div></div>
    <form class="panel" id="phForm" novalidate style="margin-bottom:20px">
      <h3 class="sub-h first">${esc(t('ph_title'))}</h3><p class="hint block">${esc(t('ph_hint'))}</p>
      <div class="ph-grid"><div>
        <div class="field"><label for="phSalary">${esc(t('ph_salary'))}</label><input id="phSalary" type="number" min="0" step="0.01" inputmode="decimal" placeholder="0.00"></div>
        <div class="field"><label for="phPeriod">${esc(t('ph_period'))}</label><select id="phPeriod"><option value="1">${esc(t('ph_monthly'))}</option><option value="2">${esc(t('ph_semi'))}</option></select></div>
        <p class="hint">${esc(t('ph_note'))}</p>
      </div><div class="result-box" id="phOut" style="margin-top:0"></div></div>
    </form>
    <div class="grid-2">
      <form class="panel" id="convForm" novalidate>
        <h3 class="sub-h first">${esc(t('conv_title'))}</h3><p class="hint block">${esc(t('conv_hint'))}</p>
        <div class="row2"><div class="field"><label for="cvFrom">${esc(t('from'))}</label><select id="cvFrom"><option value="monthly">${esc(t('monthly_pay'))}</option><option value="daily">${esc(t('daily_pay'))}</option><option value="hourly">${esc(t('hourly_pay'))}</option></select></div>
          <div class="field"><label for="cvAmt">${esc(t('amount'))}</label><input id="cvAmt" type="number" min="0" step="0.01" inputmode="decimal" placeholder="0.00"></div></div>
        <div class="row2"><div class="field"><label for="cvDays">${esc(t('days_month'))}</label><input id="cvDays" type="number" min="1" max="31" step="0.5" value="22"></div>
          <div class="field"><label for="cvHrs">${esc(t('hours_day'))}</label><input id="cvHrs" type="number" min="1" max="24" step="0.5" value="8"></div></div>
        <div class="result-box" id="cvOut"></div>
      </form>
      <form class="panel" id="thForm" novalidate>
        <h3 class="sub-h first">${esc(t('th_title'))}</h3><p class="hint block">${esc(t('th_hint'))}</p>
        <div class="row2"><div class="field"><label for="thEmp">${esc(t('employee'))}</label><select id="thEmp"><option value="">${esc(t('sel_emp'))}</option>${data.employees.map(e => `<option value="${esc(e.id)}">${esc(e.name)} (${esc(e.code)})</option>`).join('')}</select></div>
          <div class="field"><label for="thYear">${esc(t('year'))}</label><select id="thYear">${years.map(y => `<option>${y}</option>`).join('')}</select></div></div>
        <div class="field"><label for="thManual">${esc(t('manual_basic'))}</label><input id="thManual" type="number" min="0" step="0.01" inputmode="decimal" placeholder="0.00"></div>
        <div class="result-box" id="thOut"></div>
      </form>
    </div>`;
  }
  function updateConv() {
    const out = $('#cvOut'); if (!out) return;
    const amt = Number($('#cvAmt').value), days = Number($('#cvDays').value), hrs = Number($('#cvHrs').value), from = $('#cvFrom').value;
    if (!(amt > 0) || !(days > 0) || !(hrs > 0)) { out.innerHTML = `<div><span>—</span></div>`; return; }
    let monthly, daily, hourly;
    if (from === 'monthly') { monthly = amt; daily = amt / days; hourly = daily / hrs; }
    else if (from === 'daily') { daily = amt; monthly = amt * days; hourly = amt / hrs; }
    else { hourly = amt; daily = amt * hrs; monthly = daily * days; }
    out.innerHTML = `<div><span>${esc(t('monthly_pay'))}</span><b>${peso(monthly)}</b></div><div><span>${esc(t('daily_pay'))}</span><b>${peso(daily)}</b></div><div><span>${esc(t('hourly_pay'))}</span><b>${peso(hourly)}</b></div>`;
  }
  /* Philippine statutory estimates (2025–2026 schedules; estimates only, always verify with SSS / PhilHealth / HDMF / BIR). */
  function phCalc(monthly) {
    const msc = monthly < 5250 ? 5000 : Math.min(35000, Math.round(monthly / 500) * 500);                  // SSS: ₱500 steps, ₱5,000 – ₱35,000
    const sssEe = r2(msc * 0.05), sssEr = r2(msc * 0.10);
    const phBase = Math.min(100000, Math.max(10000, monthly)), phEe = r2(phBase * 0.05 / 2), phEr = phEe;   // PhilHealth 5%, shared equally
    const pgBase = Math.min(10000, monthly), pgEe = r2(pgBase * (monthly <= 1500 ? 0.01 : 0.02)), pgEr = r2(pgBase * 0.02);   // Pag-IBIG
    const taxable = r2(Math.max(0, monthly - sssEe - phEe - pgEe));
    const a = taxable * 12;                                                                                 // TRAIN annual brackets
    const annual = a <= 250000 ? 0 : a <= 400000 ? (a - 250000) * 0.15 : a <= 800000 ? 22500 + (a - 400000) * 0.20 : a <= 2000000 ? 102500 + (a - 800000) * 0.25 : a <= 8000000 ? 402500 + (a - 2000000) * 0.30 : 2202500 + (a - 8000000) * 0.35;
    const tax = r2(annual / 12);
    const totalEe = r2(sssEe + phEe + pgEe + tax);
    return { msc, sssEe, sssEr, phEe, phEr, pgEe, pgEr, taxable, tax, totalEe, net: r2(monthly - totalEe) };
  }
  function updatePh() {
    const out = $('#phOut'); if (!out) return;
    const sal = Number($('#phSalary').value), k = Number($('#phPeriod').value) || 1;
    if (!(sal > 0)) { out.innerHTML = `<div><span>${esc(t('ph_empty'))}</span></div>`; return; }
    const c = phCalc(sal * k), d = v => peso(r2(v / k));
    const row = (l, v, sub) => `<div><span>${esc(l)}${sub ? `<small class="muted" style="display:block">${esc(sub)}</small>` : ''}</span><b>${v}</b></div>`;
    out.innerHTML = row('SSS', '−' + d(c.sssEe), t('ph_sss_sub', { m: peso(c.msc), er: d(c.sssEr) })) + row('PhilHealth', '−' + d(c.phEe), t('ph_er', { er: d(c.phEr) })) +
      row('Pag-IBIG', '−' + d(c.pgEe), t('ph_er', { er: d(c.pgEr) })) + row(t('ph_tax'), '−' + d(c.tax), t('ph_taxable', { n: d(c.taxable) })) +
      `<div class="ph-total"><span>${esc(t('ph_total'))}</span><b>−${d(c.totalEe)}</b></div><div class="ph-total"><span>${esc(t('ph_net'))}</span><b>${d(c.net)}</b></div>`;
  }
  function updateTh() {
    const out = $('#thOut'); if (!out) return;
    const manual = $('#thManual').value.trim(), id = $('#thEmp').value, y = $('#thYear').value;
    if (manual !== '' && Number(manual) >= 0) { out.innerHTML = `<div><span>${esc(t('th_manual'))}</span><b>${peso(Number(manual))}</b></div><div><span>${esc(t('th_est'))}</span><b>${peso(r2(Number(manual) / 12))}</b></div>`; return; }
    if (!id) { out.innerHTML = `<div><span>${esc(t('pick_emp_year'))}</span></div>`; return; }
    const total = sum(data.runs.filter(r => r.employeeId === id && r.end.slice(0, 4) === y), 'regularPay');
    out.innerHTML = `<div><span>${esc(t('basic_total'))}</span><b>${peso(total)}</b></div><div><span>${esc(t('th_est'))}</span><b>${peso(r2(total / 12))}</b></div>`;
  }

  /* =========================================================
     RULES
     ========================================================= */
  function otRowHTML(o) {
    return `<div class="rule-row ot-r" data-id="${esc(o.id)}"><input class="ot-label" type="text" maxlength="40" placeholder="${esc(t('ph_label'))}" value="${esc(otLabel(o))}" aria-label="${esc(t('ot_rates'))}">
      <input class="ot-mult" type="number" min="1" max="10" step="0.01" value="${o.mult}" aria-label="x"><button type="button" class="icon-btn" data-act="rule-rm" aria-label="${esc(t('delete'))}">×</button></div>`;
  }
  function dedRowHTML(d) {
    return `<div class="rule-row ded-r" data-id="${esc(d.id)}"><label class="chk"><input class="r-on" type="checkbox" ${d.enabled ? 'checked' : ''}><span>${esc(t('on'))}</span></label>
      <input class="r-name" type="text" maxlength="40" placeholder="${esc(t('ph_dedname'))}" value="${esc(d.name)}" aria-label="${esc(t('deductions'))}">
      <select class="r-mode" aria-label="${esc(t('deductions'))}"><option value="fixed" ${d.mode === 'fixed' ? 'selected' : ''}>${esc(t('fixed_opt'))}</option><option value="percent" ${d.mode === 'percent' ? 'selected' : ''}>${esc(t('pct_opt'))}</option></select>
      <input class="r-val" type="number" min="0" step="0.01" value="${d.value}" aria-label="x"><button type="button" class="icon-btn" data-act="rule-rm" aria-label="${esc(t('delete'))}">×</button></div>`;
  }
  function rulesView() {
    return `<div class="page-head"><div><h2>${esc(t('rules_title'))}</h2><p>${esc(t('rules_sub'))}</p></div></div>
    <form id="rulesForm" class="panel" novalidate>
      <h3 class="sub-h first">${esc(t('ot_rates'))}</h3><p class="hint block">${esc(t('ot_help'))}</p>
      <div id="otRules">${data.rules.otOptions.map(otRowHTML).join('')}</div>
      <button type="button" class="btn small ghost" data-act="rule-add-ot">${esc(t('add_ot'))}</button>
      <h3 class="sub-h">${esc(t('ded_rules'))}</h3><p class="hint block">${esc(t('ded_help'))}</p>
      <div id="dedRules">${data.rules.deductions.map(dedRowHTML).join('')}</div>
      <button type="button" class="btn small ghost" data-act="rule-add-ded">${esc(t('add_ded'))}</button>
      <p id="rulesError" class="form-error" role="alert"></p>
      <div class="actions"><button type="submit" class="btn big">${esc(t('save_rules'))}</button><button type="button" class="btn ghost" data-act="rules-restore">${esc(t('restore_defaults'))}</button></div>
    </form>`;
  }
  function submitRules(e) {
    e.preventDefault();
    const err = $('#rulesError');
    $$('#rulesForm .invalid').forEach(i => i.classList.remove('invalid'));
    const fail = (el, msg) => { if (el) { el.classList.add('invalid'); el.focus(); } err.textContent = msg; };
    const otOptions = [];
    for (const row of $$('#otRules .rule-row')) {
      const label = $('.ot-label', row).value.trim(), mult = Number($('.ot-mult', row).value);
      if (!label) return fail($('.ot-label', row), t('r_label'));
      if (!(mult >= 1 && mult <= 10)) return fail($('.ot-mult', row), t('r_mult'));
      const old = data.rules.otOptions.find(o => o.id === row.dataset.id);
      const opt = { id: row.dataset.id, label, mult };
      if (old && old.key && otLabel(old) === label) { opt.key = old.key; opt.label = I18N.en[old.key]; }
      otOptions.push(opt);
    }
    if (!otOptions.length) return fail(null, t('r_keep'));
    if (new Set(otOptions.map(o => o.mult)).size !== otOptions.length) return fail(null, t('r_unique'));
    const deductions = [], names = new Set();
    for (const row of $$('#dedRules .rule-row')) {
      const name = $('.r-name', row).value.trim(), mode = $('.r-mode', row).value, raw = $('.r-val', row).value.trim(), value = raw === '' ? 0 : Number(raw);
      if (!name) return fail($('.r-name', row), t('r_dname'));
      if (names.has(name.toLowerCase())) return fail($('.r-name', row), t('r_dup', { n: name }));
      names.add(name.toLowerCase());
      if (!Number.isFinite(value) || value < 0) return fail($('.r-val', row), t('r_dneg'));
      if (mode === 'percent' && value > 100) return fail($('.r-val', row), t('e_pct'));
      deductions.push({ id: row.dataset.id, name, mode, value, enabled: $('.r-on', row).checked });
    }
    data.rules = { otOptions, deductions };
    logAct('rules');
    saveData();
    err.textContent = '';
    toast(t('toast_rules'));
  }

  /* =========================================================
     SETTINGS
     ========================================================= */
  const PALETTES = [['rose', 'linear-gradient(135deg,#ff6fa5,#e0306f)', '#fff4f8', '#121014'], ['orchid', 'linear-gradient(135deg,#8b5cf6,#d946a8)', '#f8f3ff', '#ffffff'], ['violet', 'linear-gradient(135deg,#8b5cf6,#5b2fd0)', '#f5f2fb', '#0f0b18'], ['ocean', 'linear-gradient(135deg,#3b9bff,#0b5fd0)', '#f1f8ff', '#0b1726'], ['emerald', 'linear-gradient(135deg,#34d399,#0a8a57)', '#f1fbf6', '#0b1a13'], ['sunset', 'linear-gradient(135deg,#ffa14d,#e8470c)', '#fff6ef', '#1b100a']];
  function settingsView() {
    const theme = document.documentElement.getAttribute('data-theme');
    const pal = document.documentElement.getAttribute('data-palette') || 'rose';
    const tabs = ['account', 'workspace', 'data', 'danger'];
    const tab = tabs.includes(ui.setTab) ? ui.setTab : 'account';
    const panes = {
      account: `
        <form class="panel" id="profileForm" novalidate>
          <h3 class="sub-h first">${esc(t('profile'))}</h3><p class="sec-help">${esc(t('set_profile_help'))}</p>
          ${pickerHTML(user.photo, '#setName', user.name)}
          <div class="field"><label for="setName">${esc(t('full_name'))}</label><input id="setName" type="text" value="${esc(user.name)}"></div>
          <div class="field"><label>${esc(t('email'))}</label><input type="email" value="${esc(user.email)}" disabled></div>
          <p class="form-error" id="profileErr" role="alert"></p>
          <button class="btn" type="submit">${esc(t('save'))}</button>
        </form>
        <form class="panel" id="passForm" novalidate>
          <h3 class="sub-h first">${esc(t('change_pw'))}</h3><p class="sec-help">${esc(t('set_pw_help'))}</p>
          <div class="field"><label for="pwCur">${esc(t('cur_pw'))}</label><input id="pwCur" type="password" autocomplete="current-password"></div>
          <div class="row2">
            <div class="field"><label for="pwNew">${esc(t('new_pw'))}</label><input id="pwNew" type="password" autocomplete="new-password" placeholder="${esc(t('ph_pw_new'))}"></div>
            <div class="field"><label for="pwNew2">${esc(t('confirm_pw'))}</label><input id="pwNew2" type="password" autocomplete="new-password"></div>
          </div>
          <p class="form-error" id="passErr" role="alert"></p>
          <button class="btn" type="submit">${esc(t('change_pw'))}</button>
        </form>`,
      workspace: `
        <form class="panel" id="companyForm" novalidate>
          <h3 class="sub-h first">${esc(t('company'))}</h3><p class="sec-help">${esc(t('set_company_help'))}</p>
          <div class="field"><label for="setCompany">${esc(t('company_name'))}</label><input id="setCompany" type="text" maxlength="60" placeholder="${esc(t('slip_no_company'))}" value="${esc(data.settings.company || '')}"></div>
          <button class="btn" type="submit">${esc(t('save'))}</button>
        </form>
        <div class="panel">
          <h3 class="sub-h first">${esc(t('pal_title'))}</h3><p class="sec-help">${esc(t('pal_help'))}</p>
          <div class="pal-grid">${PALETTES.map(p => `<button type="button" class="pal-card${pal === p[0] ? ' active' : ''}" data-act="palette" data-p="${p[0]}" aria-pressed="${pal === p[0]}"><span class="pal-sw" style="background:${p[2]}"><i style="background:${p[3]}"></i><b style="background:${p[1]}"></b></span>${esc(t('pal_' + p[0]))}</button>`).join('')}
            <button type="button" class="pal-card${pal === 'custom' ? ' active' : ''}" data-act="palette" data-p="custom" aria-pressed="${pal === 'custom'}"><span class="pal-sw" style="background:color-mix(in srgb,var(--custom) 8%,#fff)"><i style="background:color-mix(in srgb,var(--custom) 25%,#000)"></i><b style="background:linear-gradient(135deg,color-mix(in srgb,var(--custom) 65%,#fff),var(--custom))"></b></span>${esc(t('pal_custom'))}</button></div>
          <div class="field custom-pick"><label for="customColor">${esc(t('pal_custom_lbl'))}</label><div class="cp-row"><input id="customColor" type="color" value="${esc(store.get('mkb_custom', '#e0306f'))}"><span class="hint">${esc(t('pal_custom_help'))}</span></div></div>
        </div>
        <div class="panel">
          <h3 class="sub-h first">${esc(t('prefs'))}</h3><p class="sec-help">${esc(t('set_prefs_help'))}</p>
          <div class="row2">
            <div class="field"><label for="setLang">${esc(t('lang'))}</label><select id="setLang" data-lang>${langOptions()}</select></div>
            <div class="field"><label for="setTheme">${esc(t('theme_toggle'))}</label><select id="setTheme" data-theme-select><option value="dark" ${theme === 'dark' ? 'selected' : ''}>${esc(t('theme_dark'))}</option><option value="light" ${theme === 'light' ? 'selected' : ''}>${esc(t('theme_light'))}</option></select></div>
          </div>
          <div class="lang-manage">
            ${customLangs.length ? `<p class="hint block" style="margin:14px 0 0">${esc(t('lang_custom'))}</p><ul class="lang-list">${customLangs.map(c => `<li><span>${esc(c.name)}</span><button type="button" class="btn small ghost" data-act="lang-edit" data-code="${esc(c.code)}">${esc(t('edit'))}</button><button type="button" class="btn small danger" data-act="lang-del" data-code="${esc(c.code)}">${esc(t('delete'))}</button></li>`).join('')}</ul>` : ''}
          </div>
        </div>`,
      data: `
        <div class="panel">
          <h3 class="sub-h first">${esc(t('set_backup'))}</h3><p class="sec-help">${esc(t('set_backup_help'))}</p>
          <p class="data-count"><b>${data.employees.length}</b> ${esc(t('st_emp'))} · <b>${data.runs.length}</b> ${esc(t('st_slips'))}</p>
          <div class="actions tight"><button type="button" class="btn" data-act="backup">${esc(t('backup'))}</button>
            <button type="button" class="btn ghost" data-act="restore-pick">${esc(t('restore'))}</button></div>
          <input type="file" id="restoreFile" accept="application/json,.json" hidden>
        </div>
        <div class="panel">
          <h3 class="sub-h first">${esc(t('set_sample'))}</h3><p class="sec-help">${esc(t('set_sample_help'))}</p>
          <button type="button" class="btn ghost" data-act="demo">${esc(t('load_demo'))}</button>
        </div>`,
      danger: `
        <div class="panel danger-zone">
          <h3 class="sub-h first">${esc(t('danger'))}</h3><p class="sec-help">${esc(t('danger_help'))}</p>
          <div class="set-row"><div><b>${esc(t('wipe_runs'))}</b><small>${esc(t('danger_runs_help'))}</small></div><button type="button" class="btn danger small" data-act="runs-clear">${esc(t('wipe_runs'))}</button></div>
          <div class="set-row"><div><b>${esc(t('del_account'))}</b><small>${esc(t('danger_acct_help'))}</small></div><button type="button" class="btn danger small" data-act="del-account">${esc(t('del_account'))}</button></div>
        </div>`
    };
    return `<div class="page-head"><div><h2>${esc(t('set_title'))}</h2><p>${esc(t('set_sub'))}</p></div></div>
    <nav class="tabs" role="tablist" aria-label="${esc(t('set_title'))}">${tabs.map(k => `<button type="button" role="tab" class="tab${k === tab ? ' active' : ''}" aria-selected="${k === tab}" data-act="set-tab" data-tab="${k}">${esc(t('set_tab_' + k))}</button>`).join('')}</nav>
    <div class="set-wrap">${panes[tab]}</div>`;
  }
  async function submitPass(e) {
    e.preventDefault();
    const err = $('#passErr'); err.textContent = '';
    const cur = $('#pwCur').value, n1 = $('#pwNew').value, n2 = $('#pwNew2').value;
    if (n1.length < 6) { err.textContent = t('err_pw_len'); return; }
    if (n1 !== n2) { err.textContent = t('err_pw_match'); return; }
    const res = await api('POST', '/api/password', { current: cur, next: n1 });
    if (!res.ok) { err.textContent = res.status === 0 ? t('err_server') : res.error === 'current' ? t('e_cur_pw') : res.error === 'password' ? t('err_pw_len') : t('err_generic'); return; }
    e.target.reset();
    toast(t('toast_pw'));
  }
  /* ---------- auto-translate into any language (Google Translate, loaded only when the user asks) ---------- */
  const gtLang = () => { const m = /(?:^|;\s*)googtrans=\/[a-z-]+\/([a-zA-Z-]+)/.exec(document.cookie); return m && m[1] !== 'en' ? m[1] : ''; };
  let gtLoading = null;
  function loadGT() {
    if (gtLoading) return gtLoading;
    gtLoading = new Promise((res, rej) => {
      let box = $('#gtBox');
      if (!box) { box = document.createElement('div'); box.id = 'gtBox'; box.setAttribute('translate', 'no'); document.body.appendChild(box); }
      window.mkbGTInit = () => {
        try { new window.google.translate.TranslateElement({ pageLanguage: 'en', autoDisplay: false }, 'gtBox'); res(); } catch (e) { rej(e); }
      };
      const sc = document.createElement('script');
      sc.src = 'https://translate.google.com/translate_a/element.js?cb=mkbGTInit';
      sc.async = true; sc.onerror = () => rej(new Error('offline'));
      document.head.appendChild(sc);
    });
    gtLoading.catch(() => { gtLoading = null; });
    return gtLoading;
  }
  const gtCombo = () => new Promise((res, rej) => {
    let n = 0;
    const iv = setInterval(() => {
      const c = $('#gtBox select.goog-te-combo');
      if (c && c.options.length > 1) { clearInterval(iv); res(c); } else if (++n > 60) { clearInterval(iv); rej(new Error('timeout')); }
    }, 100);
  });
  async function openAutoTranslate() {
    if (lang !== 'en') setLang('en');            // the translator reads the page as English
    openModal(`<h3 class="mt">${esc(t('lang_more'))}</h3>
      <p class="muted" style="margin-bottom:14px">${esc(t('lang_more_help'))}</p>
      <div class="field"><label for="gtSel">${esc(t('lang'))}</label><select id="gtSel" disabled><option>…</option></select></div>
      <p class="form-error" id="gtErr" role="alert"></p>
      <div class="actions tight"><button type="button" class="btn ghost" data-act="gt-off">${esc(t('lang_more_off'))}</button></div>
      <p class="hint block" style="margin-top:14px">${esc(t('lang_more_note'))}</p>`);
    try {
      await loadGT();
      const combo = await gtCombo();
      const sel = $('#gtSel'); if (!sel) return;
      sel.innerHTML = `<option value="">${esc(t('lang_more_pick'))}</option>` + Array.from(combo.options).filter(o => o.value).map(o => `<option value="${esc(o.value)}">${esc(o.textContent)}</option>`).join('');
      sel.value = gtLang(); sel.disabled = false;
    } catch (e) { const er = $('#gtErr'); if (er) er.textContent = t('lang_more_offline'); }
  }
  function gtOff() {
    const past = 'Thu, 01 Jan 1970 00:00:00 GMT';
    ['', location.hostname, '.' + location.hostname].forEach(d => { document.cookie = 'googtrans=; expires=' + past + '; path=/' + (d ? '; domain=' + d : ''); });
    location.reload();
  }
  /* ---------- add / edit a language ---------- */
  function langRows(strings) {
    return Object.keys(I18N.en).map(k => {
      const en = I18N.en[k], v = strings[k] || '';
      const field = en.length > 80
        ? `<textarea rows="2" data-k="${esc(k)}" maxlength="2000">${esc(v)}</textarea>`
        : `<input type="text" data-k="${esc(k)}" maxlength="2000" value="${esc(v)}">`;
      return `<label class="lang-row" data-s="${esc((k + ' ' + en).toLowerCase())}"><span class="lang-en">${esc(en)}</span>${field}</label>`;
    }).join('');
  }
  function langCount() {
    const el = $('#langCount'); if (!el) return;
    const all = $$('#langForm [data-k]');
    const n = all.filter(i => { const v = cleanStr(i.value); return v && v !== I18N.en[i.dataset.k]; }).length;
    el.textContent = t('lang_progress', { n, total: all.length });
  }
  function openLangEditor(code) {
    const c = customLangs.find(x => x.code === code) || null;
    if (!c && customLangs.length >= CL_MAX) { toast(t('lang_err_max')); return; }
    openModal(`<h3 class="mt">${esc(t(c ? 'lang_edit' : 'lang_add'))}</h3>
      <p class="muted" style="margin-bottom:14px">${esc(t('lang_add_help'))}</p>
      <form id="langForm" data-code="${esc(c ? c.code : '')}" novalidate onsubmit="return false">
        <div class="row2">
          <div class="field"><label for="langName">${esc(t('lang_name'))}</label><input id="langName" type="text" maxlength="40" placeholder="Bisaya" value="${esc(c ? c.name : '')}"></div>
          <div class="field"><label for="langLocale">${esc(t('lang_locale'))}</label><input id="langLocale" type="text" maxlength="12" placeholder="ceb" value="${esc(c ? c.locale : '')}"></div>
        </div>
        <p class="hint block">${esc(t('lang_locale_help'))}</p>
        <div class="actions tight"><button type="button" class="btn ghost small" data-act="lang-download">${esc(t('lang_download'))}</button><button type="button" class="btn ghost small" data-act="lang-import-pick">${esc(t('lang_import'))}</button></div>
        <input type="file" id="langFile" accept="application/json,.json" hidden>
        <div class="lang-bar"><input id="langFilter" class="search" type="search" placeholder="${esc(t('lang_filter'))}" aria-label="${esc(t('lang_filter'))}" autocomplete="off"><small class="hint" id="langCount" aria-live="polite"></small></div>
        <div class="lang-rows">${langRows(c ? c.strings : {})}</div>
        <p class="form-error" id="langErr" role="alert"></p>
        <div class="actions"><button type="button" class="btn big" data-act="lang-save">${esc(t('lang_save'))}</button><button type="button" class="btn ghost" data-act="close-modal">${esc(t('cancel'))}</button></div>
      </form>`, true);
    langCount();
  }
  function readLangForm() {
    const strings = {};
    $$('#langForm [data-k]').forEach(i => { const v = cleanStr(i.value); if (v) strings[i.dataset.k] = v; });
    return { name: cleanStr($('#langName').value).slice(0, 40), locale: $('#langLocale').value.trim(), strings };
  }
  function downloadLangFile() {
    const f = readLangForm();
    const strings = Object.assign({}, I18N.en, f.strings);    // untranslated lines carry the English text, ready to translate
    const slug = (f.name || 'template').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'template';
    downloadFile('talasahod-language-' + slug + '.json', JSON.stringify({ app: 'talasahod-language', version: 1, name: f.name, locale: f.locale, strings }, null, 2), 'application/json');
  }
  function importLangFile(file) {
    const rd = new FileReader();
    rd.onload = () => {
      let o; try { o = JSON.parse(rd.result); } catch (e) { o = null; }
      if (!o || o.app !== 'talasahod-language' || !o.strings || typeof o.strings !== 'object') { toast(t('lang_err_file')); return; }
      if (o.name && !$('#langName').value.trim()) $('#langName').value = cleanStr(o.name).slice(0, 40);
      if (o.locale && !$('#langLocale').value.trim()) $('#langLocale').value = String(o.locale).slice(0, 12);
      let n = 0;
      $$('#langForm [data-k]').forEach(i => {
        const v = o.strings[i.dataset.k];
        if (typeof v !== 'string') return;
        const c = cleanStr(v);
        if (c && c !== I18N.en[i.dataset.k]) { i.value = c; n++; }
      });
      langCount(); toast(t('lang_imported', { n }));
    };
    rd.readAsText(file);
  }
  function saveLang() {
    const f = $('#langForm'), err = $('#langErr');
    const fail = (k, v) => { err.textContent = t(k, v); };
    err.textContent = '';
    $$('.lang-row.bad', f).forEach(r => r.classList.remove('bad'));
    const code0 = f.dataset.code;
    const name = cleanStr($('#langName').value).slice(0, 40);
    const tag = goodTag($('#langLocale').value.trim());
    if (name.length < 2) return fail('lang_err_name');
    if (LANGS.some(l => l.code !== code0 && l.name.toLowerCase() === name.toLowerCase())) return fail('lang_err_dup');
    if (tag === null) return fail('lang_err_locale');
    const strings = {}; let bad = 0;
    $$('[data-k]', f).forEach(i => {
      const k = i.dataset.k, v = cleanStr(i.value);
      if (!v || v === I18N.en[k]) return;
      if (phSig(v) !== phSig(I18N.en[k])) { bad++; i.closest('.lang-row').classList.add('bad'); return; }
      strings[k] = v;
    });
    if (bad) { fail('lang_err_ph', { n: bad }); const first = $('.lang-row.bad', f); if (first) first.scrollIntoView({ block: 'center' }); return; }
    if (!Object.keys(strings).length) return fail('lang_err_empty');
    let code = code0;
    if (!code) {
      const base = 'x-' + ((name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 16)) || 'lang');
      code = base; for (let i = 2; I18N[code]; i++) code = base + '-' + i;
    }
    const entry = { code, name, locale: tag || '', strings };
    const i = customLangs.findIndex(c => c.code === code);
    if (i >= 0) customLangs[i] = entry; else customLangs.push(entry);
    store.set(CL_KEY, customLangs);
    rebuildLangs();
    toast(t('lang_saved'));
    setLang(code);                       // closes the editor, switches to the new language and redraws
  }
  function backup() {
    const payload = { app: 'talasahod', version: 1, exportedAt: new Date().toISOString(), name: user.name, data };
    downloadFile('talasahod-backup-' + new Date().toISOString().slice(0, 10) + '.json', JSON.stringify(payload, null, 2), 'application/json');
    toast(t('toast_backup'));
  }
  function restoreFromFile(file) {
    const rd = new FileReader();
    rd.onload = async () => {
      let obj; try { obj = JSON.parse(rd.result); } catch (e) { obj = null; }
      if (!obj || (obj.app !== 'talasahod' && obj.app !== 'magkano-ba') || !obj.data || !Array.isArray(obj.data.employees) || !Array.isArray(obj.data.runs)) { toast(t('e_restore')); return; }
      if (!(await ask(t('restore_confirm2'), t('restore')))) return;
      closeModal(true);
      data = normData(obj.data);
      logAct('restore');
      saveData();
      current = null; draft = {};
      toast(t('toast_restore'));
      render();
    };
    rd.readAsText(file);
  }
  function loadDemo() {
    const demo = [['DEMO-001', 'Juan Dela Cruz', 'Cashier', 'Sales', 110], ['DEMO-002', 'Maria Santos', 'Cook', 'Kitchen', 125], ['DEMO-003', 'Pedro Reyes', 'Driver', 'Logistics', 140], ['DEMO-004', 'Ana Lopez', 'Supervisor', 'Sales', 180]];
    const periods = [['2026-11-01', '2026-11-15'], ['2026-11-16', '2026-11-30']];
    const hours = [[[88, 4], [96, 6]], [[80, 0], [88, 2]], [[96, 8], [96, 10]], [[88, 2], [92, 4]]];
    const rule = data.rules.deductions.filter(d => d.enabled).map(d => ({ id: d.id, name: d.name, mode: d.mode, value: d.value }));
    const mult = data.rules.otOptions[0];
    demo.forEach((d, i) => {
      let emp = data.employees.find(e => e.code === d[0]);
      if (!emp) { emp = { id: uid(), code: d[0], name: d[1], position: d[2], dept: d[3], rate: d[4], status: 'active', hired: '', photo: 'a:' + (i * 3 + 1) }; data.employees.push(emp); }
      periods.forEach((p, j) => {
        if (data.runs.some(r => r.employeeId === emp.id && r.start === p[0] && r.end === p[1])) return;
        const v = { employeeId: emp.id, name: emp.name, code: emp.code, position: emp.position, dept: emp.dept, start: p[0], end: p[1], rate: emp.rate, regHours: hours[i][j][0], otHours: hours[i][j][1], otMult: mult.mult, otLabel: otLabel(mult), bonus: i === 3 ? 500 : 0, deductions: rule };
        data.runs.push(Object.assign({}, v, compute(v), { id: uid(), savedAt: new Date(Date.now() - (8 - i * 2 - j) * 3600e3).toISOString() }));
      });
    });
    logAct('demo');
    saveData();
    toast(t('toast_demo'));
    render();
  }

  /* =========================================================
     HELP
     ========================================================= */
  function helpView() {
    return `<div class="page-head"><div><h2>${esc(t('help_title'))}</h2><p>${esc(t('help_sub'))}</p></div></div>
    <div class="grid-2">
      <div class="panel"><h3 class="sub-h first">${esc(t('guide'))}</h3><ol class="timeline" style="max-width:none!important">${[1, 2, 3, 4, 5].map(i => `<li><div><p style="color:var(--text)">${esc(t('g' + i))}</p></div></li>`).join('')}</ol></div>
      <div class="panel"><h3 class="sub-h first">${esc(t('faq_title'))}</h3><div class="faq" style="max-width:none">${[1, 2, 3, 4].map(i => `<details><summary>${esc(t('q' + i))}</summary><p>${esc(t('a' + i))}</p></details>`).join('')}</div>
        <h3 class="sub-h">${esc(t('about_t'))}</h3><p class="muted">${esc(t('about_d'))}</p><p class="muted" style="margin-top:8px">${esc(t('foot_credit'))}</p></div>
    </div>`;
  }

  /* =========================================================
     EVENTS
     ========================================================= */
  const actions = {
    theme() {
      const n = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', n); store.set('mkb_theme', n); render();
    },
    'toggle-nav'() { $('.nav').classList.toggle('open'); },
    'toggle-side'() { $('.app').classList.toggle('side-open'); },
    'toggle-user'() { const m = $('#userMenu'); m.hidden = !m.hidden; },
    logout,
    'toggle-pass'(el) {
      const inp = $('#' + el.dataset.target), show = inp.type === 'password';
      inp.type = show ? 'text' : 'password'; el.textContent = show ? t('hide') : t('show');
    },
    'close-modal'() { closeModal(); },
    'ask-yes'() { const r = askResolve; askResolve = null; const m = $('#modal'); m.hidden = true; m.innerHTML = ''; if (r) r(true); },
    print() { window.print(); },
    demo: loadDemo,
    'calc-sample': sampleCalc,
    'calc-reset'() { draft = {}; current = null; render(); },
    'calc-save': saveRun,
    'calc-slip'(el) { const c = current && current[+el.dataset.i || 0]; if (c) openSlip(c); },
    'calc-mode'(el) {
      captureDraft();
      draft.multi = el.dataset.mode === 'multi';
      if (draft.multi && draft.rows.length < 2) draft.rows.push({});
      if (!draft.multi) draft.rows = draft.rows.slice(0, 1);
      refreshRows();
    },
    'calc-add'() { captureDraft(); if (draft.rows.length >= MAX_ROWS) return; draft.rows.push({}); refreshRows(); const s = $$('#empRows .r-emp'); s[s.length - 1].focus(); },
    'calc-add-all'() {
      captureDraft();
      const have = new Set(draft.rows.map(r => r.employeeId).filter(Boolean));
      const keep = draft.rows.filter(r => r.employeeId || r.rate || r.reg || r.ot || r.bonus);
      activeEmployees().forEach(e => { if (!have.has(e.id) && keep.length < MAX_ROWS) keep.push({ employeeId: e.id, rate: String(e.rate) }); });
      draft.multi = true; draft.rows = keep.length ? keep : [{}];
      if (draft.rows.length < 2) draft.rows.push({});
      refreshRows();
    },
    'calc-rm'(el) {
      captureDraft();
      const i = $$('#empRows .emp-card').indexOf(el.closest('.emp-card'));
      if (i >= 0) draft.rows.splice(i, 1);
      if (!draft.rows.length) draft.rows = [{}];
      refreshRows();
    },
    'emp-add'() { empModal(null); },
    'emp-edit'(el) { const e = data.employees.find(x => x.id === el.dataset.id); if (e) empModal(e); },
    async 'emp-del'(el) {
      const e = data.employees.find(x => x.id === el.dataset.id); if (!e) return;
      if (!(await ask(t('del_emp_confirm', { n: e.name })))) return;
      closeModal(true);
      data.employees = data.employees.filter(x => x.id !== e.id);
      logAct('emp_del', { n: e.name }); saveData(); toast(t('toast_emp_del')); render();
    },
    'run-slip'(el) { const r = data.runs.find(x => x.id === el.dataset.id); if (r) openSlip(r); },
    async 'run-del'(el) {
      const r = data.runs.find(x => x.id === el.dataset.id); if (!r) return;
      if (!(await ask(t('del_run_confirm', { n: r.name, p: periodLabel(r.start, r.end) })))) return;
      closeModal(true);
      data.runs = data.runs.filter(x => x.id !== r.id);
      if (current) current.forEach(c => { if (c.id === r.id) { c.saved = false; delete c.id; } });
      logAct('run_del', { n: r.name }); saveData(); toast(t('toast_run_del')); render();
    },
    async 'runs-clear'() {
      if (!data.runs.length) return toast(t('none_to_clear'));
      if (!(await ask(t('clear_confirm')))) return;
      closeModal(true);
      data.runs = [];
      if (current) current.forEach(c => { c.saved = false; delete c.id; });
      logAct('runs_clear'); saveData(); toast(t('toast_runs_clear')); render();
    },
    'runs-export'() { exportCsv(filteredRuns(), 'payroll-summary.csv'); },
    'rep-export'() { exportCsv(data.runs.filter(r => r.end.slice(0, 4) === ui.repYear), 'payroll-report-' + ui.repYear + '.csv'); },
    'rule-add-ot'() { $('#otRules').insertAdjacentHTML('beforeend', otRowHTML({ id: uid(), label: '', mult: 1.25 })); const r = $$('#otRules .ot-label'); r[r.length - 1].focus(); },
    'rule-add-ded'() { $('#dedRules').insertAdjacentHTML('beforeend', dedRowHTML({ id: uid(), name: '', mode: 'fixed', value: 0, enabled: true })); const r = $$('#dedRules .r-name'); r[r.length - 1].focus(); },
    'google-off'() { setAuthMsg(t('err_google_off')); },
    'google-signin': googleSignIn,
    'pp-upload'(el) { $('.pp-file', el.closest('.photo-picker')).click(); },
    'pp-avatar'(el) { pickerSet(el.closest('.photo-picker'), el.dataset.val); },
    install() { if (installEvt) { installEvt.prompt(); installEvt = null; const b = $('#installBtn'); if (b) b.hidden = true; } },
    'gs-go': gsGo,
    palette(el) { root.setAttribute('data-palette', el.dataset.p); store.set('mkb_palette', el.dataset.p); render(); },
    'pp-remove'(el) { pickerSet(el.closest('.photo-picker'), ''); },
    'set-tab'(el) { ui.setTab = el.dataset.tab; render(); },
    forgot: openReset,
    'rule-rm'(el) { el.closest('.rule-row').remove(); },
    async 'rules-restore'() {
      if (!(await ask(t('restore_confirm'), t('restore_defaults')))) return;
      closeModal(true);
      data.rules = DEFAULT_RULES(); draft = {}; saveData(); toast(t('toast_restored')); render();
    },
    backup,
    'restore-pick'() { $('#restoreFile').click(); },
    'lang-add'() { openLangEditor(''); },
    'gt-off': gtOff,
    'lang-edit'(el) { openLangEditor(el.dataset.code); },
    'lang-save': saveLang,
    'lang-download': downloadLangFile,
    'lang-import-pick'() { $('#langFile').click(); },
    async 'lang-del'(el) {
      const c = customLangs.find(x => x.code === el.dataset.code);
      if (!c) return;
      if (!(await ask(t('lang_del_confirm', { n: c.name }), t('delete')))) return;
      closeModal(true);
      customLangs = customLangs.filter(x => x.code !== c.code); delete I18N[c.code];
      store.set(CL_KEY, customLangs); rebuildLangs();
      toast(t('lang_deleted'));
      if (lang === c.code) setLang('en'); else render();
    },
    async 'del-account'() {
      if (!(await ask(t('del_account_confirm'), t('del_account')))) return;
      closeModal(true);
      clearTimeout(saveTimer); dirty = false;
      const res = await api('DELETE', '/api/account');
      if (!res.ok) { toast(res.status === 0 ? t('err_server') : res.error === 'recent' ? t('err_recent') : t('err_generic')); return; }
      user = null; data = null; current = null; draft = {};
      toast(t('toast_deleted')); go('/');
    }
  };

  document.addEventListener('click', e => {
    const um = $('#userMenu');
    if (um && !um.hidden && !e.target.closest('.userbox')) um.hidden = true;
    const sc = e.target.closest('[data-scroll]');
    if (sc) {
      const id = sc.dataset.scroll;
      if (routePath() === '/') { e.preventDefault(); const el = id === 'top' ? document.body : document.getElementById(id); if (el) el.scrollIntoView({ behavior: 'smooth' }); closeMenus(); }
      else pendingScroll = id === 'top' ? null : id;
      return;
    }
    const a = e.target.closest('[data-act]');
    if (a && actions[a.dataset.act]) { e.preventDefault(); actions[a.dataset.act](a, e); }
  });

  document.addEventListener('submit', e => {
    const id = e.target.id;
    const map = {
      loginForm: doLogin, signupForm: doSignup, resetForm: submitReset, calcForm: submitCalc, empForm: submitEmp, rulesForm: submitRules, passForm: submitPass,
      async profileForm(ev) {
        ev.preventDefault();
        const name = $('#setName').value.trim();
        if (name.length < 2) { $('#profileErr').textContent = t('err_name'); return; }
        const res = await api('PUT', '/api/profile', { name, photo: $('#profileForm .pp-value').value });
        if (!res.ok) { $('#profileErr').textContent = res.status === 0 ? t('err_server') : t('err_generic'); return; }
        user.name = res.user.name; user.photo = res.user.photo || ''; toast(t('toast_profile')); render();
      },
      companyForm(ev) { ev.preventDefault(); data.settings.company = $('#setCompany').value.trim(); saveData(); toast(t('toast_company')); },
      convForm(ev) { ev.preventDefault(); },
      thForm(ev) { ev.preventDefault(); }
    };
    if (map[id]) map[id](e);
  });

  document.addEventListener('input', e => {
    const el = e.target;
    if (el.id === 'gSearch') { gsUpdate(el); return; }
    if (el.id === 'langFilter') { const q = el.value.trim().toLowerCase(); $$('#langForm .lang-row').forEach(r => { r.hidden = !!q && !r.dataset.s.includes(q); }); return; }
    if (el.dataset && el.dataset.k && el.closest('#langForm')) { langCount(); return; }
    if (el.id === 'customColor') { applyCustomColor(el.value); store.set('mkb_custom', el.value); root.setAttribute('data-palette', 'custom'); store.set('mkb_palette', 'custom'); $$('.pal-card').forEach(b => { const on = b.dataset.p === 'custom'; b.classList.toggle('active', on); b.setAttribute('aria-pressed', on); }); return; }
    if (el.id === 'empName' || el.id === 'setName') $$('.photo-picker').forEach(p => { if (!$('.pp-value', p).value) pickerSet(p, ''); });   // keep the initial in sync
    if (el.closest('#calcForm')) captureDraft();
    else if (el.id === 'signupPass') updatePwMeter(el.value);
    else if (el.closest('#convForm')) updateConv();
    else if (el.closest('#thForm')) updateTh();
    else if (el.closest('#phForm')) updatePh();
    else if (el.dataset && el.dataset.filter) applyFilter(el);
  });
  document.addEventListener('change', e => {
    const el = e.target;
    if (el.classList && el.classList.contains('pp-file')) { handlePhotoFile(el); return; }
    if (el.id === 'langFile') { if (el.files[0]) importLangFile(el.files[0]); el.value = ''; return; }
    if (el.id === 'gtSel') {
      const combo = $('#gtBox select.goog-te-combo');
      if (!el.value) { gtOff(); return; }
      if (combo) { combo.value = el.value; combo.dispatchEvent(new Event('change')); closeModal(true); }
      return;
    }
    if (el.hasAttribute('data-lang') && el.value === '__more') { el.value = lang; openAutoTranslate(); return; }
    if (el.hasAttribute('data-lang') && el.value === '__add') { el.value = lang; openLangEditor(''); return; }
    if (el.hasAttribute('data-lang')) { setLang(el.value); return; }
    if (el.hasAttribute('data-theme-select')) { root.setAttribute('data-theme', el.value); store.set('mkb_theme', el.value); return; }
    if (el.id === 'restoreFile') { if (el.files[0]) restoreFromFile(el.files[0]); el.value = ''; return; }
    if (el.classList && el.classList.contains('r-emp')) { onEmpPick(el); return; }
    if (el.closest('#calcForm')) captureDraft();
    else if (el.closest('#convForm')) updateConv();
    else if (el.closest('#thForm')) updateTh();
    else if (el.closest('#phForm')) updatePh();
    else if (el.dataset && el.dataset.filter) applyFilter(el);
  });
  function applyFilter(el) {
    const k = el.dataset.filter;
    ui[k] = el.value;
    if (k === 'empQ' || k === 'empDept') renderEmpBody();
    else if (k === 'runPeriod' || k === 'runQ') renderRunsBody();
    else if (k === 'repYear') render();
  }
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeModal(); const um = $('#userMenu'); if (um) um.hidden = true; } });
  window.addEventListener('hashchange', render);
  window.addEventListener('offline', () => { setNet(); toast(t('offline_on')); });
  window.addEventListener('online', () => { setNet(); toast(t('online_back')); if (user && data) { dirty = true; pushData(); } });
  if ('serviceWorker' in navigator) window.addEventListener('load', () => { navigator.serviceWorker.register('sw.js').catch(() => { /* offline files unavailable */ }); });

  /* =========================================================
     INIT
     ========================================================= */
  (async function start() {
    $('#app').innerHTML = '<div class="section" style="text-align:center;padding-top:140px"><p class="muted">…</p></div>';
    if (gtLang()) loadGT().catch(() => { /* offline: page stays in English */ });
    const res = await api('GET', '/api/me');
    if (res.ok && res.user) setSession(res);
    render();
  })();
})();
