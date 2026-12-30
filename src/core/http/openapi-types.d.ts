/**
 * magnozy-be's API (OpenAPI 9.10.2) as TypeScript types — generated, never edited.
 *
 * Written by `pnpm api:types` (tooling/codegen/api-types.mjs) from magnozy-be's OpenAPI
 * document; `pnpm api:types:check` fails when it drifts. Read through `src/core/http/api.ts`.
 */
/** Every route, keyed by its full path (`/api/v1/...`), with each method's operation. */
export interface paths {
    "/api/v1/app/ai/broadcast-message": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Write a broadcast message */
        post: operations["postAppAiBroadcastMessage"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/ai/suggestions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Suggest automation text */
        post: operations["postAppAiSuggestions"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/analytics/automations/{automation_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get automation analytics */
        get: operations["getAppAnalyticsAutomationsByautomation_id"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/analytics/broadcasts/{broadcast_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get broadcast analytics */
        get: operations["getAppAnalyticsBroadcastsBybroadcast_id"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/analytics/channel-accounts/{channel_account_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get Instagram account analytics */
        get: operations["getAppAnalyticsChannelAccountsBychannel_account_id"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/automations": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List automations */
        get: operations["getAppAutomations"];
        put?: never;
        /** Save an automation draft */
        post: operations["postAppAutomations"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/automations/{automation_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get an automation */
        get: operations["getAppAutomationsByautomation_id"];
        put?: never;
        post?: never;
        /** Delete an automation */
        delete: operations["deleteAppAutomationsByautomation_id"];
        options?: never;
        head?: never;
        /** Save automation content */
        patch: operations["patchAppAutomationsByautomation_id"];
        trace?: never;
    };
    "/api/v1/app/automations/{automation_id}/backfills": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Answer past comments */
        post: operations["postAppAutomationsByautomation_idBackfills"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/automations/{automation_id}/backfills/{automation_backfill_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get a past-comments read */
        get: operations["getAppAutomationsByautomation_idBackfillsByautomation_backfill_id"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/automations/{automation_id}/duplicate": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Duplicate an automation */
        post: operations["postAppAutomationsByautomation_idDuplicate"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/automations/{automation_id}/failed-messages/retry": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Retry an automation's failed messages */
        post: operations["postAppAutomationsByautomation_idFailedMessagesRetry"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/automations/{automation_id}/failed-messages/summary": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Count an automation's failed messages */
        get: operations["getAppAutomationsByautomation_idFailedMessagesSummary"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/automations/{automation_id}/go-live": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Go live */
        post: operations["postAppAutomationsByautomation_idGoLive"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/automations/{automation_id}/health": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get an automation's health */
        get: operations["getAppAutomationsByautomation_idHealth"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/automations/{automation_id}/keyword-test": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Test an automation */
        post: operations["postAppAutomationsByautomation_idKeywordTest"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/automations/{automation_id}/pause": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Pause an automation */
        post: operations["postAppAutomationsByautomation_idPause"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/automations/{automation_id}/restore": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Restore a deleted automation */
        post: operations["postAppAutomationsByautomation_idRestore"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/automations/keyword-test": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Test a draft automation */
        post: operations["postAppAutomationsKeywordTest"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/automations/suggestions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List automation suggestions */
        get: operations["getAppAutomationsSuggestions"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/broadcasts": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List broadcasts */
        get: operations["getAppBroadcasts"];
        put?: never;
        /** Create a broadcast draft */
        post: operations["postAppBroadcasts"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/broadcasts/{broadcast_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get a broadcast */
        get: operations["getAppBroadcastsBybroadcast_id"];
        put?: never;
        post?: never;
        /** Delete a broadcast */
        delete: operations["deleteAppBroadcastsBybroadcast_id"];
        options?: never;
        head?: never;
        /** Update a broadcast draft */
        patch: operations["patchAppBroadcastsBybroadcast_id"];
        trace?: never;
    };
    "/api/v1/app/broadcasts/{broadcast_id}/cancel": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Cancel a broadcast */
        post: operations["postAppBroadcastsBybroadcast_idCancel"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/broadcasts/{broadcast_id}/duplicate": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Duplicate a broadcast */
        post: operations["postAppBroadcastsBybroadcast_idDuplicate"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/broadcasts/{broadcast_id}/recipients": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List a broadcast's recipients */
        get: operations["getAppBroadcastsBybroadcast_idRecipients"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/broadcasts/{broadcast_id}/send": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Send a broadcast */
        post: operations["postAppBroadcastsBybroadcast_idSend"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/contact-exports": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Start a contact export */
        post: operations["postAppContactExports"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/contact-exports/{contact_export_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get a contact export */
        get: operations["getAppContactExportsBycontact_export_id"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/contact-properties": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List contact properties */
        get: operations["getAppContactProperties"];
        put?: never;
        /** Create a contact property */
        post: operations["postAppContactProperties"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/contact-properties/{contact_property_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get a contact property */
        get: operations["getAppContactPropertiesBycontact_property_id"];
        put?: never;
        post?: never;
        /** Delete a contact property */
        delete: operations["deleteAppContactPropertiesBycontact_property_id"];
        options?: never;
        head?: never;
        /** Update a contact property */
        patch: operations["patchAppContactPropertiesBycontact_property_id"];
        trace?: never;
    };
    "/api/v1/app/contact-tags": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List contact tags */
        get: operations["getAppContactTags"];
        put?: never;
        /** Create a contact tag */
        post: operations["postAppContactTags"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/contact-tags/{contact_tag_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Delete a contact tag */
        delete: operations["deleteAppContactTagsBycontact_tag_id"];
        options?: never;
        head?: never;
        /** Update a contact tag */
        patch: operations["patchAppContactTagsBycontact_tag_id"];
        trace?: never;
    };
    "/api/v1/app/contact-tags/merge": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Merge contact tags */
        post: operations["postAppContactTagsMerge"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/contacts": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List contacts */
        get: operations["getAppContacts"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/contacts/{contact_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get a contact */
        get: operations["getAppContactsBycontact_id"];
        put?: never;
        post?: never;
        /** Delete a contact */
        delete: operations["deleteAppContactsBycontact_id"];
        options?: never;
        head?: never;
        /** Update a contact */
        patch: operations["patchAppContactsBycontact_id"];
        trace?: never;
    };
    "/api/v1/app/contacts/{contact_id}/activity": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List a contact's activity */
        get: operations["getAppContactsBycontact_idActivity"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/contacts/{contact_id}/automation-outcomes": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Show why a contact did or didn't get each automation's DM */
        get: operations["getAppContactsBycontact_idAutomationOutcomes"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/contacts/{contact_id}/failed-messages/retry": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Retry a contact's failed messages */
        post: operations["postAppContactsBycontact_idFailedMessagesRetry"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/contacts/{contact_id}/failed-messages/summary": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Count a contact's failed messages */
        get: operations["getAppContactsBycontact_idFailedMessagesSummary"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/contacts/{contact_id}/trace": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Trace why a contact's comments and messages did or didn't get through */
        get: operations["getAppContactsBycontact_idTrace"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/contacts/bulk-actions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Run a bulk action on contacts */
        post: operations["postAppContactsBulkActions"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/contacts/bulk-deletions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Delete contacts in bulk */
        post: operations["postAppContactsBulkDeletions"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/contacts/bulk-deletions/{contact_bulk_deletion_id}/restore": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Undo a bulk contact deletion */
        post: operations["postAppContactsBulkDeletionsBycontact_bulk_deletion_idRestore"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/health/problems": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List the organization's health problems */
        get: operations["getAppHealthProblems"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/onboarding/checklist": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get the onboarding checklist */
        get: operations["getAppOnboardingChecklist"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/saved-replies": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List saved replies */
        get: operations["getAppSavedReplies"];
        put?: never;
        /** Create a saved reply */
        post: operations["postAppSavedReplies"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/saved-replies/{saved_reply_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get a saved reply */
        get: operations["getAppSavedRepliesBysaved_reply_id"];
        put?: never;
        post?: never;
        /** Delete a saved reply */
        delete: operations["deleteAppSavedRepliesBysaved_reply_id"];
        options?: never;
        head?: never;
        /** Update a saved reply */
        patch: operations["patchAppSavedRepliesBysaved_reply_id"];
        trace?: never;
    };
    "/api/v1/app/segments": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List segments */
        get: operations["getAppSegments"];
        put?: never;
        /** Create a segment */
        post: operations["postAppSegments"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/segments/{segment_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get a segment */
        get: operations["getAppSegmentsBysegment_id"];
        put?: never;
        post?: never;
        /** Delete a segment */
        delete: operations["deleteAppSegmentsBysegment_id"];
        options?: never;
        head?: never;
        /** Update a segment */
        patch: operations["patchAppSegmentsBysegment_id"];
        trace?: never;
    };
    "/api/v1/app/segments/audience-count": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Count a segment audience */
        post: operations["postAppSegmentsAudienceCount"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/social/channel-accounts": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List channel accounts */
        get: operations["getAppSocialChannelAccounts"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/social/channel-accounts/{channel_account_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get a channel account */
        get: operations["getAppSocialChannelAccountsBychannel_account_id"];
        put?: never;
        post?: never;
        /** Disconnect a channel account */
        delete: operations["deleteAppSocialChannelAccountsBychannel_account_id"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/social/channel-accounts/{channel_account_id}/capabilities": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List what a channel account can do */
        get: operations["getAppSocialChannelAccountsBychannel_account_idCapabilities"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/social/channel-accounts/{channel_account_id}/pause": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Pause a channel account */
        post: operations["postAppSocialChannelAccountsBychannel_account_idPause"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/social/channel-accounts/{channel_account_id}/resume": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Resume a channel account */
        post: operations["postAppSocialChannelAccountsBychannel_account_idResume"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/social/channel-connections": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List channel connections */
        get: operations["getAppSocialChannelConnections"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/social/channel-connections/{channel_connection_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get a channel connection */
        get: operations["getAppSocialChannelConnectionsBychannel_connection_id"];
        put?: never;
        post?: never;
        /** Disconnect a business */
        delete: operations["deleteAppSocialChannelConnectionsBychannel_connection_id"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/social/channel-connections/{channel_connection_id}/accounts": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Connect picked channel accounts */
        post: operations["postAppSocialChannelConnectionsBychannel_connection_idAccounts"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/social/channel-connections/{channel_connection_id}/ad-accounts": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List a channel connection's ad accounts */
        get: operations["getAppSocialChannelConnectionsBychannel_connection_idAdAccounts"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/social/channel-connections/{channel_connection_id}/ads": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List one ad account's ads */
        get: operations["getAppSocialChannelConnectionsBychannel_connection_idAds"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/social/channel-connections/{channel_connection_id}/reconnect": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Start a reconnect of a channel connection */
        post: operations["postAppSocialChannelConnectionsBychannel_connection_idReconnect"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/social/channel-connections/{channel_connection_id}/shared-assets": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List a channel connection's shared assets */
        get: operations["getAppSocialChannelConnectionsBychannel_connection_idSharedAssets"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/social/channel-connections/{provider}/callback": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Finish a channel connection */
        post: operations["postAppSocialChannelConnectionsByproviderCallback"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/social/channel-connections/{provider}/connect-options": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Read the connect options */
        get: operations["getAppSocialChannelConnectionsByproviderConnectOptions"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/social/channel-connections/{provider}/data-deletion": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Meta: delete the person's data (data deletion) */
        post: operations["postAppSocialChannelConnectionsByproviderDataDeletion"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/social/channel-connections/{provider}/deauthorize": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Meta: the app was removed (deauthorize) */
        post: operations["postAppSocialChannelConnectionsByproviderDeauthorize"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/social/channel-connections/{provider}/start": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Start a channel connection */
        post: operations["postAppSocialChannelConnectionsByproviderStart"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/social/channel-connections/meta/webhooks/instagram": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Verify the Instagram webhook subscription */
        get: operations["getAppSocialChannelConnectionsMetaWebhooksInstagram"];
        put?: never;
        /** Receive an Instagram webhook delivery */
        post: operations["postAppSocialChannelConnectionsMetaWebhooksInstagram"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/social/instagram/accounts/{channel_account_id}/collaborative-media": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List collab posts other creators own */
        get: operations["getAppSocialInstagramAccountsBychannel_account_idCollaborativeMedia"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/social/instagram/accounts/{channel_account_id}/comments": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List an Instagram account’s comments */
        get: operations["getAppSocialInstagramAccountsBychannel_account_idComments"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/social/instagram/accounts/{channel_account_id}/comments/{instagram_comment_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Delete an Instagram comment */
        delete: operations["deleteAppSocialInstagramAccountsBychannel_account_idCommentsByinstagram_comment_id"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/social/instagram/accounts/{channel_account_id}/comments/{instagram_comment_id}/automation-outcomes": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Show why automations did or didn't answer a comment */
        get: operations["getAppSocialInstagramAccountsBychannel_account_idCommentsByinstagram_comment_idAutomationOutcomes"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/social/instagram/accounts/{channel_account_id}/comments/{instagram_comment_id}/hide": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Hide an Instagram comment */
        post: operations["postAppSocialInstagramAccountsBychannel_account_idCommentsByinstagram_comment_idHide"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/social/instagram/accounts/{channel_account_id}/comments/{instagram_comment_id}/replies": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Reply to an Instagram comment */
        post: operations["postAppSocialInstagramAccountsBychannel_account_idCommentsByinstagram_comment_idReplies"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/social/instagram/accounts/{channel_account_id}/comments/{instagram_comment_id}/trace": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Trace why a comment did or didn't get a DM */
        get: operations["getAppSocialInstagramAccountsBychannel_account_idCommentsByinstagram_comment_idTrace"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/social/instagram/accounts/{channel_account_id}/comments/{instagram_comment_id}/unhide": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Unhide an Instagram comment */
        post: operations["postAppSocialInstagramAccountsBychannel_account_idCommentsByinstagram_comment_idUnhide"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/social/instagram/accounts/{channel_account_id}/diagnostics": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get an Instagram account's support diagnostics */
        get: operations["getAppSocialInstagramAccountsBychannel_account_idDiagnostics"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/social/instagram/accounts/{channel_account_id}/health": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get an Instagram account's health */
        get: operations["getAppSocialInstagramAccountsBychannel_account_idHealth"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/social/instagram/accounts/{channel_account_id}/insights": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get Instagram account insights */
        get: operations["getAppSocialInstagramAccountsBychannel_account_idInsights"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/social/instagram/accounts/{channel_account_id}/insights/media": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List Instagram media insights */
        get: operations["getAppSocialInstagramAccountsBychannel_account_idInsightsMedia"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/social/instagram/accounts/{channel_account_id}/insights/media/{instagram_media_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get Instagram media insight */
        get: operations["getAppSocialInstagramAccountsBychannel_account_idInsightsMediaByinstagram_media_id"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/social/instagram/accounts/{channel_account_id}/insights/stories": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List Instagram story insights */
        get: operations["getAppSocialInstagramAccountsBychannel_account_idInsightsStories"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/social/instagram/accounts/{channel_account_id}/media": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List Instagram posts and reels */
        get: operations["getAppSocialInstagramAccountsBychannel_account_idMedia"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/social/instagram/accounts/{channel_account_id}/media/refresh": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Refresh Instagram posts and reels */
        post: operations["postAppSocialInstagramAccountsBychannel_account_idMediaRefresh"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/social/instagram/accounts/{channel_account_id}/mentions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List Instagram mentions */
        get: operations["getAppSocialInstagramAccountsBychannel_account_idMentions"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/social/instagram/accounts/{channel_account_id}/message-access-checks": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Check message access now */
        post: operations["postAppSocialInstagramAccountsBychannel_account_idMessageAccessChecks"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/social/instagram/accounts/{channel_account_id}/sending-status": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get an Instagram account sending status */
        get: operations["getAppSocialInstagramAccountsBychannel_account_idSendingStatus"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/social/instagram/accounts/{channel_account_id}/settings": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** Change an Instagram account settings */
        patch: operations["patchAppSocialInstagramAccountsBychannel_account_idSettings"];
        trace?: never;
    };
    "/api/v1/app/social/instagram/accounts/{channel_account_id}/stories": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List live Instagram stories */
        get: operations["getAppSocialInstagramAccountsBychannel_account_idStories"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/social/instagram/accounts/{channel_account_id}/tagged-media": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List Instagram tagged media */
        get: operations["getAppSocialInstagramAccountsBychannel_account_idTaggedMedia"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/social/instagram/conversations": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List Instagram conversations */
        get: operations["getAppSocialInstagramConversations"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/social/instagram/conversations/{instagram_conversation_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get an Instagram conversation */
        get: operations["getAppSocialInstagramConversationsByinstagram_conversation_id"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** Update an Instagram conversation */
        patch: operations["patchAppSocialInstagramConversationsByinstagram_conversation_id"];
        trace?: never;
    };
    "/api/v1/app/social/instagram/conversations/{instagram_conversation_id}/messages": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List an Instagram conversation’s messages */
        get: operations["getAppSocialInstagramConversationsByinstagram_conversation_idMessages"];
        put?: never;
        /** Reply in an Instagram conversation */
        post: operations["postAppSocialInstagramConversationsByinstagram_conversation_idMessages"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/social/instagram/conversations/{instagram_conversation_id}/messages/{instagram_conversation_message_id}/reactions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** React to an Instagram message */
        post: operations["postAppSocialInstagramConversationsByinstagram_conversation_idMessagesByinstagram_conversation_message_idReactions"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/social/instagram/conversations/{instagram_conversation_id}/messages/{instagram_conversation_message_id}/retry": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Retry a failed team reply in an Instagram conversation */
        post: operations["postAppSocialInstagramConversationsByinstagram_conversation_idMessagesByinstagram_conversation_message_idRetry"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/social/instagram/conversations/{instagram_conversation_id}/notes": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List an Instagram conversation’s notes */
        get: operations["getAppSocialInstagramConversationsByinstagram_conversation_idNotes"];
        put?: never;
        /** Add a note to an Instagram conversation */
        post: operations["postAppSocialInstagramConversationsByinstagram_conversation_idNotes"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/social/instagram/conversations/{instagram_conversation_id}/notes/{instagram_conversation_note_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Remove a note from an Instagram conversation */
        delete: operations["deleteAppSocialInstagramConversationsByinstagram_conversation_idNotesByinstagram_conversation_note_id"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/social/instagram/conversations/{instagram_conversation_id}/read": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Mark an Instagram conversation read */
        post: operations["postAppSocialInstagramConversationsByinstagram_conversation_idRead"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/social/instagram/conversations/{instagram_conversation_id}/release": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Release an Instagram conversation */
        post: operations["postAppSocialInstagramConversationsByinstagram_conversation_idRelease"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/social/instagram/conversations/{instagram_conversation_id}/take": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Take an Instagram conversation */
        post: operations["postAppSocialInstagramConversationsByinstagram_conversation_idTake"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/social/instagram/conversations/{instagram_conversation_id}/typing": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Send the typing indicator in an Instagram conversation */
        post: operations["postAppSocialInstagramConversationsByinstagram_conversation_idTyping"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/social/instagram/conversations/{instagram_conversation_id}/unread": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Mark an Instagram conversation unread */
        post: operations["postAppSocialInstagramConversationsByinstagram_conversation_idUnread"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/social/instagram/conversations/changes": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Poll Instagram conversation changes */
        get: operations["getAppSocialInstagramConversationsChanges"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/social/instagram/conversations/counts": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Count Instagram conversations */
        get: operations["getAppSocialInstagramConversationsCounts"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/social/instagram/webhook-events": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List received Instagram webhook events */
        get: operations["getAppSocialInstagramWebhookEvents"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/app/usage": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get the organization usage */
        get: operations["getAppUsage"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/audit/logs": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List audit logs (admin) */
        get: operations["getAuditLogs"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/email/confirm": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Confirm the email with the emailed link */
        post: operations["postAuthEmailConfirm"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/email/login": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Log in with an email verification code */
        post: operations["postAuthEmailLogin"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/email/send-code": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Send email sign-in code */
        post: operations["postAuthEmailSendCode"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/logout": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Logout current session */
        post: operations["postAuthLogout"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/me/auth-methods": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List my auth methods */
        get: operations["getAuthMeAuthMethods"];
        put?: never;
        /** Add auth method */
        post: operations["postAuthMeAuthMethods"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/me/auth-methods/{auth_method_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Remove auth method */
        delete: operations["deleteAuthMeAuthMethodsByauth_method_id"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/me/context": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get my session context */
        get: operations["getAuthMeContext"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/me/email-change": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Ask to change my email */
        post: operations["postAuthMeEmailChange"];
        /** Cancel my email change */
        delete: operations["deleteAuthMeEmailChange"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/me/email-change/confirm": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Confirm my email change */
        post: operations["postAuthMeEmailChangeConfirm"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/me/mfa": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List enrolled MFA methods */
        get: operations["getAuthMeMfa"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/me/mfa/{mfa_method_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Remove MFA method */
        delete: operations["deleteAuthMeMfaBymfa_method_id"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/me/mfa/enroll": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Begin MFA enrollment (phase 1 of 2) */
        post: operations["postAuthMeMfaEnroll"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/me/mfa/enroll/confirm": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Confirm MFA enrollment (phase 2 of 2) */
        post: operations["postAuthMeMfaEnrollConfirm"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/me/mfa/recovery-codes": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Replace my 2FA recovery codes */
        post: operations["postAuthMeMfaRecoveryCodes"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/me/mfa/verify": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Verify MFA code */
        post: operations["postAuthMeMfaVerify"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/me/sessions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List my active sessions */
        get: operations["getAuthMeSessions"];
        put?: never;
        post?: never;
        /** Revoke all sessions */
        delete: operations["deleteAuthMeSessions"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/me/sessions/{session_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Revoke a specific session */
        delete: operations["deleteAuthMeSessionsBysession_id"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/me/trusted-devices": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List my trusted devices */
        get: operations["getAuthMeTrustedDevices"];
        put?: never;
        post?: never;
        /** Revoke all my trusted devices */
        delete: operations["deleteAuthMeTrustedDevices"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/me/trusted-devices/{trusted_device_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Revoke a trusted device */
        delete: operations["deleteAuthMeTrustedDevicesBytrusted_device_id"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/me/webauthn/credentials": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List registered passkeys */
        get: operations["getAuthMeWebauthnCredentials"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/me/webauthn/credentials/{credential_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Revoke a passkey */
        delete: operations["deleteAuthMeWebauthnCredentialsBycredential_id"];
        options?: never;
        head?: never;
        /** Rename a passkey */
        patch: operations["patchAuthMeWebauthnCredentialsBycredential_id"];
        trace?: never;
    };
    "/api/v1/auth/me/webauthn/register/options": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Begin passkey registration */
        post: operations["postAuthMeWebauthnRegisterOptions"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/me/webauthn/register/verify": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Complete passkey registration */
        post: operations["postAuthMeWebauthnRegisterVerify"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/me/webauthn/step-up/options": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Begin a passkey re-sign-in */
        post: operations["postAuthMeWebauthnStepUpOptions"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/me/webauthn/step-up/verify": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Finish a passkey re-sign-in */
        post: operations["postAuthMeWebauthnStepUpVerify"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/mfa/challenge": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Read the pending two-factor step */
        get: operations["getAuthMfaChallenge"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/mfa/login": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Complete MFA during login */
        post: operations["postAuthMfaLogin"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/oauth/{provider}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Initiate OAuth flow */
        get: operations["getAuthOauthByprovider"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/oauth/{provider}/callback": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** OAuth callback */
        get: operations["getAuthOauthByproviderCallback"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/oauth/apple/callback": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Apple's sign-in form callback */
        post: operations["postAuthOauthAppleCallback"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/oauth/providers": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List available OAuth providers */
        get: operations["getAuthOauthProviders"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/refresh": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Refresh access token */
        post: operations["postAuthRefresh"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/step-up": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Step-up (re-authenticate) */
        post: operations["postAuthStepUp"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/switch-to-organization": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Switch active organization */
        post: operations["postAuthSwitchToOrganization"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/switch-to-personal": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Switch to personal organization */
        post: operations["postAuthSwitchToPersonal"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/webauthn/authenticate/options": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Begin passkey authentication */
        post: operations["postAuthWebauthnAuthenticateOptions"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/webauthn/authenticate/verify": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Complete passkey authentication */
        post: operations["postAuthWebauthnAuthenticateVerify"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/billing/entitlement-overrides": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List an organization entitlement overrides (admin) */
        get: operations["getBillingEntitlementOverrides"];
        put?: never;
        /** Set an organization entitlement override (admin) */
        post: operations["postBillingEntitlementOverrides"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/billing/entitlement-overrides/{entitlement_override_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Remove an organization entitlement override (admin) */
        delete: operations["deleteBillingEntitlementOverridesByentitlement_override_id"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/billing/entitlements": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get the organization entitlements */
        get: operations["getBillingEntitlements"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/billing/invoices": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List billing invoices */
        get: operations["getBillingInvoices"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/billing/payment-methods": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List payment methods */
        get: operations["getBillingPaymentMethods"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/billing/payment-methods/{payment_method_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Remove payment method */
        delete: operations["deleteBillingPaymentMethodsBypayment_method_id"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/billing/payment-methods/{payment_method_id}/default": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Set default payment method */
        post: operations["postBillingPaymentMethodsBypayment_method_idDefault"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/billing/payment-methods/setup": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Create payment method setup */
        post: operations["postBillingPaymentMethodsSetup"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/billing/plans": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List available plans */
        get: operations["getBillingPlans"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/billing/plans/{plan_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get plan details */
        get: operations["getBillingPlansByplan_id"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/billing/subscriptions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List subscriptions */
        get: operations["getBillingSubscriptions"];
        put?: never;
        /** Create subscription */
        post: operations["postBillingSubscriptions"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/billing/subscriptions/{subscription_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get subscription */
        get: operations["getBillingSubscriptionsBysubscription_id"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/billing/subscriptions/{subscription_id}/cancel": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Cancel subscription */
        post: operations["postBillingSubscriptionsBysubscription_idCancel"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/billing/subscriptions/{subscription_id}/change-plan": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Change subscription plan */
        post: operations["postBillingSubscriptionsBysubscription_idChangePlan"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/billing/subscriptions/{subscription_id}/change-plan/preview": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Preview a plan or interval change */
        get: operations["getBillingSubscriptionsBysubscription_idChangePlanPreview"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/billing/subscriptions/{subscription_id}/payment-setup": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get payment setup for incomplete subscription */
        get: operations["getBillingSubscriptionsBysubscription_idPaymentSetup"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/billing/subscriptions/{subscription_id}/resume": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Resume cancelled subscription */
        post: operations["postBillingSubscriptionsBysubscription_idResume"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/billing/subscriptions/{subscription_id}/retry-payment": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Retry a failed subscription payment */
        post: operations["postBillingSubscriptionsBysubscription_idRetryPayment"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/billing/webhook": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Stripe webhook receiver */
        post: operations["postBillingWebhook"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/mcp": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** MCP streamable HTTP (GET) */
        get: operations["getMcp"];
        put?: never;
        /** MCP streamable HTTP (POST) */
        post: operations["postMcp"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/notify/notifications": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List my notifications */
        get: operations["getNotifyNotifications"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/notify/notifications/{notification_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get notification */
        get: operations["getNotifyNotificationsBynotification_id"];
        put?: never;
        post?: never;
        /** Delete notification */
        delete: operations["deleteNotifyNotificationsBynotification_id"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/notify/notifications/{notification_id}/read": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** Mark notification as read */
        patch: operations["patchNotifyNotificationsBynotification_idRead"];
        trace?: never;
    };
    "/api/v1/notify/notifications/mark-all-read": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Mark all notifications as read */
        post: operations["postNotifyNotificationsMarkAllRead"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/notify/notifications/unread-count": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get unread notification count */
        get: operations["getNotifyNotificationsUnreadCount"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/notify/webhook-events": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List dispatchable webhook event types */
        get: operations["getNotifyWebhookEvents"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/notify/webhooks": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List webhooks */
        get: operations["getNotifyWebhooks"];
        put?: never;
        /** Create webhook */
        post: operations["postNotifyWebhooks"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/notify/webhooks/{webhook_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get webhook */
        get: operations["getNotifyWebhooksBywebhook_id"];
        put?: never;
        post?: never;
        /** Delete webhook */
        delete: operations["deleteNotifyWebhooksBywebhook_id"];
        options?: never;
        head?: never;
        /** Update webhook */
        patch: operations["patchNotifyWebhooksBywebhook_id"];
        trace?: never;
    };
    "/api/v1/notify/webhooks/{webhook_id}/delivery-attempts": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List webhook delivery attempts */
        get: operations["getNotifyWebhooksBywebhook_idDeliveryAttempts"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/notify/webhooks/{webhook_id}/test": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Send test webhook */
        post: operations["postNotifyWebhooksBywebhook_idTest"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/tenancy/membership-invitations/{membership_invitation_id}/accept": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Accept invitation */
        post: operations["postTenancyMembershipInvitationsBymembership_invitation_idAccept"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/tenancy/membership-invitations/{membership_invitation_id}/decline": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Decline invitation */
        post: operations["postTenancyMembershipInvitationsBymembership_invitation_idDecline"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/tenancy/membership-invitations/{membership_invitation_id}/preview": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Preview invitation */
        post: operations["postTenancyMembershipInvitationsBymembership_invitation_idPreview"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/tenancy/organization": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get active organization */
        get: operations["getTenancyOrganization"];
        put?: never;
        post?: never;
        /** Delete organization */
        delete: operations["deleteTenancyOrganization"];
        options?: never;
        head?: never;
        /** Update organization */
        patch: operations["patchTenancyOrganization"];
        trace?: never;
    };
    "/api/v1/tenancy/organization/api-keys": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List API keys */
        get: operations["getTenancyOrganizationApiKeys"];
        put?: never;
        /** Create API key */
        post: operations["postTenancyOrganizationApiKeys"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/tenancy/organization/api-keys/{api_key_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get API key */
        get: operations["getTenancyOrganizationApiKeysByapi_key_id"];
        put?: never;
        post?: never;
        /** Delete API key */
        delete: operations["deleteTenancyOrganizationApiKeysByapi_key_id"];
        options?: never;
        head?: never;
        /** Update API key */
        patch: operations["patchTenancyOrganizationApiKeysByapi_key_id"];
        trace?: never;
    };
    "/api/v1/tenancy/organization/api-keys/{api_key_id}/rotate": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Rotate API key */
        post: operations["postTenancyOrganizationApiKeysByapi_key_idRotate"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/tenancy/organization/audit-logs": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List organization audit logs */
        get: operations["getTenancyOrganizationAuditLogs"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/tenancy/organization/leave": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Leave organization */
        post: operations["postTenancyOrganizationLeave"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/tenancy/organization/logo": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /** Upload organization logo */
        put: operations["putTenancyOrganizationLogo"];
        post?: never;
        /** Remove organization logo */
        delete: operations["deleteTenancyOrganizationLogo"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/tenancy/organization/memberships": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List memberships */
        get: operations["getTenancyOrganizationMemberships"];
        put?: never;
        /** Invite members by email */
        post: operations["postTenancyOrganizationMemberships"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/tenancy/organization/memberships/{membership_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get membership */
        get: operations["getTenancyOrganizationMembershipsBymembership_id"];
        put?: never;
        post?: never;
        /** Remove membership */
        delete: operations["deleteTenancyOrganizationMembershipsBymembership_id"];
        options?: never;
        head?: never;
        /** Update membership */
        patch: operations["patchTenancyOrganizationMembershipsBymembership_id"];
        trace?: never;
    };
    "/api/v1/tenancy/organization/memberships/{membership_id}/invitation": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Revoke invitation */
        delete: operations["deleteTenancyOrganizationMembershipsBymembership_idInvitation"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/tenancy/organization/memberships/{membership_id}/invitation/resend": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Resend invitation */
        post: operations["postTenancyOrganizationMembershipsBymembership_idInvitationResend"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/tenancy/organization/memberships/{membership_id}/permissions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get membership permissions */
        get: operations["getTenancyOrganizationMembershipsBymembership_idPermissions"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/tenancy/organization/memberships/{membership_id}/restore": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Restore membership */
        post: operations["postTenancyOrganizationMembershipsBymembership_idRestore"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/tenancy/organization/notification-policies": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List notification policies */
        get: operations["getTenancyOrganizationNotificationPolicies"];
        put?: never;
        /** Create notification policy */
        post: operations["postTenancyOrganizationNotificationPolicies"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/tenancy/organization/notification-policies/{notification_policy_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get notification policy */
        get: operations["getTenancyOrganizationNotificationPoliciesBynotification_policy_id"];
        put?: never;
        post?: never;
        /** Delete notification policy */
        delete: operations["deleteTenancyOrganizationNotificationPoliciesBynotification_policy_id"];
        options?: never;
        head?: never;
        /** Update notification policy */
        patch: operations["patchTenancyOrganizationNotificationPoliciesBynotification_policy_id"];
        trace?: never;
    };
    "/api/v1/tenancy/organization/roles": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List roles */
        get: operations["getTenancyOrganizationRoles"];
        put?: never;
        /** Create role */
        post: operations["postTenancyOrganizationRoles"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/tenancy/organization/roles/{role_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get role */
        get: operations["getTenancyOrganizationRolesByrole_id"];
        put?: never;
        post?: never;
        /** Delete role */
        delete: operations["deleteTenancyOrganizationRolesByrole_id"];
        options?: never;
        head?: never;
        /** Update role */
        patch: operations["patchTenancyOrganizationRolesByrole_id"];
        trace?: never;
    };
    "/api/v1/tenancy/organization/roles/{role_id}/permissions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List role permissions */
        get: operations["getTenancyOrganizationRolesByrole_idPermissions"];
        /** Replace role permissions */
        put: operations["putTenancyOrganizationRolesByrole_idPermissions"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/tenancy/organization/roles/{role_id}/restore": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Restore role */
        post: operations["postTenancyOrganizationRolesByrole_idRestore"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/tenancy/organization/settings": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get organization settings */
        get: operations["getTenancyOrganizationSettings"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** Update organization settings */
        patch: operations["patchTenancyOrganizationSettings"];
        trace?: never;
    };
    "/api/v1/tenancy/organization/transfer-ownership": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Transfer organization ownership */
        post: operations["postTenancyOrganizationTransferOwnership"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/tenancy/organizations": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Create organization */
        post: operations["postTenancyOrganizations"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/tenancy/organizations/by-slug/{slug}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get organization by slug */
        get: operations["getTenancyOrganizationsBySlugByslug"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/tenancy/permissions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List all permissions */
        get: operations["getTenancyPermissions"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/uploads": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Request pre-signed upload URL */
        post: operations["postUploads"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/uploads/{upload_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get upload metadata */
        get: operations["getUploadsByupload_id"];
        put?: never;
        post?: never;
        /** Delete upload */
        delete: operations["deleteUploadsByupload_id"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/uploads/{upload_id}/confirm": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Confirm uploaded object */
        post: operations["postUploadsByupload_idConfirm"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/users": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List all users (admin) */
        get: operations["getUsers"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/users/{user_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get user by ID (admin) */
        get: operations["getUsersByuser_id"];
        put?: never;
        post?: never;
        /** Delete user (admin) */
        delete: operations["deleteUsersByuser_id"];
        options?: never;
        head?: never;
        /** Update user (admin) */
        patch: operations["patchUsersByuser_id"];
        trace?: never;
    };
    "/api/v1/users/{user_id}/suspend": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Suspend user (admin) */
        post: operations["postUsersByuser_idSuspend"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/users/{user_id}/unsuspend": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Unsuspend user (admin) */
        post: operations["postUsersByuser_idUnsuspend"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/users/me": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get current user profile */
        get: operations["getUsersMe"];
        put?: never;
        post?: never;
        /** Delete my account */
        delete: operations["deleteUsersMe"];
        options?: never;
        head?: never;
        /** Update current user profile */
        patch: operations["patchUsersMe"];
        trace?: never;
    };
    "/api/v1/users/me/avatar": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /** Upload avatar */
        put: operations["putUsersMeAvatar"];
        post?: never;
        /** Remove avatar */
        delete: operations["deleteUsersMeAvatar"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/users/me/bug-reports": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Report a bug */
        post: operations["postUsersMeBugReports"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/users/me/data-export": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Request GDPR data export */
        post: operations["postUsersMeDataExport"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/users/me/data-export/{data_export_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get GDPR data export status */
        get: operations["getUsersMeDataExportBydata_export_id"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/users/me/email-confirmation": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Email me a confirm link */
        post: operations["postUsersMeEmailConfirmation"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/users/me/membership-invitations": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List my invitations */
        get: operations["getUsersMeMembershipInvitations"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/users/me/notification-preferences": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get my notification preferences */
        get: operations["getUsersMeNotificationPreferences"];
        /** Save notification preferences */
        put: operations["putUsersMeNotificationPreferences"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/users/me/onboarding/complete": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Mark onboarding complete */
        post: operations["postUsersMeOnboardingComplete"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/users/me/organizations": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** List my organizations */
        get: operations["getUsersMeOrganizations"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/users/me/presence": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /** Set my presence */
        put: operations["putUsersMePresence"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/users/me/settings": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Get my settings */
        get: operations["getUsersMeSettings"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** Update my settings */
        patch: operations["patchUsersMeSettings"];
        trace?: never;
    };
    "/l/{tracked_link_code}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** GET /l/:tracked_link_code */
        get: operations["getLBytracked_link_code"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/livez": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** GET /livez */
        get: operations["getLivez"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/readyz": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** GET /readyz */
        get: operations["getReadyz"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
/** The shared shapes: the error envelope and its response. */
export interface components {
    schemas: {
        ApiErrorBody: {
            error?: {
                code: string;
                detail: string;
                documentation_url?: string;
                errors?: {
                    field?: string;
                    message?: string;
                }[];
                expected_client_business_id?: string;
                feature?: string;
                /** Format: date-time */
                grace_ends_at?: string | null;
                missing_permissions?: string[];
                permission?: string;
                reason?: string;
                retry_after_seconds?: number;
                stop_reason?: string;
                tries_left?: number;
                /** @enum {string} */
                type: "request_error" | "validation_error";
                upgrade_required?: boolean;
                /** Format: date-time */
                window_ends_at?: string | null;
            };
            meta?: {
                request_id: string;
            };
        };
        CallApiToolInput: {
            body?: {
                [key: string]: unknown;
            };
            headers?: {
                [key: string]: string;
            };
            /** @enum {string} */
            method: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
            path: string;
        };
    };
    responses: {
        /** @description The error envelope */
        ApiError: {
            headers: {
                [name: string]: unknown;
            };
            content: {
                "application/json": components["schemas"]["ApiErrorBody"];
            };
        };
    };
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
/** Every operation's parameters, request body and responses, by operation id. */
export interface operations {
    postAppAiBroadcastMessage: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    broadcast_name?: string;
                    channel_account_id: string;
                    current_text?: string;
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            text?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAppAiSuggestions: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    context?: string;
                    /** @enum {string} */
                    target: "keywords" | "replies" | "hello" | "follow" | "message" | "tags";
                    /** @enum {string} */
                    trigger_type: "comment" | "live_comment" | "story_reply" | "story_mention" | "story_repost" | "mention" | "dm_keyword" | "first_message" | "shared_post" | "starter_question" | "ref_link" | "default_reply" | "ad_comment" | "ad_message" | "tag_added" | "tag_removed";
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            suggestions?: string[];
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAppAnalyticsAutomationsByautomation_id: {
        parameters: {
            query?: {
                from?: string;
                group_by?: "day" | "week" | "month";
                to?: string;
            };
            header?: never;
            path: {
                automation_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            range: {
                                /** Format: date */
                                from: string;
                                /** @enum {string} */
                                group_by: "day" | "week" | "month";
                                time_zone: string;
                                /** Format: date */
                                to: string;
                            };
                            series: {
                                average_response_seconds: number | null;
                                dms_sent: number;
                                emails_collected: number;
                                links_tapped: number;
                                new_contacts: number;
                                /** Format: date */
                                period_start: string;
                                phones_collected: number;
                                replies_received: number;
                                responses: number;
                            }[];
                            totals: {
                                average_response_seconds: number | null;
                                dms_sent: number;
                                emails_collected: number;
                                links_tapped: number;
                                new_contacts: number;
                                phones_collected: number;
                                replies_received: number;
                                responses: number;
                            };
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAppAnalyticsBroadcastsBybroadcast_id: {
        parameters: {
            query?: {
                from?: string;
                group_by?: "day" | "week" | "month";
                to?: string;
            };
            header?: never;
            path: {
                broadcast_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            range: {
                                /** Format: date */
                                from: string;
                                /** @enum {string} */
                                group_by: "day" | "week" | "month";
                                time_zone: string;
                                /** Format: date */
                                to: string;
                            };
                            series: {
                                average_response_seconds: number | null;
                                dms_sent: number;
                                emails_collected: number;
                                links_tapped: number;
                                new_contacts: number;
                                /** Format: date */
                                period_start: string;
                                phones_collected: number;
                                replies_received: number;
                                responses: number;
                            }[];
                            totals: {
                                average_response_seconds: number | null;
                                dms_sent: number;
                                emails_collected: number;
                                links_tapped: number;
                                new_contacts: number;
                                phones_collected: number;
                                replies_received: number;
                                responses: number;
                            };
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAppAnalyticsChannelAccountsBychannel_account_id: {
        parameters: {
            query?: {
                from?: string;
                group_by?: "day" | "week" | "month";
                to?: string;
            };
            header?: never;
            path: {
                channel_account_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            range: {
                                /** Format: date */
                                from: string;
                                /** @enum {string} */
                                group_by: "day" | "week" | "month";
                                time_zone: string;
                                /** Format: date */
                                to: string;
                            };
                            series: {
                                average_response_seconds: number | null;
                                dms_sent: number;
                                emails_collected: number;
                                links_tapped: number;
                                new_contacts: number;
                                /** Format: date */
                                period_start: string;
                                phones_collected: number;
                                replies_received: number;
                                responses: number;
                            }[];
                            totals: {
                                average_response_seconds: number | null;
                                dms_sent: number;
                                emails_collected: number;
                                links_tapped: number;
                                new_contacts: number;
                                phones_collected: number;
                                replies_received: number;
                                responses: number;
                            };
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAppAutomations: {
        parameters: {
            query: {
                after?: string;
                channel_account_id: string;
                health_status?: string;
                limit?: number;
                order?: "asc" | "desc";
                q?: string;
                sort?: "created_at" | "name" | "last_triggered_at";
                status?: string;
                trigger_type?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** Format: date-time */
                            active_ends_at?: string | null;
                            /** Format: date-time */
                            active_starts_at?: string | null;
                            channel_account_id?: string;
                            /** Format: date-time */
                            created_at?: string;
                            followers_count?: number;
                            health?: {
                                reason?: string | null;
                                /** Format: date-time */
                                since?: string | null;
                                /** @enum {string|null} */
                                status?: "healthy" | "degraded" | "stopped" | null;
                            };
                            id?: string;
                            /** @enum {string} */
                            keyword_match?: "contains" | "exact" | "similar" | "any";
                            /** Format: date-time */
                            last_triggered_at?: string | null;
                            messages_count?: number;
                            name?: string;
                            runs_started?: number;
                            /** @enum {string} */
                            status?: "draft" | "live" | "paused";
                            stopped_reason?: string | null;
                            summary?: {
                                first_button_title?: string | null;
                                first_message?: string | null;
                                has_follow_step?: boolean;
                                keywords?: string[];
                                message_count?: number;
                            };
                            tapped_percent?: number | null;
                            /** Format: date-time */
                            target_ends_at?: string | null;
                            target_instagram_media_id?: string | null;
                            /** @enum {string} */
                            target_scope?: "any" | "specific" | "next" | "between" | "from_post" | "any_live" | "next_live";
                            /** Format: date-time */
                            target_starts_at?: string | null;
                            /** @enum {string} */
                            trigger_type?: "comment" | "live_comment" | "story_reply" | "story_mention" | "story_repost" | "mention" | "dm_keyword" | "first_message" | "shared_post" | "starter_question" | "ref_link" | "default_reply" | "ad_comment" | "ad_message" | "tag_added" | "tag_removed";
                            /** Format: date-time */
                            updated_at?: string;
                            /** @enum {string|null} */
                            window_state?: "upcoming" | "active" | "ended" | null;
                        }[];
                        meta?: {
                            pagination: {
                                estimated_total?: number;
                                has_more?: boolean;
                                next?: string | null;
                                per_page?: number;
                            };
                            request_id: string;
                            totals?: {
                                answering_count?: number;
                                live_count?: number;
                                runs_started?: number;
                            };
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAppAutomations: {
        parameters: {
            query?: never;
            header: {
                "X-Idempotency-Key": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /** Format: date-time */
                    active_ends_at?: string | null;
                    /** Format: date-time */
                    active_starts_at?: string | null;
                    ad_id?: string | null;
                    also_start_from?: ("story_reply" | "dm")[];
                    channel_account_id: string;
                    /** @enum {string|null} */
                    default_reply_mode?: "once_a_day" | "every_time" | null;
                    is_hide_comment_after_direct_message_enabled?: boolean;
                    is_public_reply_enabled?: boolean;
                    is_public_reply_mention_enabled?: boolean;
                    is_reply_like_person_enabled?: boolean;
                    /** @enum {string} */
                    keyword_match?: "contains" | "exact" | "similar" | "any";
                    keywords?: string[];
                    mention_sources?: ("caption" | "comment")[];
                    name: string;
                    public_reply_hour_limit?: (0 | 10 | 20 | 30 | 60 | 100) | null;
                    public_reply_texts?: string[];
                    ref_code?: string | null;
                    starter_questions?: string[];
                    steps?: {
                        email?: {
                            on: boolean;
                            wordings: string[];
                        };
                        follow?: {
                            on: boolean;
                            versions: {
                                following_button_title: string;
                                profile_button_title: string;
                                text: string;
                            }[];
                        };
                        hello?: {
                            nudge?: boolean;
                            on: boolean;
                            versions: {
                                buttons: {
                                    /** @enum {string} */
                                    action: "next" | "link";
                                    title: string;
                                    url?: string;
                                }[];
                                text: string;
                            }[];
                            /** @enum {string} */
                            wait?: "now" | "human" | "slow";
                        };
                        messages?: ({
                            buttons?: {
                                title: string;
                                url: string;
                            }[];
                            /** @enum {string} */
                            condition?: "always" | "no_reply";
                            image_upload_id?: string;
                            /** @enum {string} */
                            kind: "text";
                            text?: string;
                            versions?: {
                                buttons?: {
                                    title: string;
                                    url: string;
                                }[];
                                image_upload_id?: string;
                                text: string;
                            }[];
                            wait_minutes: number;
                        } | {
                            /** @enum {string} */
                            condition?: "always" | "no_reply";
                            /** @enum {string} */
                            kind: "image";
                            upload_id?: string;
                            versions?: {
                                upload_id: string;
                            }[];
                            wait_minutes: number;
                        } | {
                            cards?: {
                                button_title?: string;
                                image_upload_id?: string;
                                subtitle?: string;
                                title: string;
                                url?: string;
                            }[];
                            /** @enum {string} */
                            condition?: "always" | "no_reply";
                            /** @enum {string} */
                            kind: "cards";
                            versions?: {
                                cards: {
                                    button_title?: string;
                                    image_upload_id?: string;
                                    subtitle?: string;
                                    title: string;
                                    url?: string;
                                }[];
                            }[];
                            wait_minutes: number;
                        } | {
                            /** @enum {string} */
                            condition?: "always" | "no_reply";
                            /** @enum {string} */
                            kind: "quick_replies";
                            replies?: string[];
                            text?: string;
                            versions?: {
                                replies: string[];
                                text: string;
                            }[];
                            wait_minutes: number;
                        } | {
                            /** @enum {string} */
                            condition?: "always" | "no_reply";
                            /** @enum {string} */
                            kind: "audio";
                            upload_id?: string;
                            versions?: {
                                upload_id: string;
                            }[];
                            wait_minutes: number;
                        } | {
                            /** @enum {string} */
                            condition?: "always" | "no_reply";
                            /** @enum {string} */
                            kind: "file";
                            upload_id?: string;
                            versions?: {
                                upload_id: string;
                            }[];
                            wait_minutes: number;
                        } | {
                            /** @enum {string} */
                            condition?: "always" | "no_reply";
                            /** @enum {string} */
                            kind: "post";
                            media_id?: "newest" | string;
                            versions?: {
                                media_id: "newest" | string;
                            }[];
                            wait_minutes: number;
                        })[];
                        phone?: {
                            on: boolean;
                            wordings: string[];
                        };
                        tags?: {
                            list: string[];
                            on: boolean;
                            /** @enum {string} */
                            when?: "sent";
                        };
                    };
                    /** Format: date-time */
                    target_ends_at?: string | null;
                    target_instagram_media_id?: string | null;
                    target_instagram_story_id?: string | null;
                    /** @enum {string} */
                    target_scope?: "any" | "specific" | "next" | "between" | "from_post" | "any_live" | "next_live";
                    /** Format: date-time */
                    target_starts_at?: string | null;
                    trigger_tag?: string | null;
                    /** @enum {string} */
                    trigger_type: "comment" | "live_comment" | "story_reply" | "story_mention" | "story_repost" | "mention" | "dm_keyword" | "first_message" | "shared_post" | "starter_question" | "ref_link" | "default_reply" | "ad_comment" | "ad_message" | "tag_added" | "tag_removed";
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** Format: date-time */
                            active_ends_at?: string | null;
                            /** Format: date-time */
                            active_starts_at?: string | null;
                            ad_id?: string | null;
                            also_start_from?: ("story_reply" | "dm")[];
                            /** Format: date-time */
                            cancelled_before_at?: string | null;
                            channel?: string;
                            channel_account_id?: string;
                            counts?: {
                                by_version?: {
                                    [key: string]: {
                                        runs_started?: number;
                                        taps?: number;
                                        typed_answers?: number;
                                    };
                                };
                                runs_started?: number;
                                tapped_percent?: number | null;
                                taps?: number;
                                typed_answers?: number;
                            };
                            /** Format: date-time */
                            created_at?: string;
                            created_by_user_id?: string | null;
                            /** @enum {string|null} */
                            default_reply_mode?: "once_a_day" | "every_time" | null;
                            health?: {
                                reason?: string | null;
                                /** Format: date-time */
                                since?: string | null;
                                /** @enum {string|null} */
                                status?: "healthy" | "degraded" | "stopped" | null;
                            };
                            id?: string;
                            is_hide_comment_after_direct_message_enabled?: boolean;
                            is_public_reply_enabled?: boolean;
                            is_public_reply_mention_enabled?: boolean;
                            is_reply_like_person_enabled?: boolean;
                            /** @enum {string} */
                            keyword_match?: "contains" | "exact" | "similar" | "any";
                            keywords?: string[];
                            /** Format: date-time */
                            last_triggered_at?: string | null;
                            /** Format: uri */
                            link_url?: string | null;
                            mention_sources?: ("caption" | "comment")[];
                            name?: string;
                            /** Format: date-time */
                            next_post_linked_at?: string | null;
                            /** @enum {string|null} */
                            next_post_status?: "waiting" | "linked" | null;
                            open_backfill?: {
                                automation_id?: string;
                                /** Format: date-time */
                                created_at?: string;
                                days?: number;
                                /** Format: date-time */
                                done_at?: string | null;
                                /** @enum {string|null} */
                                fail_reason?: "meta_error" | "plan_feature_off" | null;
                                found?: number;
                                id?: string;
                                matched?: number;
                                posts_read?: number;
                                queued_count?: number;
                                requested_by_user_id?: string | null;
                                /** Format: date-time */
                                started_at?: string | null;
                                /** @enum {string} */
                                status?: "queued" | "reading" | "done" | "failed";
                                /** Format: date-time */
                                updated_at?: string;
                            } | null;
                            pro_parts_off?: string[];
                            public_reply_hour_limit?: number | null;
                            public_reply_texts?: string[];
                            /** Format: date-time */
                            published_at?: string | null;
                            ref_code?: string | null;
                            starter_questions?: string[];
                            /** @enum {string} */
                            status?: "draft" | "live" | "paused";
                            steps?: Record<string, never>;
                            /** Format: date-time */
                            stopped_at?: string | null;
                            stopped_reason?: string | null;
                            /** Format: date-time */
                            target_ends_at?: string | null;
                            target_instagram_media_id?: string | null;
                            target_instagram_story_id?: string | null;
                            /** @enum {string} */
                            target_scope?: "any" | "specific" | "next" | "between" | "from_post" | "any_live" | "next_live";
                            /** Format: date-time */
                            target_starts_at?: string | null;
                            trigger_tag?: string | null;
                            /** @enum {string} */
                            trigger_type?: "comment" | "live_comment" | "story_reply" | "story_mention" | "story_repost" | "mention" | "dm_keyword" | "first_message" | "shared_post" | "starter_question" | "ref_link" | "default_reply" | "ad_comment" | "ad_message" | "tag_added" | "tag_removed";
                            /** Format: date-time */
                            updated_at?: string;
                            updated_by_user_id?: string | null;
                            /** @enum {string|null} */
                            window_state?: "upcoming" | "active" | "ended" | null;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAppAutomationsByautomation_id: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                automation_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** Format: date-time */
                            active_ends_at?: string | null;
                            /** Format: date-time */
                            active_starts_at?: string | null;
                            ad_id?: string | null;
                            also_start_from?: ("story_reply" | "dm")[];
                            /** Format: date-time */
                            cancelled_before_at?: string | null;
                            channel?: string;
                            channel_account_id?: string;
                            counts?: {
                                by_version?: {
                                    [key: string]: {
                                        runs_started?: number;
                                        taps?: number;
                                        typed_answers?: number;
                                    };
                                };
                                runs_started?: number;
                                tapped_percent?: number | null;
                                taps?: number;
                                typed_answers?: number;
                            };
                            /** Format: date-time */
                            created_at?: string;
                            created_by_user_id?: string | null;
                            /** @enum {string|null} */
                            default_reply_mode?: "once_a_day" | "every_time" | null;
                            health?: {
                                reason?: string | null;
                                /** Format: date-time */
                                since?: string | null;
                                /** @enum {string|null} */
                                status?: "healthy" | "degraded" | "stopped" | null;
                            };
                            id?: string;
                            is_hide_comment_after_direct_message_enabled?: boolean;
                            is_public_reply_enabled?: boolean;
                            is_public_reply_mention_enabled?: boolean;
                            is_reply_like_person_enabled?: boolean;
                            /** @enum {string} */
                            keyword_match?: "contains" | "exact" | "similar" | "any";
                            keywords?: string[];
                            /** Format: date-time */
                            last_triggered_at?: string | null;
                            /** Format: uri */
                            link_url?: string | null;
                            mention_sources?: ("caption" | "comment")[];
                            name?: string;
                            /** Format: date-time */
                            next_post_linked_at?: string | null;
                            /** @enum {string|null} */
                            next_post_status?: "waiting" | "linked" | null;
                            open_backfill?: {
                                automation_id?: string;
                                /** Format: date-time */
                                created_at?: string;
                                days?: number;
                                /** Format: date-time */
                                done_at?: string | null;
                                /** @enum {string|null} */
                                fail_reason?: "meta_error" | "plan_feature_off" | null;
                                found?: number;
                                id?: string;
                                matched?: number;
                                posts_read?: number;
                                queued_count?: number;
                                requested_by_user_id?: string | null;
                                /** Format: date-time */
                                started_at?: string | null;
                                /** @enum {string} */
                                status?: "queued" | "reading" | "done" | "failed";
                                /** Format: date-time */
                                updated_at?: string;
                            } | null;
                            pro_parts_off?: string[];
                            public_reply_hour_limit?: number | null;
                            public_reply_texts?: string[];
                            /** Format: date-time */
                            published_at?: string | null;
                            ref_code?: string | null;
                            starter_questions?: string[];
                            /** @enum {string} */
                            status?: "draft" | "live" | "paused";
                            steps?: Record<string, never>;
                            /** Format: date-time */
                            stopped_at?: string | null;
                            stopped_reason?: string | null;
                            /** Format: date-time */
                            target_ends_at?: string | null;
                            target_instagram_media_id?: string | null;
                            target_instagram_story_id?: string | null;
                            /** @enum {string} */
                            target_scope?: "any" | "specific" | "next" | "between" | "from_post" | "any_live" | "next_live";
                            /** Format: date-time */
                            target_starts_at?: string | null;
                            trigger_tag?: string | null;
                            /** @enum {string} */
                            trigger_type?: "comment" | "live_comment" | "story_reply" | "story_mention" | "story_repost" | "mention" | "dm_keyword" | "first_message" | "shared_post" | "starter_question" | "ref_link" | "default_reply" | "ad_comment" | "ad_message" | "tag_added" | "tag_removed";
                            /** Format: date-time */
                            updated_at?: string;
                            updated_by_user_id?: string | null;
                            /** @enum {string|null} */
                            window_state?: "upcoming" | "active" | "ended" | null;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    deleteAppAutomationsByautomation_id: {
        parameters: {
            query?: {
                note?: string;
                reason?: "mistake" | "duplicate" | "not_needed" | "other";
            };
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                automation_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    patchAppAutomationsByautomation_id: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                automation_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /** Format: date-time */
                    active_ends_at?: string | null;
                    /** Format: date-time */
                    active_starts_at?: string | null;
                    ad_id?: string | null;
                    also_start_from?: ("story_reply" | "dm")[];
                    /** @enum {string|null} */
                    default_reply_mode?: "once_a_day" | "every_time" | null;
                    /** Format: date-time */
                    expected_updated_at?: string;
                    is_hide_comment_after_direct_message_enabled?: boolean;
                    is_public_reply_enabled?: boolean;
                    is_public_reply_mention_enabled?: boolean;
                    is_reply_like_person_enabled?: boolean;
                    /** @enum {string} */
                    keyword_match?: "contains" | "exact" | "similar" | "any";
                    keywords?: string[];
                    mention_sources?: ("caption" | "comment")[];
                    name?: string;
                    public_reply_hour_limit?: (0 | 10 | 20 | 30 | 60 | 100) | null;
                    public_reply_texts?: string[];
                    ref_code?: string | null;
                    starter_questions?: string[];
                    steps?: {
                        email?: {
                            on: boolean;
                            wordings: string[];
                        };
                        follow?: {
                            on: boolean;
                            versions: {
                                following_button_title: string;
                                profile_button_title: string;
                                text: string;
                            }[];
                        };
                        hello?: {
                            nudge?: boolean;
                            on: boolean;
                            versions: {
                                buttons: {
                                    /** @enum {string} */
                                    action: "next" | "link";
                                    title: string;
                                    url?: string;
                                }[];
                                text: string;
                            }[];
                            /** @enum {string} */
                            wait?: "now" | "human" | "slow";
                        };
                        messages?: ({
                            buttons?: {
                                title: string;
                                url: string;
                            }[];
                            /** @enum {string} */
                            condition?: "always" | "no_reply";
                            image_upload_id?: string;
                            /** @enum {string} */
                            kind: "text";
                            text?: string;
                            versions?: {
                                buttons?: {
                                    title: string;
                                    url: string;
                                }[];
                                image_upload_id?: string;
                                text: string;
                            }[];
                            wait_minutes: number;
                        } | {
                            /** @enum {string} */
                            condition?: "always" | "no_reply";
                            /** @enum {string} */
                            kind: "image";
                            upload_id?: string;
                            versions?: {
                                upload_id: string;
                            }[];
                            wait_minutes: number;
                        } | {
                            cards?: {
                                button_title?: string;
                                image_upload_id?: string;
                                subtitle?: string;
                                title: string;
                                url?: string;
                            }[];
                            /** @enum {string} */
                            condition?: "always" | "no_reply";
                            /** @enum {string} */
                            kind: "cards";
                            versions?: {
                                cards: {
                                    button_title?: string;
                                    image_upload_id?: string;
                                    subtitle?: string;
                                    title: string;
                                    url?: string;
                                }[];
                            }[];
                            wait_minutes: number;
                        } | {
                            /** @enum {string} */
                            condition?: "always" | "no_reply";
                            /** @enum {string} */
                            kind: "quick_replies";
                            replies?: string[];
                            text?: string;
                            versions?: {
                                replies: string[];
                                text: string;
                            }[];
                            wait_minutes: number;
                        } | {
                            /** @enum {string} */
                            condition?: "always" | "no_reply";
                            /** @enum {string} */
                            kind: "audio";
                            upload_id?: string;
                            versions?: {
                                upload_id: string;
                            }[];
                            wait_minutes: number;
                        } | {
                            /** @enum {string} */
                            condition?: "always" | "no_reply";
                            /** @enum {string} */
                            kind: "file";
                            upload_id?: string;
                            versions?: {
                                upload_id: string;
                            }[];
                            wait_minutes: number;
                        } | {
                            /** @enum {string} */
                            condition?: "always" | "no_reply";
                            /** @enum {string} */
                            kind: "post";
                            media_id?: "newest" | string;
                            versions?: {
                                media_id: "newest" | string;
                            }[];
                            wait_minutes: number;
                        })[];
                        phone?: {
                            on: boolean;
                            wordings: string[];
                        };
                        tags?: {
                            list: string[];
                            on: boolean;
                            /** @enum {string} */
                            when?: "sent";
                        };
                    };
                    /** Format: date-time */
                    target_ends_at?: string | null;
                    target_instagram_media_id?: string | null;
                    target_instagram_story_id?: string | null;
                    /** @enum {string} */
                    target_scope?: "any" | "specific" | "next" | "between" | "from_post" | "any_live" | "next_live";
                    /** Format: date-time */
                    target_starts_at?: string | null;
                    trigger_tag?: string | null;
                    /** @enum {string} */
                    trigger_type?: "comment" | "live_comment" | "story_reply" | "story_mention" | "story_repost" | "mention" | "dm_keyword" | "first_message" | "shared_post" | "starter_question" | "ref_link" | "default_reply" | "ad_comment" | "ad_message" | "tag_added" | "tag_removed";
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** Format: date-time */
                            active_ends_at?: string | null;
                            /** Format: date-time */
                            active_starts_at?: string | null;
                            ad_id?: string | null;
                            also_start_from?: ("story_reply" | "dm")[];
                            /** Format: date-time */
                            cancelled_before_at?: string | null;
                            channel?: string;
                            channel_account_id?: string;
                            counts?: {
                                by_version?: {
                                    [key: string]: {
                                        runs_started?: number;
                                        taps?: number;
                                        typed_answers?: number;
                                    };
                                };
                                runs_started?: number;
                                tapped_percent?: number | null;
                                taps?: number;
                                typed_answers?: number;
                            };
                            /** Format: date-time */
                            created_at?: string;
                            created_by_user_id?: string | null;
                            /** @enum {string|null} */
                            default_reply_mode?: "once_a_day" | "every_time" | null;
                            health?: {
                                reason?: string | null;
                                /** Format: date-time */
                                since?: string | null;
                                /** @enum {string|null} */
                                status?: "healthy" | "degraded" | "stopped" | null;
                            };
                            id?: string;
                            is_hide_comment_after_direct_message_enabled?: boolean;
                            is_public_reply_enabled?: boolean;
                            is_public_reply_mention_enabled?: boolean;
                            is_reply_like_person_enabled?: boolean;
                            /** @enum {string} */
                            keyword_match?: "contains" | "exact" | "similar" | "any";
                            keywords?: string[];
                            /** Format: date-time */
                            last_triggered_at?: string | null;
                            /** Format: uri */
                            link_url?: string | null;
                            mention_sources?: ("caption" | "comment")[];
                            name?: string;
                            /** Format: date-time */
                            next_post_linked_at?: string | null;
                            /** @enum {string|null} */
                            next_post_status?: "waiting" | "linked" | null;
                            open_backfill?: {
                                automation_id?: string;
                                /** Format: date-time */
                                created_at?: string;
                                days?: number;
                                /** Format: date-time */
                                done_at?: string | null;
                                /** @enum {string|null} */
                                fail_reason?: "meta_error" | "plan_feature_off" | null;
                                found?: number;
                                id?: string;
                                matched?: number;
                                posts_read?: number;
                                queued_count?: number;
                                requested_by_user_id?: string | null;
                                /** Format: date-time */
                                started_at?: string | null;
                                /** @enum {string} */
                                status?: "queued" | "reading" | "done" | "failed";
                                /** Format: date-time */
                                updated_at?: string;
                            } | null;
                            pro_parts_off?: string[];
                            public_reply_hour_limit?: number | null;
                            public_reply_texts?: string[];
                            /** Format: date-time */
                            published_at?: string | null;
                            ref_code?: string | null;
                            starter_questions?: string[];
                            /** @enum {string} */
                            status?: "draft" | "live" | "paused";
                            steps?: Record<string, never>;
                            /** Format: date-time */
                            stopped_at?: string | null;
                            stopped_reason?: string | null;
                            /** Format: date-time */
                            target_ends_at?: string | null;
                            target_instagram_media_id?: string | null;
                            target_instagram_story_id?: string | null;
                            /** @enum {string} */
                            target_scope?: "any" | "specific" | "next" | "between" | "from_post" | "any_live" | "next_live";
                            /** Format: date-time */
                            target_starts_at?: string | null;
                            trigger_tag?: string | null;
                            /** @enum {string} */
                            trigger_type?: "comment" | "live_comment" | "story_reply" | "story_mention" | "story_repost" | "mention" | "dm_keyword" | "first_message" | "shared_post" | "starter_question" | "ref_link" | "default_reply" | "ad_comment" | "ad_message" | "tag_added" | "tag_removed";
                            /** Format: date-time */
                            updated_at?: string;
                            updated_by_user_id?: string | null;
                            /** @enum {string|null} */
                            window_state?: "upcoming" | "active" | "ended" | null;
                        };
                        meta?: {
                            request_id: string;
                            warnings?: {
                                detail?: string;
                                field?: string;
                                /** @enum {string} */
                                reason?: "keyword_shared" | "account_private" | "ref_code_changed";
                            }[];
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAppAutomationsByautomation_idBackfills: {
        parameters: {
            query?: never;
            header: {
                "X-Idempotency-Key": string;
            };
            path: {
                automation_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    days: number;
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            automation_id?: string;
                            /** Format: date-time */
                            created_at?: string;
                            days?: number;
                            /** Format: date-time */
                            done_at?: string | null;
                            /** @enum {string|null} */
                            fail_reason?: "meta_error" | "plan_feature_off" | null;
                            found?: number;
                            id?: string;
                            matched?: number;
                            posts_read?: number;
                            queued_count?: number;
                            requested_by_user_id?: string | null;
                            /** Format: date-time */
                            started_at?: string | null;
                            /** @enum {string} */
                            status?: "queued" | "reading" | "done" | "failed";
                            /** Format: date-time */
                            updated_at?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAppAutomationsByautomation_idBackfillsByautomation_backfill_id: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                automation_backfill_id: string;
                automation_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            automation_id?: string;
                            /** Format: date-time */
                            created_at?: string;
                            days?: number;
                            /** Format: date-time */
                            done_at?: string | null;
                            /** @enum {string|null} */
                            fail_reason?: "meta_error" | "plan_feature_off" | null;
                            found?: number;
                            id?: string;
                            matched?: number;
                            posts_read?: number;
                            queued_count?: number;
                            requested_by_user_id?: string | null;
                            /** Format: date-time */
                            started_at?: string | null;
                            /** @enum {string} */
                            status?: "queued" | "reading" | "done" | "failed";
                            /** Format: date-time */
                            updated_at?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAppAutomationsByautomation_idDuplicate: {
        parameters: {
            query?: never;
            header: {
                "X-Idempotency-Key": string;
            };
            path: {
                automation_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    public_reply_texts?: string[];
                } | null;
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** Format: date-time */
                            active_ends_at?: string | null;
                            /** Format: date-time */
                            active_starts_at?: string | null;
                            ad_id?: string | null;
                            also_start_from?: ("story_reply" | "dm")[];
                            /** Format: date-time */
                            cancelled_before_at?: string | null;
                            channel?: string;
                            channel_account_id?: string;
                            counts?: {
                                by_version?: {
                                    [key: string]: {
                                        runs_started?: number;
                                        taps?: number;
                                        typed_answers?: number;
                                    };
                                };
                                runs_started?: number;
                                tapped_percent?: number | null;
                                taps?: number;
                                typed_answers?: number;
                            };
                            /** Format: date-time */
                            created_at?: string;
                            created_by_user_id?: string | null;
                            /** @enum {string|null} */
                            default_reply_mode?: "once_a_day" | "every_time" | null;
                            health?: {
                                reason?: string | null;
                                /** Format: date-time */
                                since?: string | null;
                                /** @enum {string|null} */
                                status?: "healthy" | "degraded" | "stopped" | null;
                            };
                            id?: string;
                            is_hide_comment_after_direct_message_enabled?: boolean;
                            is_public_reply_enabled?: boolean;
                            is_public_reply_mention_enabled?: boolean;
                            is_reply_like_person_enabled?: boolean;
                            /** @enum {string} */
                            keyword_match?: "contains" | "exact" | "similar" | "any";
                            keywords?: string[];
                            /** Format: date-time */
                            last_triggered_at?: string | null;
                            /** Format: uri */
                            link_url?: string | null;
                            mention_sources?: ("caption" | "comment")[];
                            name?: string;
                            /** Format: date-time */
                            next_post_linked_at?: string | null;
                            /** @enum {string|null} */
                            next_post_status?: "waiting" | "linked" | null;
                            open_backfill?: {
                                automation_id?: string;
                                /** Format: date-time */
                                created_at?: string;
                                days?: number;
                                /** Format: date-time */
                                done_at?: string | null;
                                /** @enum {string|null} */
                                fail_reason?: "meta_error" | "plan_feature_off" | null;
                                found?: number;
                                id?: string;
                                matched?: number;
                                posts_read?: number;
                                queued_count?: number;
                                requested_by_user_id?: string | null;
                                /** Format: date-time */
                                started_at?: string | null;
                                /** @enum {string} */
                                status?: "queued" | "reading" | "done" | "failed";
                                /** Format: date-time */
                                updated_at?: string;
                            } | null;
                            pro_parts_off?: string[];
                            public_reply_hour_limit?: number | null;
                            public_reply_texts?: string[];
                            /** Format: date-time */
                            published_at?: string | null;
                            ref_code?: string | null;
                            starter_questions?: string[];
                            /** @enum {string} */
                            status?: "draft" | "live" | "paused";
                            steps?: Record<string, never>;
                            /** Format: date-time */
                            stopped_at?: string | null;
                            stopped_reason?: string | null;
                            /** Format: date-time */
                            target_ends_at?: string | null;
                            target_instagram_media_id?: string | null;
                            target_instagram_story_id?: string | null;
                            /** @enum {string} */
                            target_scope?: "any" | "specific" | "next" | "between" | "from_post" | "any_live" | "next_live";
                            /** Format: date-time */
                            target_starts_at?: string | null;
                            trigger_tag?: string | null;
                            /** @enum {string} */
                            trigger_type?: "comment" | "live_comment" | "story_reply" | "story_mention" | "story_repost" | "mention" | "dm_keyword" | "first_message" | "shared_post" | "starter_question" | "ref_link" | "default_reply" | "ad_comment" | "ad_message" | "tag_added" | "tag_removed";
                            /** Format: date-time */
                            updated_at?: string;
                            updated_by_user_id?: string | null;
                            /** @enum {string|null} */
                            window_state?: "upcoming" | "active" | "ended" | null;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAppAutomationsByautomation_idFailedMessagesRetry: {
        parameters: {
            query?: never;
            header: {
                "X-Idempotency-Key": string;
            };
            path: {
                automation_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": Record<string, never> | null;
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            expected_retry_count?: number;
                            is_queued?: boolean;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAppAutomationsByautomation_idFailedMessagesSummary: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                automation_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            failed_count?: number;
                            horizon_days?: number;
                            not_retryable?: {
                                already_retried?: number;
                                broadcast?: number;
                                chat_closed?: number;
                                final_for_person?: number;
                                text_refused?: number;
                                too_old?: number;
                            };
                            retryable_count?: number;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAppAutomationsByautomation_idGoLive: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                automation_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": Record<string, never> | null;
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** Format: date-time */
                            active_ends_at?: string | null;
                            /** Format: date-time */
                            active_starts_at?: string | null;
                            ad_id?: string | null;
                            also_start_from?: ("story_reply" | "dm")[];
                            /** Format: date-time */
                            cancelled_before_at?: string | null;
                            channel?: string;
                            channel_account_id?: string;
                            counts?: {
                                by_version?: {
                                    [key: string]: {
                                        runs_started?: number;
                                        taps?: number;
                                        typed_answers?: number;
                                    };
                                };
                                runs_started?: number;
                                tapped_percent?: number | null;
                                taps?: number;
                                typed_answers?: number;
                            };
                            /** Format: date-time */
                            created_at?: string;
                            created_by_user_id?: string | null;
                            /** @enum {string|null} */
                            default_reply_mode?: "once_a_day" | "every_time" | null;
                            health?: {
                                reason?: string | null;
                                /** Format: date-time */
                                since?: string | null;
                                /** @enum {string|null} */
                                status?: "healthy" | "degraded" | "stopped" | null;
                            };
                            id?: string;
                            is_hide_comment_after_direct_message_enabled?: boolean;
                            is_public_reply_enabled?: boolean;
                            is_public_reply_mention_enabled?: boolean;
                            is_reply_like_person_enabled?: boolean;
                            /** @enum {string} */
                            keyword_match?: "contains" | "exact" | "similar" | "any";
                            keywords?: string[];
                            /** Format: date-time */
                            last_triggered_at?: string | null;
                            /** Format: uri */
                            link_url?: string | null;
                            mention_sources?: ("caption" | "comment")[];
                            name?: string;
                            /** Format: date-time */
                            next_post_linked_at?: string | null;
                            /** @enum {string|null} */
                            next_post_status?: "waiting" | "linked" | null;
                            open_backfill?: {
                                automation_id?: string;
                                /** Format: date-time */
                                created_at?: string;
                                days?: number;
                                /** Format: date-time */
                                done_at?: string | null;
                                /** @enum {string|null} */
                                fail_reason?: "meta_error" | "plan_feature_off" | null;
                                found?: number;
                                id?: string;
                                matched?: number;
                                posts_read?: number;
                                queued_count?: number;
                                requested_by_user_id?: string | null;
                                /** Format: date-time */
                                started_at?: string | null;
                                /** @enum {string} */
                                status?: "queued" | "reading" | "done" | "failed";
                                /** Format: date-time */
                                updated_at?: string;
                            } | null;
                            pro_parts_off?: string[];
                            public_reply_hour_limit?: number | null;
                            public_reply_texts?: string[];
                            /** Format: date-time */
                            published_at?: string | null;
                            ref_code?: string | null;
                            starter_questions?: string[];
                            /** @enum {string} */
                            status?: "draft" | "live" | "paused";
                            steps?: Record<string, never>;
                            /** Format: date-time */
                            stopped_at?: string | null;
                            stopped_reason?: string | null;
                            /** Format: date-time */
                            target_ends_at?: string | null;
                            target_instagram_media_id?: string | null;
                            target_instagram_story_id?: string | null;
                            /** @enum {string} */
                            target_scope?: "any" | "specific" | "next" | "between" | "from_post" | "any_live" | "next_live";
                            /** Format: date-time */
                            target_starts_at?: string | null;
                            trigger_tag?: string | null;
                            /** @enum {string} */
                            trigger_type?: "comment" | "live_comment" | "story_reply" | "story_mention" | "story_repost" | "mention" | "dm_keyword" | "first_message" | "shared_post" | "starter_question" | "ref_link" | "default_reply" | "ad_comment" | "ad_message" | "tag_added" | "tag_removed";
                            /** Format: date-time */
                            updated_at?: string;
                            updated_by_user_id?: string | null;
                            /** @enum {string|null} */
                            window_state?: "upcoming" | "active" | "ended" | null;
                        };
                        meta?: {
                            request_id: string;
                            warnings?: {
                                detail?: string;
                                field?: string;
                                /** @enum {string} */
                                reason?: "keyword_shared" | "account_private" | "ref_code_changed";
                            }[];
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAppAutomationsByautomation_idHealth: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                automation_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            funnel?: {
                                last_7_days?: {
                                    expired?: {
                                        by_reason?: {
                                            count?: number;
                                            reason?: string;
                                        }[];
                                        total?: number;
                                    };
                                    failed?: {
                                        by_reason?: {
                                            count?: number;
                                            reason?: string;
                                        }[];
                                        total?: number;
                                    };
                                    ignored?: {
                                        by_reason?: {
                                            count?: number;
                                            reason?: string;
                                        }[];
                                        total?: number;
                                    };
                                    replied?: number;
                                    sent?: number;
                                    skipped?: {
                                        by_reason?: {
                                            count?: number;
                                            reason?: string;
                                        }[];
                                        total?: number;
                                    };
                                    triggered?: number;
                                    unknown?: number;
                                };
                                last_30_days?: {
                                    expired?: {
                                        by_reason?: {
                                            count?: number;
                                            reason?: string;
                                        }[];
                                        total?: number;
                                    };
                                    failed?: {
                                        by_reason?: {
                                            count?: number;
                                            reason?: string;
                                        }[];
                                        total?: number;
                                    };
                                    ignored?: {
                                        by_reason?: {
                                            count?: number;
                                            reason?: string;
                                        }[];
                                        total?: number;
                                    };
                                    replied?: number;
                                    sent?: number;
                                    skipped?: {
                                        by_reason?: {
                                            count?: number;
                                            reason?: string;
                                        }[];
                                        total?: number;
                                    };
                                    triggered?: number;
                                    unknown?: number;
                                };
                                today?: {
                                    expired?: {
                                        by_reason?: {
                                            count?: number;
                                            reason?: string;
                                        }[];
                                        total?: number;
                                    };
                                    failed?: {
                                        by_reason?: {
                                            count?: number;
                                            reason?: string;
                                        }[];
                                        total?: number;
                                    };
                                    ignored?: {
                                        by_reason?: {
                                            count?: number;
                                            reason?: string;
                                        }[];
                                        total?: number;
                                    };
                                    replied?: number;
                                    sent?: number;
                                    skipped?: {
                                        by_reason?: {
                                            count?: number;
                                            reason?: string;
                                        }[];
                                        total?: number;
                                    };
                                    triggered?: number;
                                    unknown?: number;
                                };
                            };
                            open_problems?: {
                                automation?: {
                                    id?: string;
                                    name?: string;
                                } | null;
                                channel_account_id?: string | null;
                                channel_connection_id?: string | null;
                                detail?: {
                                    [key: string]: unknown;
                                };
                                id?: string;
                                is_open?: boolean;
                                kind?: string;
                                /** Format: date-time */
                                last_seen_at?: string;
                                /** Format: date-time */
                                notified_at?: string | null;
                                /** Format: date-time */
                                opened_at?: string;
                                /** Format: date-time */
                                resolved_at?: string | null;
                                /** @enum {string} */
                                subject?: "automation" | "instagram_account" | "channel_connection";
                            }[];
                            status?: {
                                health_reason?: string | null;
                                /** Format: date-time */
                                health_since?: string | null;
                                /** @enum {string|null} */
                                health_status?: "healthy" | "degraded" | "stopped" | null;
                                /** Format: date-time */
                                last_delivered_at?: string | null;
                                /** Format: date-time */
                                last_failed_at?: string | null;
                            };
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAppAutomationsByautomation_idKeywordTest: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                automation_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    contact_id?: string;
                    instagram_comment_id?: string;
                    instagram_media_id?: string;
                    /** @enum {string} */
                    source?: "comment" | "dm" | "story_reply";
                    text?: string;
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            checked_with?: {
                                contact_id?: string | null;
                                instagram_comment_id?: string | null;
                                instagram_media_id?: string | null;
                                text?: string;
                            };
                            first_answering_automation?: {
                                id?: string;
                                name?: string;
                            } | null;
                            is_match?: boolean;
                            /** @enum {string|null} */
                            match_kind?: "exact" | "close" | null;
                            matched_keyword?: string | null;
                            /** @enum {string|null} */
                            reason?: "no_keyword" | "not_live" | "outside_window" | "other_answers_first" | null;
                            steps?: {
                                reason?: string | null;
                                /** @enum {string} */
                                state?: "passed" | "stopped" | "not_checked";
                                /** @enum {string} */
                                step?: "live" | "matched" | "allowed" | "started";
                            }[];
                            would_start?: boolean;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAppAutomationsByautomation_idPause: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                automation_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /** @enum {string} */
                    mode: "keep" | "cancel";
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** Format: date-time */
                            active_ends_at?: string | null;
                            /** Format: date-time */
                            active_starts_at?: string | null;
                            ad_id?: string | null;
                            also_start_from?: ("story_reply" | "dm")[];
                            /** Format: date-time */
                            cancelled_before_at?: string | null;
                            channel?: string;
                            channel_account_id?: string;
                            counts?: {
                                by_version?: {
                                    [key: string]: {
                                        runs_started?: number;
                                        taps?: number;
                                        typed_answers?: number;
                                    };
                                };
                                runs_started?: number;
                                tapped_percent?: number | null;
                                taps?: number;
                                typed_answers?: number;
                            };
                            /** Format: date-time */
                            created_at?: string;
                            created_by_user_id?: string | null;
                            /** @enum {string|null} */
                            default_reply_mode?: "once_a_day" | "every_time" | null;
                            health?: {
                                reason?: string | null;
                                /** Format: date-time */
                                since?: string | null;
                                /** @enum {string|null} */
                                status?: "healthy" | "degraded" | "stopped" | null;
                            };
                            id?: string;
                            is_hide_comment_after_direct_message_enabled?: boolean;
                            is_public_reply_enabled?: boolean;
                            is_public_reply_mention_enabled?: boolean;
                            is_reply_like_person_enabled?: boolean;
                            /** @enum {string} */
                            keyword_match?: "contains" | "exact" | "similar" | "any";
                            keywords?: string[];
                            /** Format: date-time */
                            last_triggered_at?: string | null;
                            /** Format: uri */
                            link_url?: string | null;
                            mention_sources?: ("caption" | "comment")[];
                            name?: string;
                            /** Format: date-time */
                            next_post_linked_at?: string | null;
                            /** @enum {string|null} */
                            next_post_status?: "waiting" | "linked" | null;
                            open_backfill?: {
                                automation_id?: string;
                                /** Format: date-time */
                                created_at?: string;
                                days?: number;
                                /** Format: date-time */
                                done_at?: string | null;
                                /** @enum {string|null} */
                                fail_reason?: "meta_error" | "plan_feature_off" | null;
                                found?: number;
                                id?: string;
                                matched?: number;
                                posts_read?: number;
                                queued_count?: number;
                                requested_by_user_id?: string | null;
                                /** Format: date-time */
                                started_at?: string | null;
                                /** @enum {string} */
                                status?: "queued" | "reading" | "done" | "failed";
                                /** Format: date-time */
                                updated_at?: string;
                            } | null;
                            pro_parts_off?: string[];
                            public_reply_hour_limit?: number | null;
                            public_reply_texts?: string[];
                            /** Format: date-time */
                            published_at?: string | null;
                            ref_code?: string | null;
                            starter_questions?: string[];
                            /** @enum {string} */
                            status?: "draft" | "live" | "paused";
                            steps?: Record<string, never>;
                            /** Format: date-time */
                            stopped_at?: string | null;
                            stopped_reason?: string | null;
                            /** Format: date-time */
                            target_ends_at?: string | null;
                            target_instagram_media_id?: string | null;
                            target_instagram_story_id?: string | null;
                            /** @enum {string} */
                            target_scope?: "any" | "specific" | "next" | "between" | "from_post" | "any_live" | "next_live";
                            /** Format: date-time */
                            target_starts_at?: string | null;
                            trigger_tag?: string | null;
                            /** @enum {string} */
                            trigger_type?: "comment" | "live_comment" | "story_reply" | "story_mention" | "story_repost" | "mention" | "dm_keyword" | "first_message" | "shared_post" | "starter_question" | "ref_link" | "default_reply" | "ad_comment" | "ad_message" | "tag_added" | "tag_removed";
                            /** Format: date-time */
                            updated_at?: string;
                            updated_by_user_id?: string | null;
                            /** @enum {string|null} */
                            window_state?: "upcoming" | "active" | "ended" | null;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAppAutomationsByautomation_idRestore: {
        parameters: {
            query?: never;
            header: {
                "X-Idempotency-Key": string;
            };
            path: {
                automation_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": Record<string, never> | null;
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** Format: date-time */
                            active_ends_at?: string | null;
                            /** Format: date-time */
                            active_starts_at?: string | null;
                            ad_id?: string | null;
                            also_start_from?: ("story_reply" | "dm")[];
                            /** Format: date-time */
                            cancelled_before_at?: string | null;
                            channel?: string;
                            channel_account_id?: string;
                            counts?: {
                                by_version?: {
                                    [key: string]: {
                                        runs_started?: number;
                                        taps?: number;
                                        typed_answers?: number;
                                    };
                                };
                                runs_started?: number;
                                tapped_percent?: number | null;
                                taps?: number;
                                typed_answers?: number;
                            };
                            /** Format: date-time */
                            created_at?: string;
                            created_by_user_id?: string | null;
                            /** @enum {string|null} */
                            default_reply_mode?: "once_a_day" | "every_time" | null;
                            health?: {
                                reason?: string | null;
                                /** Format: date-time */
                                since?: string | null;
                                /** @enum {string|null} */
                                status?: "healthy" | "degraded" | "stopped" | null;
                            };
                            id?: string;
                            is_hide_comment_after_direct_message_enabled?: boolean;
                            is_public_reply_enabled?: boolean;
                            is_public_reply_mention_enabled?: boolean;
                            is_reply_like_person_enabled?: boolean;
                            /** @enum {string} */
                            keyword_match?: "contains" | "exact" | "similar" | "any";
                            keywords?: string[];
                            /** Format: date-time */
                            last_triggered_at?: string | null;
                            /** Format: uri */
                            link_url?: string | null;
                            mention_sources?: ("caption" | "comment")[];
                            name?: string;
                            /** Format: date-time */
                            next_post_linked_at?: string | null;
                            /** @enum {string|null} */
                            next_post_status?: "waiting" | "linked" | null;
                            open_backfill?: {
                                automation_id?: string;
                                /** Format: date-time */
                                created_at?: string;
                                days?: number;
                                /** Format: date-time */
                                done_at?: string | null;
                                /** @enum {string|null} */
                                fail_reason?: "meta_error" | "plan_feature_off" | null;
                                found?: number;
                                id?: string;
                                matched?: number;
                                posts_read?: number;
                                queued_count?: number;
                                requested_by_user_id?: string | null;
                                /** Format: date-time */
                                started_at?: string | null;
                                /** @enum {string} */
                                status?: "queued" | "reading" | "done" | "failed";
                                /** Format: date-time */
                                updated_at?: string;
                            } | null;
                            pro_parts_off?: string[];
                            public_reply_hour_limit?: number | null;
                            public_reply_texts?: string[];
                            /** Format: date-time */
                            published_at?: string | null;
                            ref_code?: string | null;
                            starter_questions?: string[];
                            /** @enum {string} */
                            status?: "draft" | "live" | "paused";
                            steps?: Record<string, never>;
                            /** Format: date-time */
                            stopped_at?: string | null;
                            stopped_reason?: string | null;
                            /** Format: date-time */
                            target_ends_at?: string | null;
                            target_instagram_media_id?: string | null;
                            target_instagram_story_id?: string | null;
                            /** @enum {string} */
                            target_scope?: "any" | "specific" | "next" | "between" | "from_post" | "any_live" | "next_live";
                            /** Format: date-time */
                            target_starts_at?: string | null;
                            trigger_tag?: string | null;
                            /** @enum {string} */
                            trigger_type?: "comment" | "live_comment" | "story_reply" | "story_mention" | "story_repost" | "mention" | "dm_keyword" | "first_message" | "shared_post" | "starter_question" | "ref_link" | "default_reply" | "ad_comment" | "ad_message" | "tag_added" | "tag_removed";
                            /** Format: date-time */
                            updated_at?: string;
                            updated_by_user_id?: string | null;
                            /** @enum {string|null} */
                            window_state?: "upcoming" | "active" | "ended" | null;
                        };
                        meta?: {
                            request_id: string;
                            warnings?: {
                                detail?: string;
                                field?: string;
                                /** @enum {string} */
                                reason?: "keyword_shared" | "account_private" | "ref_code_changed";
                            }[];
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAppAutomationsKeywordTest: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    channel_account_id: string;
                    /** @enum {string} */
                    keyword_match?: "contains" | "exact" | "similar" | "any";
                    keywords?: string[];
                    /** @enum {string} */
                    source?: "comment" | "dm" | "story_reply";
                    text: string;
                    /** @enum {string} */
                    trigger_type: "comment" | "live_comment" | "story_reply" | "story_mention" | "story_repost" | "mention" | "dm_keyword" | "first_message" | "shared_post" | "starter_question" | "ref_link" | "default_reply" | "ad_comment" | "ad_message" | "tag_added" | "tag_removed";
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            checked_with?: {
                                contact_id?: string | null;
                                instagram_comment_id?: string | null;
                                instagram_media_id?: string | null;
                                text?: string;
                            };
                            first_answering_automation?: {
                                id?: string;
                                name?: string;
                            } | null;
                            is_match?: boolean;
                            /** @enum {string|null} */
                            match_kind?: "exact" | "close" | null;
                            matched_keyword?: string | null;
                            /** @enum {string|null} */
                            reason?: "no_keyword" | "not_live" | "outside_window" | "other_answers_first" | null;
                            steps?: {
                                reason?: string | null;
                                /** @enum {string} */
                                state?: "passed" | "stopped" | "not_checked";
                                /** @enum {string} */
                                step?: "live" | "matched" | "allowed" | "started";
                            }[];
                            would_start?: boolean;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAppAutomationsSuggestions: {
        parameters: {
            query: {
                channel_account_id: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** @enum {string} */
                            reason?: "unused";
                            /** @enum {string} */
                            trigger_type?: "comment" | "live_comment" | "story_reply" | "story_mention" | "story_repost" | "mention" | "dm_keyword" | "first_message" | "shared_post" | "starter_question" | "ref_link" | "default_reply" | "ad_comment" | "ad_message" | "tag_added" | "tag_removed";
                        }[];
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAppBroadcasts: {
        parameters: {
            query: {
                after?: string;
                channel_account_id: string;
                limit?: number;
                mode?: "now" | "scheduled" | "when_chat_opens";
                order?: "asc" | "desc";
                q?: string;
                sort?: "created_at" | "name";
                status?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** @enum {string|null} */
                            cancel_reason?: "owner" | "plan_feature_off" | "organization_off" | "automation_gone" | "audience_invalid" | "disconnected" | null;
                            /** Format: date-time */
                            cancelled_at?: string | null;
                            channel_account_id?: string;
                            conditions?: {
                                items?: Record<string, never>[];
                                /** @enum {string} */
                                op?: "and" | "or";
                            } | null;
                            /** Format: date-time */
                            created_at?: string;
                            created_by_user_id?: string | null;
                            /** Format: date-time */
                            ends_at?: string | null;
                            /** Format: date-time */
                            finished_at?: string | null;
                            id?: string;
                            messages?: Record<string, never>[];
                            /** @enum {string} */
                            mode?: "now" | "scheduled" | "when_chat_opens";
                            name?: string;
                            numbers?: {
                                failed?: number;
                                matched?: number;
                                replies?: number;
                                sent?: number;
                                skipped?: number;
                                taps?: number;
                                unconfirmed?: number;
                            };
                            /** Format: date-time */
                            scheduled_at?: string | null;
                            segment_id?: string | null;
                            sending_stop?: {
                                reason?: string;
                                /** Format: date-time */
                                stop_until?: string | null;
                            } | null;
                            skip_in_automation?: boolean;
                            start_automation_id?: string | null;
                            /** Format: date-time */
                            started_at?: string | null;
                            /** @enum {string} */
                            status?: "draft" | "scheduled" | "sending" | "waiting_for_chats" | "done" | "cancelled";
                            /** Format: date-time */
                            updated_at?: string;
                        }[];
                        meta?: {
                            pagination: {
                                estimated_total?: number;
                                has_more?: boolean;
                                next?: string | null;
                                per_page?: number;
                            };
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAppBroadcasts: {
        parameters: {
            query?: never;
            header: {
                "X-Idempotency-Key": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    channel_account_id: string;
                    conditions?: {
                        items: (({
                            /** @enum {string} */
                            field: "tags";
                            /** @enum {string} */
                            match: "any" | "all" | "none";
                            values: string[];
                        } | {
                            automation_id?: string;
                            days?: number;
                            /** @enum {string} */
                            field: "automation";
                            message_number?: number;
                            /** @enum {string} */
                            state: "started" | "finished" | "in_progress" | "never" | "tapped_hello" | "got_message" | "ran" | "gave_details";
                        } | {
                            /** @enum {string} */
                            field: "came_in";
                            value?: string;
                            /** @enum {string} */
                            via: "first_automation" | "ref" | "starter_question" | "ad" | "story_mention" | "first_message";
                        } | {
                            at_least?: number;
                            days?: number;
                            /** @enum {string} */
                            field: "commented";
                            keyword?: string;
                            post: "any" | string;
                        } | {
                            /** @enum {string} */
                            field: "active";
                            first_seen_within_days?: number;
                            last_direct_message_within_days?: number;
                            last_message_within_days?: number;
                            last_message_within_hours?: number;
                        } | {
                            /** @enum {string} */
                            field: "details";
                            /** @enum {string} */
                            has: "email" | "phone" | "neither" | "follows_account";
                        } | {
                            days: number;
                            /** @enum {string} */
                            field: "story_activity";
                        } | {
                            days: number;
                            /** @enum {string} */
                            field: "no_broadcast";
                        } | {
                            /** @enum {string} */
                            field: "has_email";
                            value: boolean;
                        } | {
                            /** @enum {string} */
                            field: "has_phone";
                            value: boolean;
                        } | {
                            /** @enum {string} */
                            field: "follows_account";
                            value: boolean;
                        } | {
                            /** @enum {string} */
                            field: "opted_out";
                            value: boolean;
                        } | {
                            /** @enum {string} */
                            field: "automations_paused";
                            value: boolean;
                        } | {
                            /** @enum {string} */
                            field: "first_seen";
                            /** Format: date-time */
                            from?: string;
                            /** Format: date-time */
                            to?: string;
                        } | {
                            /** @enum {string} */
                            field: "came_in_via";
                            values: string[];
                        } | {
                            /** @enum {string} */
                            field: "in_automation";
                            value: boolean;
                        } | {
                            /** @enum {string} */
                            field: "has_unread";
                            value: boolean;
                        } | {
                            /** @enum {string} */
                            field: "window_open";
                            value: boolean;
                        } | {
                            /** @enum {string} */
                            field: "followers";
                            max?: number;
                            min?: number;
                        } | {
                            /** @enum {string} */
                            field: "followed_by_account";
                            value: boolean;
                        } | {
                            days?: number;
                            /** @enum {string} */
                            field: "property";
                            from?: string;
                            max?: number;
                            min?: number;
                            /** @enum {string} */
                            operator: "is" | "is_not" | "contains" | "is_set" | "is_not_set" | "equals" | "not_equals" | "greater_than" | "at_least" | "less_than" | "at_most" | "between" | "on" | "before" | "after" | "within_last_days" | "is_any_of" | "is_none_of";
                            property_id: string;
                            to?: string;
                            value?: string | number | boolean;
                            values?: string[];
                        } | {
                            automation_id?: string;
                            broadcast_id?: string;
                            /** @enum {string} */
                            field: "clicked_link";
                            /** @enum {string} */
                            state: "clicked" | "not_clicked";
                            within_days?: number;
                        } | {
                            /** @enum {string} */
                            field: "username";
                            /** @enum {string} */
                            match: "contains" | "is";
                            value: string;
                        }) | {
                            items: ({
                                /** @enum {string} */
                                field: "tags";
                                /** @enum {string} */
                                match: "any" | "all" | "none";
                                values: string[];
                            } | {
                                automation_id?: string;
                                days?: number;
                                /** @enum {string} */
                                field: "automation";
                                message_number?: number;
                                /** @enum {string} */
                                state: "started" | "finished" | "in_progress" | "never" | "tapped_hello" | "got_message" | "ran" | "gave_details";
                            } | {
                                /** @enum {string} */
                                field: "came_in";
                                value?: string;
                                /** @enum {string} */
                                via: "first_automation" | "ref" | "starter_question" | "ad" | "story_mention" | "first_message";
                            } | {
                                at_least?: number;
                                days?: number;
                                /** @enum {string} */
                                field: "commented";
                                keyword?: string;
                                post: "any" | string;
                            } | {
                                /** @enum {string} */
                                field: "active";
                                first_seen_within_days?: number;
                                last_direct_message_within_days?: number;
                                last_message_within_days?: number;
                                last_message_within_hours?: number;
                            } | {
                                /** @enum {string} */
                                field: "details";
                                /** @enum {string} */
                                has: "email" | "phone" | "neither" | "follows_account";
                            } | {
                                days: number;
                                /** @enum {string} */
                                field: "story_activity";
                            } | {
                                days: number;
                                /** @enum {string} */
                                field: "no_broadcast";
                            } | {
                                /** @enum {string} */
                                field: "has_email";
                                value: boolean;
                            } | {
                                /** @enum {string} */
                                field: "has_phone";
                                value: boolean;
                            } | {
                                /** @enum {string} */
                                field: "follows_account";
                                value: boolean;
                            } | {
                                /** @enum {string} */
                                field: "opted_out";
                                value: boolean;
                            } | {
                                /** @enum {string} */
                                field: "automations_paused";
                                value: boolean;
                            } | {
                                /** @enum {string} */
                                field: "first_seen";
                                /** Format: date-time */
                                from?: string;
                                /** Format: date-time */
                                to?: string;
                            } | {
                                /** @enum {string} */
                                field: "came_in_via";
                                values: string[];
                            } | {
                                /** @enum {string} */
                                field: "in_automation";
                                value: boolean;
                            } | {
                                /** @enum {string} */
                                field: "has_unread";
                                value: boolean;
                            } | {
                                /** @enum {string} */
                                field: "window_open";
                                value: boolean;
                            } | {
                                /** @enum {string} */
                                field: "followers";
                                max?: number;
                                min?: number;
                            } | {
                                /** @enum {string} */
                                field: "followed_by_account";
                                value: boolean;
                            } | {
                                days?: number;
                                /** @enum {string} */
                                field: "property";
                                from?: string;
                                max?: number;
                                min?: number;
                                /** @enum {string} */
                                operator: "is" | "is_not" | "contains" | "is_set" | "is_not_set" | "equals" | "not_equals" | "greater_than" | "at_least" | "less_than" | "at_most" | "between" | "on" | "before" | "after" | "within_last_days" | "is_any_of" | "is_none_of";
                                property_id: string;
                                to?: string;
                                value?: string | number | boolean;
                                values?: string[];
                            } | {
                                automation_id?: string;
                                broadcast_id?: string;
                                /** @enum {string} */
                                field: "clicked_link";
                                /** @enum {string} */
                                state: "clicked" | "not_clicked";
                                within_days?: number;
                            } | {
                                /** @enum {string} */
                                field: "username";
                                /** @enum {string} */
                                match: "contains" | "is";
                                value: string;
                            })[];
                            /** @enum {string} */
                            op: "and" | "or";
                        })[];
                        /** @enum {string} */
                        op: "and" | "or";
                    } | null;
                    messages?: ({
                        buttons?: {
                            title: string;
                            url: string;
                        }[];
                        /** @enum {string} */
                        condition?: "always" | "no_reply";
                        image_upload_id?: string;
                        /** @enum {string} */
                        kind: "text";
                        text?: string;
                        versions?: {
                            buttons?: {
                                title: string;
                                url: string;
                            }[];
                            image_upload_id?: string;
                            text: string;
                        }[];
                        wait_minutes: number;
                    } | {
                        /** @enum {string} */
                        condition?: "always" | "no_reply";
                        /** @enum {string} */
                        kind: "image";
                        upload_id?: string;
                        versions?: {
                            upload_id: string;
                        }[];
                        wait_minutes: number;
                    } | {
                        cards?: {
                            button_title?: string;
                            image_upload_id?: string;
                            subtitle?: string;
                            title: string;
                            url?: string;
                        }[];
                        /** @enum {string} */
                        condition?: "always" | "no_reply";
                        /** @enum {string} */
                        kind: "cards";
                        versions?: {
                            cards: {
                                button_title?: string;
                                image_upload_id?: string;
                                subtitle?: string;
                                title: string;
                                url?: string;
                            }[];
                        }[];
                        wait_minutes: number;
                    } | {
                        /** @enum {string} */
                        condition?: "always" | "no_reply";
                        /** @enum {string} */
                        kind: "quick_replies";
                        replies?: string[];
                        text?: string;
                        versions?: {
                            replies: string[];
                            text: string;
                        }[];
                        wait_minutes: number;
                    } | {
                        /** @enum {string} */
                        condition?: "always" | "no_reply";
                        /** @enum {string} */
                        kind: "audio";
                        upload_id?: string;
                        versions?: {
                            upload_id: string;
                        }[];
                        wait_minutes: number;
                    } | {
                        /** @enum {string} */
                        condition?: "always" | "no_reply";
                        /** @enum {string} */
                        kind: "file";
                        upload_id?: string;
                        versions?: {
                            upload_id: string;
                        }[];
                        wait_minutes: number;
                    } | {
                        /** @enum {string} */
                        condition?: "always" | "no_reply";
                        /** @enum {string} */
                        kind: "post";
                        media_id?: "newest" | string;
                        versions?: {
                            media_id: "newest" | string;
                        }[];
                        wait_minutes: number;
                    })[];
                    name: string;
                    segment_id?: string | null;
                    skip_in_automation?: boolean;
                    start_automation_id?: string | null;
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** @enum {string|null} */
                            cancel_reason?: "owner" | "plan_feature_off" | "organization_off" | "automation_gone" | "audience_invalid" | "disconnected" | null;
                            /** Format: date-time */
                            cancelled_at?: string | null;
                            channel_account_id?: string;
                            conditions?: {
                                items?: Record<string, never>[];
                                /** @enum {string} */
                                op?: "and" | "or";
                            } | null;
                            /** Format: date-time */
                            created_at?: string;
                            created_by_user_id?: string | null;
                            /** Format: date-time */
                            ends_at?: string | null;
                            /** Format: date-time */
                            finished_at?: string | null;
                            id?: string;
                            messages?: Record<string, never>[];
                            /** @enum {string} */
                            mode?: "now" | "scheduled" | "when_chat_opens";
                            name?: string;
                            numbers?: {
                                failed?: number;
                                matched?: number;
                                replies?: number;
                                sent?: number;
                                skipped?: number;
                                taps?: number;
                                unconfirmed?: number;
                            };
                            /** Format: date-time */
                            scheduled_at?: string | null;
                            segment_id?: string | null;
                            sending_stop?: {
                                reason?: string;
                                /** Format: date-time */
                                stop_until?: string | null;
                            } | null;
                            skip_in_automation?: boolean;
                            start_automation_id?: string | null;
                            /** Format: date-time */
                            started_at?: string | null;
                            /** @enum {string} */
                            status?: "draft" | "scheduled" | "sending" | "waiting_for_chats" | "done" | "cancelled";
                            /** Format: date-time */
                            updated_at?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAppBroadcastsBybroadcast_id: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                broadcast_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** @enum {string|null} */
                            cancel_reason?: "owner" | "plan_feature_off" | "organization_off" | "automation_gone" | "audience_invalid" | "disconnected" | null;
                            /** Format: date-time */
                            cancelled_at?: string | null;
                            channel_account_id?: string;
                            conditions?: {
                                items?: Record<string, never>[];
                                /** @enum {string} */
                                op?: "and" | "or";
                            } | null;
                            /** Format: date-time */
                            created_at?: string;
                            created_by_user_id?: string | null;
                            /** Format: date-time */
                            ends_at?: string | null;
                            /** Format: date-time */
                            finished_at?: string | null;
                            id?: string;
                            messages?: Record<string, never>[];
                            /** @enum {string} */
                            mode?: "now" | "scheduled" | "when_chat_opens";
                            name?: string;
                            numbers?: {
                                failed?: number;
                                matched?: number;
                                replies?: number;
                                sent?: number;
                                skipped?: number;
                                taps?: number;
                                unconfirmed?: number;
                            };
                            /** Format: date-time */
                            scheduled_at?: string | null;
                            segment_id?: string | null;
                            sending_stop?: {
                                reason?: string;
                                /** Format: date-time */
                                stop_until?: string | null;
                            } | null;
                            skip_in_automation?: boolean;
                            start_automation_id?: string | null;
                            /** Format: date-time */
                            started_at?: string | null;
                            /** @enum {string} */
                            status?: "draft" | "scheduled" | "sending" | "waiting_for_chats" | "done" | "cancelled";
                            /** Format: date-time */
                            updated_at?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    deleteAppBroadcastsBybroadcast_id: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                broadcast_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    patchAppBroadcastsBybroadcast_id: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                broadcast_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    conditions?: {
                        items: (({
                            /** @enum {string} */
                            field: "tags";
                            /** @enum {string} */
                            match: "any" | "all" | "none";
                            values: string[];
                        } | {
                            automation_id?: string;
                            days?: number;
                            /** @enum {string} */
                            field: "automation";
                            message_number?: number;
                            /** @enum {string} */
                            state: "started" | "finished" | "in_progress" | "never" | "tapped_hello" | "got_message" | "ran" | "gave_details";
                        } | {
                            /** @enum {string} */
                            field: "came_in";
                            value?: string;
                            /** @enum {string} */
                            via: "first_automation" | "ref" | "starter_question" | "ad" | "story_mention" | "first_message";
                        } | {
                            at_least?: number;
                            days?: number;
                            /** @enum {string} */
                            field: "commented";
                            keyword?: string;
                            post: "any" | string;
                        } | {
                            /** @enum {string} */
                            field: "active";
                            first_seen_within_days?: number;
                            last_direct_message_within_days?: number;
                            last_message_within_days?: number;
                            last_message_within_hours?: number;
                        } | {
                            /** @enum {string} */
                            field: "details";
                            /** @enum {string} */
                            has: "email" | "phone" | "neither" | "follows_account";
                        } | {
                            days: number;
                            /** @enum {string} */
                            field: "story_activity";
                        } | {
                            days: number;
                            /** @enum {string} */
                            field: "no_broadcast";
                        } | {
                            /** @enum {string} */
                            field: "has_email";
                            value: boolean;
                        } | {
                            /** @enum {string} */
                            field: "has_phone";
                            value: boolean;
                        } | {
                            /** @enum {string} */
                            field: "follows_account";
                            value: boolean;
                        } | {
                            /** @enum {string} */
                            field: "opted_out";
                            value: boolean;
                        } | {
                            /** @enum {string} */
                            field: "automations_paused";
                            value: boolean;
                        } | {
                            /** @enum {string} */
                            field: "first_seen";
                            /** Format: date-time */
                            from?: string;
                            /** Format: date-time */
                            to?: string;
                        } | {
                            /** @enum {string} */
                            field: "came_in_via";
                            values: string[];
                        } | {
                            /** @enum {string} */
                            field: "in_automation";
                            value: boolean;
                        } | {
                            /** @enum {string} */
                            field: "has_unread";
                            value: boolean;
                        } | {
                            /** @enum {string} */
                            field: "window_open";
                            value: boolean;
                        } | {
                            /** @enum {string} */
                            field: "followers";
                            max?: number;
                            min?: number;
                        } | {
                            /** @enum {string} */
                            field: "followed_by_account";
                            value: boolean;
                        } | {
                            days?: number;
                            /** @enum {string} */
                            field: "property";
                            from?: string;
                            max?: number;
                            min?: number;
                            /** @enum {string} */
                            operator: "is" | "is_not" | "contains" | "is_set" | "is_not_set" | "equals" | "not_equals" | "greater_than" | "at_least" | "less_than" | "at_most" | "between" | "on" | "before" | "after" | "within_last_days" | "is_any_of" | "is_none_of";
                            property_id: string;
                            to?: string;
                            value?: string | number | boolean;
                            values?: string[];
                        } | {
                            automation_id?: string;
                            broadcast_id?: string;
                            /** @enum {string} */
                            field: "clicked_link";
                            /** @enum {string} */
                            state: "clicked" | "not_clicked";
                            within_days?: number;
                        } | {
                            /** @enum {string} */
                            field: "username";
                            /** @enum {string} */
                            match: "contains" | "is";
                            value: string;
                        }) | {
                            items: ({
                                /** @enum {string} */
                                field: "tags";
                                /** @enum {string} */
                                match: "any" | "all" | "none";
                                values: string[];
                            } | {
                                automation_id?: string;
                                days?: number;
                                /** @enum {string} */
                                field: "automation";
                                message_number?: number;
                                /** @enum {string} */
                                state: "started" | "finished" | "in_progress" | "never" | "tapped_hello" | "got_message" | "ran" | "gave_details";
                            } | {
                                /** @enum {string} */
                                field: "came_in";
                                value?: string;
                                /** @enum {string} */
                                via: "first_automation" | "ref" | "starter_question" | "ad" | "story_mention" | "first_message";
                            } | {
                                at_least?: number;
                                days?: number;
                                /** @enum {string} */
                                field: "commented";
                                keyword?: string;
                                post: "any" | string;
                            } | {
                                /** @enum {string} */
                                field: "active";
                                first_seen_within_days?: number;
                                last_direct_message_within_days?: number;
                                last_message_within_days?: number;
                                last_message_within_hours?: number;
                            } | {
                                /** @enum {string} */
                                field: "details";
                                /** @enum {string} */
                                has: "email" | "phone" | "neither" | "follows_account";
                            } | {
                                days: number;
                                /** @enum {string} */
                                field: "story_activity";
                            } | {
                                days: number;
                                /** @enum {string} */
                                field: "no_broadcast";
                            } | {
                                /** @enum {string} */
                                field: "has_email";
                                value: boolean;
                            } | {
                                /** @enum {string} */
                                field: "has_phone";
                                value: boolean;
                            } | {
                                /** @enum {string} */
                                field: "follows_account";
                                value: boolean;
                            } | {
                                /** @enum {string} */
                                field: "opted_out";
                                value: boolean;
                            } | {
                                /** @enum {string} */
                                field: "automations_paused";
                                value: boolean;
                            } | {
                                /** @enum {string} */
                                field: "first_seen";
                                /** Format: date-time */
                                from?: string;
                                /** Format: date-time */
                                to?: string;
                            } | {
                                /** @enum {string} */
                                field: "came_in_via";
                                values: string[];
                            } | {
                                /** @enum {string} */
                                field: "in_automation";
                                value: boolean;
                            } | {
                                /** @enum {string} */
                                field: "has_unread";
                                value: boolean;
                            } | {
                                /** @enum {string} */
                                field: "window_open";
                                value: boolean;
                            } | {
                                /** @enum {string} */
                                field: "followers";
                                max?: number;
                                min?: number;
                            } | {
                                /** @enum {string} */
                                field: "followed_by_account";
                                value: boolean;
                            } | {
                                days?: number;
                                /** @enum {string} */
                                field: "property";
                                from?: string;
                                max?: number;
                                min?: number;
                                /** @enum {string} */
                                operator: "is" | "is_not" | "contains" | "is_set" | "is_not_set" | "equals" | "not_equals" | "greater_than" | "at_least" | "less_than" | "at_most" | "between" | "on" | "before" | "after" | "within_last_days" | "is_any_of" | "is_none_of";
                                property_id: string;
                                to?: string;
                                value?: string | number | boolean;
                                values?: string[];
                            } | {
                                automation_id?: string;
                                broadcast_id?: string;
                                /** @enum {string} */
                                field: "clicked_link";
                                /** @enum {string} */
                                state: "clicked" | "not_clicked";
                                within_days?: number;
                            } | {
                                /** @enum {string} */
                                field: "username";
                                /** @enum {string} */
                                match: "contains" | "is";
                                value: string;
                            })[];
                            /** @enum {string} */
                            op: "and" | "or";
                        })[];
                        /** @enum {string} */
                        op: "and" | "or";
                    } | null;
                    /** Format: date-time */
                    expected_updated_at?: string;
                    messages?: ({
                        buttons?: {
                            title: string;
                            url: string;
                        }[];
                        /** @enum {string} */
                        condition?: "always" | "no_reply";
                        image_upload_id?: string;
                        /** @enum {string} */
                        kind: "text";
                        text?: string;
                        versions?: {
                            buttons?: {
                                title: string;
                                url: string;
                            }[];
                            image_upload_id?: string;
                            text: string;
                        }[];
                        wait_minutes: number;
                    } | {
                        /** @enum {string} */
                        condition?: "always" | "no_reply";
                        /** @enum {string} */
                        kind: "image";
                        upload_id?: string;
                        versions?: {
                            upload_id: string;
                        }[];
                        wait_minutes: number;
                    } | {
                        cards?: {
                            button_title?: string;
                            image_upload_id?: string;
                            subtitle?: string;
                            title: string;
                            url?: string;
                        }[];
                        /** @enum {string} */
                        condition?: "always" | "no_reply";
                        /** @enum {string} */
                        kind: "cards";
                        versions?: {
                            cards: {
                                button_title?: string;
                                image_upload_id?: string;
                                subtitle?: string;
                                title: string;
                                url?: string;
                            }[];
                        }[];
                        wait_minutes: number;
                    } | {
                        /** @enum {string} */
                        condition?: "always" | "no_reply";
                        /** @enum {string} */
                        kind: "quick_replies";
                        replies?: string[];
                        text?: string;
                        versions?: {
                            replies: string[];
                            text: string;
                        }[];
                        wait_minutes: number;
                    } | {
                        /** @enum {string} */
                        condition?: "always" | "no_reply";
                        /** @enum {string} */
                        kind: "audio";
                        upload_id?: string;
                        versions?: {
                            upload_id: string;
                        }[];
                        wait_minutes: number;
                    } | {
                        /** @enum {string} */
                        condition?: "always" | "no_reply";
                        /** @enum {string} */
                        kind: "file";
                        upload_id?: string;
                        versions?: {
                            upload_id: string;
                        }[];
                        wait_minutes: number;
                    } | {
                        /** @enum {string} */
                        condition?: "always" | "no_reply";
                        /** @enum {string} */
                        kind: "post";
                        media_id?: "newest" | string;
                        versions?: {
                            media_id: "newest" | string;
                        }[];
                        wait_minutes: number;
                    })[];
                    name?: string;
                    segment_id?: string | null;
                    skip_in_automation?: boolean;
                    start_automation_id?: string | null;
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** @enum {string|null} */
                            cancel_reason?: "owner" | "plan_feature_off" | "organization_off" | "automation_gone" | "audience_invalid" | "disconnected" | null;
                            /** Format: date-time */
                            cancelled_at?: string | null;
                            channel_account_id?: string;
                            conditions?: {
                                items?: Record<string, never>[];
                                /** @enum {string} */
                                op?: "and" | "or";
                            } | null;
                            /** Format: date-time */
                            created_at?: string;
                            created_by_user_id?: string | null;
                            /** Format: date-time */
                            ends_at?: string | null;
                            /** Format: date-time */
                            finished_at?: string | null;
                            id?: string;
                            messages?: Record<string, never>[];
                            /** @enum {string} */
                            mode?: "now" | "scheduled" | "when_chat_opens";
                            name?: string;
                            numbers?: {
                                failed?: number;
                                matched?: number;
                                replies?: number;
                                sent?: number;
                                skipped?: number;
                                taps?: number;
                                unconfirmed?: number;
                            };
                            /** Format: date-time */
                            scheduled_at?: string | null;
                            segment_id?: string | null;
                            sending_stop?: {
                                reason?: string;
                                /** Format: date-time */
                                stop_until?: string | null;
                            } | null;
                            skip_in_automation?: boolean;
                            start_automation_id?: string | null;
                            /** Format: date-time */
                            started_at?: string | null;
                            /** @enum {string} */
                            status?: "draft" | "scheduled" | "sending" | "waiting_for_chats" | "done" | "cancelled";
                            /** Format: date-time */
                            updated_at?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAppBroadcastsBybroadcast_idCancel: {
        parameters: {
            query?: never;
            header: {
                "X-Idempotency-Key": string;
            };
            path: {
                broadcast_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    only_if_not_started?: boolean;
                } | null;
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** @enum {string|null} */
                            cancel_reason?: "owner" | "plan_feature_off" | "organization_off" | "automation_gone" | "audience_invalid" | "disconnected" | null;
                            /** Format: date-time */
                            cancelled_at?: string | null;
                            channel_account_id?: string;
                            conditions?: {
                                items?: Record<string, never>[];
                                /** @enum {string} */
                                op?: "and" | "or";
                            } | null;
                            /** Format: date-time */
                            created_at?: string;
                            created_by_user_id?: string | null;
                            /** Format: date-time */
                            ends_at?: string | null;
                            /** Format: date-time */
                            finished_at?: string | null;
                            id?: string;
                            messages?: Record<string, never>[];
                            /** @enum {string} */
                            mode?: "now" | "scheduled" | "when_chat_opens";
                            name?: string;
                            numbers?: {
                                failed?: number;
                                matched?: number;
                                replies?: number;
                                sent?: number;
                                skipped?: number;
                                taps?: number;
                                unconfirmed?: number;
                            };
                            /** Format: date-time */
                            scheduled_at?: string | null;
                            segment_id?: string | null;
                            sending_stop?: {
                                reason?: string;
                                /** Format: date-time */
                                stop_until?: string | null;
                            } | null;
                            skip_in_automation?: boolean;
                            start_automation_id?: string | null;
                            /** Format: date-time */
                            started_at?: string | null;
                            /** @enum {string} */
                            status?: "draft" | "scheduled" | "sending" | "waiting_for_chats" | "done" | "cancelled";
                            /** Format: date-time */
                            updated_at?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAppBroadcastsBybroadcast_idDuplicate: {
        parameters: {
            query?: never;
            header: {
                "X-Idempotency-Key": string;
            };
            path: {
                broadcast_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    name?: string;
                } | null;
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** @enum {string|null} */
                            cancel_reason?: "owner" | "plan_feature_off" | "organization_off" | "automation_gone" | "audience_invalid" | "disconnected" | null;
                            /** Format: date-time */
                            cancelled_at?: string | null;
                            channel_account_id?: string;
                            conditions?: {
                                items?: Record<string, never>[];
                                /** @enum {string} */
                                op?: "and" | "or";
                            } | null;
                            /** Format: date-time */
                            created_at?: string;
                            created_by_user_id?: string | null;
                            /** Format: date-time */
                            ends_at?: string | null;
                            /** Format: date-time */
                            finished_at?: string | null;
                            id?: string;
                            messages?: Record<string, never>[];
                            /** @enum {string} */
                            mode?: "now" | "scheduled" | "when_chat_opens";
                            name?: string;
                            numbers?: {
                                failed?: number;
                                matched?: number;
                                replies?: number;
                                sent?: number;
                                skipped?: number;
                                taps?: number;
                                unconfirmed?: number;
                            };
                            /** Format: date-time */
                            scheduled_at?: string | null;
                            segment_id?: string | null;
                            sending_stop?: {
                                reason?: string;
                                /** Format: date-time */
                                stop_until?: string | null;
                            } | null;
                            skip_in_automation?: boolean;
                            start_automation_id?: string | null;
                            /** Format: date-time */
                            started_at?: string | null;
                            /** @enum {string} */
                            status?: "draft" | "scheduled" | "sending" | "waiting_for_chats" | "done" | "cancelled";
                            /** Format: date-time */
                            updated_at?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAppBroadcastsBybroadcast_idRecipients: {
        parameters: {
            query?: {
                after?: string;
                limit?: number;
                status?: "waiting" | "sent" | "skipped" | "failed" | "replied" | "tapped";
            };
            header?: never;
            path: {
                broadcast_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            contact_id?: string | null;
                            conversation_id?: string | null;
                            full_name?: string | null;
                            id?: string;
                            profile_picture_url?: string | null;
                            reason?: string | null;
                            replied?: boolean;
                            /** Format: date-time */
                            sent_at?: string | null;
                            /** @enum {string} */
                            status?: "waiting" | "sent" | "skipped" | "failed";
                            tapped?: boolean;
                            username?: string | null;
                        }[];
                        meta?: {
                            pagination: {
                                has_more?: boolean;
                                next?: string | null;
                                per_page?: number;
                            };
                            /** Format: date-time */
                            recipients_kept_until?: string | null;
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAppBroadcastsBybroadcast_idSend: {
        parameters: {
            query?: never;
            header: {
                "X-Idempotency-Key": string;
            };
            path: {
                broadcast_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /** @enum {string} */
                    mode: "now" | "scheduled" | "when_chat_opens";
                    open_wait_days?: number;
                    replaces_broadcast_id?: string;
                    /** Format: date-time */
                    scheduled_at?: string;
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** @enum {string|null} */
                            cancel_reason?: "owner" | "plan_feature_off" | "organization_off" | "automation_gone" | "audience_invalid" | "disconnected" | null;
                            /** Format: date-time */
                            cancelled_at?: string | null;
                            channel_account_id?: string;
                            conditions?: {
                                items?: Record<string, never>[];
                                /** @enum {string} */
                                op?: "and" | "or";
                            } | null;
                            /** Format: date-time */
                            created_at?: string;
                            created_by_user_id?: string | null;
                            /** Format: date-time */
                            ends_at?: string | null;
                            /** Format: date-time */
                            finished_at?: string | null;
                            id?: string;
                            messages?: Record<string, never>[];
                            /** @enum {string} */
                            mode?: "now" | "scheduled" | "when_chat_opens";
                            name?: string;
                            numbers?: {
                                failed?: number;
                                matched?: number;
                                replies?: number;
                                sent?: number;
                                skipped?: number;
                                taps?: number;
                                unconfirmed?: number;
                            };
                            /** Format: date-time */
                            scheduled_at?: string | null;
                            segment_id?: string | null;
                            sending_stop?: {
                                reason?: string;
                                /** Format: date-time */
                                stop_until?: string | null;
                            } | null;
                            skip_in_automation?: boolean;
                            start_automation_id?: string | null;
                            /** Format: date-time */
                            started_at?: string | null;
                            /** @enum {string} */
                            status?: "draft" | "scheduled" | "sending" | "waiting_for_chats" | "done" | "cancelled";
                            /** Format: date-time */
                            updated_at?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAppContactExports: {
        parameters: {
            query?: never;
            header: {
                "X-Idempotency-Key": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    channel_account_id: string;
                    contact_ids?: string[];
                    filter?: {
                        /** @enum {string} */
                        assignee?: "me" | "none";
                        automation_id?: string;
                        came_in_via?: string;
                        conditions?: string;
                        first_automation_id?: string;
                        /** Format: date-time */
                        first_seen_from?: string;
                        /** Format: date-time */
                        first_seen_to?: string;
                        followers_max?: number;
                        followers_min?: number;
                        /** @enum {string} */
                        has_email?: "true" | "false";
                        /** @enum {string} */
                        has_phone?: "true" | "false";
                        /** @enum {string} */
                        in_any_automation?: "true" | "false";
                        /** @enum {string} */
                        is_automations_paused?: "true" | "false";
                        /** @enum {string} */
                        is_followed_by_account?: "true" | "false";
                        /** @enum {string} */
                        is_following_account?: "true" | "false";
                        /** @enum {string} */
                        is_in_automation?: "true" | "false";
                        /** @enum {string} */
                        is_opted_out?: "true" | "false";
                        /** @enum {string} */
                        is_unread?: "true" | "false";
                        /** @enum {string} */
                        is_window_open?: "true" | "false";
                        q?: string;
                        tags?: string;
                        /** @enum {string} */
                        tags_match?: "any" | "all" | "none";
                        username?: string;
                    };
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            byte_size?: number | null;
                            channel_account_id?: string;
                            /** Format: date-time */
                            completed_at?: string | null;
                            /** Format: date-time */
                            created_at?: string;
                            /** Format: uri */
                            download_url?: string | null;
                            /** Format: date-time */
                            download_url_expires_at?: string | null;
                            /** @enum {string|null} */
                            error_code?: "export_stuck" | "selection_invalid" | "storage_failed" | "build_failed" | null;
                            /** Format: date-time */
                            expires_at?: string;
                            /** Format: date-time */
                            failed_at?: string | null;
                            file_name?: string | null;
                            id?: string;
                            is_truncated?: boolean;
                            row_count?: number | null;
                            /** @enum {string} */
                            status?: "pending" | "processing" | "completed" | "failed";
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAppContactExportsBycontact_export_id: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                contact_export_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            byte_size?: number | null;
                            channel_account_id?: string;
                            /** Format: date-time */
                            completed_at?: string | null;
                            /** Format: date-time */
                            created_at?: string;
                            /** Format: uri */
                            download_url?: string | null;
                            /** Format: date-time */
                            download_url_expires_at?: string | null;
                            /** @enum {string|null} */
                            error_code?: "export_stuck" | "selection_invalid" | "storage_failed" | "build_failed" | null;
                            /** Format: date-time */
                            expires_at?: string;
                            /** Format: date-time */
                            failed_at?: string | null;
                            file_name?: string | null;
                            id?: string;
                            is_truncated?: boolean;
                            row_count?: number | null;
                            /** @enum {string} */
                            status?: "pending" | "processing" | "completed" | "failed";
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAppContactProperties: {
        parameters: {
            query: {
                channel_account_id: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            channel_account_id?: string;
                            /** Format: date-time */
                            created_at?: string;
                            id?: string;
                            key?: string;
                            label?: string;
                            options?: {
                                label?: string;
                                value?: string;
                            }[] | null;
                            /** @enum {string} */
                            type?: "text" | "number" | "yes_no" | "date" | "one_of";
                            /** Format: date-time */
                            updated_at?: string;
                        }[];
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAppContactProperties: {
        parameters: {
            query?: never;
            header: {
                "X-Idempotency-Key": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    channel_account_id: string;
                    key: string;
                    label: string;
                    options?: {
                        label: string;
                        value: string;
                    }[];
                    /** @enum {string} */
                    type: "text" | "number" | "yes_no" | "date" | "one_of";
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            channel_account_id?: string;
                            /** Format: date-time */
                            created_at?: string;
                            id?: string;
                            key?: string;
                            label?: string;
                            options?: {
                                label?: string;
                                value?: string;
                            }[] | null;
                            /** @enum {string} */
                            type?: "text" | "number" | "yes_no" | "date" | "one_of";
                            /** Format: date-time */
                            updated_at?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAppContactPropertiesBycontact_property_id: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                contact_property_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            channel_account_id?: string;
                            /** Format: date-time */
                            created_at?: string;
                            id?: string;
                            key?: string;
                            label?: string;
                            options?: {
                                label?: string;
                                value?: string;
                            }[] | null;
                            /** @enum {string} */
                            type?: "text" | "number" | "yes_no" | "date" | "one_of";
                            /** Format: date-time */
                            updated_at?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    deleteAppContactPropertiesBycontact_property_id: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                contact_property_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    patchAppContactPropertiesBycontact_property_id: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                contact_property_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /** Format: date-time */
                    expected_updated_at?: string;
                    label?: string;
                    options?: {
                        label: string;
                        value: string;
                    }[];
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            channel_account_id?: string;
                            /** Format: date-time */
                            created_at?: string;
                            id?: string;
                            key?: string;
                            label?: string;
                            options?: {
                                label?: string;
                                value?: string;
                            }[] | null;
                            /** @enum {string} */
                            type?: "text" | "number" | "yes_no" | "date" | "one_of";
                            /** Format: date-time */
                            updated_at?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAppContactTags: {
        parameters: {
            query: {
                channel_account_id: string;
                limit?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            color?: string;
                            contact_count?: number;
                            id?: string;
                            name?: string;
                            tag?: string;
                            /** Format: date-time */
                            updated_at?: string;
                            used_by?: {
                                automation_count?: number;
                                segment_count?: number;
                            };
                        }[];
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAppContactTags: {
        parameters: {
            query?: never;
            header: {
                "X-Idempotency-Key": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    channel_account_id: string;
                    /** @enum {string} */
                    color: "gray" | "red" | "orange" | "yellow" | "green" | "teal" | "blue" | "indigo" | "purple" | "pink";
                    name: string;
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            color?: string;
                            contact_count?: number;
                            id?: string;
                            name?: string;
                            tag?: string;
                            /** Format: date-time */
                            updated_at?: string;
                            used_by?: {
                                automation_count?: number;
                                segment_count?: number;
                            };
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    deleteAppContactTagsBycontact_tag_id: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                contact_tag_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    patchAppContactTagsBycontact_tag_id: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                contact_tag_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /** @enum {string} */
                    color?: "gray" | "red" | "orange" | "yellow" | "green" | "teal" | "blue" | "indigo" | "purple" | "pink";
                    /** Format: date-time */
                    expected_updated_at?: string;
                    name?: string;
                };
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAppContactTagsMerge: {
        parameters: {
            query?: never;
            header: {
                "X-Idempotency-Key": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    source_tag_ids: string[];
                    target_tag_id: string;
                };
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAppContacts: {
        parameters: {
            query: {
                after?: string;
                assignee?: "me" | "none";
                automation_id?: string;
                came_in_via?: string;
                channel_account_id: string;
                conditions?: string;
                first_automation_id?: string;
                first_seen_from?: string;
                first_seen_to?: string;
                followers_max?: number;
                followers_min?: number;
                has_email?: "true" | "false";
                has_phone?: "true" | "false";
                in_any_automation?: "true" | "false";
                is_automations_paused?: "true" | "false";
                is_followed_by_account?: "true" | "false";
                is_following_account?: "true" | "false";
                is_in_automation?: "true" | "false";
                is_opted_out?: "true" | "false";
                is_unread?: "true" | "false";
                is_window_open?: "true" | "false";
                limit?: number;
                order?: "asc" | "desc";
                q?: string;
                sort?: "last_message_received_at" | "first_seen_at" | "username";
                tags?: string;
                tags_match?: "any" | "all" | "none";
                username?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** Format: date-time */
                            automations_paused_at?: string | null;
                            came_in_ref?: string | null;
                            came_in_via?: string | null;
                            /** @enum {string} */
                            channel?: "instagram";
                            channel_account_id?: string;
                            comment_count?: number;
                            counts?: {
                                link_clicks?: number;
                            };
                            /** Format: date-time */
                            created_at?: string;
                            current_automation?: {
                                id?: string;
                                name?: string;
                            } | null;
                            /** Format: email */
                            email?: string | null;
                            /** Format: date-time */
                            email_collected_at?: string | null;
                            first_automation_id?: string | null;
                            /** Format: date-time */
                            first_message_at?: string | null;
                            /** Format: date-time */
                            first_seen_at?: string;
                            /** Format: date-time */
                            follow_checked_at?: string | null;
                            followers_count?: number | null;
                            full_name?: string | null;
                            id?: string;
                            instagram_user_id?: string;
                            is_automations_paused?: boolean;
                            is_chat_open?: boolean;
                            is_followed_by_account?: boolean | null;
                            is_following_account?: boolean | null;
                            is_opted_out?: boolean;
                            /** Format: date-time */
                            last_broadcast_at?: string | null;
                            /** Format: date-time */
                            last_comment_at?: string | null;
                            /** Format: date-time */
                            last_direct_message_received_at?: string | null;
                            /** Format: date-time */
                            last_message_received_at?: string;
                            /** Format: date-time */
                            last_message_sent_at?: string | null;
                            /** Format: date-time */
                            last_story_activity_at?: string | null;
                            /** Format: date-time */
                            opted_out_at?: string | null;
                            phone?: string | null;
                            /** Format: date-time */
                            phone_collected_at?: string | null;
                            profile_picture_url?: string | null;
                            properties?: {
                                [key: string]: string | number | boolean;
                            };
                            tags?: string[];
                            /** Format: date-time */
                            updated_at?: string;
                            username?: string | null;
                        }[];
                        meta?: {
                            pagination: {
                                estimated_total?: number;
                                has_more?: boolean;
                                next?: string | null;
                                per_page?: number;
                            };
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAppContactsBycontact_id: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                contact_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** Format: date-time */
                            automations_paused_at?: string | null;
                            automations_paused_by_user_id?: string | null;
                            came_in_ref?: string | null;
                            came_in_via?: string | null;
                            /** @enum {string} */
                            channel?: "instagram";
                            channel_account_id?: string;
                            comment_count?: number;
                            counts?: {
                                automations_triggered: number;
                                comments: number;
                                link_clicks: number;
                                messages_sent: number;
                            };
                            /** Format: date-time */
                            created_at?: string;
                            current_automation?: {
                                id?: string;
                                name?: string;
                            } | null;
                            /** Format: email */
                            email?: string | null;
                            /** Format: date-time */
                            email_collected_at?: string | null;
                            first_automation?: {
                                id?: string;
                                name?: string;
                            } | null;
                            first_automation_id?: string | null;
                            /** Format: date-time */
                            first_message_at?: string | null;
                            /** Format: date-time */
                            first_seen_at?: string;
                            /** Format: date-time */
                            follow_checked_at?: string | null;
                            followers_count?: number | null;
                            full_name?: string | null;
                            id?: string;
                            instagram_conversation?: {
                                id?: string;
                                /** Format: date-time */
                                last_message_at?: string | null;
                                /** @enum {string} */
                                state?: "open" | "waiting_on_us" | "waiting_on_contact" | "closed";
                                /** @enum {string|null} */
                                taken_by?: "team_member" | "instagram_app" | null;
                                unread_count?: number;
                            } | null;
                            instagram_user_id?: string;
                            is_automations_paused?: boolean;
                            is_chat_open?: boolean;
                            is_followed_by_account?: boolean | null;
                            is_following_account?: boolean | null;
                            is_opted_out?: boolean;
                            /** Format: date-time */
                            last_broadcast_at?: string | null;
                            /** Format: date-time */
                            last_comment_at?: string | null;
                            /** Format: date-time */
                            last_direct_message_received_at?: string | null;
                            /** Format: date-time */
                            last_message_received_at?: string;
                            /** Format: date-time */
                            last_message_sent_at?: string | null;
                            /** Format: date-time */
                            last_opening_message_at?: string | null;
                            /** Format: date-time */
                            last_story_activity_at?: string | null;
                            note?: string | null;
                            open_run_count?: number;
                            /** Format: date-time */
                            opted_out_at?: string | null;
                            phone?: string | null;
                            /** Format: date-time */
                            phone_collected_at?: string | null;
                            profile_picture_url?: string | null;
                            properties?: {
                                [key: string]: string | number | boolean;
                            };
                            tags?: string[];
                            /** Format: date-time */
                            updated_at?: string;
                            username?: string | null;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    deleteAppContactsBycontact_id: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                contact_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    patchAppContactsBycontact_id: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                contact_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    add_tags?: string[];
                    /** Format: date-time */
                    expected_updated_at?: string;
                    is_automations_paused?: boolean;
                    note?: string | null;
                    properties?: {
                        [key: string]: unknown;
                    };
                    remove_tags?: string[];
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** Format: date-time */
                            automations_paused_at?: string | null;
                            automations_paused_by_user_id?: string | null;
                            came_in_ref?: string | null;
                            came_in_via?: string | null;
                            /** @enum {string} */
                            channel?: "instagram";
                            channel_account_id?: string;
                            comment_count?: number;
                            counts?: {
                                automations_triggered: number;
                                comments: number;
                                link_clicks: number;
                                messages_sent: number;
                            };
                            /** Format: date-time */
                            created_at?: string;
                            current_automation?: {
                                id?: string;
                                name?: string;
                            } | null;
                            /** Format: email */
                            email?: string | null;
                            /** Format: date-time */
                            email_collected_at?: string | null;
                            first_automation?: {
                                id?: string;
                                name?: string;
                            } | null;
                            first_automation_id?: string | null;
                            /** Format: date-time */
                            first_message_at?: string | null;
                            /** Format: date-time */
                            first_seen_at?: string;
                            /** Format: date-time */
                            follow_checked_at?: string | null;
                            followers_count?: number | null;
                            full_name?: string | null;
                            id?: string;
                            instagram_conversation?: {
                                id?: string;
                                /** Format: date-time */
                                last_message_at?: string | null;
                                /** @enum {string} */
                                state?: "open" | "waiting_on_us" | "waiting_on_contact" | "closed";
                                /** @enum {string|null} */
                                taken_by?: "team_member" | "instagram_app" | null;
                                unread_count?: number;
                            } | null;
                            instagram_user_id?: string;
                            is_automations_paused?: boolean;
                            is_chat_open?: boolean;
                            is_followed_by_account?: boolean | null;
                            is_following_account?: boolean | null;
                            is_opted_out?: boolean;
                            /** Format: date-time */
                            last_broadcast_at?: string | null;
                            /** Format: date-time */
                            last_comment_at?: string | null;
                            /** Format: date-time */
                            last_direct_message_received_at?: string | null;
                            /** Format: date-time */
                            last_message_received_at?: string;
                            /** Format: date-time */
                            last_message_sent_at?: string | null;
                            /** Format: date-time */
                            last_opening_message_at?: string | null;
                            /** Format: date-time */
                            last_story_activity_at?: string | null;
                            note?: string | null;
                            open_run_count?: number;
                            /** Format: date-time */
                            opted_out_at?: string | null;
                            phone?: string | null;
                            /** Format: date-time */
                            phone_collected_at?: string | null;
                            profile_picture_url?: string | null;
                            properties?: {
                                [key: string]: string | number | boolean;
                            };
                            tags?: string[];
                            /** Format: date-time */
                            updated_at?: string;
                            username?: string | null;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAppContactsBycontact_idActivity: {
        parameters: {
            query?: {
                after?: string;
                limit?: number;
            };
            header?: never;
            path: {
                contact_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            automation?: {
                                id?: string;
                                name?: string;
                            } | null;
                            automation_run_id?: string | null;
                            broadcast_id?: string | null;
                            channel?: string | null;
                            event_type?: string;
                            id?: string | null;
                            message_number?: number | null;
                            message_type?: string;
                            /** Format: date-time */
                            occurred_at?: string;
                            reason?: string | null;
                            /** @enum {string} */
                            source?: "message" | "run_event";
                            status?: string | null;
                        }[];
                        meta?: {
                            pagination: {
                                estimated_total?: number;
                                has_more?: boolean;
                                next?: string | null;
                                per_page?: number;
                            };
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAppContactsBycontact_idAutomationOutcomes: {
        parameters: {
            query?: {
                automation_id?: string;
            };
            header?: never;
            path: {
                contact_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            entries?: {
                                /** Format: date-time */
                                at?: string;
                                automation?: {
                                    id?: string;
                                    name?: string;
                                } | null;
                                message_type?: string | null;
                                meta_error?: {
                                    code?: number | null;
                                    subcode?: number | null;
                                } | null;
                                /** @enum {string} */
                                outcome?: "triggered" | "ignored" | "sent" | "unknown" | "skipped" | "failed" | "expired" | "replied";
                                reason?: string | null;
                                retry?: {
                                    is_possible?: boolean;
                                    why_not?: string | null;
                                } | null;
                                run_id?: string | null;
                                /** @enum {string} */
                                source?: "run" | "message" | "event" | "comment_log";
                            }[];
                            is_truncated?: boolean;
                            windows?: {
                                /** Format: date-time */
                                comment_logs_from?: string;
                                /** Format: date-time */
                                events_from?: string;
                                /** Format: date-time */
                                messages_from?: string;
                                /** Format: date-time */
                                runs_from?: string;
                            };
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAppContactsBycontact_idFailedMessagesRetry: {
        parameters: {
            query?: never;
            header: {
                "X-Idempotency-Key": string;
            };
            path: {
                contact_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": Record<string, never> | null;
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            expected_retry_count?: number;
                            is_queued?: boolean;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAppContactsBycontact_idFailedMessagesSummary: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                contact_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            failed_count?: number;
                            horizon_days?: number;
                            not_retryable?: {
                                already_retried?: number;
                                broadcast?: number;
                                chat_closed?: number;
                                final_for_person?: number;
                                text_refused?: number;
                                too_old?: number;
                            };
                            retryable_count?: number;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAppContactsBycontact_idTrace: {
        parameters: {
            query?: {
                automation_id?: string;
            };
            header?: never;
            path: {
                contact_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            contact_id?: string;
                            entries?: {
                                /** Format: date-time */
                                at?: string;
                                automation?: {
                                    id?: string;
                                    name?: string;
                                } | null;
                                fix?: string | null;
                                instagram_comment_id?: string;
                                /** @enum {string} */
                                kind?: "comment" | "message";
                                media_id?: string;
                                message_type?: string;
                                meta_error?: {
                                    code?: number | null;
                                    subcode?: number | null;
                                } | null;
                                /** @enum {string} */
                                outcome?: "passed" | "stopped" | "not_reached" | "unknown";
                                reason?: string | null;
                                run_id?: string | null;
                                /** @enum {string} */
                                state?: "passed" | "stopped" | "not_reached" | "unknown";
                                steps?: {
                                    /** Format: date-time */
                                    at?: string | null;
                                    fix?: string | null;
                                    meta_error?: {
                                        code?: number | null;
                                        subcode?: number | null;
                                    } | null;
                                    reason?: string | null;
                                    /** @enum {string} */
                                    state?: "passed" | "stopped" | "not_reached" | "unknown";
                                    /** @enum {string} */
                                    step?: "received" | "matched" | "allowed" | "started" | "public_reply" | "opening_dm" | "replied";
                                }[];
                            }[];
                            is_truncated?: boolean;
                            /** @enum {string} */
                            subject?: "contact";
                            window?: {
                                /** Format: date-time */
                                kept_from?: string;
                            };
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAppContactsBulkActions: {
        parameters: {
            query?: never;
            header: {
                "X-Idempotency-Key": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /** @enum {string} */
                    action: "add_tag" | "remove_tag" | "pause_automations" | "resume_automations";
                    channel_account_id: string;
                    contact_ids?: string[];
                    filter?: {
                        /** @enum {string} */
                        assignee?: "me" | "none";
                        automation_id?: string;
                        came_in_via?: string;
                        conditions?: string;
                        first_automation_id?: string;
                        /** Format: date-time */
                        first_seen_from?: string;
                        /** Format: date-time */
                        first_seen_to?: string;
                        followers_max?: number;
                        followers_min?: number;
                        /** @enum {string} */
                        has_email?: "true" | "false";
                        /** @enum {string} */
                        has_phone?: "true" | "false";
                        /** @enum {string} */
                        in_any_automation?: "true" | "false";
                        /** @enum {string} */
                        is_automations_paused?: "true" | "false";
                        /** @enum {string} */
                        is_followed_by_account?: "true" | "false";
                        /** @enum {string} */
                        is_following_account?: "true" | "false";
                        /** @enum {string} */
                        is_in_automation?: "true" | "false";
                        /** @enum {string} */
                        is_opted_out?: "true" | "false";
                        /** @enum {string} */
                        is_unread?: "true" | "false";
                        /** @enum {string} */
                        is_window_open?: "true" | "false";
                        q?: string;
                        tags?: string;
                        /** @enum {string} */
                        tags_match?: "any" | "all" | "none";
                        username?: string;
                    };
                    tag?: string;
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** @enum {string} */
                            action?: "add_tag" | "remove_tag" | "pause_automations" | "resume_automations" | "delete";
                            id?: string;
                            is_queued?: boolean;
                            matched_count?: number;
                            /** Format: date-time */
                            restore_until?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAppContactsBulkDeletions: {
        parameters: {
            query?: never;
            header: {
                "X-Idempotency-Key": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    channel_account_id: string;
                    contact_ids?: string[];
                    filter?: {
                        /** @enum {string} */
                        assignee?: "me" | "none";
                        automation_id?: string;
                        came_in_via?: string;
                        conditions?: string;
                        first_automation_id?: string;
                        /** Format: date-time */
                        first_seen_from?: string;
                        /** Format: date-time */
                        first_seen_to?: string;
                        followers_max?: number;
                        followers_min?: number;
                        /** @enum {string} */
                        has_email?: "true" | "false";
                        /** @enum {string} */
                        has_phone?: "true" | "false";
                        /** @enum {string} */
                        in_any_automation?: "true" | "false";
                        /** @enum {string} */
                        is_automations_paused?: "true" | "false";
                        /** @enum {string} */
                        is_followed_by_account?: "true" | "false";
                        /** @enum {string} */
                        is_following_account?: "true" | "false";
                        /** @enum {string} */
                        is_in_automation?: "true" | "false";
                        /** @enum {string} */
                        is_opted_out?: "true" | "false";
                        /** @enum {string} */
                        is_unread?: "true" | "false";
                        /** @enum {string} */
                        is_window_open?: "true" | "false";
                        q?: string;
                        tags?: string;
                        /** @enum {string} */
                        tags_match?: "any" | "all" | "none";
                        username?: string;
                    };
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** @enum {string} */
                            action?: "add_tag" | "remove_tag" | "pause_automations" | "resume_automations" | "delete";
                            id?: string;
                            is_queued?: boolean;
                            matched_count?: number;
                            /** Format: date-time */
                            restore_until?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAppContactsBulkDeletionsBycontact_bulk_deletion_idRestore: {
        parameters: {
            query?: never;
            header: {
                "X-Idempotency-Key": string;
            };
            path: {
                contact_bulk_deletion_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": Record<string, never> | null;
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** Format: date-time */
                            cancelled_at?: string;
                            id?: string;
                            matched_count?: number;
                            /** @enum {string} */
                            status?: "cancelled";
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAppHealthProblems: {
        parameters: {
            query?: {
                after?: string;
                automation_id?: string;
                channel_account_id?: string;
                kind?: string;
                limit?: number;
                state?: "open" | "resolved" | "all";
                subject?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            automation?: {
                                id?: string;
                                name?: string;
                            } | null;
                            channel_account_id?: string | null;
                            channel_connection_id?: string | null;
                            detail?: {
                                [key: string]: unknown;
                            };
                            id?: string;
                            is_open?: boolean;
                            kind?: string;
                            /** Format: date-time */
                            last_seen_at?: string;
                            /** Format: date-time */
                            notified_at?: string | null;
                            /** Format: date-time */
                            opened_at?: string;
                            /** Format: date-time */
                            resolved_at?: string | null;
                            /** @enum {string} */
                            subject?: "automation" | "instagram_account" | "channel_connection";
                        }[];
                        meta?: {
                            pagination: {
                                estimated_total?: number;
                                has_more?: boolean;
                                next?: string | null;
                                per_page?: number;
                            };
                            request_id: string;
                            totals?: {
                                degraded?: number;
                                healthy?: number;
                                stopped?: number;
                            };
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAppOnboardingChecklist: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            account_connected?: boolean;
                            first_automation_live?: boolean;
                            first_broadcast_sent?: boolean;
                            first_inbox_reply?: boolean;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAppSavedReplies: {
        parameters: {
            query?: {
                after?: string;
                limit?: number;
                order?: "asc" | "desc";
                q?: string;
                sort?: "title" | "use_count";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** Format: date-time */
                            created_at?: string;
                            id?: string;
                            /** Format: date-time */
                            last_used_at?: string | null;
                            text?: string;
                            title?: string;
                            /** Format: date-time */
                            updated_at?: string;
                            use_count?: number;
                        }[];
                        meta?: {
                            pagination: {
                                estimated_total?: number;
                                has_more?: boolean;
                                next?: string | null;
                                per_page?: number;
                            };
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAppSavedReplies: {
        parameters: {
            query?: never;
            header: {
                "X-Idempotency-Key": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    text: string;
                    title: string;
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** Format: date-time */
                            created_at?: string;
                            id?: string;
                            /** Format: date-time */
                            last_used_at?: string | null;
                            text?: string;
                            title?: string;
                            /** Format: date-time */
                            updated_at?: string;
                            use_count?: number;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAppSavedRepliesBysaved_reply_id: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                saved_reply_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** Format: date-time */
                            created_at?: string;
                            id?: string;
                            /** Format: date-time */
                            last_used_at?: string | null;
                            text?: string;
                            title?: string;
                            /** Format: date-time */
                            updated_at?: string;
                            use_count?: number;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    deleteAppSavedRepliesBysaved_reply_id: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                saved_reply_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    patchAppSavedRepliesBysaved_reply_id: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                saved_reply_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /** Format: date-time */
                    expected_updated_at?: string;
                    text?: string;
                    title?: string;
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** Format: date-time */
                            created_at?: string;
                            id?: string;
                            /** Format: date-time */
                            last_used_at?: string | null;
                            text?: string;
                            title?: string;
                            /** Format: date-time */
                            updated_at?: string;
                            use_count?: number;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAppSegments: {
        parameters: {
            query: {
                after?: string;
                channel_account_id: string;
                limit?: number;
                order?: "asc" | "desc";
                q?: string;
                sort?: "name" | "created_at";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            channel_account_id?: string;
                            condition_count?: number;
                            conditions?: {
                                items?: Record<string, never>[];
                                /** @enum {string} */
                                op?: "and" | "or";
                            };
                            /** Format: date-time */
                            created_at?: string;
                            created_by_user_id?: string | null;
                            id?: string;
                            name?: string;
                            /** Format: date-time */
                            updated_at?: string;
                        }[];
                        meta?: {
                            pagination: {
                                estimated_total?: number;
                                has_more?: boolean;
                                next?: string | null;
                                per_page?: number;
                            };
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAppSegments: {
        parameters: {
            query?: never;
            header: {
                "X-Idempotency-Key": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    channel_account_id: string;
                    conditions: {
                        items: (({
                            /** @enum {string} */
                            field: "tags";
                            /** @enum {string} */
                            match: "any" | "all" | "none";
                            values: string[];
                        } | {
                            automation_id?: string;
                            days?: number;
                            /** @enum {string} */
                            field: "automation";
                            message_number?: number;
                            /** @enum {string} */
                            state: "started" | "finished" | "in_progress" | "never" | "tapped_hello" | "got_message" | "ran" | "gave_details";
                        } | {
                            /** @enum {string} */
                            field: "came_in";
                            value?: string;
                            /** @enum {string} */
                            via: "first_automation" | "ref" | "starter_question" | "ad" | "story_mention" | "first_message";
                        } | {
                            at_least?: number;
                            days?: number;
                            /** @enum {string} */
                            field: "commented";
                            keyword?: string;
                            post: "any" | string;
                        } | {
                            /** @enum {string} */
                            field: "active";
                            first_seen_within_days?: number;
                            last_direct_message_within_days?: number;
                            last_message_within_days?: number;
                            last_message_within_hours?: number;
                        } | {
                            /** @enum {string} */
                            field: "details";
                            /** @enum {string} */
                            has: "email" | "phone" | "neither" | "follows_account";
                        } | {
                            days: number;
                            /** @enum {string} */
                            field: "story_activity";
                        } | {
                            days: number;
                            /** @enum {string} */
                            field: "no_broadcast";
                        } | {
                            /** @enum {string} */
                            field: "has_email";
                            value: boolean;
                        } | {
                            /** @enum {string} */
                            field: "has_phone";
                            value: boolean;
                        } | {
                            /** @enum {string} */
                            field: "follows_account";
                            value: boolean;
                        } | {
                            /** @enum {string} */
                            field: "opted_out";
                            value: boolean;
                        } | {
                            /** @enum {string} */
                            field: "automations_paused";
                            value: boolean;
                        } | {
                            /** @enum {string} */
                            field: "first_seen";
                            /** Format: date-time */
                            from?: string;
                            /** Format: date-time */
                            to?: string;
                        } | {
                            /** @enum {string} */
                            field: "came_in_via";
                            values: string[];
                        } | {
                            /** @enum {string} */
                            field: "in_automation";
                            value: boolean;
                        } | {
                            /** @enum {string} */
                            field: "has_unread";
                            value: boolean;
                        } | {
                            /** @enum {string} */
                            field: "window_open";
                            value: boolean;
                        } | {
                            /** @enum {string} */
                            field: "followers";
                            max?: number;
                            min?: number;
                        } | {
                            /** @enum {string} */
                            field: "followed_by_account";
                            value: boolean;
                        } | {
                            days?: number;
                            /** @enum {string} */
                            field: "property";
                            from?: string;
                            max?: number;
                            min?: number;
                            /** @enum {string} */
                            operator: "is" | "is_not" | "contains" | "is_set" | "is_not_set" | "equals" | "not_equals" | "greater_than" | "at_least" | "less_than" | "at_most" | "between" | "on" | "before" | "after" | "within_last_days" | "is_any_of" | "is_none_of";
                            property_id: string;
                            to?: string;
                            value?: string | number | boolean;
                            values?: string[];
                        } | {
                            automation_id?: string;
                            broadcast_id?: string;
                            /** @enum {string} */
                            field: "clicked_link";
                            /** @enum {string} */
                            state: "clicked" | "not_clicked";
                            within_days?: number;
                        } | {
                            /** @enum {string} */
                            field: "username";
                            /** @enum {string} */
                            match: "contains" | "is";
                            value: string;
                        }) | {
                            items: ({
                                /** @enum {string} */
                                field: "tags";
                                /** @enum {string} */
                                match: "any" | "all" | "none";
                                values: string[];
                            } | {
                                automation_id?: string;
                                days?: number;
                                /** @enum {string} */
                                field: "automation";
                                message_number?: number;
                                /** @enum {string} */
                                state: "started" | "finished" | "in_progress" | "never" | "tapped_hello" | "got_message" | "ran" | "gave_details";
                            } | {
                                /** @enum {string} */
                                field: "came_in";
                                value?: string;
                                /** @enum {string} */
                                via: "first_automation" | "ref" | "starter_question" | "ad" | "story_mention" | "first_message";
                            } | {
                                at_least?: number;
                                days?: number;
                                /** @enum {string} */
                                field: "commented";
                                keyword?: string;
                                post: "any" | string;
                            } | {
                                /** @enum {string} */
                                field: "active";
                                first_seen_within_days?: number;
                                last_direct_message_within_days?: number;
                                last_message_within_days?: number;
                                last_message_within_hours?: number;
                            } | {
                                /** @enum {string} */
                                field: "details";
                                /** @enum {string} */
                                has: "email" | "phone" | "neither" | "follows_account";
                            } | {
                                days: number;
                                /** @enum {string} */
                                field: "story_activity";
                            } | {
                                days: number;
                                /** @enum {string} */
                                field: "no_broadcast";
                            } | {
                                /** @enum {string} */
                                field: "has_email";
                                value: boolean;
                            } | {
                                /** @enum {string} */
                                field: "has_phone";
                                value: boolean;
                            } | {
                                /** @enum {string} */
                                field: "follows_account";
                                value: boolean;
                            } | {
                                /** @enum {string} */
                                field: "opted_out";
                                value: boolean;
                            } | {
                                /** @enum {string} */
                                field: "automations_paused";
                                value: boolean;
                            } | {
                                /** @enum {string} */
                                field: "first_seen";
                                /** Format: date-time */
                                from?: string;
                                /** Format: date-time */
                                to?: string;
                            } | {
                                /** @enum {string} */
                                field: "came_in_via";
                                values: string[];
                            } | {
                                /** @enum {string} */
                                field: "in_automation";
                                value: boolean;
                            } | {
                                /** @enum {string} */
                                field: "has_unread";
                                value: boolean;
                            } | {
                                /** @enum {string} */
                                field: "window_open";
                                value: boolean;
                            } | {
                                /** @enum {string} */
                                field: "followers";
                                max?: number;
                                min?: number;
                            } | {
                                /** @enum {string} */
                                field: "followed_by_account";
                                value: boolean;
                            } | {
                                days?: number;
                                /** @enum {string} */
                                field: "property";
                                from?: string;
                                max?: number;
                                min?: number;
                                /** @enum {string} */
                                operator: "is" | "is_not" | "contains" | "is_set" | "is_not_set" | "equals" | "not_equals" | "greater_than" | "at_least" | "less_than" | "at_most" | "between" | "on" | "before" | "after" | "within_last_days" | "is_any_of" | "is_none_of";
                                property_id: string;
                                to?: string;
                                value?: string | number | boolean;
                                values?: string[];
                            } | {
                                automation_id?: string;
                                broadcast_id?: string;
                                /** @enum {string} */
                                field: "clicked_link";
                                /** @enum {string} */
                                state: "clicked" | "not_clicked";
                                within_days?: number;
                            } | {
                                /** @enum {string} */
                                field: "username";
                                /** @enum {string} */
                                match: "contains" | "is";
                                value: string;
                            })[];
                            /** @enum {string} */
                            op: "and" | "or";
                        })[];
                        /** @enum {string} */
                        op: "and" | "or";
                    };
                    name: string;
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            channel_account_id?: string;
                            condition_count?: number;
                            conditions?: {
                                items?: Record<string, never>[];
                                /** @enum {string} */
                                op?: "and" | "or";
                            };
                            /** Format: date-time */
                            created_at?: string;
                            created_by_user_id?: string | null;
                            id?: string;
                            name?: string;
                            /** Format: date-time */
                            updated_at?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAppSegmentsBysegment_id: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                segment_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            channel_account_id?: string;
                            condition_count?: number;
                            conditions?: {
                                items?: Record<string, never>[];
                                /** @enum {string} */
                                op?: "and" | "or";
                            };
                            /** Format: date-time */
                            created_at?: string;
                            created_by_user_id?: string | null;
                            id?: string;
                            name?: string;
                            /** Format: date-time */
                            updated_at?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    deleteAppSegmentsBysegment_id: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                segment_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    patchAppSegmentsBysegment_id: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                segment_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    conditions?: {
                        items: (({
                            /** @enum {string} */
                            field: "tags";
                            /** @enum {string} */
                            match: "any" | "all" | "none";
                            values: string[];
                        } | {
                            automation_id?: string;
                            days?: number;
                            /** @enum {string} */
                            field: "automation";
                            message_number?: number;
                            /** @enum {string} */
                            state: "started" | "finished" | "in_progress" | "never" | "tapped_hello" | "got_message" | "ran" | "gave_details";
                        } | {
                            /** @enum {string} */
                            field: "came_in";
                            value?: string;
                            /** @enum {string} */
                            via: "first_automation" | "ref" | "starter_question" | "ad" | "story_mention" | "first_message";
                        } | {
                            at_least?: number;
                            days?: number;
                            /** @enum {string} */
                            field: "commented";
                            keyword?: string;
                            post: "any" | string;
                        } | {
                            /** @enum {string} */
                            field: "active";
                            first_seen_within_days?: number;
                            last_direct_message_within_days?: number;
                            last_message_within_days?: number;
                            last_message_within_hours?: number;
                        } | {
                            /** @enum {string} */
                            field: "details";
                            /** @enum {string} */
                            has: "email" | "phone" | "neither" | "follows_account";
                        } | {
                            days: number;
                            /** @enum {string} */
                            field: "story_activity";
                        } | {
                            days: number;
                            /** @enum {string} */
                            field: "no_broadcast";
                        } | {
                            /** @enum {string} */
                            field: "has_email";
                            value: boolean;
                        } | {
                            /** @enum {string} */
                            field: "has_phone";
                            value: boolean;
                        } | {
                            /** @enum {string} */
                            field: "follows_account";
                            value: boolean;
                        } | {
                            /** @enum {string} */
                            field: "opted_out";
                            value: boolean;
                        } | {
                            /** @enum {string} */
                            field: "automations_paused";
                            value: boolean;
                        } | {
                            /** @enum {string} */
                            field: "first_seen";
                            /** Format: date-time */
                            from?: string;
                            /** Format: date-time */
                            to?: string;
                        } | {
                            /** @enum {string} */
                            field: "came_in_via";
                            values: string[];
                        } | {
                            /** @enum {string} */
                            field: "in_automation";
                            value: boolean;
                        } | {
                            /** @enum {string} */
                            field: "has_unread";
                            value: boolean;
                        } | {
                            /** @enum {string} */
                            field: "window_open";
                            value: boolean;
                        } | {
                            /** @enum {string} */
                            field: "followers";
                            max?: number;
                            min?: number;
                        } | {
                            /** @enum {string} */
                            field: "followed_by_account";
                            value: boolean;
                        } | {
                            days?: number;
                            /** @enum {string} */
                            field: "property";
                            from?: string;
                            max?: number;
                            min?: number;
                            /** @enum {string} */
                            operator: "is" | "is_not" | "contains" | "is_set" | "is_not_set" | "equals" | "not_equals" | "greater_than" | "at_least" | "less_than" | "at_most" | "between" | "on" | "before" | "after" | "within_last_days" | "is_any_of" | "is_none_of";
                            property_id: string;
                            to?: string;
                            value?: string | number | boolean;
                            values?: string[];
                        } | {
                            automation_id?: string;
                            broadcast_id?: string;
                            /** @enum {string} */
                            field: "clicked_link";
                            /** @enum {string} */
                            state: "clicked" | "not_clicked";
                            within_days?: number;
                        } | {
                            /** @enum {string} */
                            field: "username";
                            /** @enum {string} */
                            match: "contains" | "is";
                            value: string;
                        }) | {
                            items: ({
                                /** @enum {string} */
                                field: "tags";
                                /** @enum {string} */
                                match: "any" | "all" | "none";
                                values: string[];
                            } | {
                                automation_id?: string;
                                days?: number;
                                /** @enum {string} */
                                field: "automation";
                                message_number?: number;
                                /** @enum {string} */
                                state: "started" | "finished" | "in_progress" | "never" | "tapped_hello" | "got_message" | "ran" | "gave_details";
                            } | {
                                /** @enum {string} */
                                field: "came_in";
                                value?: string;
                                /** @enum {string} */
                                via: "first_automation" | "ref" | "starter_question" | "ad" | "story_mention" | "first_message";
                            } | {
                                at_least?: number;
                                days?: number;
                                /** @enum {string} */
                                field: "commented";
                                keyword?: string;
                                post: "any" | string;
                            } | {
                                /** @enum {string} */
                                field: "active";
                                first_seen_within_days?: number;
                                last_direct_message_within_days?: number;
                                last_message_within_days?: number;
                                last_message_within_hours?: number;
                            } | {
                                /** @enum {string} */
                                field: "details";
                                /** @enum {string} */
                                has: "email" | "phone" | "neither" | "follows_account";
                            } | {
                                days: number;
                                /** @enum {string} */
                                field: "story_activity";
                            } | {
                                days: number;
                                /** @enum {string} */
                                field: "no_broadcast";
                            } | {
                                /** @enum {string} */
                                field: "has_email";
                                value: boolean;
                            } | {
                                /** @enum {string} */
                                field: "has_phone";
                                value: boolean;
                            } | {
                                /** @enum {string} */
                                field: "follows_account";
                                value: boolean;
                            } | {
                                /** @enum {string} */
                                field: "opted_out";
                                value: boolean;
                            } | {
                                /** @enum {string} */
                                field: "automations_paused";
                                value: boolean;
                            } | {
                                /** @enum {string} */
                                field: "first_seen";
                                /** Format: date-time */
                                from?: string;
                                /** Format: date-time */
                                to?: string;
                            } | {
                                /** @enum {string} */
                                field: "came_in_via";
                                values: string[];
                            } | {
                                /** @enum {string} */
                                field: "in_automation";
                                value: boolean;
                            } | {
                                /** @enum {string} */
                                field: "has_unread";
                                value: boolean;
                            } | {
                                /** @enum {string} */
                                field: "window_open";
                                value: boolean;
                            } | {
                                /** @enum {string} */
                                field: "followers";
                                max?: number;
                                min?: number;
                            } | {
                                /** @enum {string} */
                                field: "followed_by_account";
                                value: boolean;
                            } | {
                                days?: number;
                                /** @enum {string} */
                                field: "property";
                                from?: string;
                                max?: number;
                                min?: number;
                                /** @enum {string} */
                                operator: "is" | "is_not" | "contains" | "is_set" | "is_not_set" | "equals" | "not_equals" | "greater_than" | "at_least" | "less_than" | "at_most" | "between" | "on" | "before" | "after" | "within_last_days" | "is_any_of" | "is_none_of";
                                property_id: string;
                                to?: string;
                                value?: string | number | boolean;
                                values?: string[];
                            } | {
                                automation_id?: string;
                                broadcast_id?: string;
                                /** @enum {string} */
                                field: "clicked_link";
                                /** @enum {string} */
                                state: "clicked" | "not_clicked";
                                within_days?: number;
                            } | {
                                /** @enum {string} */
                                field: "username";
                                /** @enum {string} */
                                match: "contains" | "is";
                                value: string;
                            })[];
                            /** @enum {string} */
                            op: "and" | "or";
                        })[];
                        /** @enum {string} */
                        op: "and" | "or";
                    };
                    /** Format: date-time */
                    expected_updated_at?: string;
                    name?: string;
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            channel_account_id?: string;
                            condition_count?: number;
                            conditions?: {
                                items?: Record<string, never>[];
                                /** @enum {string} */
                                op?: "and" | "or";
                            };
                            /** Format: date-time */
                            created_at?: string;
                            created_by_user_id?: string | null;
                            id?: string;
                            name?: string;
                            /** Format: date-time */
                            updated_at?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAppSegmentsAudienceCount: {
        parameters: {
            query?: never;
            header: {
                "X-Idempotency-Key": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    channel_account_id: string;
                    conditions?: {
                        items: (({
                            /** @enum {string} */
                            field: "tags";
                            /** @enum {string} */
                            match: "any" | "all" | "none";
                            values: string[];
                        } | {
                            automation_id?: string;
                            days?: number;
                            /** @enum {string} */
                            field: "automation";
                            message_number?: number;
                            /** @enum {string} */
                            state: "started" | "finished" | "in_progress" | "never" | "tapped_hello" | "got_message" | "ran" | "gave_details";
                        } | {
                            /** @enum {string} */
                            field: "came_in";
                            value?: string;
                            /** @enum {string} */
                            via: "first_automation" | "ref" | "starter_question" | "ad" | "story_mention" | "first_message";
                        } | {
                            at_least?: number;
                            days?: number;
                            /** @enum {string} */
                            field: "commented";
                            keyword?: string;
                            post: "any" | string;
                        } | {
                            /** @enum {string} */
                            field: "active";
                            first_seen_within_days?: number;
                            last_direct_message_within_days?: number;
                            last_message_within_days?: number;
                            last_message_within_hours?: number;
                        } | {
                            /** @enum {string} */
                            field: "details";
                            /** @enum {string} */
                            has: "email" | "phone" | "neither" | "follows_account";
                        } | {
                            days: number;
                            /** @enum {string} */
                            field: "story_activity";
                        } | {
                            days: number;
                            /** @enum {string} */
                            field: "no_broadcast";
                        } | {
                            /** @enum {string} */
                            field: "has_email";
                            value: boolean;
                        } | {
                            /** @enum {string} */
                            field: "has_phone";
                            value: boolean;
                        } | {
                            /** @enum {string} */
                            field: "follows_account";
                            value: boolean;
                        } | {
                            /** @enum {string} */
                            field: "opted_out";
                            value: boolean;
                        } | {
                            /** @enum {string} */
                            field: "automations_paused";
                            value: boolean;
                        } | {
                            /** @enum {string} */
                            field: "first_seen";
                            /** Format: date-time */
                            from?: string;
                            /** Format: date-time */
                            to?: string;
                        } | {
                            /** @enum {string} */
                            field: "came_in_via";
                            values: string[];
                        } | {
                            /** @enum {string} */
                            field: "in_automation";
                            value: boolean;
                        } | {
                            /** @enum {string} */
                            field: "has_unread";
                            value: boolean;
                        } | {
                            /** @enum {string} */
                            field: "window_open";
                            value: boolean;
                        } | {
                            /** @enum {string} */
                            field: "followers";
                            max?: number;
                            min?: number;
                        } | {
                            /** @enum {string} */
                            field: "followed_by_account";
                            value: boolean;
                        } | {
                            days?: number;
                            /** @enum {string} */
                            field: "property";
                            from?: string;
                            max?: number;
                            min?: number;
                            /** @enum {string} */
                            operator: "is" | "is_not" | "contains" | "is_set" | "is_not_set" | "equals" | "not_equals" | "greater_than" | "at_least" | "less_than" | "at_most" | "between" | "on" | "before" | "after" | "within_last_days" | "is_any_of" | "is_none_of";
                            property_id: string;
                            to?: string;
                            value?: string | number | boolean;
                            values?: string[];
                        } | {
                            automation_id?: string;
                            broadcast_id?: string;
                            /** @enum {string} */
                            field: "clicked_link";
                            /** @enum {string} */
                            state: "clicked" | "not_clicked";
                            within_days?: number;
                        } | {
                            /** @enum {string} */
                            field: "username";
                            /** @enum {string} */
                            match: "contains" | "is";
                            value: string;
                        }) | {
                            items: ({
                                /** @enum {string} */
                                field: "tags";
                                /** @enum {string} */
                                match: "any" | "all" | "none";
                                values: string[];
                            } | {
                                automation_id?: string;
                                days?: number;
                                /** @enum {string} */
                                field: "automation";
                                message_number?: number;
                                /** @enum {string} */
                                state: "started" | "finished" | "in_progress" | "never" | "tapped_hello" | "got_message" | "ran" | "gave_details";
                            } | {
                                /** @enum {string} */
                                field: "came_in";
                                value?: string;
                                /** @enum {string} */
                                via: "first_automation" | "ref" | "starter_question" | "ad" | "story_mention" | "first_message";
                            } | {
                                at_least?: number;
                                days?: number;
                                /** @enum {string} */
                                field: "commented";
                                keyword?: string;
                                post: "any" | string;
                            } | {
                                /** @enum {string} */
                                field: "active";
                                first_seen_within_days?: number;
                                last_direct_message_within_days?: number;
                                last_message_within_days?: number;
                                last_message_within_hours?: number;
                            } | {
                                /** @enum {string} */
                                field: "details";
                                /** @enum {string} */
                                has: "email" | "phone" | "neither" | "follows_account";
                            } | {
                                days: number;
                                /** @enum {string} */
                                field: "story_activity";
                            } | {
                                days: number;
                                /** @enum {string} */
                                field: "no_broadcast";
                            } | {
                                /** @enum {string} */
                                field: "has_email";
                                value: boolean;
                            } | {
                                /** @enum {string} */
                                field: "has_phone";
                                value: boolean;
                            } | {
                                /** @enum {string} */
                                field: "follows_account";
                                value: boolean;
                            } | {
                                /** @enum {string} */
                                field: "opted_out";
                                value: boolean;
                            } | {
                                /** @enum {string} */
                                field: "automations_paused";
                                value: boolean;
                            } | {
                                /** @enum {string} */
                                field: "first_seen";
                                /** Format: date-time */
                                from?: string;
                                /** Format: date-time */
                                to?: string;
                            } | {
                                /** @enum {string} */
                                field: "came_in_via";
                                values: string[];
                            } | {
                                /** @enum {string} */
                                field: "in_automation";
                                value: boolean;
                            } | {
                                /** @enum {string} */
                                field: "has_unread";
                                value: boolean;
                            } | {
                                /** @enum {string} */
                                field: "window_open";
                                value: boolean;
                            } | {
                                /** @enum {string} */
                                field: "followers";
                                max?: number;
                                min?: number;
                            } | {
                                /** @enum {string} */
                                field: "followed_by_account";
                                value: boolean;
                            } | {
                                days?: number;
                                /** @enum {string} */
                                field: "property";
                                from?: string;
                                max?: number;
                                min?: number;
                                /** @enum {string} */
                                operator: "is" | "is_not" | "contains" | "is_set" | "is_not_set" | "equals" | "not_equals" | "greater_than" | "at_least" | "less_than" | "at_most" | "between" | "on" | "before" | "after" | "within_last_days" | "is_any_of" | "is_none_of";
                                property_id: string;
                                to?: string;
                                value?: string | number | boolean;
                                values?: string[];
                            } | {
                                automation_id?: string;
                                broadcast_id?: string;
                                /** @enum {string} */
                                field: "clicked_link";
                                /** @enum {string} */
                                state: "clicked" | "not_clicked";
                                within_days?: number;
                            } | {
                                /** @enum {string} */
                                field: "username";
                                /** @enum {string} */
                                match: "contains" | "is";
                                value: string;
                            })[];
                            /** @enum {string} */
                            op: "and" | "or";
                        })[];
                        /** @enum {string} */
                        op: "and" | "or";
                    };
                    segment_id?: string;
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            can_receive_now?: number | null;
                            /** Format: date-time */
                            counted_at?: string | null;
                            is_counting?: boolean;
                            matched?: number | null;
                            skipped_in_automation?: number | null;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAppSocialChannelAccounts: {
        parameters: {
            query?: {
                channel?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** @enum {string} */
                            channel?: "instagram";
                            channel_connection_id?: string;
                            /** Format: date-time */
                            connected_at?: string;
                            /** @enum {string} */
                            connection_status?: "connected" | "error" | "revoked";
                            display_name?: string;
                            has_sending_stop?: boolean;
                            id?: string;
                            instagram?: {
                                followers_count?: number | null;
                                message_access?: {
                                    /** Format: date-time */
                                    checked_at?: string | null;
                                    /** @enum {string} */
                                    status?: "on" | "off" | "unknown";
                                };
                            } | null;
                            is_automation_enabled?: boolean;
                            is_paused?: boolean;
                            is_suspended?: boolean;
                            profile_picture_url?: string | null;
                        }[];
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAppSocialChannelAccountsBychannel_account_id: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                channel_account_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            active_stop?: {
                                lane?: string;
                                reason?: string;
                                /** Format: date-time */
                                stop_until?: string | null;
                            } | null;
                            /** @enum {string} */
                            channel?: "instagram";
                            channel_connection?: {
                                id?: string;
                                provider?: string;
                                status?: string;
                            };
                            /** Format: date-time */
                            connected_at?: string;
                            connected_by_user_id?: string | null;
                            /** @enum {string} */
                            connection_status?: "connected" | "error" | "revoked";
                            /** Format: date-time */
                            disconnected_at?: string | null;
                            display_name?: string;
                            id?: string;
                            instagram?: {
                                /** @enum {string|null} */
                                account_type?: "business" | "creator" | null;
                                followers_count?: number;
                                instagram_user_id?: string;
                                is_messages_webhook_missing?: boolean;
                                is_private?: boolean;
                                is_webhook_subscribed?: boolean;
                                message_access?: {
                                    /** Format: date-time */
                                    checked_at?: string | null;
                                    /** @enum {string} */
                                    status?: "on" | "off" | "unknown";
                                };
                                profile_picture_url?: string | null;
                                /** Format: date-time */
                                profile_synced_at?: string | null;
                                settings?: {
                                    broadcast_hour_limit?: number | null;
                                    effective_limits?: {
                                        broadcast_hour_limit?: number;
                                        fast_hour_limit?: number;
                                        opening_day_limit?: number | null;
                                        opening_hour_limit?: number;
                                        person_hour_limit?: number;
                                    };
                                    extra_delay_seconds_max?: number | null;
                                    extra_delay_seconds_min?: number | null;
                                    extra_stop_words?: string[];
                                    fast_hour_limit?: number | null;
                                    is_automatic_notice_enabled?: boolean;
                                    is_automation_enabled?: boolean;
                                    is_comment_reply_trigger_enabled?: boolean;
                                    is_day_limit_enabled?: boolean;
                                    is_hand_over_enabled?: boolean;
                                    is_mark_seen_after_reply_enabled?: boolean;
                                    is_mark_seen_on_open_enabled?: boolean;
                                    is_once_per_person_per_post_enabled?: boolean;
                                    is_quiet_hours_enabled?: boolean;
                                    opening_day_limit?: number | null;
                                    opening_hour_limit?: number | null;
                                    person_hour_limit?: number | null;
                                    /** Format: date-time */
                                    updated_at?: string;
                                    updated_by_user_id?: string | null;
                                };
                                /** Format: date-time */
                                starter_questions_set_at?: string | null;
                                username?: string | null;
                            } | null;
                            is_automation_enabled?: boolean;
                            is_paused?: boolean;
                            is_suspended?: boolean;
                            /** Format: date-time */
                            new_account_limit_ends_at?: string | null;
                            /** Format: date-time */
                            paused_at?: string | null;
                            /** @enum {string|null} */
                            plan_stop_reason?: "plan_limit" | "plan_ended" | "plan_downgrade" | null;
                            /** Format: date-time */
                            plan_stopped_at?: string | null;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    deleteAppSocialChannelAccountsBychannel_account_id: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                channel_account_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAppSocialChannelAccountsBychannel_account_idCapabilities: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                channel_account_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            blockers?: {
                                /** @enum {string} */
                                blocker?: "connection_error" | "login_expired" | "account_not_shared" | "wrong_permission" | "access_off" | "app_not_approved" | "account_flagged" | "blocked" | "instagram_down" | "too_fast" | "plan_limit" | "plan_ended" | "plan_downgrade" | "messages_webhook_missing" | "paused";
                                /** @enum {string} */
                                fix?: "reconnect" | "reconnect_with_page" | "turn_on_message_access" | "share_account_in_meta" | "upgrade" | "resume" | "none";
                                /** Format: date-time */
                                since?: string | null;
                            }[];
                            /** @enum {string} */
                            channel?: "instagram";
                            channel_account_id?: string;
                            features?: {
                                /** @enum {string} */
                                feature?: "email_ask" | "phone_ask" | "reply_like_person" | "multiple_public_reply_lines" | "message_versions" | "broadcasts" | "segments" | "past_comments" | "extra_delay" | "starter_questions" | "mark_seen" | "insights" | "card_images";
                                /** @enum {string|null} */
                                fix?: "reconnect" | "reconnect_with_page" | "turn_on_message_access" | "share_account_in_meta" | "upgrade" | "resume" | "none" | null;
                                is_allowed?: boolean;
                                permission?: string | null;
                                plan_switch?: string | null;
                                /** @enum {string|null} */
                                reason?: "channel_lacks_feature" | "permission_not_granted" | "plan_lacks_feature" | "feature_not_offered" | null;
                            }[];
                            /** @enum {string} */
                            scopes_source?: "account" | "connection";
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAppSocialChannelAccountsBychannel_account_idPause: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                channel_account_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": Record<string, never> | null;
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            active_stop?: {
                                lane?: string;
                                reason?: string;
                                /** Format: date-time */
                                stop_until?: string | null;
                            } | null;
                            /** @enum {string} */
                            channel?: "instagram";
                            channel_connection?: {
                                id?: string;
                                provider?: string;
                                status?: string;
                            };
                            /** Format: date-time */
                            connected_at?: string;
                            connected_by_user_id?: string | null;
                            /** @enum {string} */
                            connection_status?: "connected" | "error" | "revoked";
                            /** Format: date-time */
                            disconnected_at?: string | null;
                            display_name?: string;
                            id?: string;
                            instagram?: {
                                /** @enum {string|null} */
                                account_type?: "business" | "creator" | null;
                                followers_count?: number;
                                instagram_user_id?: string;
                                is_messages_webhook_missing?: boolean;
                                is_private?: boolean;
                                is_webhook_subscribed?: boolean;
                                message_access?: {
                                    /** Format: date-time */
                                    checked_at?: string | null;
                                    /** @enum {string} */
                                    status?: "on" | "off" | "unknown";
                                };
                                profile_picture_url?: string | null;
                                /** Format: date-time */
                                profile_synced_at?: string | null;
                                settings?: {
                                    broadcast_hour_limit?: number | null;
                                    effective_limits?: {
                                        broadcast_hour_limit?: number;
                                        fast_hour_limit?: number;
                                        opening_day_limit?: number | null;
                                        opening_hour_limit?: number;
                                        person_hour_limit?: number;
                                    };
                                    extra_delay_seconds_max?: number | null;
                                    extra_delay_seconds_min?: number | null;
                                    extra_stop_words?: string[];
                                    fast_hour_limit?: number | null;
                                    is_automatic_notice_enabled?: boolean;
                                    is_automation_enabled?: boolean;
                                    is_comment_reply_trigger_enabled?: boolean;
                                    is_day_limit_enabled?: boolean;
                                    is_hand_over_enabled?: boolean;
                                    is_mark_seen_after_reply_enabled?: boolean;
                                    is_mark_seen_on_open_enabled?: boolean;
                                    is_once_per_person_per_post_enabled?: boolean;
                                    is_quiet_hours_enabled?: boolean;
                                    opening_day_limit?: number | null;
                                    opening_hour_limit?: number | null;
                                    person_hour_limit?: number | null;
                                    /** Format: date-time */
                                    updated_at?: string;
                                    updated_by_user_id?: string | null;
                                };
                                /** Format: date-time */
                                starter_questions_set_at?: string | null;
                                username?: string | null;
                            } | null;
                            is_automation_enabled?: boolean;
                            is_paused?: boolean;
                            is_suspended?: boolean;
                            /** Format: date-time */
                            new_account_limit_ends_at?: string | null;
                            /** Format: date-time */
                            paused_at?: string | null;
                            /** @enum {string|null} */
                            plan_stop_reason?: "plan_limit" | "plan_ended" | "plan_downgrade" | null;
                            /** Format: date-time */
                            plan_stopped_at?: string | null;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAppSocialChannelAccountsBychannel_account_idResume: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                channel_account_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": Record<string, never> | null;
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            active_stop?: {
                                lane?: string;
                                reason?: string;
                                /** Format: date-time */
                                stop_until?: string | null;
                            } | null;
                            /** @enum {string} */
                            channel?: "instagram";
                            channel_connection?: {
                                id?: string;
                                provider?: string;
                                status?: string;
                            };
                            /** Format: date-time */
                            connected_at?: string;
                            connected_by_user_id?: string | null;
                            /** @enum {string} */
                            connection_status?: "connected" | "error" | "revoked";
                            /** Format: date-time */
                            disconnected_at?: string | null;
                            display_name?: string;
                            id?: string;
                            instagram?: {
                                /** @enum {string|null} */
                                account_type?: "business" | "creator" | null;
                                followers_count?: number;
                                instagram_user_id?: string;
                                is_messages_webhook_missing?: boolean;
                                is_private?: boolean;
                                is_webhook_subscribed?: boolean;
                                message_access?: {
                                    /** Format: date-time */
                                    checked_at?: string | null;
                                    /** @enum {string} */
                                    status?: "on" | "off" | "unknown";
                                };
                                profile_picture_url?: string | null;
                                /** Format: date-time */
                                profile_synced_at?: string | null;
                                settings?: {
                                    broadcast_hour_limit?: number | null;
                                    effective_limits?: {
                                        broadcast_hour_limit?: number;
                                        fast_hour_limit?: number;
                                        opening_day_limit?: number | null;
                                        opening_hour_limit?: number;
                                        person_hour_limit?: number;
                                    };
                                    extra_delay_seconds_max?: number | null;
                                    extra_delay_seconds_min?: number | null;
                                    extra_stop_words?: string[];
                                    fast_hour_limit?: number | null;
                                    is_automatic_notice_enabled?: boolean;
                                    is_automation_enabled?: boolean;
                                    is_comment_reply_trigger_enabled?: boolean;
                                    is_day_limit_enabled?: boolean;
                                    is_hand_over_enabled?: boolean;
                                    is_mark_seen_after_reply_enabled?: boolean;
                                    is_mark_seen_on_open_enabled?: boolean;
                                    is_once_per_person_per_post_enabled?: boolean;
                                    is_quiet_hours_enabled?: boolean;
                                    opening_day_limit?: number | null;
                                    opening_hour_limit?: number | null;
                                    person_hour_limit?: number | null;
                                    /** Format: date-time */
                                    updated_at?: string;
                                    updated_by_user_id?: string | null;
                                };
                                /** Format: date-time */
                                starter_questions_set_at?: string | null;
                                username?: string | null;
                            } | null;
                            is_automation_enabled?: boolean;
                            is_paused?: boolean;
                            is_suspended?: boolean;
                            /** Format: date-time */
                            new_account_limit_ends_at?: string | null;
                            /** Format: date-time */
                            paused_at?: string | null;
                            /** @enum {string|null} */
                            plan_stop_reason?: "plan_limit" | "plan_ended" | "plan_downgrade" | null;
                            /** Format: date-time */
                            plan_stopped_at?: string | null;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAppSocialChannelConnections: {
        parameters: {
            query?: {
                include_revoked?: "true" | "false";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            business_name?: string | null;
                            channel_accounts?: {
                                /** @enum {string} */
                                channel?: "instagram";
                                /** @enum {string} */
                                connection_status?: "connected" | "error" | "revoked";
                                display_name?: string;
                                id?: string;
                                profile_picture_url?: string | null;
                            }[];
                            client_business_id?: string;
                            /** Format: date-time */
                            connected_at?: string;
                            connected_by_user_id?: string | null;
                            /** Format: date-time */
                            created_at?: string;
                            /** Format: date-time */
                            disconnected_at?: string | null;
                            has_ads_access?: boolean;
                            has_collaborators_access?: boolean;
                            id?: string;
                            last_check_error?: string | null;
                            /** Format: date-time */
                            last_checked_at?: string | null;
                            /** @enum {string} */
                            login_type?: "unified";
                            /** @enum {string} */
                            provider?: "meta";
                            scopes?: string[];
                            /** @enum {string} */
                            status?: "connected" | "error" | "revoked";
                            /** Format: date-time */
                            status_changed_at?: string;
                            /** Format: date-time */
                            updated_at?: string;
                        }[];
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAppSocialChannelConnectionsBychannel_connection_id: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                channel_connection_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            business_name?: string | null;
                            channel_accounts?: {
                                /** @enum {string} */
                                channel?: "instagram";
                                /** @enum {string} */
                                connection_status?: "connected" | "error" | "revoked";
                                display_name?: string;
                                id?: string;
                                profile_picture_url?: string | null;
                            }[];
                            client_business_id?: string;
                            /** Format: date-time */
                            connected_at?: string;
                            connected_by_user_id?: string | null;
                            /** Format: date-time */
                            created_at?: string;
                            /** Format: date-time */
                            disconnected_at?: string | null;
                            has_ads_access?: boolean;
                            has_collaborators_access?: boolean;
                            id?: string;
                            last_check_error?: string | null;
                            /** Format: date-time */
                            last_checked_at?: string | null;
                            /** @enum {string} */
                            login_type?: "unified";
                            /** @enum {string} */
                            provider?: "meta";
                            scopes?: string[];
                            /** @enum {string} */
                            status?: "connected" | "error" | "revoked";
                            /** Format: date-time */
                            status_changed_at?: string;
                            /** Format: date-time */
                            updated_at?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    deleteAppSocialChannelConnectionsBychannel_connection_id: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                channel_connection_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAppSocialChannelConnectionsBychannel_connection_idAccounts: {
        parameters: {
            query?: never;
            header: {
                "X-Idempotency-Key": string;
            };
            path: {
                channel_connection_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /** @enum {string} */
                    channel: "instagram";
                    provider_account_ids: string[];
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            channel_connection_id?: string;
                            results?: {
                                channel_account?: {
                                    /** @enum {string} */
                                    channel?: "instagram";
                                    /** @enum {string} */
                                    connection_status?: "connected" | "error" | "revoked";
                                    display_name?: string;
                                    id?: string;
                                    profile_picture_url?: string | null;
                                } | null;
                                provider_account_id?: string;
                                /** @enum {string} */
                                result?: "connected" | "already_connected" | "connected_elsewhere" | "not_assigned";
                            }[];
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAppSocialChannelConnectionsBychannel_connection_idAdAccounts: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                channel_connection_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            account_status?: number | null;
                            ad_account_id?: string;
                            automations_count?: number;
                            name?: string | null;
                        }[];
                        meta?: {
                            /** @enum {string} */
                            ad_access?: "granted" | "missing";
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAppSocialChannelConnectionsBychannel_connection_idAds: {
        parameters: {
            query: {
                ad_account_id: string;
                after?: string;
                limit?: number;
            };
            header?: never;
            path: {
                channel_connection_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            ad_account_id?: string;
                            ad_id?: string;
                            channel_account_id?: string | null;
                            created_at?: string | null;
                            instagram_media_id?: string | null;
                            name?: string | null;
                            status?: string | null;
                            thumbnail_url?: string | null;
                        }[];
                        meta?: {
                            /** @enum {string} */
                            ad_access?: "granted" | "missing";
                            pagination: {
                                has_more?: boolean;
                                next?: string | null;
                                per_page?: number;
                            };
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAppSocialChannelConnectionsBychannel_connection_idReconnect: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                channel_connection_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    with_page?: boolean;
                } | null;
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** Format: uri */
                            login_url?: string;
                            /** Format: date-time */
                            state_expires_at?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAppSocialChannelConnectionsBychannel_connection_idSharedAssets: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                channel_connection_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** @enum {string} */
                            channel?: "instagram";
                            channel_account_id?: string | null;
                            profile_picture_url?: string | null;
                            provider_account_id?: string;
                            /** @enum {string} */
                            state?: "free" | "connected_here" | "connected_elsewhere" | "not_shared_any_more";
                            username?: string | null;
                        }[];
                        meta?: {
                            is_complete?: boolean;
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAppSocialChannelConnectionsByproviderCallback: {
        parameters: {
            query?: never;
            header: {
                "X-Idempotency-Key": string;
            };
            path: {
                provider: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    code: string;
                    state: string;
                } | {
                    error: string;
                    error_description?: string;
                    error_reason?: string;
                    state: string;
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            accounts?: {
                                /** @enum {string} */
                                channel?: "instagram";
                                channel_account_id?: string | null;
                                followers_count?: number | null;
                                name?: string | null;
                                profile_picture_url?: string | null;
                                provider_account_id?: string;
                                /** @enum {string} */
                                state?: "connected_here" | "connected_elsewhere" | "free";
                                username?: string | null;
                            }[];
                            channel_connection?: {
                                business_name?: string | null;
                                channel_accounts?: {
                                    /** @enum {string} */
                                    channel?: "instagram";
                                    /** @enum {string} */
                                    connection_status?: "connected" | "error" | "revoked";
                                    display_name?: string;
                                    id?: string;
                                    profile_picture_url?: string | null;
                                }[];
                                client_business_id?: string;
                                /** Format: date-time */
                                connected_at?: string;
                                connected_by_user_id?: string | null;
                                /** Format: date-time */
                                created_at?: string;
                                /** Format: date-time */
                                disconnected_at?: string | null;
                                has_ads_access?: boolean;
                                has_collaborators_access?: boolean;
                                id?: string;
                                last_check_error?: string | null;
                                /** Format: date-time */
                                last_checked_at?: string | null;
                                /** @enum {string} */
                                login_type?: "unified";
                                /** @enum {string} */
                                provider?: "meta";
                                scopes?: string[];
                                /** @enum {string} */
                                status?: "connected" | "error" | "revoked";
                                /** Format: date-time */
                                status_changed_at?: string;
                                /** Format: date-time */
                                updated_at?: string;
                            };
                            is_reconnect?: boolean;
                            marked_not_shared_account_ids?: string[];
                            /** @enum {string} */
                            outcome?: "connected" | "reconnected" | "cancelled" | "no_accounts_shared";
                            reconnected_account_ids?: string[];
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAppSocialChannelConnectionsByproviderConnectOptions: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                provider: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            can_manage?: boolean;
                            is_configured?: boolean;
                            is_page_login_offered?: boolean;
                            /** @enum {string} */
                            provider?: "meta";
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAppSocialChannelConnectionsByproviderDataDeletion: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                provider: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/x-www-form-urlencoded": {
                    signed_request: string;
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        confirmation_code: string;
                        /** Format: uri */
                        url: string;
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAppSocialChannelConnectionsByproviderDeauthorize: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                provider: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/x-www-form-urlencoded": {
                    signed_request: string;
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: Record<string, never> | null;
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAppSocialChannelConnectionsByproviderStart: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                provider: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    with_page?: boolean;
                } | null;
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** Format: uri */
                            login_url?: string;
                            /** Format: date-time */
                            state_expires_at?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAppSocialChannelConnectionsMetaWebhooksInstagram: {
        parameters: {
            query: {
                "hub.challenge": string;
                "hub.mode": string;
                "hub.verify_token": string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAppSocialChannelConnectionsMetaWebhooksInstagram: {
        parameters: {
            query?: never;
            header: {
                "X-Hub-Signature-256": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAppSocialInstagramAccountsBychannel_account_idCollaborativeMedia: {
        parameters: {
            query?: {
                after?: string;
                limit?: number;
            };
            header?: never;
            path: {
                channel_account_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            caption?: string | null;
                            comments_count?: number | null;
                            instagram_media_id?: string;
                            /** @enum {boolean} */
                            is_automatable?: false;
                            /** @enum {string} */
                            kind?: "post" | "reel" | "ad_post";
                            like_count?: number | null;
                            /** @enum {string|null} */
                            media_product_type?: "feed" | "reels" | "story" | "ad" | "live" | null;
                            /** @enum {string|null} */
                            media_type?: "image" | "video" | "carousel_album" | null;
                            media_url?: string | null;
                            /** @enum {string} */
                            not_automatable_reason?: "not_owner";
                            owner_username?: string | null;
                            permalink?: string | null;
                            /** Format: date-time */
                            published_at?: string | null;
                            thumbnail_url?: string | null;
                        }[];
                        meta?: {
                            pagination: {
                                has_more?: boolean;
                                next?: string | null;
                                per_page?: number;
                            };
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAppSocialInstagramAccountsBychannel_account_idComments: {
        parameters: {
            query?: {
                after?: string;
                answered?: "none" | "automation" | "team" | "unconfirmed" | "any";
                limit?: number;
                media_id?: string;
            };
            header?: never;
            path: {
                channel_account_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            automation_reply?: {
                                /** Format: date-time */
                                at?: string | null;
                                /** @enum {string} */
                                status?: "sent";
                                text?: string | null;
                            } | null;
                            channel_account_id?: string;
                            /** Format: date-time */
                            commented_at?: string;
                            commenter?: {
                                contact_id?: string | null;
                                username?: string | null;
                            };
                            id?: string;
                            is_hidden?: boolean;
                            media?: {
                                id?: string;
                                permalink?: string | null;
                                thumbnail_url?: string | null;
                            } | null;
                            parent_id?: string | null;
                            /** Format: date-time */
                            replied_at?: string | null;
                            replied_by_user_id?: string | null;
                            /** @enum {string} */
                            reply_state?: "none" | "automation" | "team" | "unconfirmed";
                            text?: string | null;
                            unconfirmed_reply?: {
                                /** Format: date-time */
                                at?: string;
                                text?: string | null;
                            } | null;
                        }[];
                        meta?: {
                            pagination: {
                                has_more?: boolean;
                                next?: string | null;
                                per_page?: number;
                            };
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    deleteAppSocialInstagramAccountsBychannel_account_idCommentsByinstagram_comment_id: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                channel_account_id: string;
                instagram_comment_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAppSocialInstagramAccountsBychannel_account_idCommentsByinstagram_comment_idAutomationOutcomes: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                channel_account_id: string;
                instagram_comment_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            entries?: {
                                /** Format: date-time */
                                at?: string;
                                automation?: {
                                    id?: string;
                                    name?: string;
                                } | null;
                                message_type?: string | null;
                                meta_error?: {
                                    code?: number | null;
                                    subcode?: number | null;
                                } | null;
                                /** @enum {string} */
                                outcome?: "triggered" | "ignored" | "sent" | "unknown" | "skipped" | "failed" | "expired" | "replied";
                                reason?: string | null;
                                retry?: {
                                    is_possible?: boolean;
                                    why_not?: string | null;
                                } | null;
                                run_id?: string | null;
                                /** @enum {string} */
                                source?: "run" | "message" | "event" | "comment_log";
                            }[];
                            is_truncated?: boolean;
                            windows?: {
                                /** Format: date-time */
                                comment_logs_from?: string;
                                /** Format: date-time */
                                events_from?: string;
                                /** Format: date-time */
                                messages_from?: string;
                                /** Format: date-time */
                                runs_from?: string;
                            };
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAppSocialInstagramAccountsBychannel_account_idCommentsByinstagram_comment_idHide: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                channel_account_id: string;
                instagram_comment_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": Record<string, never> | null;
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            automation_reply?: {
                                /** Format: date-time */
                                at?: string | null;
                                /** @enum {string} */
                                status?: "sent";
                                text?: string | null;
                            } | null;
                            channel_account_id?: string;
                            /** Format: date-time */
                            commented_at?: string;
                            commenter?: {
                                contact_id?: string | null;
                                username?: string | null;
                            };
                            id?: string;
                            is_hidden?: boolean;
                            media?: {
                                id?: string;
                                permalink?: string | null;
                                thumbnail_url?: string | null;
                            } | null;
                            parent_id?: string | null;
                            /** Format: date-time */
                            replied_at?: string | null;
                            replied_by_user_id?: string | null;
                            /** @enum {string} */
                            reply_state?: "none" | "automation" | "team" | "unconfirmed";
                            text?: string | null;
                            unconfirmed_reply?: {
                                /** Format: date-time */
                                at?: string;
                                text?: string | null;
                            } | null;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAppSocialInstagramAccountsBychannel_account_idCommentsByinstagram_comment_idReplies: {
        parameters: {
            query?: never;
            header: {
                "X-Idempotency-Key": string;
            };
            path: {
                channel_account_id: string;
                instagram_comment_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    text: string;
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            automation_reply?: {
                                /** Format: date-time */
                                at?: string | null;
                                /** @enum {string} */
                                status?: "sent";
                                text?: string | null;
                            } | null;
                            channel_account_id?: string;
                            /** Format: date-time */
                            commented_at?: string;
                            commenter?: {
                                contact_id?: string | null;
                                username?: string | null;
                            };
                            id?: string;
                            is_hidden?: boolean;
                            media?: {
                                id?: string;
                                permalink?: string | null;
                                thumbnail_url?: string | null;
                            } | null;
                            parent_id?: string | null;
                            /** Format: date-time */
                            replied_at?: string | null;
                            replied_by_user_id?: string | null;
                            /** @enum {string} */
                            reply_state?: "none" | "automation" | "team" | "unconfirmed";
                            text?: string | null;
                            unconfirmed_reply?: {
                                /** Format: date-time */
                                at?: string;
                                text?: string | null;
                            } | null;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAppSocialInstagramAccountsBychannel_account_idCommentsByinstagram_comment_idTrace: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                channel_account_id: string;
                instagram_comment_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            automation?: {
                                id?: string;
                                name?: string;
                            } | null;
                            comment?: {
                                /** Format: date-time */
                                commented_at?: string;
                                id?: string;
                                media_id?: string;
                                text?: string | null;
                            };
                            is_older_than_kept?: boolean;
                            /** @enum {string} */
                            outcome?: "passed" | "stopped" | "not_reached" | "unknown";
                            run_id?: string | null;
                            steps?: {
                                /** Format: date-time */
                                at?: string | null;
                                fix?: string | null;
                                meta_error?: {
                                    code?: number | null;
                                    subcode?: number | null;
                                } | null;
                                reason?: string | null;
                                /** @enum {string} */
                                state?: "passed" | "stopped" | "not_reached" | "unknown";
                                /** @enum {string} */
                                step?: "received" | "matched" | "allowed" | "started" | "public_reply" | "opening_dm" | "replied";
                            }[];
                            /** @enum {string} */
                            subject?: "comment";
                            window?: {
                                /** Format: date-time */
                                kept_from?: string;
                            };
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAppSocialInstagramAccountsBychannel_account_idCommentsByinstagram_comment_idUnhide: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                channel_account_id: string;
                instagram_comment_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": Record<string, never> | null;
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            automation_reply?: {
                                /** Format: date-time */
                                at?: string | null;
                                /** @enum {string} */
                                status?: "sent";
                                text?: string | null;
                            } | null;
                            channel_account_id?: string;
                            /** Format: date-time */
                            commented_at?: string;
                            commenter?: {
                                contact_id?: string | null;
                                username?: string | null;
                            };
                            id?: string;
                            is_hidden?: boolean;
                            media?: {
                                id?: string;
                                permalink?: string | null;
                                thumbnail_url?: string | null;
                            } | null;
                            parent_id?: string | null;
                            /** Format: date-time */
                            replied_at?: string | null;
                            replied_by_user_id?: string | null;
                            /** @enum {string} */
                            reply_state?: "none" | "automation" | "team" | "unconfirmed";
                            text?: string | null;
                            unconfirmed_reply?: {
                                /** Format: date-time */
                                at?: string;
                                text?: string | null;
                            } | null;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAppSocialInstagramAccountsBychannel_account_idDiagnostics: {
        parameters: {
            query?: {
                instagram_comment_id?: string;
            };
            header?: never;
            path: {
                channel_account_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            account_health?: {
                                channel_account_id?: string;
                                connection?: {
                                    [key: string]: unknown;
                                };
                                conversation_routing?: {
                                    /** @enum {string|null} */
                                    fix?: "check_conversation_routing" | null;
                                    /** @enum {string|null} */
                                    last_handoff_reason?: "purchase_intent" | "payment_received" | "human_requested" | "other" | null;
                                    /** Format: date-time */
                                    owned_elsewhere_since?: string | null;
                                };
                                message_access?: {
                                    /** Format: date-time */
                                    checked_at?: string | null;
                                    state?: string;
                                };
                                meta_state?: {
                                    stop_reason?: string;
                                    /** Format: date-time */
                                    until?: string | null;
                                } | null;
                                meta_usage?: {
                                    /** @enum {string} */
                                    band?: "normal" | "slow" | "wait";
                                    percent?: number;
                                    /** Format: date-time */
                                    wait_until?: string | null;
                                };
                                open_problems?: {
                                    automation?: {
                                        id?: string;
                                        name?: string;
                                    } | null;
                                    channel_account_id?: string | null;
                                    channel_connection_id?: string | null;
                                    detail?: {
                                        [key: string]: unknown;
                                    };
                                    id?: string;
                                    is_open?: boolean;
                                    kind?: string;
                                    /** Format: date-time */
                                    last_seen_at?: string;
                                    /** Format: date-time */
                                    notified_at?: string | null;
                                    /** Format: date-time */
                                    opened_at?: string;
                                    /** Format: date-time */
                                    resolved_at?: string | null;
                                    /** @enum {string} */
                                    subject?: "automation" | "instagram_account" | "channel_connection";
                                }[];
                                permissions?: {
                                    /** @enum {string|null} */
                                    fix?: "reconnect" | null;
                                    granted?: string[];
                                    missing?: string[];
                                    needed?: string[];
                                };
                                sending?: {
                                    [key: string]: unknown;
                                } | null;
                                webhooks?: {
                                    [key: string]: unknown;
                                };
                            };
                            channel_account_id?: string;
                            comment_trace?: {
                                automation?: {
                                    id?: string;
                                    name?: string;
                                } | null;
                                comment?: {
                                    /** Format: date-time */
                                    commented_at?: string;
                                    id?: string;
                                    media_id?: string;
                                };
                                is_older_than_kept?: boolean;
                                /** @enum {string} */
                                outcome?: "passed" | "stopped" | "not_reached" | "unknown";
                                run_id?: string | null;
                                steps?: {
                                    /** Format: date-time */
                                    at?: string | null;
                                    fix?: string | null;
                                    meta_error?: {
                                        code?: number | null;
                                        subcode?: number | null;
                                    } | null;
                                    reason?: string | null;
                                    /** @enum {string} */
                                    state?: "passed" | "stopped" | "not_reached" | "unknown";
                                    /** @enum {string} */
                                    step?: "received" | "matched" | "allowed" | "started" | "public_reply" | "opening_dm" | "replied";
                                }[];
                                /** @enum {string} */
                                subject?: "comment";
                                window?: {
                                    /** Format: date-time */
                                    kept_from?: string;
                                };
                            } | null;
                            funnel?: {
                                last_7_days?: {
                                    expired?: {
                                        by_reason?: {
                                            count?: number;
                                            reason?: string;
                                        }[];
                                        total?: number;
                                    };
                                    failed?: {
                                        by_reason?: {
                                            count?: number;
                                            reason?: string;
                                        }[];
                                        total?: number;
                                    };
                                    ignored?: {
                                        by_reason?: {
                                            count?: number;
                                            reason?: string;
                                        }[];
                                        total?: number;
                                    };
                                    replied?: number;
                                    sent?: number;
                                    skipped?: {
                                        by_reason?: {
                                            count?: number;
                                            reason?: string;
                                        }[];
                                        total?: number;
                                    };
                                    triggered?: number;
                                    unknown?: number;
                                };
                                today?: {
                                    expired?: {
                                        by_reason?: {
                                            count?: number;
                                            reason?: string;
                                        }[];
                                        total?: number;
                                    };
                                    failed?: {
                                        by_reason?: {
                                            count?: number;
                                            reason?: string;
                                        }[];
                                        total?: number;
                                    };
                                    ignored?: {
                                        by_reason?: {
                                            count?: number;
                                            reason?: string;
                                        }[];
                                        total?: number;
                                    };
                                    replied?: number;
                                    sent?: number;
                                    skipped?: {
                                        by_reason?: {
                                            count?: number;
                                            reason?: string;
                                        }[];
                                        total?: number;
                                    };
                                    triggered?: number;
                                    unknown?: number;
                                };
                            };
                            /** Format: date-time */
                            generated_at?: string;
                            open_problems?: {
                                automation?: {
                                    id?: string;
                                    name?: string;
                                } | null;
                                channel_account_id?: string | null;
                                channel_connection_id?: string | null;
                                detail?: {
                                    [key: string]: unknown;
                                };
                                id?: string;
                                is_open?: boolean;
                                kind?: string;
                                /** Format: date-time */
                                last_seen_at?: string;
                                /** Format: date-time */
                                notified_at?: string | null;
                                /** Format: date-time */
                                opened_at?: string;
                                /** Format: date-time */
                                resolved_at?: string | null;
                                /** @enum {string} */
                                subject?: "automation" | "instagram_account" | "channel_connection";
                            }[];
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAppSocialInstagramAccountsBychannel_account_idHealth: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                channel_account_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            channel_account_id?: string;
                            connection?: {
                                [key: string]: unknown;
                            };
                            conversation_routing?: {
                                /** @enum {string|null} */
                                fix?: "check_conversation_routing" | null;
                                /** @enum {string|null} */
                                last_handoff_reason?: "purchase_intent" | "payment_received" | "human_requested" | "other" | null;
                                /** Format: date-time */
                                owned_elsewhere_since?: string | null;
                            };
                            message_access?: {
                                /** Format: date-time */
                                checked_at?: string | null;
                                state?: string;
                            };
                            meta_state?: {
                                stop_reason?: string;
                                /** Format: date-time */
                                until?: string | null;
                            } | null;
                            meta_usage?: {
                                /** @enum {string} */
                                band?: "normal" | "slow" | "wait";
                                percent?: number;
                                /** Format: date-time */
                                wait_until?: string | null;
                            };
                            open_problems?: {
                                automation?: {
                                    id?: string;
                                    name?: string;
                                } | null;
                                channel_account_id?: string | null;
                                channel_connection_id?: string | null;
                                detail?: {
                                    [key: string]: unknown;
                                };
                                id?: string;
                                is_open?: boolean;
                                kind?: string;
                                /** Format: date-time */
                                last_seen_at?: string;
                                /** Format: date-time */
                                notified_at?: string | null;
                                /** Format: date-time */
                                opened_at?: string;
                                /** Format: date-time */
                                resolved_at?: string | null;
                                /** @enum {string} */
                                subject?: "automation" | "instagram_account" | "channel_connection";
                            }[];
                            permissions?: {
                                /** @enum {string|null} */
                                fix?: "reconnect" | null;
                                granted?: string[];
                                missing?: string[];
                                needed?: string[];
                            };
                            sending?: {
                                [key: string]: unknown;
                            } | null;
                            webhooks?: {
                                [key: string]: unknown;
                            };
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAppSocialInstagramAccountsBychannel_account_idInsights: {
        parameters: {
            query?: {
                from?: string;
                to?: string;
            };
            header?: never;
            path: {
                channel_account_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** @enum {string} */
                            insights_status?: "available" | "permission_not_granted";
                            latest?: {
                                demographics?: {
                                    [key: string]: unknown;
                                } | null;
                                metrics?: {
                                    [key: string]: number;
                                };
                                /** Format: date */
                                snapshot_date?: string;
                            } | null;
                            series?: {
                                metrics?: {
                                    [key: string]: number;
                                };
                                /** Format: date */
                                snapshot_date?: string;
                            }[];
                        };
                        meta?: {
                            /** @enum {string|null} */
                            fix?: "reconnect" | null;
                            /** @enum {string} */
                            insights_status?: "available" | "permission_not_granted";
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAppSocialInstagramAccountsBychannel_account_idInsightsMedia: {
        parameters: {
            query?: {
                after?: string;
                from?: string;
                limit?: number;
                sort?: "dms_started" | "reach" | "views";
                to?: string;
            };
            header?: never;
            path: {
                channel_account_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            dms_started?: number;
                            latest_metrics?: {
                                [key: string]: number;
                            } | null;
                            media?: {
                                id?: string;
                                media_type?: string | null;
                                permalink?: string | null;
                                /** Format: date-time */
                                posted_at?: string | null;
                                thumbnail_url?: string | null;
                            };
                            rank_value?: number | null;
                        }[];
                        meta?: {
                            /** @enum {string|null} */
                            fix?: "reconnect" | null;
                            /** @enum {string} */
                            insights_status?: "available" | "permission_not_granted";
                            pagination: {
                                has_more?: boolean;
                                next?: string | null;
                                per_page?: number;
                            };
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAppSocialInstagramAccountsBychannel_account_idInsightsMediaByinstagram_media_id: {
        parameters: {
            query?: {
                from?: string;
                to?: string;
            };
            header?: never;
            path: {
                channel_account_id: string;
                instagram_media_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            dms_started_series?: {
                                /** Format: date */
                                day_date?: string;
                                dms_started?: number;
                            }[];
                            media?: {
                                id?: string;
                                media_type?: string | null;
                                permalink?: string | null;
                                /** Format: date-time */
                                posted_at?: string | null;
                                thumbnail_url?: string | null;
                            };
                            series?: {
                                metrics?: {
                                    [key: string]: number;
                                };
                                /** Format: date */
                                snapshot_date?: string;
                            }[];
                        };
                        meta?: {
                            /** @enum {string|null} */
                            fix?: "reconnect" | null;
                            /** @enum {string} */
                            insights_status?: "available" | "permission_not_granted";
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAppSocialInstagramAccountsBychannel_account_idInsightsStories: {
        parameters: {
            query?: {
                after?: string;
                limit?: number;
            };
            header?: never;
            path: {
                channel_account_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            id?: string;
                            instagram_story_id?: string;
                            media_type?: string | null;
                            metrics?: {
                                [key: string]: number;
                            };
                            permalink?: string | null;
                            /** Format: date-time */
                            received_at?: string;
                            /** Format: date-time */
                            story_posted_at?: string | null;
                        }[];
                        meta?: {
                            /** @enum {string|null} */
                            fix?: "reconnect" | null;
                            /** @enum {string} */
                            insights_status?: "available" | "permission_not_granted";
                            pagination: {
                                has_more?: boolean;
                                next?: string | null;
                                per_page?: number;
                            };
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAppSocialInstagramAccountsBychannel_account_idMedia: {
        parameters: {
            query?: {
                after?: string;
                instagram_media_ids?: string;
                kind?: "post" | "reel" | "ad_post";
                limit?: number;
                media_type?: "image" | "video" | "carousel_album";
            };
            header?: never;
            path: {
                channel_account_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            caption?: string | null;
                            children?: {
                                instagram_media_id?: string;
                                /** @enum {string|null} */
                                media_type?: "image" | "video" | null;
                                media_url?: string | null;
                                thumbnail_url?: string | null;
                            }[] | null;
                            collaborators?: {
                                instagram_user_id?: string;
                                /** @enum {string} */
                                invite_status?: "accepted" | "pending";
                                username?: string;
                            }[];
                            comments_count?: number | null;
                            instagram_media_id?: string;
                            is_link_expired?: boolean;
                            /** @enum {string} */
                            kind?: "post" | "reel" | "ad_post";
                            like_count?: number | null;
                            /** @enum {string|null} */
                            media_product_type?: "feed" | "reels" | "story" | "ad" | "live" | null;
                            /** @enum {string|null} */
                            media_type?: "image" | "video" | "carousel_album" | null;
                            media_url?: string | null;
                            permalink?: string | null;
                            /** Format: date-time */
                            published_at?: string | null;
                            thumbnail_url?: string | null;
                        }[];
                        meta?: {
                            pagination: {
                                has_more?: boolean;
                                next?: string | null;
                                per_page?: number;
                            };
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAppSocialInstagramAccountsBychannel_account_idMediaRefresh: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                channel_account_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    instagram_media_ids?: string[];
                } | null;
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            added_count?: number;
                            channel_account_id?: string;
                            is_from_instagram?: boolean;
                            /** Format: date-time */
                            refreshed_at?: string | null;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAppSocialInstagramAccountsBychannel_account_idMentions: {
        parameters: {
            query?: {
                after?: string;
                limit?: number;
                source?: "caption" | "comment" | "any";
            };
            header?: never;
            path: {
                channel_account_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            automation_run?: {
                                id?: string;
                                status?: string;
                            } | null;
                            channel_account_id?: string;
                            comment_id?: string | null;
                            id?: string;
                            is_text_read?: boolean;
                            media?: {
                                instagram_media_id?: string;
                                media_type?: string | null;
                                permalink?: string | null;
                            };
                            /** Format: date-time */
                            mentioned_at?: string;
                            mentioned_by?: {
                                contact_id?: string | null;
                                username?: string | null;
                            };
                            /** @enum {string} */
                            source?: "caption" | "comment";
                            text?: string | null;
                        }[];
                        meta?: {
                            pagination: {
                                has_more?: boolean;
                                next?: string | null;
                                per_page?: number;
                            };
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAppSocialInstagramAccountsBychannel_account_idMessageAccessChecks: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                channel_account_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": Record<string, never> | null;
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            channel_account_id?: string;
                            /** Format: date-time */
                            checked_at?: string | null;
                            is_from_meta?: boolean;
                            /** @enum {string} */
                            status?: "on" | "off" | "unknown";
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAppSocialInstagramAccountsBychannel_account_idSendingStatus: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                channel_account_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            all_accounts_stop?: {
                                reason?: string;
                                /** Format: date-time */
                                until?: string | null;
                            } | null;
                            /** Format: date-time */
                            as_of?: string;
                            channel_account_id?: string;
                            estimate?: {
                                /** Format: date-time */
                                done_at?: string | null;
                                may_expire?: number;
                                waiting?: number;
                                will_go?: number;
                            } | null;
                            is_paused?: boolean;
                            is_suspended?: boolean;
                            lanes?: {
                                /** @enum {string} */
                                lane?: "slow" | "reply" | "fast" | "broadcast";
                                /** Format: date-time */
                                next_send_at?: string | null;
                                plan_stop?: {
                                    /** @enum {string} */
                                    reason?: "plan_limit" | "plan_ended" | "plan_downgrade";
                                    /** Format: date-time */
                                    since?: string | null;
                                } | null;
                                /** @enum {string} */
                                state?: "ready" | "working" | "sleeping" | "stopped";
                                stop?: {
                                    reason?: string;
                                    /** Format: date-time */
                                    started_at?: string | null;
                                    /** Format: date-time */
                                    until?: string | null;
                                } | null;
                                /** @enum {string|null} */
                                wait_reason?: "box" | "gap" | "hour_limit" | "day_limit" | "not_before" | "stop" | "test" | "quiet_hours" | null;
                                waiting_count?: number;
                            }[];
                            last_backfill?: Record<string, never> | null;
                            last_broadcast?: Record<string, never> | null;
                            last_retry?: Record<string, never> | null;
                            /** Format: date-time */
                            new_account_limit_until?: string | null;
                            today?: {
                                expired?: number;
                                sent?: number;
                                skipped?: number;
                                skipped_window_closed?: number;
                                unknown?: number;
                            };
                            window_closed_by_automation?: {
                                automation_id?: string;
                                count?: number;
                            }[];
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    patchAppSocialInstagramAccountsBychannel_account_idSettings: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                channel_account_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    broadcast_hour_limit?: number | null;
                    /** Format: date-time */
                    expected_updated_at?: string;
                    extra_delay_seconds_max?: number | null;
                    extra_delay_seconds_min?: number | null;
                    extra_stop_words?: string[];
                    fast_hour_limit?: number | null;
                    is_automatic_notice_enabled?: boolean;
                    is_automation_enabled?: boolean;
                    is_comment_reply_trigger_enabled?: boolean;
                    is_hand_over_enabled?: boolean;
                    is_mark_seen_after_reply_enabled?: boolean;
                    is_mark_seen_on_open_enabled?: boolean;
                    is_once_per_person_per_post_enabled?: boolean;
                    is_quiet_hours_enabled?: boolean;
                    opening_day_limit?: number | null;
                    opening_hour_limit?: number | null;
                    person_hour_limit?: number | null;
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            broadcast_hour_limit?: number | null;
                            effective_limits?: {
                                broadcast_hour_limit?: number;
                                fast_hour_limit?: number;
                                opening_day_limit?: number | null;
                                opening_hour_limit?: number;
                                person_hour_limit?: number;
                            };
                            extra_delay_seconds_max?: number | null;
                            extra_delay_seconds_min?: number | null;
                            extra_stop_words?: string[];
                            fast_hour_limit?: number | null;
                            is_automatic_notice_enabled?: boolean;
                            is_automation_enabled?: boolean;
                            is_comment_reply_trigger_enabled?: boolean;
                            is_day_limit_enabled?: boolean;
                            is_hand_over_enabled?: boolean;
                            is_mark_seen_after_reply_enabled?: boolean;
                            is_mark_seen_on_open_enabled?: boolean;
                            is_once_per_person_per_post_enabled?: boolean;
                            is_quiet_hours_enabled?: boolean;
                            opening_day_limit?: number | null;
                            opening_hour_limit?: number | null;
                            person_hour_limit?: number | null;
                            /** Format: date-time */
                            updated_at?: string;
                            updated_by_user_id?: string | null;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAppSocialInstagramAccountsBychannel_account_idStories: {
        parameters: {
            query?: {
                after?: string;
                limit?: number;
            };
            header?: never;
            path: {
                channel_account_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** Format: date-time */
                            expires_at?: string | null;
                            instagram_story_id?: string;
                            /** @enum {string|null} */
                            media_type?: "image" | "video" | null;
                            media_url?: string | null;
                            permalink?: string | null;
                            /** Format: date-time */
                            published_at?: string | null;
                            thumbnail_url?: string | null;
                        }[];
                        meta?: {
                            pagination: {
                                has_more?: boolean;
                                next?: string | null;
                                per_page?: number;
                            };
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAppSocialInstagramAccountsBychannel_account_idTaggedMedia: {
        parameters: {
            query?: {
                after?: string;
                limit?: number;
            };
            header?: never;
            path: {
                channel_account_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            caption?: string | null;
                            instagram_media_id?: string;
                            media_type?: string | null;
                            media_url?: string | null;
                            owner_username?: string | null;
                            permalink?: string | null;
                            thumbnail_url?: string | null;
                            /** Format: date-time */
                            timestamp?: string | null;
                        }[];
                        meta?: {
                            pagination: {
                                has_more?: boolean;
                                next?: string | null;
                                per_page?: number;
                            };
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAppSocialInstagramConversations: {
        parameters: {
            query?: {
                after?: string;
                assignee?: unknown;
                channel_account_id?: string;
                is_unread?: "true" | "false";
                is_window_closing?: "true" | "false";
                limit?: number;
                q?: string;
                state?: "open" | "waiting_on_us" | "waiting_on_contact" | "closed";
                tag?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            channel_account_id?: string;
                            contact?: {
                                full_name?: string | null;
                                id?: string;
                                profile_picture_url?: string | null;
                                username?: string | null;
                            };
                            /** Format: date-time */
                            first_response_at?: string | null;
                            id?: string;
                            last_message?: {
                                /** Format: date-time */
                                at?: string;
                                is_unsent?: boolean;
                                kind?: string | null;
                                preview?: string | null;
                                /** @enum {string} */
                                sender_type?: "contact" | "automation" | "broadcast" | "team_member" | "instagram_app";
                            };
                            /** Format: date-time */
                            last_response_at?: string | null;
                            /** Format: date-time */
                            snoozed_until?: string | null;
                            /** @enum {string} */
                            state?: "open" | "waiting_on_us" | "waiting_on_contact" | "closed";
                            /** Format: date-time */
                            taken_at?: string | null;
                            /** @enum {string|null} */
                            taken_by?: "team_member" | "instagram_app" | null;
                            taken_by_member_id?: string | null;
                            unread_count?: number;
                            /** Format: date-time */
                            updated_at?: string;
                            window?: {
                                /** Format: date-time */
                                ends_at?: string | null;
                                is_open?: boolean;
                                /** @enum {string} */
                                kind?: "standard" | "ad";
                            };
                        }[];
                        meta?: {
                            pagination: {
                                has_more?: boolean;
                                next?: string | null;
                                per_page?: number;
                            };
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAppSocialInstagramConversationsByinstagram_conversation_id: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                instagram_conversation_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            channel_account_id?: string;
                            contact?: {
                                full_name?: string | null;
                                id?: string;
                                profile_picture_url?: string | null;
                                username?: string | null;
                            };
                            /** Format: date-time */
                            first_response_at?: string | null;
                            id?: string;
                            last_message?: {
                                /** Format: date-time */
                                at?: string;
                                is_unsent?: boolean;
                                kind?: string | null;
                                preview?: string | null;
                                /** @enum {string} */
                                sender_type?: "contact" | "automation" | "broadcast" | "team_member" | "instagram_app";
                            };
                            /** Format: date-time */
                            last_response_at?: string | null;
                            /** Format: date-time */
                            snoozed_until?: string | null;
                            /** @enum {string} */
                            state?: "open" | "waiting_on_us" | "waiting_on_contact" | "closed";
                            /** Format: date-time */
                            taken_at?: string | null;
                            /** @enum {string|null} */
                            taken_by?: "team_member" | "instagram_app" | null;
                            taken_by_member_id?: string | null;
                            unread_count?: number;
                            /** Format: date-time */
                            updated_at?: string;
                            window?: {
                                /** Format: date-time */
                                ends_at?: string | null;
                                is_open?: boolean;
                                /** @enum {string} */
                                kind?: "standard" | "ad";
                            };
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    patchAppSocialInstagramConversationsByinstagram_conversation_id: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                instagram_conversation_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /** Format: date-time */
                    expected_updated_at?: string;
                    /** Format: date-time */
                    snoozed_until?: string | null;
                    /** @enum {string} */
                    state?: "open" | "waiting_on_us" | "waiting_on_contact" | "closed";
                    taken_by_member_id?: string | null;
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            channel_account_id?: string;
                            contact?: {
                                full_name?: string | null;
                                id?: string;
                                profile_picture_url?: string | null;
                                username?: string | null;
                            };
                            /** Format: date-time */
                            first_response_at?: string | null;
                            id?: string;
                            last_message?: {
                                /** Format: date-time */
                                at?: string;
                                is_unsent?: boolean;
                                kind?: string | null;
                                preview?: string | null;
                                /** @enum {string} */
                                sender_type?: "contact" | "automation" | "broadcast" | "team_member" | "instagram_app";
                            };
                            /** Format: date-time */
                            last_response_at?: string | null;
                            /** Format: date-time */
                            snoozed_until?: string | null;
                            /** @enum {string} */
                            state?: "open" | "waiting_on_us" | "waiting_on_contact" | "closed";
                            /** Format: date-time */
                            taken_at?: string | null;
                            /** @enum {string|null} */
                            taken_by?: "team_member" | "instagram_app" | null;
                            taken_by_member_id?: string | null;
                            unread_count?: number;
                            /** Format: date-time */
                            updated_at?: string;
                            window?: {
                                /** Format: date-time */
                                ends_at?: string | null;
                                is_open?: boolean;
                                /** @enum {string} */
                                kind?: "standard" | "ad";
                            };
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAppSocialInstagramConversationsByinstagram_conversation_idMessages: {
        parameters: {
            query?: {
                after?: string;
                kind?: "text" | "image" | "video" | "audio" | "file" | "story_reply" | "story_mention" | "shared_post" | "button_tap" | "reaction" | "referral";
                limit?: number;
                sender_type?: "contact" | "automation" | "broadcast" | "team_member" | "instagram_app";
            };
            header?: never;
            path: {
                instagram_conversation_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            attachments?: {
                                caption?: string | null;
                                type?: string;
                                url?: string | null;
                            }[];
                            automation?: {
                                id?: string;
                                name?: string;
                            } | null;
                            broadcast?: {
                                id?: string;
                                name?: string;
                            } | null;
                            failure_reason?: string | null;
                            id?: string;
                            is_edited?: boolean;
                            is_unsent?: boolean;
                            /** @enum {string} */
                            kind?: "text" | "image" | "video" | "audio" | "file" | "story_reply" | "story_mention" | "shared_post" | "button_tap" | "reaction" | "referral";
                            reaction?: {
                                emoji?: string;
                            } | null;
                            reply_to_message_id?: string | null;
                            /** Format: date-time */
                            seen_at?: string | null;
                            /** @enum {string|null} */
                            send_status?: "sending" | "sent" | "failed" | null;
                            /** @enum {string} */
                            sender_type?: "contact" | "automation" | "broadcast" | "team_member" | "instagram_app";
                            /** Format: date-time */
                            sent_at?: string;
                            sent_by?: {
                                member_id?: string;
                                name?: string | null;
                            } | null;
                            text?: string | null;
                        }[];
                        meta?: {
                            pagination: {
                                has_more?: boolean;
                                next?: string | null;
                                per_page?: number;
                            };
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAppSocialInstagramConversationsByinstagram_conversation_idMessages: {
        parameters: {
            query?: never;
            header: {
                "X-Idempotency-Key": string;
            };
            path: {
                instagram_conversation_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    reply_to_message_id?: string;
                    saved_reply_id?: string;
                    text?: string;
                    upload_id?: string;
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            attachments?: {
                                caption?: string | null;
                                type?: string;
                                url?: string | null;
                            }[];
                            automation?: {
                                id?: string;
                                name?: string;
                            } | null;
                            broadcast?: {
                                id?: string;
                                name?: string;
                            } | null;
                            failure_reason?: string | null;
                            id?: string;
                            is_edited?: boolean;
                            is_unsent?: boolean;
                            /** @enum {string} */
                            kind?: "text" | "image" | "video" | "audio" | "file" | "story_reply" | "story_mention" | "shared_post" | "button_tap" | "reaction" | "referral";
                            reaction?: {
                                emoji?: string;
                            } | null;
                            reply_to_message_id?: string | null;
                            /** Format: date-time */
                            seen_at?: string | null;
                            /** @enum {string|null} */
                            send_status?: "sending" | "sent" | "failed" | null;
                            /** @enum {string} */
                            sender_type?: "contact" | "automation" | "broadcast" | "team_member" | "instagram_app";
                            /** Format: date-time */
                            sent_at?: string;
                            sent_by?: {
                                member_id?: string;
                                name?: string | null;
                            } | null;
                            text?: string | null;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAppSocialInstagramConversationsByinstagram_conversation_idMessagesByinstagram_conversation_message_idReactions: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                instagram_conversation_id: string;
                instagram_conversation_message_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /** @enum {string} */
                    action?: "unreact";
                    /** @enum {string} */
                    emoji?: "love";
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            attachments?: {
                                caption?: string | null;
                                type?: string;
                                url?: string | null;
                            }[];
                            automation?: {
                                id?: string;
                                name?: string;
                            } | null;
                            broadcast?: {
                                id?: string;
                                name?: string;
                            } | null;
                            failure_reason?: string | null;
                            id?: string;
                            is_edited?: boolean;
                            is_unsent?: boolean;
                            /** @enum {string} */
                            kind?: "text" | "image" | "video" | "audio" | "file" | "story_reply" | "story_mention" | "shared_post" | "button_tap" | "reaction" | "referral";
                            reaction?: {
                                emoji?: string;
                            } | null;
                            reply_to_message_id?: string | null;
                            /** Format: date-time */
                            seen_at?: string | null;
                            /** @enum {string|null} */
                            send_status?: "sending" | "sent" | "failed" | null;
                            /** @enum {string} */
                            sender_type?: "contact" | "automation" | "broadcast" | "team_member" | "instagram_app";
                            /** Format: date-time */
                            sent_at?: string;
                            sent_by?: {
                                member_id?: string;
                                name?: string | null;
                            } | null;
                            text?: string | null;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAppSocialInstagramConversationsByinstagram_conversation_idMessagesByinstagram_conversation_message_idRetry: {
        parameters: {
            query?: never;
            header: {
                "X-Idempotency-Key": string;
            };
            path: {
                instagram_conversation_id: string;
                instagram_conversation_message_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    confirm_resend?: boolean;
                } | null;
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAppSocialInstagramConversationsByinstagram_conversation_idNotes: {
        parameters: {
            query?: {
                after?: string;
                limit?: number;
            };
            header?: never;
            path: {
                instagram_conversation_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            author?: {
                                member_id?: string;
                                name?: string | null;
                            } | null;
                            /** Format: date-time */
                            created_at?: string;
                            id?: string;
                            text?: string;
                        }[];
                        meta?: {
                            pagination: {
                                has_more?: boolean;
                                next?: string | null;
                                per_page?: number;
                            };
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAppSocialInstagramConversationsByinstagram_conversation_idNotes: {
        parameters: {
            query?: never;
            header: {
                "X-Idempotency-Key": string;
            };
            path: {
                instagram_conversation_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    text: string;
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            author?: {
                                member_id?: string;
                                name?: string | null;
                            } | null;
                            /** Format: date-time */
                            created_at?: string;
                            id?: string;
                            text?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    deleteAppSocialInstagramConversationsByinstagram_conversation_idNotesByinstagram_conversation_note_id: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                instagram_conversation_id: string;
                instagram_conversation_note_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAppSocialInstagramConversationsByinstagram_conversation_idRead: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                instagram_conversation_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    up_to_message_id?: string;
                } | null;
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            channel_account_id?: string;
                            contact?: {
                                full_name?: string | null;
                                id?: string;
                                profile_picture_url?: string | null;
                                username?: string | null;
                            };
                            /** Format: date-time */
                            first_response_at?: string | null;
                            id?: string;
                            last_message?: {
                                /** Format: date-time */
                                at?: string;
                                is_unsent?: boolean;
                                kind?: string | null;
                                preview?: string | null;
                                /** @enum {string} */
                                sender_type?: "contact" | "automation" | "broadcast" | "team_member" | "instagram_app";
                            };
                            /** Format: date-time */
                            last_response_at?: string | null;
                            /** Format: date-time */
                            snoozed_until?: string | null;
                            /** @enum {string} */
                            state?: "open" | "waiting_on_us" | "waiting_on_contact" | "closed";
                            /** Format: date-time */
                            taken_at?: string | null;
                            /** @enum {string|null} */
                            taken_by?: "team_member" | "instagram_app" | null;
                            taken_by_member_id?: string | null;
                            unread_count?: number;
                            /** Format: date-time */
                            updated_at?: string;
                            window?: {
                                /** Format: date-time */
                                ends_at?: string | null;
                                is_open?: boolean;
                                /** @enum {string} */
                                kind?: "standard" | "ad";
                            };
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAppSocialInstagramConversationsByinstagram_conversation_idRelease: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                instagram_conversation_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": Record<string, never> | null;
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            channel_account_id?: string;
                            contact?: {
                                full_name?: string | null;
                                id?: string;
                                profile_picture_url?: string | null;
                                username?: string | null;
                            };
                            /** Format: date-time */
                            first_response_at?: string | null;
                            id?: string;
                            last_message?: {
                                /** Format: date-time */
                                at?: string;
                                is_unsent?: boolean;
                                kind?: string | null;
                                preview?: string | null;
                                /** @enum {string} */
                                sender_type?: "contact" | "automation" | "broadcast" | "team_member" | "instagram_app";
                            };
                            /** Format: date-time */
                            last_response_at?: string | null;
                            /** Format: date-time */
                            snoozed_until?: string | null;
                            /** @enum {string} */
                            state?: "open" | "waiting_on_us" | "waiting_on_contact" | "closed";
                            /** Format: date-time */
                            taken_at?: string | null;
                            /** @enum {string|null} */
                            taken_by?: "team_member" | "instagram_app" | null;
                            taken_by_member_id?: string | null;
                            unread_count?: number;
                            /** Format: date-time */
                            updated_at?: string;
                            window?: {
                                /** Format: date-time */
                                ends_at?: string | null;
                                is_open?: boolean;
                                /** @enum {string} */
                                kind?: "standard" | "ad";
                            };
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAppSocialInstagramConversationsByinstagram_conversation_idTake: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                instagram_conversation_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": Record<string, never> | null;
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            channel_account_id?: string;
                            contact?: {
                                full_name?: string | null;
                                id?: string;
                                profile_picture_url?: string | null;
                                username?: string | null;
                            };
                            /** Format: date-time */
                            first_response_at?: string | null;
                            id?: string;
                            last_message?: {
                                /** Format: date-time */
                                at?: string;
                                is_unsent?: boolean;
                                kind?: string | null;
                                preview?: string | null;
                                /** @enum {string} */
                                sender_type?: "contact" | "automation" | "broadcast" | "team_member" | "instagram_app";
                            };
                            /** Format: date-time */
                            last_response_at?: string | null;
                            /** Format: date-time */
                            snoozed_until?: string | null;
                            /** @enum {string} */
                            state?: "open" | "waiting_on_us" | "waiting_on_contact" | "closed";
                            /** Format: date-time */
                            taken_at?: string | null;
                            /** @enum {string|null} */
                            taken_by?: "team_member" | "instagram_app" | null;
                            taken_by_member_id?: string | null;
                            unread_count?: number;
                            /** Format: date-time */
                            updated_at?: string;
                            window?: {
                                /** Format: date-time */
                                ends_at?: string | null;
                                is_open?: boolean;
                                /** @enum {string} */
                                kind?: "standard" | "ad";
                            };
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAppSocialInstagramConversationsByinstagram_conversation_idTyping: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                instagram_conversation_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": Record<string, never> | null;
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            is_sent?: boolean;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAppSocialInstagramConversationsByinstagram_conversation_idUnread: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                instagram_conversation_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": Record<string, never> | null;
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            channel_account_id?: string;
                            contact?: {
                                full_name?: string | null;
                                id?: string;
                                profile_picture_url?: string | null;
                                username?: string | null;
                            };
                            /** Format: date-time */
                            first_response_at?: string | null;
                            id?: string;
                            last_message?: {
                                /** Format: date-time */
                                at?: string;
                                is_unsent?: boolean;
                                kind?: string | null;
                                preview?: string | null;
                                /** @enum {string} */
                                sender_type?: "contact" | "automation" | "broadcast" | "team_member" | "instagram_app";
                            };
                            /** Format: date-time */
                            last_response_at?: string | null;
                            /** Format: date-time */
                            snoozed_until?: string | null;
                            /** @enum {string} */
                            state?: "open" | "waiting_on_us" | "waiting_on_contact" | "closed";
                            /** Format: date-time */
                            taken_at?: string | null;
                            /** @enum {string|null} */
                            taken_by?: "team_member" | "instagram_app" | null;
                            taken_by_member_id?: string | null;
                            unread_count?: number;
                            /** Format: date-time */
                            updated_at?: string;
                            window?: {
                                /** Format: date-time */
                                ends_at?: string | null;
                                is_open?: boolean;
                                /** @enum {string} */
                                kind?: "standard" | "ad";
                            };
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAppSocialInstagramConversationsChanges: {
        parameters: {
            query: {
                since: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            channel_account_id?: string;
                            contact?: {
                                full_name?: string | null;
                                id?: string;
                                profile_picture_url?: string | null;
                                username?: string | null;
                            };
                            /** Format: date-time */
                            first_response_at?: string | null;
                            id?: string;
                            last_message?: {
                                /** Format: date-time */
                                at?: string;
                                is_unsent?: boolean;
                                kind?: string | null;
                                preview?: string | null;
                                /** @enum {string} */
                                sender_type?: "contact" | "automation" | "broadcast" | "team_member" | "instagram_app";
                            };
                            /** Format: date-time */
                            last_response_at?: string | null;
                            /** Format: date-time */
                            snoozed_until?: string | null;
                            /** @enum {string} */
                            state?: "open" | "waiting_on_us" | "waiting_on_contact" | "closed";
                            /** Format: date-time */
                            taken_at?: string | null;
                            /** @enum {string|null} */
                            taken_by?: "team_member" | "instagram_app" | null;
                            taken_by_member_id?: string | null;
                            unread_count?: number;
                            /** Format: date-time */
                            updated_at?: string;
                            window?: {
                                /** Format: date-time */
                                ends_at?: string | null;
                                is_open?: boolean;
                                /** @enum {string} */
                                kind?: "standard" | "ad";
                            };
                        }[];
                        meta?: {
                            is_full_reload_needed?: boolean;
                            next_since?: string;
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAppSocialInstagramConversationsCounts: {
        parameters: {
            query?: {
                channel_account_id?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            mine?: number;
                            unassigned?: number;
                            unread?: number;
                            waiting_on_us?: number;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAppSocialInstagramWebhookEvents: {
        parameters: {
            query?: {
                after?: string;
                channel_account_id?: string;
                event_kind?: "comment" | "live_comment" | "mention" | "story_insight" | "message" | "story_reply" | "story_mention" | "shared_post" | "postback" | "ice_breaker" | "referral" | "reaction" | "echo" | "edit" | "unsend" | "unsent" | "seen" | "unknown";
                include_total?: "true" | "false";
                limit?: number;
                received_from?: string;
                received_to?: string;
                status?: "received" | "queued" | "processed" | "skipped" | "failed";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            attempt_count?: number;
                            contact_instagram_user_id?: string | null;
                            error_message?: string | null;
                            event_key?: string;
                            /** @enum {string} */
                            event_kind?: "comment" | "live_comment" | "mention" | "story_insight" | "message" | "story_reply" | "story_mention" | "shared_post" | "postback" | "ice_breaker" | "referral" | "reaction" | "echo" | "edit" | "unsend" | "unsent" | "seen" | "unknown";
                            id?: string;
                            instagram_user_id?: string;
                            /** Format: date-time */
                            occurred_at?: string | null;
                            payload?: {
                                [key: string]: unknown;
                            };
                            /** Format: date-time */
                            processed_at?: string | null;
                            /** Format: date-time */
                            received_at?: string;
                            /** @enum {string|null} */
                            skip_reason?: "automation_disabled" | "account_disconnected" | "own_comment" | "edit" | "unsupported" | "flood" | "erased" | "unsent" | null;
                            /** @enum {string} */
                            status?: "received" | "queued" | "processed" | "skipped" | "failed";
                        }[];
                        meta?: {
                            pagination: {
                                estimated_total?: number;
                                has_more?: boolean;
                                next?: string | null;
                                per_page?: number;
                            };
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAppUsage: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            channel_accounts?: {
                                used?: number;
                            };
                            direct_messages?: {
                                /** Format: date */
                                resets_on?: string;
                                used?: number;
                            };
                            notices?: {
                                /** Format: date */
                                ends_on?: string | null;
                                /** @enum {string} */
                                kind?: "payment_failed" | "plan_ended" | "trial_ending" | "being_set_up" | "paused";
                            }[];
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAuditLogs: {
        parameters: {
            query?: {
                action?: string;
                actor_user_id?: string;
                after?: string;
                from?: string;
                include_total?: "true" | "false";
                limit?: number;
                organization_id?: string;
                resource_type?: string;
                to?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            action?: string;
                            actor_user_id?: string;
                            /** Format: date-time */
                            created_at?: string;
                            id?: string;
                            ip_address?: string | null;
                            metadata?: Record<string, never> | null;
                            organization_id?: string | null;
                            resource_id?: string;
                            resource_type?: string;
                            user_agent?: string | null;
                        }[];
                        meta?: {
                            pagination: {
                                estimated_total?: number;
                                has_more?: boolean;
                                next?: string | null;
                                per_page?: number;
                            };
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAuthEmailConfirm: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    token: string;
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** @enum {boolean} */
                            is_email_verified?: true;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAuthEmailLogin: {
        parameters: {
            query?: never;
            header: {
                "X-Captcha-Token": string;
                "X-Idempotency-Key"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    code: string;
                    /** Format: email */
                    email: string;
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            access_token?: string;
                            session_id?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAuthEmailSendCode: {
        parameters: {
            query?: never;
            header: {
                "X-Captcha-Token": string;
                "X-Idempotency-Key"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /** Format: email */
                    email: string;
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            expires_in_seconds?: number;
                            message?: string;
                            resend_after_seconds?: number;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAuthLogout: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAuthMeAuthMethods: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** Format: date-time */
                            created_at?: string;
                            id?: string;
                            is_primary?: boolean;
                            /** @enum {string} */
                            method_type?: "EMAIL_CODE" | "OAUTH" | "MFA_TOTP" | "MFA_SMS" | "MFA_EMAIL";
                            provider?: string | null;
                        }[];
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAuthMeAuthMethods: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /** @default false */
                    is_primary?: boolean;
                    /** @enum {string} */
                    method_type: "EMAIL_CODE";
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** Format: date-time */
                            created_at?: string;
                            id?: string;
                            is_primary?: boolean;
                            /** @enum {string} */
                            method_type?: "EMAIL_CODE" | "OAUTH" | "MFA_TOTP" | "MFA_SMS" | "MFA_EMAIL";
                            provider?: string | null;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    deleteAuthMeAuthMethodsByauth_method_id: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                auth_method_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAuthMeContext: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            active_organization?: {
                                channel_accounts_count?: number;
                                /** Format: date-time */
                                created_at?: string;
                                /** @enum {string} */
                                currency?: "INR" | "USD";
                                id?: string;
                                /** @enum {string} */
                                logo_color?: "sky" | "lavender" | "sage" | "peach" | "slate";
                                logo_url?: string | null;
                                name?: string;
                                owner_user_id?: string | null;
                                plan_access?: {
                                    features: {
                                        feature_switches?: {
                                            [key: string]: boolean;
                                        };
                                        has_priority_support?: boolean;
                                    } | null;
                                    /** Format: date-time */
                                    grace_ends_at: string | null;
                                    is_plan_choice_required: boolean;
                                    plan: {
                                        id: string;
                                        name: string;
                                    } | null;
                                    /** @enum {string} */
                                    state: "active" | "grace" | "read_only";
                                    /** Format: date-time */
                                    trial_ends_at: string | null;
                                };
                                slug?: string;
                                /** @enum {string} */
                                status?: "ACTIVE" | "SUSPENDED" | "ARCHIVED";
                                timezone?: string;
                                /** @enum {string} */
                                type?: "PERSONAL" | "TEAM";
                                /** Format: date-time */
                                updated_at?: string;
                            } | null;
                            global_role?: string | null;
                            membership_id?: string | null;
                            my_permissions?: string[];
                            my_role_ids?: string[];
                            my_roles?: {
                                id: string;
                                is_system: boolean;
                                name: string;
                                tone: string;
                            }[];
                            user?: {
                                avatar_url?: string | null;
                                /** Format: date-time */
                                created_at?: string;
                                /** Format: email */
                                email?: string;
                                first_name?: string | null;
                                /** @enum {string|null} */
                                goal?: "comments" | "email" | "sell" | "support" | null;
                                id?: string;
                                instagram_handle?: string | null;
                                is_email_verified?: boolean;
                                is_mfa_enabled?: boolean;
                                last_name?: string | null;
                                /** @enum {string} */
                                presence?: "online" | "busy" | "away";
                                /** @enum {string} */
                                status?: "ACTIVE" | "LOCKED" | "SUSPENDED";
                                /** Format: date-time */
                                updated_at?: string;
                            };
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAuthMeEmailChange: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /** Format: email */
                    email: string;
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** @enum {boolean} */
                            email_change_requested?: true;
                            /** Format: date-time */
                            expires_at?: string;
                            /** Format: email */
                            new_email?: string;
                            resend_after_seconds?: number;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    deleteAuthMeEmailChange: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAuthMeEmailChangeConfirm: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    code: string;
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** Format: email */
                            email?: string;
                            /** @enum {boolean} */
                            is_email_verified?: true;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAuthMeMfa: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** Format: date-time */
                            created_at?: string;
                            id?: string;
                            is_verified?: boolean;
                            /** @enum {string} */
                            method_type?: "MFA_TOTP" | "MFA_SMS" | "MFA_EMAIL";
                        }[];
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    deleteAuthMeMfaBymfa_method_id: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                mfa_method_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAuthMeMfaEnroll: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /** @enum {string} */
                    method_type: "MFA_TOTP";
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            provisioning_uri?: string;
                            secret?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAuthMeMfaEnrollConfirm: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    code: string;
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            mfa_method_id?: string;
                            recovery_codes?: string[];
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAuthMeMfaRecoveryCodes: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": Record<string, never>;
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            recovery_codes?: string[];
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAuthMeMfaVerify: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    code: string;
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            verified?: boolean;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAuthMeSessions: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            browser?: string | null;
                            /** Format: date-time */
                            created_at?: string;
                            device?: string | null;
                            /** Format: date-time */
                            expires_at?: string;
                            id?: string;
                            ip_address?: string;
                            is_current?: boolean;
                            /** Format: date-time */
                            last_active_at?: string;
                            place?: {
                                city?: string | null;
                                country_code?: string | null;
                            } | null;
                            user_agent?: string | null;
                        }[];
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    deleteAuthMeSessions: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    deleteAuthMeSessionsBysession_id: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                session_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAuthMeTrustedDevices: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            browser?: string | null;
                            /** Format: date-time */
                            created_at?: string;
                            device?: string | null;
                            /** Format: date-time */
                            expires_at?: string;
                            id?: string;
                            is_current?: boolean;
                            /** Format: date-time */
                            last_used_at?: string | null;
                            user_agent?: string | null;
                        }[];
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    deleteAuthMeTrustedDevices: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    deleteAuthMeTrustedDevicesBytrusted_device_id: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                trusted_device_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAuthMeWebauthnCredentials: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            backed_up?: boolean;
                            /** Format: date-time */
                            created_at?: string;
                            device_type?: string | null;
                            id?: string;
                            /** Format: date-time */
                            last_used_at?: string | null;
                            name?: string;
                            transports?: string[];
                        }[];
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    deleteAuthMeWebauthnCredentialsBycredential_id: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                credential_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    patchAuthMeWebauthnCredentialsBycredential_id: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                credential_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    name: string;
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            backed_up?: boolean;
                            /** Format: date-time */
                            created_at?: string;
                            device_type?: string | null;
                            id?: string;
                            /** Format: date-time */
                            last_used_at?: string | null;
                            name?: string;
                            transports?: string[];
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAuthMeWebauthnRegisterOptions: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            challenge_token?: string;
                            options?: {
                                [key: string]: unknown;
                            };
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAuthMeWebauthnRegisterVerify: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    challenge_token: string;
                    name?: string;
                    response: {
                        /** @enum {string} */
                        authenticatorAttachment?: "cross-platform" | "platform";
                        clientExtensionResults?: {
                            appid?: boolean;
                            credProps?: {
                                rk?: boolean;
                            };
                            hmacCreateSecret?: boolean;
                        };
                        id: string;
                        rawId: string;
                        response: {
                            attestationObject: string;
                            authenticatorData?: string;
                            clientDataJSON: string;
                            publicKey?: string;
                            publicKeyAlgorithm?: number;
                            transports?: ("ble" | "cable" | "hybrid" | "internal" | "nfc" | "smart-card" | "usb")[];
                        };
                        /** @enum {string} */
                        type: "public-key";
                    };
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            credential_id?: string;
                            name?: string;
                            verified?: boolean;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAuthMeWebauthnStepUpOptions: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            challenge_token?: string;
                            options?: {
                                [key: string]: unknown;
                            };
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAuthMeWebauthnStepUpVerify: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    challenge_token: string;
                    response: {
                        /** @enum {string} */
                        authenticatorAttachment?: "cross-platform" | "platform";
                        clientExtensionResults?: {
                            appid?: boolean;
                            credProps?: {
                                rk?: boolean;
                            };
                            hmacCreateSecret?: boolean;
                        };
                        id: string;
                        rawId: string;
                        response: {
                            authenticatorData: string;
                            clientDataJSON: string;
                            signature: string;
                            userHandle?: string;
                        };
                        /** @enum {string} */
                        type: "public-key";
                    };
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** @enum {string} */
                            factor?: "passkey" | "provisional_passkey";
                            stepped_up?: boolean;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAuthMfaChallenge: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** Format: date-time */
                            expires_at?: string;
                            methods?: ("totp" | "recovery_code")[];
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAuthMfaLogin: {
        parameters: {
            query?: never;
            header: {
                "X-Captcha-Token": string;
                "X-Idempotency-Key"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    mfa_session_token?: string;
                    recovery_code?: string;
                    totp_code?: string;
                    trust_device?: boolean;
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            access_token?: string;
                            session_id?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAuthOauthByprovider: {
        parameters: {
            query?: {
                intent?: "link";
            };
            header: {
                "X-Captcha-Token": string;
            };
            path: {
                provider: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** Format: uri */
                            redirect_url?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAuthOauthByproviderCallback: {
        parameters: {
            query: {
                authuser?: string;
                code: string;
                hd?: string;
                iss?: string;
                prompt?: string;
                scope?: string;
                state: string;
            };
            header?: never;
            path: {
                provider: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            access_token?: string;
                            session_id?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAuthOauthAppleCallback: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/x-www-form-urlencoded": {
                    code?: string;
                    error?: string;
                    id_token?: string;
                    state: string;
                    user?: string;
                } & {
                    [key: string]: unknown;
                };
            };
        };
        responses: {
            303: {
                headers: {
                    Location?: string;
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getAuthOauthProviders: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            providers?: string[];
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAuthRefresh: {
        parameters: {
            query?: never;
            header: {
                "X-CSRF-Token": string;
                "X-Idempotency-Key"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            access_token?: string;
                            session_id?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAuthStepUp: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    code: string;
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            stepped_up?: boolean;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAuthSwitchToOrganization: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            access_token?: string;
                            active_organization?: {
                                channel_accounts_count?: number;
                                /** Format: date-time */
                                created_at?: string;
                                /** @enum {string} */
                                currency?: "INR" | "USD";
                                id?: string;
                                /** @enum {string} */
                                logo_color?: "sky" | "lavender" | "sage" | "peach" | "slate";
                                logo_url?: string | null;
                                name?: string;
                                owner_user_id?: string | null;
                                plan_access?: {
                                    features: {
                                        feature_switches?: {
                                            [key: string]: boolean;
                                        };
                                        has_priority_support?: boolean;
                                    } | null;
                                    /** Format: date-time */
                                    grace_ends_at: string | null;
                                    is_plan_choice_required: boolean;
                                    plan: {
                                        id: string;
                                        name: string;
                                    } | null;
                                    /** @enum {string} */
                                    state: "active" | "grace" | "read_only";
                                    /** Format: date-time */
                                    trial_ends_at: string | null;
                                };
                                slug?: string;
                                /** @enum {string} */
                                status?: "ACTIVE" | "SUSPENDED" | "ARCHIVED";
                                timezone?: string;
                                /** @enum {string} */
                                type?: "PERSONAL" | "TEAM";
                                /** Format: date-time */
                                updated_at?: string;
                            };
                            global_role?: string | null;
                            my_permissions?: string[];
                            session_id?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAuthSwitchToPersonal: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            access_token?: string;
                            active_organization?: {
                                channel_accounts_count?: number;
                                /** Format: date-time */
                                created_at?: string;
                                /** @enum {string} */
                                currency?: "INR" | "USD";
                                id?: string;
                                /** @enum {string} */
                                logo_color?: "sky" | "lavender" | "sage" | "peach" | "slate";
                                logo_url?: string | null;
                                name?: string;
                                owner_user_id?: string | null;
                                plan_access?: {
                                    features: {
                                        feature_switches?: {
                                            [key: string]: boolean;
                                        };
                                        has_priority_support?: boolean;
                                    } | null;
                                    /** Format: date-time */
                                    grace_ends_at: string | null;
                                    is_plan_choice_required: boolean;
                                    plan: {
                                        id: string;
                                        name: string;
                                    } | null;
                                    /** @enum {string} */
                                    state: "active" | "grace" | "read_only";
                                    /** Format: date-time */
                                    trial_ends_at: string | null;
                                };
                                slug?: string;
                                /** @enum {string} */
                                status?: "ACTIVE" | "SUSPENDED" | "ARCHIVED";
                                timezone?: string;
                                /** @enum {string} */
                                type?: "PERSONAL" | "TEAM";
                                /** Format: date-time */
                                updated_at?: string;
                            };
                            global_role?: string | null;
                            my_permissions?: string[];
                            session_id?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAuthWebauthnAuthenticateOptions: {
        parameters: {
            query?: never;
            header: {
                "X-Captcha-Token": string;
                "X-Idempotency-Key"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /** Format: email */
                    email: string;
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            challenge_token?: string;
                            options?: {
                                [key: string]: unknown;
                            };
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postAuthWebauthnAuthenticateVerify: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    challenge_token: string;
                    response: {
                        /** @enum {string} */
                        authenticatorAttachment?: "cross-platform" | "platform";
                        clientExtensionResults?: {
                            appid?: boolean;
                            credProps?: {
                                rk?: boolean;
                            };
                            hmacCreateSecret?: boolean;
                        };
                        id: string;
                        rawId: string;
                        response: {
                            authenticatorData: string;
                            clientDataJSON: string;
                            signature: string;
                            userHandle?: string;
                        };
                        /** @enum {string} */
                        type: "public-key";
                    };
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            access_token?: string;
                            session_id?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getBillingEntitlementOverrides: {
        parameters: {
            query: {
                organization_id: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** Format: date-time */
                            created_at: string;
                            /** Format: date-time */
                            expires_at: string | null;
                            id: string;
                            is_active: boolean;
                            key: string;
                            organization_id: string;
                            reason: string;
                            /** Format: date-time */
                            updated_at: string;
                            value: boolean;
                        }[];
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postBillingEntitlementOverrides: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /** Format: date-time */
                    expires_at?: string | null;
                    /** @enum {string} */
                    key: "email_ask" | "phone_ask" | "reply_like_person" | "multiple_public_reply_lines" | "message_versions" | "broadcasts" | "segments" | "past_comments" | "extra_delay" | "starter_questions" | "mark_seen" | "audit_log";
                    organization_id: string;
                    reason: string;
                    value: boolean;
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** Format: date-time */
                            created_at: string;
                            /** Format: date-time */
                            expires_at: string | null;
                            id: string;
                            is_active: boolean;
                            key: string;
                            organization_id: string;
                            reason: string;
                            /** Format: date-time */
                            updated_at: string;
                            value: boolean;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    deleteBillingEntitlementOverridesByentitlement_override_id: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                entitlement_override_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getBillingEntitlements: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            features: {
                                feature_switches?: {
                                    [key: string]: boolean;
                                };
                                has_priority_support?: boolean;
                            } | null;
                            /** Format: date-time */
                            grace_ends_at: string | null;
                            is_plan_choice_required: boolean;
                            limits: {
                                channel_accounts: {
                                    used: number;
                                };
                                direct_messages: {
                                    /** Format: date */
                                    resets_on: string;
                                    /** Format: date */
                                    starts_on: string;
                                    used: number;
                                };
                            };
                            overrides: {
                                /** Format: date-time */
                                expires_at: string | null;
                                key: string;
                            }[];
                            plan: {
                                id: string;
                                name: string;
                            } | null;
                            sources: {
                                [key: string]: "override" | "plan" | "default";
                            };
                            /** @enum {string} */
                            state: "active" | "grace" | "read_only";
                            /** Format: date-time */
                            trial_ends_at: string | null;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getBillingInvoices: {
        parameters: {
            query?: {
                after?: string;
                limit?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getBillingPaymentMethods: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            brand?: string;
                            exp_month?: number;
                            exp_year?: number;
                            id?: string;
                            is_default?: boolean;
                            last4?: string;
                        }[];
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    deleteBillingPaymentMethodsBypayment_method_id: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                payment_method_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postBillingPaymentMethodsBypayment_method_idDefault: {
        parameters: {
            query?: never;
            header: {
                "X-Idempotency-Key": string;
            };
            path: {
                payment_method_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": Record<string, never> | null;
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            brand?: string;
                            exp_month?: number;
                            exp_year?: number;
                            id?: string;
                            is_default?: boolean;
                            last4?: string;
                        }[];
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postBillingPaymentMethodsSetup: {
        parameters: {
            query?: never;
            header: {
                "X-Idempotency-Key": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getBillingPlans: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            billing_cycles?: ("monthly" | "yearly")[];
                            /** Format: date-time */
                            created_at?: string;
                            currency?: string;
                            description?: string | null;
                            features?: {
                                feature_switches?: {
                                    [key: string]: boolean;
                                };
                                has_priority_support?: boolean;
                            };
                            id?: string;
                            is_active?: boolean;
                            name?: string;
                            price_monthly?: string;
                            price_yearly?: string | null;
                            price_yearly_per_month?: string | null;
                            prices?: {
                                amount?: string;
                                amount_per_month?: string;
                                /** @enum {string} */
                                billing_cycle?: "monthly" | "yearly";
                                /** @enum {string} */
                                currency?: "INR" | "USD";
                            }[];
                            /** Format: date-time */
                            updated_at?: string;
                        }[];
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getBillingPlansByplan_id: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                plan_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            billing_cycles?: ("monthly" | "yearly")[];
                            /** Format: date-time */
                            created_at?: string;
                            currency?: string;
                            description?: string | null;
                            features?: {
                                feature_switches?: {
                                    [key: string]: boolean;
                                };
                                has_priority_support?: boolean;
                            };
                            id?: string;
                            is_active?: boolean;
                            name?: string;
                            price_monthly?: string;
                            price_yearly?: string | null;
                            price_yearly_per_month?: string | null;
                            prices?: {
                                amount?: string;
                                amount_per_month?: string;
                                /** @enum {string} */
                                billing_cycle?: "monthly" | "yearly";
                                /** @enum {string} */
                                currency?: "INR" | "USD";
                            }[];
                            /** Format: date-time */
                            updated_at?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getBillingSubscriptions: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** @enum {string} */
                            billing_cycle?: "monthly" | "yearly";
                            cancel_at_period_end?: boolean;
                            /** Format: date-time */
                            created_at?: string;
                            /** Format: date-time */
                            current_period_end?: string;
                            /** Format: date-time */
                            current_period_start?: string;
                            id?: string;
                            is_trial?: boolean;
                            organization_id?: string;
                            plan_id?: string;
                            scheduled_change?: {
                                /** @enum {string} */
                                billing_cycle: "monthly" | "yearly";
                                /** Format: date-time */
                                change_at: string;
                                plan_id: string;
                            } | null;
                            /** @enum {string} */
                            status?: "TRIALING" | "ACTIVE" | "PAST_DUE" | "CANCELED" | "PAUSED";
                            /** Format: date-time */
                            trial_end?: string | null;
                            /** Format: date-time */
                            updated_at?: string;
                        }[];
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postBillingSubscriptions: {
        parameters: {
            query?: never;
            header: {
                "X-Idempotency-Key": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /** @enum {string} */
                    billing_cycle: "monthly" | "yearly";
                    is_trial?: boolean;
                    plan_id: string;
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** @enum {string} */
                            billing_cycle?: "monthly" | "yearly";
                            cancel_at_period_end?: boolean;
                            /** Format: date-time */
                            created_at?: string;
                            /** Format: date-time */
                            current_period_end?: string;
                            /** Format: date-time */
                            current_period_start?: string;
                            id?: string;
                            is_trial?: boolean;
                            organization_id?: string;
                            plan_id?: string;
                            scheduled_change?: {
                                /** @enum {string} */
                                billing_cycle: "monthly" | "yearly";
                                /** Format: date-time */
                                change_at: string;
                                plan_id: string;
                            } | null;
                            /** @enum {string} */
                            status?: "TRIALING" | "ACTIVE" | "PAST_DUE" | "CANCELED" | "PAUSED";
                            /** Format: date-time */
                            trial_end?: string | null;
                            /** Format: date-time */
                            updated_at?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getBillingSubscriptionsBysubscription_id: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                subscription_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** @enum {string} */
                            billing_cycle?: "monthly" | "yearly";
                            cancel_at_period_end?: boolean;
                            /** Format: date-time */
                            created_at?: string;
                            /** Format: date-time */
                            current_period_end?: string;
                            /** Format: date-time */
                            current_period_start?: string;
                            id?: string;
                            is_trial?: boolean;
                            organization_id?: string;
                            plan_id?: string;
                            scheduled_change?: {
                                /** @enum {string} */
                                billing_cycle: "monthly" | "yearly";
                                /** Format: date-time */
                                change_at: string;
                                plan_id: string;
                            } | null;
                            /** @enum {string} */
                            status?: "TRIALING" | "ACTIVE" | "PAST_DUE" | "CANCELED" | "PAUSED";
                            /** Format: date-time */
                            trial_end?: string | null;
                            /** Format: date-time */
                            updated_at?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postBillingSubscriptionsBysubscription_idCancel: {
        parameters: {
            query?: never;
            header: {
                "X-Idempotency-Key": string;
            };
            path: {
                subscription_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** @enum {string} */
                            billing_cycle?: "monthly" | "yearly";
                            cancel_at_period_end?: boolean;
                            /** Format: date-time */
                            created_at?: string;
                            /** Format: date-time */
                            current_period_end?: string;
                            /** Format: date-time */
                            current_period_start?: string;
                            id?: string;
                            is_trial?: boolean;
                            organization_id?: string;
                            plan_id?: string;
                            scheduled_change?: {
                                /** @enum {string} */
                                billing_cycle: "monthly" | "yearly";
                                /** Format: date-time */
                                change_at: string;
                                plan_id: string;
                            } | null;
                            /** @enum {string} */
                            status?: "TRIALING" | "ACTIVE" | "PAST_DUE" | "CANCELED" | "PAUSED";
                            /** Format: date-time */
                            trial_end?: string | null;
                            /** Format: date-time */
                            updated_at?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postBillingSubscriptionsBysubscription_idChangePlan: {
        parameters: {
            query?: never;
            header: {
                "X-Idempotency-Key": string;
            };
            path: {
                subscription_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /** @enum {string} */
                    billing_cycle?: "monthly" | "yearly";
                    keep_channel_account_ids?: string[];
                    plan_id: string;
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** @enum {string} */
                            billing_cycle?: "monthly" | "yearly";
                            cancel_at_period_end?: boolean;
                            /** Format: date-time */
                            created_at?: string;
                            /** Format: date-time */
                            current_period_end?: string;
                            /** Format: date-time */
                            current_period_start?: string;
                            id?: string;
                            is_trial?: boolean;
                            organization_id?: string;
                            plan_id?: string;
                            scheduled_change?: {
                                /** @enum {string} */
                                billing_cycle: "monthly" | "yearly";
                                /** Format: date-time */
                                change_at: string;
                                plan_id: string;
                            } | null;
                            /** @enum {string} */
                            status?: "TRIALING" | "ACTIVE" | "PAST_DUE" | "CANCELED" | "PAUSED";
                            /** Format: date-time */
                            trial_end?: string | null;
                            /** Format: date-time */
                            updated_at?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getBillingSubscriptionsBysubscription_idChangePlanPreview: {
        parameters: {
            query: {
                billing_cycle?: "monthly" | "yearly";
                plan_id: string;
            };
            header?: never;
            path: {
                subscription_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            amount_due_now: string;
                            /** @enum {string} */
                            billing_cycle: "monthly" | "yearly";
                            /** @enum {string} */
                            currency: "INR" | "USD";
                            /** @enum {string} */
                            direction: "up" | "down" | "release";
                            plan_id: string;
                            recurring_amount: string;
                            /** @enum {string} */
                            takes_effect: "now" | "period_end";
                            /** Format: date-time */
                            takes_effect_at: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getBillingSubscriptionsBysubscription_idPaymentSetup: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                subscription_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postBillingSubscriptionsBysubscription_idResume: {
        parameters: {
            query?: never;
            header: {
                "X-Idempotency-Key": string;
            };
            path: {
                subscription_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** @enum {string} */
                            billing_cycle?: "monthly" | "yearly";
                            cancel_at_period_end?: boolean;
                            /** Format: date-time */
                            created_at?: string;
                            /** Format: date-time */
                            current_period_end?: string;
                            /** Format: date-time */
                            current_period_start?: string;
                            id?: string;
                            is_trial?: boolean;
                            organization_id?: string;
                            plan_id?: string;
                            scheduled_change?: {
                                /** @enum {string} */
                                billing_cycle: "monthly" | "yearly";
                                /** Format: date-time */
                                change_at: string;
                                plan_id: string;
                            } | null;
                            /** @enum {string} */
                            status?: "TRIALING" | "ACTIVE" | "PAST_DUE" | "CANCELED" | "PAUSED";
                            /** Format: date-time */
                            trial_end?: string | null;
                            /** Format: date-time */
                            updated_at?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postBillingSubscriptionsBysubscription_idRetryPayment: {
        parameters: {
            query?: never;
            header: {
                "X-Idempotency-Key": string;
            };
            path: {
                subscription_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": Record<string, never> | null;
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            failure_message?: string;
                            invoice_id: string;
                            /** Format: uri */
                            next_action_url: string | null;
                            /** @enum {string} */
                            status: "paid" | "failed" | "requires_action";
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postBillingWebhook: {
        parameters: {
            query?: never;
            header: {
                "Stripe-Signature": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            received?: boolean;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getMcp: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            406: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postMcp: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: {
            content: {
                "application/json": {
                    [key: string]: unknown;
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        [key: string]: unknown;
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            406: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getNotifyNotifications: {
        parameters: {
            query?: {
                after?: string;
                include_total?: "true" | "false";
                limit?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            body?: string;
                            /** Format: date-time */
                            created_at?: string;
                            id?: string;
                            is_read?: boolean;
                            /** Format: date-time */
                            read_at?: string | null;
                            title?: string;
                            type?: string;
                            user_id?: string;
                        }[];
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getNotifyNotificationsBynotification_id: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                notification_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            body?: string;
                            /** Format: date-time */
                            created_at?: string;
                            id?: string;
                            is_read?: boolean;
                            /** Format: date-time */
                            read_at?: string | null;
                            title?: string;
                            type?: string;
                            user_id?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    deleteNotifyNotificationsBynotification_id: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                notification_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    patchNotifyNotificationsBynotification_idRead: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                notification_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            body?: string;
                            /** Format: date-time */
                            created_at?: string;
                            id?: string;
                            is_read?: boolean;
                            /** Format: date-time */
                            read_at?: string | null;
                            title?: string;
                            type?: string;
                            user_id?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postNotifyNotificationsMarkAllRead: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            message?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getNotifyNotificationsUnreadCount: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            unread_count?: number;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getNotifyWebhookEvents: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            description?: string;
                            event?: string;
                        }[];
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getNotifyWebhooks: {
        parameters: {
            query?: {
                after?: string;
                include_total?: "true" | "false";
                limit?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** Format: date-time */
                            created_at?: string;
                            events?: string[];
                            id?: string;
                            is_enabled?: boolean;
                            organization_id?: string;
                            /** Format: date-time */
                            updated_at?: string;
                            /** Format: uri */
                            url?: string;
                        }[];
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postNotifyWebhooks: {
        parameters: {
            query?: never;
            header: {
                "X-Idempotency-Key": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    events: ("organization.created" | "organization.updated" | "membership.created" | "membership.updated" | "membership.deleted" | "subscription.created" | "subscription.updated" | "subscription.cancelled")[];
                    /** @default true */
                    is_enabled?: boolean;
                    secret?: string;
                    /** Format: uri */
                    url: string;
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** Format: date-time */
                            created_at?: string;
                            events?: string[];
                            id?: string;
                            is_enabled?: boolean;
                            organization_id?: string;
                            /** Format: date-time */
                            updated_at?: string;
                            /** Format: uri */
                            url?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getNotifyWebhooksBywebhook_id: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                webhook_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** Format: date-time */
                            created_at?: string;
                            events?: string[];
                            id?: string;
                            is_enabled?: boolean;
                            organization_id?: string;
                            /** Format: date-time */
                            updated_at?: string;
                            /** Format: uri */
                            url?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    deleteNotifyWebhooksBywebhook_id: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                webhook_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    patchNotifyWebhooksBywebhook_id: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                webhook_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    events?: ("organization.created" | "organization.updated" | "membership.created" | "membership.updated" | "membership.deleted" | "subscription.created" | "subscription.updated" | "subscription.cancelled")[];
                    is_enabled?: boolean;
                    secret?: string;
                    /** Format: uri */
                    url?: string;
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** Format: date-time */
                            created_at?: string;
                            events?: string[];
                            id?: string;
                            is_enabled?: boolean;
                            organization_id?: string;
                            /** Format: date-time */
                            updated_at?: string;
                            /** Format: uri */
                            url?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getNotifyWebhooksBywebhook_idDeliveryAttempts: {
        parameters: {
            query?: {
                limit?: number;
            };
            header?: never;
            path: {
                webhook_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            attempt_count?: number;
                            /** Format: date-time */
                            created_at?: string;
                            event_key?: string | null;
                            event_type?: string;
                            http_status_code?: number | null;
                            /** Format: date-time */
                            next_retry_at?: string | null;
                            /** Format: date-time */
                            sent_at?: string | null;
                            /** @enum {string} */
                            status?: "PENDING" | "SENT" | "FAILED";
                        }[];
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postNotifyWebhooksBywebhook_idTest: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                webhook_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            error_message?: string | null;
                            response_time_ms?: number | null;
                            status_code?: number | null;
                            success?: boolean;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postTenancyMembershipInvitationsBymembership_invitation_idAccept: {
        parameters: {
            query?: never;
            header: {
                "X-Idempotency-Key": string;
            };
            path: {
                membership_invitation_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    token?: string;
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** Format: date-time */
                            accepted_at?: string | null;
                            /** Format: date-time */
                            created_at?: string;
                            /** Format: email */
                            email?: string;
                            /** Format: date-time */
                            expires_at?: string;
                            id?: string;
                            membership_id?: string;
                            organization_id?: string;
                            /** Format: date-time */
                            revoked_at?: string | null;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postTenancyMembershipInvitationsBymembership_invitation_idDecline: {
        parameters: {
            query?: never;
            header: {
                "X-Idempotency-Key": string;
            };
            path: {
                membership_invitation_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** Format: date-time */
                            accepted_at?: string | null;
                            /** Format: date-time */
                            created_at?: string;
                            /** Format: email */
                            email?: string;
                            /** Format: date-time */
                            expires_at?: string;
                            id?: string;
                            membership_id?: string;
                            organization_id?: string;
                            /** Format: date-time */
                            revoked_at?: string | null;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postTenancyMembershipInvitationsBymembership_invitation_idPreview: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                membership_invitation_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    token: string;
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            email_matches?: boolean | null;
                            /** Format: date-time */
                            expires_at?: string;
                            inviter_first_name?: string | null;
                            organization?: {
                                /** @enum {string} */
                                logo_color?: "sky" | "lavender" | "sage" | "peach" | "slate";
                                name?: string;
                                slug?: string | null;
                            };
                            role_name?: string;
                            signed_in?: boolean;
                            /** @enum {string} */
                            state?: "valid" | "accepted" | "expired" | "revoked";
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getTenancyOrganization: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** Format: date-time */
                            created_at?: string;
                            /** @enum {string} */
                            currency?: "INR" | "USD";
                            id?: string;
                            /** @enum {string} */
                            logo_color?: "sky" | "lavender" | "sage" | "peach" | "slate";
                            logo_url?: string | null;
                            name?: string;
                            owner_user_id?: string | null;
                            slug?: string;
                            /** @enum {string} */
                            status?: "ACTIVE" | "SUSPENDED" | "ARCHIVED";
                            timezone?: string;
                            /** @enum {string} */
                            type?: "PERSONAL" | "TEAM";
                            /** Format: date-time */
                            updated_at?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    deleteTenancyOrganization: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    patchTenancyOrganization: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /** @enum {string} */
                    logo_color?: "sky" | "lavender" | "sage" | "peach" | "slate";
                    name?: string;
                    slug?: string;
                    /** @enum {string} */
                    status?: "ACTIVE" | "SUSPENDED" | "ARCHIVED";
                    timezone?: string;
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** Format: date-time */
                            created_at?: string;
                            /** @enum {string} */
                            currency?: "INR" | "USD";
                            id?: string;
                            /** @enum {string} */
                            logo_color?: "sky" | "lavender" | "sage" | "peach" | "slate";
                            logo_url?: string | null;
                            name?: string;
                            owner_user_id?: string | null;
                            slug?: string;
                            /** @enum {string} */
                            status?: "ACTIVE" | "SUSPENDED" | "ARCHIVED";
                            timezone?: string;
                            /** @enum {string} */
                            type?: "PERSONAL" | "TEAM";
                            /** Format: date-time */
                            updated_at?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getTenancyOrganizationApiKeys: {
        parameters: {
            query?: {
                after?: string;
                limit?: number;
                order?: "asc" | "desc";
                q?: string;
                sort?: "name" | "created_at";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            can_manage?: boolean;
                            /** Format: date-time */
                            created_at?: string;
                            /** Format: date-time */
                            expires_at?: string | null;
                            id?: string;
                            key_prefix?: string;
                            /** Format: date-time */
                            last_used_at?: string | null;
                            name?: string;
                            organization_id?: string;
                            scopes?: string[];
                            /** @enum {string} */
                            status?: "ACTIVE" | "REVOKED";
                            /** Format: date-time */
                            updated_at?: string;
                        }[];
                        meta?: {
                            pagination: {
                                has_more?: boolean;
                                next?: string | null;
                                per_page?: number;
                            };
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postTenancyOrganizationApiKeys: {
        parameters: {
            query?: never;
            header: {
                "X-Idempotency-Key": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    expires_in_days?: number | null;
                    name: string;
                    scopes?: string[];
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            api_key?: {
                                can_manage?: boolean;
                                /** Format: date-time */
                                created_at?: string;
                                /** Format: date-time */
                                expires_at?: string | null;
                                id?: string;
                                key_prefix?: string;
                                /** Format: date-time */
                                last_used_at?: string | null;
                                name?: string;
                                organization_id?: string;
                                scopes?: string[];
                                /** @enum {string} */
                                status?: "ACTIVE" | "REVOKED";
                                /** Format: date-time */
                                updated_at?: string;
                            };
                            raw_key?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getTenancyOrganizationApiKeysByapi_key_id: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                api_key_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            can_manage?: boolean;
                            /** Format: date-time */
                            created_at?: string;
                            /** Format: date-time */
                            expires_at?: string | null;
                            id?: string;
                            key_prefix?: string;
                            /** Format: date-time */
                            last_used_at?: string | null;
                            name?: string;
                            organization_id?: string;
                            scopes?: string[];
                            /** @enum {string} */
                            status?: "ACTIVE" | "REVOKED";
                            /** Format: date-time */
                            updated_at?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    deleteTenancyOrganizationApiKeysByapi_key_id: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                api_key_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    patchTenancyOrganizationApiKeysByapi_key_id: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                api_key_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    name?: string;
                    /** @enum {string} */
                    status?: "ACTIVE" | "REVOKED";
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            can_manage?: boolean;
                            /** Format: date-time */
                            created_at?: string;
                            /** Format: date-time */
                            expires_at?: string | null;
                            id?: string;
                            key_prefix?: string;
                            /** Format: date-time */
                            last_used_at?: string | null;
                            name?: string;
                            organization_id?: string;
                            scopes?: string[];
                            /** @enum {string} */
                            status?: "ACTIVE" | "REVOKED";
                            /** Format: date-time */
                            updated_at?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postTenancyOrganizationApiKeysByapi_key_idRotate: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                api_key_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            api_key?: {
                                can_manage?: boolean;
                                /** Format: date-time */
                                created_at?: string;
                                /** Format: date-time */
                                expires_at?: string | null;
                                id?: string;
                                key_prefix?: string;
                                /** Format: date-time */
                                last_used_at?: string | null;
                                name?: string;
                                organization_id?: string;
                                scopes?: string[];
                                /** @enum {string} */
                                status?: "ACTIVE" | "REVOKED";
                                /** Format: date-time */
                                updated_at?: string;
                            };
                            raw_key?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getTenancyOrganizationAuditLogs: {
        parameters: {
            query?: {
                action?: string;
                actor_user_id?: string;
                after?: string;
                from?: string;
                include_total?: "true" | "false";
                limit?: number;
                organization_id?: string;
                resource_type?: string;
                to?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            action?: string;
                            actor_user_id?: string;
                            /** Format: date-time */
                            created_at?: string;
                            id?: string;
                            ip_address?: string | null;
                            metadata?: Record<string, never> | null;
                            organization_id?: string | null;
                            resource_id?: string;
                            resource_type?: string;
                            user_agent?: string | null;
                        }[];
                        meta?: {
                            pagination: {
                                estimated_total?: number;
                                has_more?: boolean;
                                next?: string | null;
                                per_page?: number;
                            };
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postTenancyOrganizationLeave: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    putTenancyOrganizationLogo: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    key: string;
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** Format: date-time */
                            created_at?: string;
                            /** @enum {string} */
                            currency?: "INR" | "USD";
                            id?: string;
                            /** @enum {string} */
                            logo_color?: "sky" | "lavender" | "sage" | "peach" | "slate";
                            logo_url?: string | null;
                            name?: string;
                            owner_user_id?: string | null;
                            slug?: string;
                            /** @enum {string} */
                            status?: "ACTIVE" | "SUSPENDED" | "ARCHIVED";
                            timezone?: string;
                            /** @enum {string} */
                            type?: "PERSONAL" | "TEAM";
                            /** Format: date-time */
                            updated_at?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    deleteTenancyOrganizationLogo: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getTenancyOrganizationMemberships: {
        parameters: {
            query?: {
                after?: string;
                include_ended?: "true" | "false";
                limit?: number;
                order?: "asc" | "desc";
                q?: string;
                role_id?: string;
                sort?: "name" | "created_at";
                status?: "invited" | "active" | "suspended";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            commission_percent?: number;
                            /** Format: date-time */
                            created_at?: string;
                            display_name?: string;
                            /** @enum {string|null} */
                            end_reason?: "mistake" | "duplicate" | "not_needed" | "other" | "left" | "account_deleted" | "declined" | "invitation_expired" | null;
                            /** Format: date-time */
                            ended_at?: string | null;
                            id?: string;
                            invitation?: {
                                /** Format: date-time */
                                expires_at?: string;
                                id?: string;
                            } | null;
                            is_owner?: boolean;
                            /** Format: date-time */
                            joined_at?: string | null;
                            organization_id?: string;
                            phone?: string | null;
                            role_ids?: string[];
                            staff_number?: number;
                            /** @enum {string} */
                            status?: "invited" | "active" | "suspended";
                            tone?: string;
                            /** Format: date-time */
                            updated_at?: string;
                            user?: {
                                avatar_url?: string | null;
                                /** Format: email */
                                email?: string;
                                first_name?: string | null;
                                id?: string;
                                /** Format: date-time */
                                last_active_at?: string | null;
                                last_name?: string | null;
                            };
                            user_id?: string;
                            work_ends_at?: string;
                            work_starts_at?: string;
                            working_days?: ("mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun")[];
                        }[];
                        meta?: {
                            counts_by_role?: {
                                count?: number;
                                name?: string;
                                role_id?: string;
                            }[];
                            pagination: {
                                estimated_total?: number;
                                has_more?: boolean;
                                next?: string | null;
                                per_page?: number;
                            };
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postTenancyOrganizationMemberships: {
        parameters: {
            query?: never;
            header: {
                "X-Idempotency-Key": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    emails: string[];
                    /** @default 7 */
                    expires_in_days?: number;
                    role_ids: string[];
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            invited_count?: number;
                            results?: {
                                debug_invitation_token?: string;
                                email?: string;
                                membership_id?: string | null;
                                /** @enum {string} */
                                result?: "invited" | "already_member" | "already_invited" | "invalid_email";
                            }[];
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getTenancyOrganizationMembershipsBymembership_id: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                membership_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            commission_percent?: number;
                            /** Format: date-time */
                            created_at?: string;
                            display_name?: string;
                            /** @enum {string|null} */
                            end_reason?: "mistake" | "duplicate" | "not_needed" | "other" | "left" | "account_deleted" | "declined" | "invitation_expired" | null;
                            /** Format: date-time */
                            ended_at?: string | null;
                            id?: string;
                            invitation?: {
                                /** Format: date-time */
                                expires_at?: string;
                                id?: string;
                            } | null;
                            is_owner?: boolean;
                            /** Format: date-time */
                            joined_at?: string | null;
                            organization_id?: string;
                            phone?: string | null;
                            role_ids?: string[];
                            staff_number?: number;
                            /** @enum {string} */
                            status?: "invited" | "active" | "suspended";
                            tone?: string;
                            /** Format: date-time */
                            updated_at?: string;
                            user?: {
                                avatar_url?: string | null;
                                /** Format: email */
                                email?: string;
                                first_name?: string | null;
                                id?: string;
                                /** Format: date-time */
                                last_active_at?: string | null;
                                last_name?: string | null;
                            };
                            user_id?: string;
                            work_ends_at?: string;
                            work_starts_at?: string;
                            working_days?: ("mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun")[];
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    deleteTenancyOrganizationMembershipsBymembership_id: {
        parameters: {
            query: {
                note?: string;
                reason: "mistake" | "duplicate" | "not_needed" | "other";
            };
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                membership_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    patchTenancyOrganizationMembershipsBymembership_id: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                membership_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    commission_percent?: number;
                    display_name?: string;
                    /** Format: date-time */
                    expected_updated_at?: string;
                    phone?: string | null;
                    role_ids?: string[];
                    /** @enum {string} */
                    status?: "active" | "suspended";
                    /** @enum {string} */
                    tone?: "butter" | "lavender" | "sky" | "sage" | "blush" | "mint" | "peach" | "plum" | "lime" | "slate" | "stone";
                    work_ends_at?: string;
                    work_starts_at?: string;
                    working_days?: ("mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun")[];
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            commission_percent?: number;
                            /** Format: date-time */
                            created_at?: string;
                            display_name?: string;
                            /** @enum {string|null} */
                            end_reason?: "mistake" | "duplicate" | "not_needed" | "other" | "left" | "account_deleted" | "declined" | "invitation_expired" | null;
                            /** Format: date-time */
                            ended_at?: string | null;
                            id?: string;
                            invitation?: {
                                /** Format: date-time */
                                expires_at?: string;
                                id?: string;
                            } | null;
                            is_owner?: boolean;
                            /** Format: date-time */
                            joined_at?: string | null;
                            organization_id?: string;
                            phone?: string | null;
                            role_ids?: string[];
                            staff_number?: number;
                            /** @enum {string} */
                            status?: "invited" | "active" | "suspended";
                            tone?: string;
                            /** Format: date-time */
                            updated_at?: string;
                            user?: {
                                avatar_url?: string | null;
                                /** Format: email */
                                email?: string;
                                first_name?: string | null;
                                id?: string;
                                /** Format: date-time */
                                last_active_at?: string | null;
                                last_name?: string | null;
                            };
                            user_id?: string;
                            work_ends_at?: string;
                            work_starts_at?: string;
                            working_days?: ("mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun")[];
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    deleteTenancyOrganizationMembershipsBymembership_idInvitation: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                membership_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postTenancyOrganizationMembershipsBymembership_idInvitationResend: {
        parameters: {
            query?: never;
            header: {
                "X-Idempotency-Key": string;
            };
            path: {
                membership_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /** @default 7 */
                    expires_in_days?: number;
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** Format: date-time */
                            accepted_at?: string | null;
                            /** Format: date-time */
                            created_at?: string;
                            debug_invitation_token?: string;
                            /** Format: email */
                            email?: string;
                            /** Format: date-time */
                            expires_at?: string;
                            id?: string;
                            membership_id?: string;
                            /** Format: date-time */
                            revoked_at?: string | null;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getTenancyOrganizationMembershipsBymembership_idPermissions: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                membership_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            permission_codes?: string[];
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postTenancyOrganizationMembershipsBymembership_idRestore: {
        parameters: {
            query?: never;
            header: {
                "X-Idempotency-Key": string;
            };
            path: {
                membership_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            commission_percent?: number;
                            /** Format: date-time */
                            created_at?: string;
                            display_name?: string;
                            /** @enum {string|null} */
                            end_reason?: "mistake" | "duplicate" | "not_needed" | "other" | "left" | "account_deleted" | "declined" | "invitation_expired" | null;
                            /** Format: date-time */
                            ended_at?: string | null;
                            id?: string;
                            invitation?: {
                                /** Format: date-time */
                                expires_at?: string;
                                id?: string;
                            } | null;
                            is_owner?: boolean;
                            /** Format: date-time */
                            joined_at?: string | null;
                            organization_id?: string;
                            phone?: string | null;
                            role_ids?: string[];
                            staff_number?: number;
                            /** @enum {string} */
                            status?: "invited" | "active" | "suspended";
                            tone?: string;
                            /** Format: date-time */
                            updated_at?: string;
                            user?: {
                                avatar_url?: string | null;
                                /** Format: email */
                                email?: string;
                                first_name?: string | null;
                                id?: string;
                                /** Format: date-time */
                                last_active_at?: string | null;
                                last_name?: string | null;
                            };
                            user_id?: string;
                            work_ends_at?: string;
                            work_starts_at?: string;
                            working_days?: ("mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun")[];
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getTenancyOrganizationNotificationPolicies: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** @enum {string} */
                            channel?: "EMAIL" | "SMS" | "WEB_PUSH" | "IN_APP";
                            /** Format: date-time */
                            created_at?: string;
                            default_enabled?: boolean;
                            id?: string;
                            is_mandatory?: boolean;
                            /** Format: date-time */
                            muted_until?: string | null;
                            notification_type?: string;
                            organization_id?: string;
                            /** Format: date-time */
                            updated_at?: string;
                        }[];
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postTenancyOrganizationNotificationPolicies: {
        parameters: {
            query?: never;
            header: {
                "X-Idempotency-Key": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /** @enum {string} */
                    channel: "EMAIL" | "SMS" | "WEB_PUSH" | "IN_APP";
                    /** @default true */
                    default_enabled?: boolean;
                    /** @default false */
                    is_mandatory?: boolean;
                    /** Format: date-time */
                    muted_until?: string | null;
                    /** @enum {string} */
                    notification_type: "system.welcome" | "system.maintenance" | "security.alert" | "billing.usage_threshold" | "billing.payment_succeeded" | "billing.payment_failed" | "membership.invite_accepted" | "membership.invite_declined" | "subscription.updated" | "webhook.delivery_failed" | "instagram.reconnect_required" | "automation.stopped" | "contact.details_left" | "membership.role_changed" | "membership.removed" | "report.weekly_summary" | "broadcast.done" | "automation.backfill_done" | "billing.trial_ending" | "billing.plan_choice_required" | "instagram.conversation_window_closing" | "automation.delivery_failing" | "automation.delivery_stopped" | "instagram.token_expiring" | "instagram.permission_missing" | "instagram.insights_refused" | "instagram.webhooks_silent" | "instagram.conversation_routing" | "automation.post_unavailable" | "broadcast.stopped";
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** @enum {string} */
                            channel?: "EMAIL" | "SMS" | "WEB_PUSH" | "IN_APP";
                            /** Format: date-time */
                            created_at?: string;
                            default_enabled?: boolean;
                            id?: string;
                            is_mandatory?: boolean;
                            /** Format: date-time */
                            muted_until?: string | null;
                            notification_type?: string;
                            organization_id?: string;
                            /** Format: date-time */
                            updated_at?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getTenancyOrganizationNotificationPoliciesBynotification_policy_id: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                notification_policy_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** @enum {string} */
                            channel?: "EMAIL" | "SMS" | "WEB_PUSH" | "IN_APP";
                            /** Format: date-time */
                            created_at?: string;
                            default_enabled?: boolean;
                            id?: string;
                            is_mandatory?: boolean;
                            /** Format: date-time */
                            muted_until?: string | null;
                            notification_type?: string;
                            organization_id?: string;
                            /** Format: date-time */
                            updated_at?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    deleteTenancyOrganizationNotificationPoliciesBynotification_policy_id: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                notification_policy_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    patchTenancyOrganizationNotificationPoliciesBynotification_policy_id: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                notification_policy_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    default_enabled?: boolean;
                    is_mandatory?: boolean;
                    /** Format: date-time */
                    muted_until?: string | null;
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** @enum {string} */
                            channel?: "EMAIL" | "SMS" | "WEB_PUSH" | "IN_APP";
                            /** Format: date-time */
                            created_at?: string;
                            default_enabled?: boolean;
                            id?: string;
                            is_mandatory?: boolean;
                            /** Format: date-time */
                            muted_until?: string | null;
                            notification_type?: string;
                            organization_id?: string;
                            /** Format: date-time */
                            updated_at?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getTenancyOrganizationRoles: {
        parameters: {
            query?: {
                after?: string;
                limit?: number;
                order?: "asc" | "desc";
                q?: string;
                sort?: "name" | "created_at";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** Format: date-time */
                            created_at?: string;
                            description?: string | null;
                            id?: string;
                            is_locked?: boolean;
                            is_system?: boolean;
                            member_count?: number;
                            name?: string;
                            tone?: string;
                            /** Format: date-time */
                            updated_at?: string;
                        }[];
                        meta?: {
                            pagination: {
                                has_more?: boolean;
                                next?: string | null;
                                per_page?: number;
                            };
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postTenancyOrganizationRoles: {
        parameters: {
            query?: never;
            header: {
                "X-Idempotency-Key": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    copy_from_role_id?: string;
                    description?: string | null;
                    name: string;
                    permission_codes?: string[];
                    /** @enum {string} */
                    tone?: "butter" | "lavender" | "sky" | "sage" | "blush" | "mint" | "peach" | "plum" | "lime" | "slate" | "stone";
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** Format: date-time */
                            created_at?: string;
                            description?: string | null;
                            id?: string;
                            is_locked?: boolean;
                            is_system?: boolean;
                            member_count?: number;
                            name?: string;
                            tone?: string;
                            /** Format: date-time */
                            updated_at?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getTenancyOrganizationRolesByrole_id: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                role_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** Format: date-time */
                            created_at?: string;
                            description?: string | null;
                            id?: string;
                            is_locked?: boolean;
                            is_system?: boolean;
                            member_count?: number;
                            name?: string;
                            tone?: string;
                            /** Format: date-time */
                            updated_at?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    deleteTenancyOrganizationRolesByrole_id: {
        parameters: {
            query: {
                note?: string;
                reason: "mistake" | "duplicate" | "not_needed" | "other";
            };
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                role_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    patchTenancyOrganizationRolesByrole_id: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                role_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    description?: string | null;
                    /** Format: date-time */
                    expected_updated_at?: string;
                    name?: string;
                    /** @enum {string} */
                    tone?: "butter" | "lavender" | "sky" | "sage" | "blush" | "mint" | "peach" | "plum" | "lime" | "slate" | "stone";
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** Format: date-time */
                            created_at?: string;
                            description?: string | null;
                            id?: string;
                            is_locked?: boolean;
                            is_system?: boolean;
                            member_count?: number;
                            name?: string;
                            tone?: string;
                            /** Format: date-time */
                            updated_at?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getTenancyOrganizationRolesByrole_idPermissions: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                role_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** Format: date-time */
                            created_at?: string;
                            permission_code?: string;
                        }[];
                        meta?: {
                            pagination: {
                                estimated_total?: number;
                                has_more?: boolean;
                                next?: string | null;
                                per_page?: number;
                            };
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    putTenancyOrganizationRolesByrole_idPermissions: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                role_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    permission_codes: string[];
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** Format: date-time */
                            created_at?: string;
                            permission_code?: string;
                        }[];
                        meta?: {
                            pagination: {
                                estimated_total?: number;
                                has_more?: boolean;
                                next?: string | null;
                                per_page?: number;
                            };
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postTenancyOrganizationRolesByrole_idRestore: {
        parameters: {
            query?: never;
            header: {
                "X-Idempotency-Key": string;
            };
            path: {
                role_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** Format: date-time */
                            created_at?: string;
                            description?: string | null;
                            id?: string;
                            is_locked?: boolean;
                            is_system?: boolean;
                            member_count?: number;
                            name?: string;
                            tone?: string;
                            /** Format: date-time */
                            updated_at?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getTenancyOrganizationSettings: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** Format: date-time */
                            created_at?: string;
                            is_email_notifications_enabled?: boolean;
                            organization_id?: string;
                            security_policy?: Record<string, never>;
                            /** Format: date-time */
                            updated_at?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    patchTenancyOrganizationSettings: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /** @enum {string} */
                    default_locale?: "en" | "es";
                    is_email_notifications_enabled?: boolean;
                    security_policy?: {
                        [key: string]: string | number | boolean | (null);
                    };
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** Format: date-time */
                            created_at?: string;
                            is_email_notifications_enabled?: boolean;
                            organization_id?: string;
                            security_policy?: Record<string, never>;
                            /** Format: date-time */
                            updated_at?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postTenancyOrganizationTransferOwnership: {
        parameters: {
            query?: never;
            header: {
                "X-Idempotency-Key": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    former_owner_role_id?: string;
                    new_owner_user_id: string;
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            commission_percent?: number;
                            /** Format: date-time */
                            created_at?: string;
                            display_name?: string;
                            /** @enum {string|null} */
                            end_reason?: "mistake" | "duplicate" | "not_needed" | "other" | "left" | "account_deleted" | "declined" | "invitation_expired" | null;
                            /** Format: date-time */
                            ended_at?: string | null;
                            id?: string;
                            invitation?: {
                                /** Format: date-time */
                                expires_at?: string;
                                id?: string;
                            } | null;
                            is_owner?: boolean;
                            /** Format: date-time */
                            joined_at?: string | null;
                            organization_id?: string;
                            phone?: string | null;
                            role_ids?: string[];
                            staff_number?: number;
                            /** @enum {string} */
                            status?: "invited" | "active" | "suspended";
                            tone?: string;
                            /** Format: date-time */
                            updated_at?: string;
                            user?: {
                                avatar_url?: string | null;
                                /** Format: email */
                                email?: string;
                                first_name?: string | null;
                                id?: string;
                                /** Format: date-time */
                                last_active_at?: string | null;
                                last_name?: string | null;
                            };
                            user_id?: string;
                            work_ends_at?: string;
                            work_starts_at?: string;
                            working_days?: ("mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun")[];
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postTenancyOrganizations: {
        parameters: {
            query?: never;
            header: {
                "X-Idempotency-Key": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /** @enum {string} */
                    logo_color?: "sky" | "lavender" | "sage" | "peach" | "slate";
                    name: string;
                    slug?: string;
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** Format: date-time */
                            created_at?: string;
                            /** @enum {string} */
                            currency?: "INR" | "USD";
                            id?: string;
                            /** @enum {string} */
                            logo_color?: "sky" | "lavender" | "sage" | "peach" | "slate";
                            logo_url?: string | null;
                            name?: string;
                            owner_user_id?: string | null;
                            slug?: string;
                            /** @enum {string} */
                            status?: "ACTIVE" | "SUSPENDED" | "ARCHIVED";
                            timezone?: string;
                            /** @enum {string} */
                            type?: "PERSONAL" | "TEAM";
                            /** Format: date-time */
                            updated_at?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getTenancyOrganizationsBySlugByslug: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                slug: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** Format: date-time */
                            created_at?: string;
                            /** @enum {string} */
                            currency?: "INR" | "USD";
                            id?: string;
                            /** @enum {string} */
                            logo_color?: "sky" | "lavender" | "sage" | "peach" | "slate";
                            logo_url?: string | null;
                            name?: string;
                            owner_user_id?: string | null;
                            slug?: string;
                            /** @enum {string} */
                            status?: "ACTIVE" | "SUSPENDED" | "ARCHIVED";
                            timezone?: string;
                            /** @enum {string} */
                            type?: "PERSONAL" | "TEAM";
                            /** Format: date-time */
                            updated_at?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getTenancyPermissions: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            category?: string;
                            code?: string;
                            /** Format: date-time */
                            created_at?: string;
                            description?: string | null;
                            name?: string;
                        }[];
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postUploads: {
        parameters: {
            query?: never;
            header: {
                "X-Idempotency-Key": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    content_type: string;
                    file_name: string;
                    file_size: number;
                    /** @enum {string} */
                    for: "user" | "organization";
                    organization_id?: string;
                    /** @enum {string} */
                    purpose: "avatar" | "organization-logo" | "user-file" | "organization-file" | "message-media";
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** Format: date-time */
                            expires_at?: string;
                            key?: string;
                            /** Format: uri */
                            upload_url?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getUploadsByupload_id: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                upload_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** Format: date-time */
                            created_at?: string;
                            /** Format: uri */
                            download_url?: string | null;
                            file_name?: string;
                            file_size?: number;
                            id?: string;
                            mime_type?: string;
                            organization_id?: string | null;
                            status?: string;
                            storage_provider?: string;
                            /** Format: date-time */
                            updated_at?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    deleteUploadsByupload_id: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                upload_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postUploadsByupload_idConfirm: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                upload_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** Format: date-time */
                            created_at?: string;
                            file_name?: string;
                            file_size?: number;
                            id?: string;
                            mime_type?: string;
                            organization_id?: string | null;
                            status?: string;
                            storage_provider?: string;
                            /** Format: date-time */
                            updated_at?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getUsers: {
        parameters: {
            query?: {
                after?: string;
                include_total?: "true" | "false";
                limit?: number;
                search?: string;
                status?: "ACTIVE" | "SUSPENDED" | "DELETED";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            avatar_url?: string | null;
                            /** Format: date-time */
                            created_at?: string;
                            /** Format: email */
                            email?: string;
                            first_name?: string | null;
                            /** @enum {string|null} */
                            goal?: "comments" | "email" | "sell" | "support" | null;
                            id?: string;
                            instagram_handle?: string | null;
                            is_email_verified?: boolean;
                            is_mfa_enabled?: boolean;
                            last_name?: string | null;
                            /** @enum {string} */
                            presence?: "online" | "busy" | "away";
                            /** @enum {string} */
                            status?: "ACTIVE" | "LOCKED" | "SUSPENDED";
                            /** Format: date-time */
                            updated_at?: string;
                        }[];
                        meta?: {
                            pagination: {
                                estimated_total?: number;
                                has_more?: boolean;
                                next?: string | null;
                                per_page?: number;
                            };
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getUsersByuser_id: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                user_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            avatar_url?: string | null;
                            /** Format: date-time */
                            created_at?: string;
                            /** Format: email */
                            email?: string;
                            first_name?: string | null;
                            /** @enum {string|null} */
                            goal?: "comments" | "email" | "sell" | "support" | null;
                            id?: string;
                            instagram_handle?: string | null;
                            is_email_verified?: boolean;
                            is_mfa_enabled?: boolean;
                            last_name?: string | null;
                            /** @enum {string} */
                            presence?: "online" | "busy" | "away";
                            /** @enum {string} */
                            status?: "ACTIVE" | "LOCKED" | "SUSPENDED";
                            /** Format: date-time */
                            updated_at?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    deleteUsersByuser_id: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                user_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    patchUsersByuser_id: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                user_id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    first_name?: string | null;
                    last_name?: string | null;
                    /** @enum {string} */
                    status?: "ACTIVE" | "SUSPENDED";
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            avatar_url?: string | null;
                            /** Format: date-time */
                            created_at?: string;
                            /** Format: email */
                            email?: string;
                            first_name?: string | null;
                            /** @enum {string|null} */
                            goal?: "comments" | "email" | "sell" | "support" | null;
                            id?: string;
                            instagram_handle?: string | null;
                            is_email_verified?: boolean;
                            is_mfa_enabled?: boolean;
                            last_name?: string | null;
                            /** @enum {string} */
                            presence?: "online" | "busy" | "away";
                            /** @enum {string} */
                            status?: "ACTIVE" | "LOCKED" | "SUSPENDED";
                            /** Format: date-time */
                            updated_at?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postUsersByuser_idSuspend: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                user_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            avatar_url?: string | null;
                            /** Format: date-time */
                            created_at?: string;
                            /** Format: email */
                            email?: string;
                            first_name?: string | null;
                            /** @enum {string|null} */
                            goal?: "comments" | "email" | "sell" | "support" | null;
                            id?: string;
                            instagram_handle?: string | null;
                            is_email_verified?: boolean;
                            is_mfa_enabled?: boolean;
                            last_name?: string | null;
                            /** @enum {string} */
                            presence?: "online" | "busy" | "away";
                            /** @enum {string} */
                            status?: "ACTIVE" | "LOCKED" | "SUSPENDED";
                            /** Format: date-time */
                            updated_at?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postUsersByuser_idUnsuspend: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path: {
                user_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            avatar_url?: string | null;
                            /** Format: date-time */
                            created_at?: string;
                            /** Format: email */
                            email?: string;
                            first_name?: string | null;
                            /** @enum {string|null} */
                            goal?: "comments" | "email" | "sell" | "support" | null;
                            id?: string;
                            instagram_handle?: string | null;
                            is_email_verified?: boolean;
                            is_mfa_enabled?: boolean;
                            last_name?: string | null;
                            /** @enum {string} */
                            presence?: "online" | "busy" | "away";
                            /** @enum {string} */
                            status?: "ACTIVE" | "LOCKED" | "SUSPENDED";
                            /** Format: date-time */
                            updated_at?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getUsersMe: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            avatar_url?: string | null;
                            /** Format: date-time */
                            created_at?: string;
                            /** Format: email */
                            email?: string;
                            first_name?: string | null;
                            /** @enum {string|null} */
                            goal?: "comments" | "email" | "sell" | "support" | null;
                            id?: string;
                            instagram_handle?: string | null;
                            is_email_verified?: boolean;
                            is_mfa_enabled?: boolean;
                            last_name?: string | null;
                            /** @enum {string} */
                            presence?: "online" | "busy" | "away";
                            /** @enum {string} */
                            status?: "ACTIVE" | "LOCKED" | "SUSPENDED";
                            /** Format: date-time */
                            updated_at?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    deleteUsersMe: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    patchUsersMe: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    avatar_key?: string;
                    first_name?: string | null;
                    /** @enum {string|null} */
                    goal?: "comments" | "email" | "sell" | "support" | null;
                    instagram_handle?: string | null;
                    job_title?: string | null;
                    last_name?: string | null;
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            avatar_url?: string | null;
                            /** Format: date-time */
                            created_at?: string;
                            /** Format: email */
                            email?: string;
                            first_name?: string | null;
                            /** @enum {string|null} */
                            goal?: "comments" | "email" | "sell" | "support" | null;
                            id?: string;
                            instagram_handle?: string | null;
                            is_email_verified?: boolean;
                            is_mfa_enabled?: boolean;
                            last_name?: string | null;
                            /** @enum {string} */
                            presence?: "online" | "busy" | "away";
                            /** @enum {string} */
                            status?: "ACTIVE" | "LOCKED" | "SUSPENDED";
                            /** Format: date-time */
                            updated_at?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    putUsersMeAvatar: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    avatar_key: string;
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            avatar_url?: string | null;
                            /** Format: date-time */
                            created_at?: string;
                            /** Format: email */
                            email?: string;
                            first_name?: string | null;
                            /** @enum {string|null} */
                            goal?: "comments" | "email" | "sell" | "support" | null;
                            id?: string;
                            instagram_handle?: string | null;
                            is_email_verified?: boolean;
                            is_mfa_enabled?: boolean;
                            last_name?: string | null;
                            /** @enum {string} */
                            presence?: "online" | "busy" | "away";
                            /** @enum {string} */
                            status?: "ACTIVE" | "LOCKED" | "SUSPENDED";
                            /** Format: date-time */
                            updated_at?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    deleteUsersMeAvatar: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postUsersMeBugReports: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    app_version?: string | null;
                    description: string;
                    /** @enum {string} */
                    input_method: "typed" | "voice" | "mixed";
                    /** Format: starts_with */
                    page_path?: string | null;
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            app_version?: string | null;
                            /** Format: date-time */
                            created_at: string;
                            description: string;
                            id: string;
                            /** @enum {string} */
                            input_method: "typed" | "voice" | "mixed";
                            organization_id?: string | null;
                            page_path?: string | null;
                            reporter_name?: string | null;
                            user_id: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postUsersMeDataExport: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** Format: date-time */
                            completed_at?: string | null;
                            /** Format: date-time */
                            created_at: string;
                            download_url?: string | null;
                            error_code?: string | null;
                            /** Format: date-time */
                            expires_at?: string | null;
                            /** Format: date-time */
                            failed_at?: string | null;
                            id: string;
                            /** @enum {string} */
                            status: "pending" | "processing" | "completed" | "failed";
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getUsersMeDataExportBydata_export_id: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                data_export_id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** Format: date-time */
                            completed_at?: string | null;
                            /** Format: date-time */
                            created_at: string;
                            download_url?: string | null;
                            error_code?: string | null;
                            /** Format: date-time */
                            expires_at?: string | null;
                            /** Format: date-time */
                            failed_at?: string | null;
                            id: string;
                            /** @enum {string} */
                            status: "pending" | "processing" | "completed" | "failed";
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postUsersMeEmailConfirmation: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": Record<string, never>;
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** Format: date-time */
                            expires_at?: string;
                            resend_after_seconds?: number;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getUsersMeMembershipInvitations: {
        parameters: {
            query?: {
                after?: string;
                limit?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** Format: date-time */
                            created_at?: string;
                            /** Format: date-time */
                            expires_at?: string;
                            id?: string;
                            inviter_name?: string | null;
                            organization?: {
                                id?: string;
                                logo_url?: string | null;
                                name?: string;
                                slug?: string | null;
                            };
                            role_names?: string[];
                        }[];
                        meta?: {
                            pagination: {
                                has_more?: boolean;
                                next?: string | null;
                                per_page?: number;
                            };
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getUsersMeNotificationPreferences: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            kinds?: {
                                channels?: {
                                    /** @enum {string} */
                                    channel?: "EMAIL" | "IN_APP" | "WEB_PUSH";
                                    is_default?: boolean;
                                    is_enabled?: boolean;
                                    is_locked?: boolean;
                                }[];
                                /** @enum {string} */
                                kind?: "automation_problem" | "contact_details_left" | "team_change" | "billing" | "weekly_summary" | "broadcast_or_past_comments_done" | "instagram_conversation_window_closing";
                                types?: string[];
                            }[];
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    putUsersMeNotificationPreferences: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    kinds: {
                        /** @enum {string} */
                        channel: "EMAIL" | "IN_APP" | "WEB_PUSH";
                        is_enabled: boolean;
                        /** @enum {string} */
                        kind: "automation_problem" | "contact_details_left" | "team_change" | "billing" | "weekly_summary" | "broadcast_or_past_comments_done" | "instagram_conversation_window_closing" | "direct_message_limit" | "instagram_conversation_new_message";
                    }[];
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            kinds?: {
                                channels?: {
                                    /** @enum {string} */
                                    channel?: "EMAIL" | "IN_APP" | "WEB_PUSH";
                                    is_default?: boolean;
                                    is_enabled?: boolean;
                                    is_locked?: boolean;
                                }[];
                                /** @enum {string} */
                                kind?: "automation_problem" | "contact_details_left" | "team_change" | "billing" | "weekly_summary" | "broadcast_or_past_comments_done" | "instagram_conversation_window_closing";
                                types?: string[];
                            }[];
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    postUsersMeOnboardingComplete: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getUsersMeOrganizations: {
        parameters: {
            query?: {
                after?: string;
                limit?: number;
                q?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            channel_accounts_count?: number;
                            /** Format: date-time */
                            created_at?: string;
                            /** @enum {string} */
                            currency?: "INR" | "USD";
                            id?: string;
                            live_automations_count?: number;
                            /** @enum {string} */
                            logo_color?: "sky" | "lavender" | "sage" | "peach" | "slate";
                            logo_url?: string | null;
                            members_count?: number;
                            name?: string;
                            owner_user_id?: string | null;
                            role?: {
                                id?: string;
                                name?: string;
                            } | null;
                            slug?: string;
                            /** @enum {string} */
                            status?: "ACTIVE" | "SUSPENDED" | "ARCHIVED";
                            timezone?: string;
                            /** @enum {string} */
                            type?: "PERSONAL" | "TEAM";
                            /** Format: date-time */
                            updated_at?: string;
                        }[];
                        meta?: {
                            pagination: {
                                has_more?: boolean;
                                next?: string | null;
                                per_page?: number;
                            };
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    putUsersMePresence: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /** @enum {string} */
                    presence: "online" | "busy" | "away";
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            avatar_url?: string | null;
                            /** Format: date-time */
                            created_at?: string;
                            /** Format: email */
                            email?: string;
                            first_name?: string | null;
                            /** @enum {string|null} */
                            goal?: "comments" | "email" | "sell" | "support" | null;
                            id?: string;
                            instagram_handle?: string | null;
                            is_email_verified?: boolean;
                            is_mfa_enabled?: boolean;
                            last_name?: string | null;
                            /** @enum {string} */
                            presence?: "online" | "busy" | "away";
                            /** @enum {string} */
                            status?: "ACTIVE" | "LOCKED" | "SUSPENDED";
                            /** Format: date-time */
                            updated_at?: string;
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getUsersMeSettings: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** @enum {string|null} */
                            analytics_consent: "granted" | "denied" | null;
                            /** Format: date-time */
                            analytics_consent_at: string | null;
                            analytics_consent_version: number | null;
                            is_dark_mode_enabled: boolean;
                            is_notifications_enabled: boolean;
                            is_reduce_motion_enabled: boolean;
                            language: string;
                            preferred_locales: string[];
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    patchUsersMeSettings: {
        parameters: {
            query?: never;
            header?: {
                "X-Idempotency-Key"?: string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": {
                    /** @enum {string} */
                    analytics_consent?: "granted" | "denied";
                    analytics_consent_version?: number;
                    default_organization_id?: string | null;
                    is_dark_mode_enabled?: boolean;
                    is_notifications_enabled?: boolean;
                    is_reduce_motion_enabled?: boolean;
                    language?: string;
                    preferred_locales?: string[];
                };
            };
        };
        responses: {
            200: {
                headers: {
                    "X-Idempotency-Replay"?: "true";
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        data?: {
                            /** @enum {string|null} */
                            analytics_consent: "granted" | "denied" | null;
                            /** Format: date-time */
                            analytics_consent_at: string | null;
                            analytics_consent_version: number | null;
                            is_dark_mode_enabled: boolean;
                            is_notifications_enabled: boolean;
                            is_reduce_motion_enabled: boolean;
                            language: string;
                            preferred_locales: string[];
                        };
                        meta?: {
                            request_id: string;
                        };
                    };
                };
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            409: components["responses"]["ApiError"];
            413: components["responses"]["ApiError"];
            415: components["responses"]["ApiError"];
            422: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getLBytracked_link_code: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                tracked_link_code: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            302: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            400: components["responses"]["ApiError"];
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getLivez: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        status?: string;
                    };
                };
            };
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
    getReadyz: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": {
                        bullmq?: string;
                        database?: string;
                        dlq_depth?: number;
                        draining?: boolean;
                        latencyMs?: {
                            bullmq?: number | null;
                            database?: number | null;
                            redis?: number | null;
                        };
                        mail_outbox_pending?: number;
                        migration_version?: string | null;
                        redis?: string;
                        status?: string;
                        worker_queues?: {
                            last_job_at?: string | null;
                            queue?: string;
                        }[];
                    };
                };
            };
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
            429: components["responses"]["ApiError"];
            500: components["responses"]["ApiError"];
        };
    };
}
