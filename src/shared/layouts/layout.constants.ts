import { I18N_NAMESPACES } from '@/lib/i18n/namespaces.ts';

export const LAYOUT_NS = I18N_NAMESPACES.layout;

export const LAYOUT_KEYS = {
  a11y: {
    skipToMain: 'a11y.skipToMain',
  },
  app: {
    theme: {
      light: 'app.theme.light',
      dark: 'app.theme.dark',
      system: 'app.theme.system',
    },
    search: 'app.search',
    searchShortcutMac: 'app.searchShortcutMac',
    searchShortcutWindows: 'app.searchShortcutWindows',
    userFallback: 'app.userFallback',
    settings: 'app.settings',
    logOut: 'app.logOut',
    sectionBar: {
      searchLabel: 'app.sectionBar.searchLabel',
      searchTitleMac: 'app.sectionBar.searchTitleMac',
      searchTitleWindows: 'app.sectionBar.searchTitleWindows',
      /** The You menu row that opens the Appearance drawer. */
      appearanceLanguage: 'app.sectionBar.appearanceLanguage',
    },
    orgCreate: {
      namePlaceholder: 'app.orgCreate.namePlaceholder',
      slugPlaceholder: 'app.orgCreate.slugPlaceholder',
      title: 'app.orgCreate.title',
      nameLabel: 'app.orgCreate.nameLabel',
      slugLabel: 'app.orgCreate.slugLabel',
      submit: 'app.orgCreate.submit',
      submitting: 'app.orgCreate.submitting',
      /**
       * The drawer's own "Cancel": it also opens over the organization picker,
       * outside the org shell, where the drawers' shared `app` copy is not loaded.
       */
      cancel: 'app.orgCreate.cancel',
    },
    workspaceSwitch: {
      preparing: 'app.workspaceSwitch.preparing',
      loadingAccess: 'app.workspaceSwitch.loadingAccess',
      almostReady: 'app.workspaceSwitch.almostReady',
    },
    orgSwitcher: {
      selectPlaceholder: 'app.orgSwitcher.selectPlaceholder',
      triggerLabel: 'app.orgSwitcher.triggerLabel',
      personal: 'app.orgSwitcher.personal',
      yourOrganizations: 'app.orgSwitcher.yourOrganizations',
      organizations: 'app.orgSwitcher.organizations',
      addOrganization: 'app.orgSwitcher.addOrganization',
      invited: 'app.orgSwitcher.invited',
      invitedRow: 'app.orgSwitcher.invitedRow',
      invitationCount: 'app.orgSwitcher.invitationCount',
      /** The label on the organization pinned to open at sign-in. */
      defaultBadge: 'app.orgSwitcher.defaultBadge',
    },
    /**
     * The organization that opens at sign-in: the account menu's row and
     * the toasts, shared with Settings › Account — in this always-loaded namespace so the menu
     * never shows a key before Settings has loaded its own.
     */
    signInWorkspace: {
      menuLabel: 'app.signInWorkspace.menuLabel',
      lastUsed: 'app.signInWorkspace.lastUsed',
      automatic: 'app.signInWorkspace.automatic',
      automaticHint: 'app.signInWorkspace.automaticHint',
      savedWorkspace: 'app.signInWorkspace.savedWorkspace',
      savedAutomatic: 'app.signInWorkspace.savedAutomatic',
    },
    notifications: {
      title: 'app.notifications.title',
      ariaWithUnread: 'app.notifications.ariaWithUnread',
      ariaDefault: 'app.notifications.ariaDefault',
      newBadge: 'app.notifications.newBadge',
      markAllRead: 'app.notifications.markAllRead',
      loadError: 'app.notifications.loadError',
      emptyTitle: 'app.notifications.emptyTitle',
      emptyDescription: 'app.notifications.emptyDescription',
      markRead: 'app.notifications.markRead',
      settingsLink: 'app.notifications.settingsLink',
      retry: 'app.notifications.retry',
    },
    commandPalette: {
      ariaLabel: 'app.commandPalette.ariaLabel',
      placeholder: 'app.commandPalette.placeholder',
      empty: 'app.commandPalette.empty',
      groups: {
        theme: 'app.commandPalette.groups.theme',
        account: 'app.commandPalette.groups.account',
        organizations: 'app.commandPalette.groups.organizations',
        shortcuts: 'app.commandPalette.groups.shortcuts',
      },
      userSettings: 'app.commandPalette.userSettings',
      organizationSettings: 'app.commandPalette.organizationSettings',
      lightMode: 'app.commandPalette.lightMode',
      darkMode: 'app.commandPalette.darkMode',
      systemTheme: 'app.commandPalette.systemTheme',
      settings: 'app.commandPalette.settings',
      logOut: 'app.commandPalette.logOut',
      openShortcuts: 'app.commandPalette.openShortcuts',
      switchOrganization: 'app.commandPalette.switchOrganization',
      currentOrganization: 'app.commandPalette.currentOrganization',
    },
    shortcuts: {
      title: 'app.shortcuts.title',
      description: 'app.shortcuts.description',
      commandPalette: 'app.shortcuts.commandPalette',
      showShortcuts: 'app.shortcuts.showShortcuts',
      showShortcutsAlt: 'app.shortcuts.showShortcutsAlt',
      saveForm: 'app.shortcuts.saveForm',
      dictate: 'app.shortcuts.dictate',
      closeDialog: 'app.shortcuts.closeDialog',
      jumpToSection: 'app.shortcuts.jumpToSection',
      listSearch: 'app.shortcuts.listSearch',
      listRows: 'app.shortcuts.listRows',
    },
    /** The organization's plan notice: a grace period ending, or records read-only. */
    planAccess: {
      grace: 'app.planAccess.grace',
      readOnly: 'app.planAccess.readOnly',
      choosePlan: 'app.planAccess.choosePlan',
    },
    emailVerify: {
      message: 'app.emailVerify.message',
      resend: 'app.emailVerify.resend',
      sending: 'app.emailVerify.sending',
      sent: 'app.emailVerify.sent',
      notifySuccess: 'app.emailVerify.notifySuccess',
      notifyError: 'app.emailVerify.notifyError',
    },
    /** The organization shell (launch KICKOFF §3.2): top bar, identity and You menus, dock. */
    shell: {
      nav: 'app.shell.nav',
      identityLabel: 'app.shell.identityLabel',
      identityMenu: 'app.shell.identityMenu',
      identitySheet: 'app.shell.identitySheet',
      workspaces: 'app.shell.workspaces',
      current: 'app.shell.current',
      createWorkspace: 'app.shell.createWorkspace',
      workspaceSettings: 'app.shell.workspaceSettings',
      members: 'app.shell.members',
      billing: 'app.shell.billing',
      invitedTo: 'app.shell.invitedTo',
      viewInvitation: 'app.shell.viewInvitation',
      you: 'app.shell.you',
      youLabel: 'app.shell.youLabel',
      profile: 'app.shell.profile',
      security: 'app.shell.security',
      emailNotifications: 'app.shell.emailNotifications',
      theme: 'app.shell.theme',
      lightMode: 'app.shell.lightMode',
      darkMode: 'app.shell.darkMode',
      helpShortcuts: 'app.shell.helpShortcuts',
      reportBug: 'app.shell.reportBug',
      signOut: 'app.shell.signOut',
      search: 'app.shell.search',
      newAutomation: 'app.shell.newAutomation',
      ownersOnly: 'app.shell.ownersOnly',
    },
    sessionTimeout: {
      title: 'app.sessionTimeout.title',
      description: 'app.sessionTimeout.description',
      signOut: 'app.sessionTimeout.signOut',
      staySignedIn: 'app.sessionTimeout.staySignedIn',
      signingOut: 'app.sessionTimeout.signingOut',
      signingOutDescription: 'app.sessionTimeout.signingOutDescription',
    },
  },
} as const;
