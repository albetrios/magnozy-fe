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
      nav: 'app.sectionBar.nav',
      allSections: 'app.sectionBar.allSections',
      allSectionsTitle: 'app.sectionBar.allSectionsTitle',
      more: 'app.sectionBar.more',
      morePinned: 'app.sectionBar.morePinned',
      tabTitle: 'app.sectionBar.tabTitle',
      searchLabel: 'app.sectionBar.searchLabel',
      searchTitleMac: 'app.sectionBar.searchTitleMac',
      searchTitleWindows: 'app.sectionBar.searchTitleWindows',
      searchPlaceholder: 'app.sectionBar.searchPlaceholder',
      pin: 'app.sectionBar.pin',
      unpin: 'app.sectionBar.unpin',
      pinAria: 'app.sectionBar.pinAria',
      unpinAria: 'app.sectionBar.unpinAria',
      pinFooter: 'app.sectionBar.pinFooter',
      keysHint: 'app.sectionBar.keysHint',
      account: 'app.sectionBar.account',
      avatarLabel: 'app.sectionBar.avatarLabel',
      switchWorkspace: 'app.sectionBar.switchWorkspace',
      security: 'app.sectionBar.security',
      billing: 'app.sectionBar.billing',
      devices: 'app.sectionBar.devices',
      appearance: 'app.sectionBar.appearance',
      /** The row under the mode pills that opens the Appearance drawer. */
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
      allSections: 'app.shortcuts.allSections',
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
