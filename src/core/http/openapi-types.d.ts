/**
 * meepzo-be's API (OpenAPI 9.5.1) as TypeScript types — generated, never edited.
 *
 * Written by `pnpm api:types` (tooling/codegen/api-types.mjs) from meepzo-be's OpenAPI
 * document; `pnpm api:types:check` fails when it drifts. Read through `src/core/http/api.ts`.
 */
/** Every route, keyed by its full path (`/api/v1/...`), with each method's operation. */
export interface paths {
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
    "/api/v1/auth/login": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Login with email and password */
        post: operations["postAuthLogin"];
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
        patch?: never;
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
    "/api/v1/auth/password/change": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Change current password */
        post: operations["postAuthPasswordChange"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/password/forgot": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Request password reset */
        post: operations["postAuthPasswordForgot"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/password/reset": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Reset password with token */
        post: operations["postAuthPasswordReset"];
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
        /** Add member by email */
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
        /** Replace notification preferences */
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
                reason?: string;
                /** @enum {string} */
                type: "request_error" | "validation_error";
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
                            expires_in_minutes?: number;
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
    postAuthLogin: {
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
                    password: string;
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
                            method_type?: "PASSWORD" | "EMAIL_CODE" | "OAUTH" | "MFA_TOTP" | "MFA_SMS" | "MFA_EMAIL";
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
                            method_type?: "PASSWORD" | "EMAIL_CODE" | "OAUTH" | "MFA_TOTP" | "MFA_SMS" | "MFA_EMAIL";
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
                                /** Format: date-time */
                                created_at?: string;
                                currency?: string;
                                id?: string;
                                logo_url?: string | null;
                                name?: string;
                                owner_user_id?: string | null;
                                plan_access?: {
                                    /** Format: date-time */
                                    grace_ends_at: string | null;
                                    /** @enum {string} */
                                    state: "active" | "grace" | "read_only";
                                };
                                slug?: string;
                                specialties?: ("skin" | "hair" | "dental" | "gynac" | "physio" | "general")[];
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
                                id?: string;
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
                    mfa_session_token: string;
                    recovery_code?: string;
                    totp_code?: string;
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
            query?: never;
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
    postAuthPasswordChange: {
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
                    current_password: string;
                    new_password: string;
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
    postAuthPasswordForgot: {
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
    postAuthPasswordReset: {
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
                    password: string;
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
                    password: string;
                } | {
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
                                /** Format: date-time */
                                created_at?: string;
                                currency?: string;
                                id?: string;
                                logo_url?: string | null;
                                name?: string;
                                owner_user_id?: string | null;
                                plan_access?: {
                                    /** Format: date-time */
                                    grace_ends_at: string | null;
                                    /** @enum {string} */
                                    state: "active" | "grace" | "read_only";
                                };
                                slug?: string;
                                specialties?: ("skin" | "hair" | "dental" | "gynac" | "physio" | "general")[];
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
                                /** Format: date-time */
                                created_at?: string;
                                currency?: string;
                                id?: string;
                                logo_url?: string | null;
                                name?: string;
                                owner_user_id?: string | null;
                                plan_access?: {
                                    /** Format: date-time */
                                    grace_ends_at: string | null;
                                    /** @enum {string} */
                                    state: "active" | "grace" | "read_only";
                                };
                                slug?: string;
                                specialties?: ("skin" | "hair" | "dental" | "gynac" | "physio" | "general")[];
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
                content?: never;
            };
            401: components["responses"]["ApiError"];
            403: components["responses"]["ApiError"];
            404: components["responses"]["ApiError"];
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
                            id?: string;
                            is_active?: boolean;
                            name?: string;
                            price_monthly?: string;
                            price_yearly?: string | null;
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
                            id?: string;
                            is_active?: boolean;
                            name?: string;
                            price_monthly?: string;
                            price_yearly?: string | null;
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
                            organization_id?: string;
                            plan_id?: string;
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
                            organization_id?: string;
                            plan_id?: string;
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
                            organization_id?: string;
                            plan_id?: string;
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
                            organization_id?: string;
                            plan_id?: string;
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
                            organization_id?: string;
                            plan_id?: string;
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
                            organization_id?: string;
                            plan_id?: string;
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
                            currency?: string;
                            id?: string;
                            logo_url?: string | null;
                            name?: string;
                            owner_user_id?: string | null;
                            slug?: string;
                            specialties?: ("skin" | "hair" | "dental" | "gynac" | "physio" | "general")[];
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
                    name?: string;
                    slug?: string;
                    specialties?: ("skin" | "hair" | "dental" | "gynac" | "physio" | "general")[];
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
                            currency?: string;
                            id?: string;
                            logo_url?: string | null;
                            name?: string;
                            owner_user_id?: string | null;
                            slug?: string;
                            specialties?: ("skin" | "hair" | "dental" | "gynac" | "physio" | "general")[];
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
                    scopes: string[];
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
                            /** Format: date-time */
                            expires_at?: string | null;
                            id?: string;
                            key?: string;
                            key_prefix?: string;
                            /** Format: date-time */
                            last_used_at?: string | null;
                            name?: string;
                            organization_id?: string;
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
                            /** Format: date-time */
                            created_at?: string;
                            /** Format: date-time */
                            expires_at?: string | null;
                            id?: string;
                            key?: string;
                            key_prefix?: string;
                            /** Format: date-time */
                            last_used_at?: string | null;
                            name?: string;
                            organization_id?: string;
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
                            currency?: string;
                            id?: string;
                            logo_url?: string | null;
                            name?: string;
                            owner_user_id?: string | null;
                            slug?: string;
                            specialties?: ("skin" | "hair" | "dental" | "gynac" | "physio" | "general")[];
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
                branch_id?: string;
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
                            branch_ids?: string[];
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
                                last_name?: string | null;
                            };
                            user_id?: string;
                            work_ends_at?: string;
                            work_starts_at?: string;
                            working_days?: ("mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun")[];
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
                    branch_ids?: string[];
                    commission_percent?: number;
                    /** Format: email */
                    email: string;
                    /** @default 7 */
                    expires_in_days?: number;
                    phone?: string | null;
                    role_ids: string[];
                    /** @enum {string} */
                    tone?: "butter" | "lav" | "sky" | "sage" | "blush" | "mint" | "peach" | "plum" | "lime" | "slate" | "stone";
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
                            branch_ids?: string[];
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
                                debug_invitation_token?: string;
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
                            branch_ids?: string[];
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
                    branch_ids?: string[];
                    commission_percent?: number;
                    display_name?: string;
                    /** Format: date-time */
                    expected_updated_at?: string;
                    phone?: string | null;
                    role_ids?: string[];
                    /** @enum {string} */
                    status?: "active" | "suspended";
                    /** @enum {string} */
                    tone?: "butter" | "lav" | "sky" | "sage" | "blush" | "mint" | "peach" | "plum" | "lime" | "slate" | "stone";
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
                            branch_ids?: string[];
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
                            branch_ids?: string[];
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
                    notification_type: "system.welcome" | "system.maintenance" | "security.alert" | "billing.usage_threshold" | "billing.payment_succeeded" | "billing.payment_failed" | "membership.invite_accepted" | "membership.invite_declined" | "subscription.updated" | "webhook.delivery_failed";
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
                    tone?: "butter" | "lav" | "sky" | "sage" | "blush" | "mint" | "peach" | "plum" | "lime" | "slate" | "stone";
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
                    tone?: "butter" | "lav" | "sky" | "sage" | "blush" | "mint" | "peach" | "plum" | "lime" | "slate" | "stone";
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
                            branch_ids?: string[];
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
                    name: string;
                    slug: string;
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
                            currency?: string;
                            id?: string;
                            logo_url?: string | null;
                            name?: string;
                            owner_user_id?: string | null;
                            slug?: string;
                            specialties?: ("skin" | "hair" | "dental" | "gynac" | "physio" | "general")[];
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
                            currency?: string;
                            id?: string;
                            logo_url?: string | null;
                            name?: string;
                            owner_user_id?: string | null;
                            slug?: string;
                            specialties?: ("skin" | "hair" | "dental" | "gynac" | "physio" | "general")[];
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
                    purpose: "avatar" | "organization-logo" | "user-file" | "organization-file";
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
                            id?: string;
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
                            id?: string;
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
                            id?: string;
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
                            id?: string;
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
                            id?: string;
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
                            id?: string;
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
                            id?: string;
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
                            id?: string;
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
                            /** @enum {string} */
                            channel?: "EMAIL" | "SMS" | "WEB_PUSH" | "IN_APP";
                            is_enabled?: boolean;
                            notification_type?: string;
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
                    preferences: {
                        /** @enum {string} */
                        channel: "EMAIL" | "SMS" | "WEB_PUSH" | "IN_APP";
                        is_enabled: boolean;
                        /** @enum {string} */
                        notification_type: "system.welcome" | "system.maintenance" | "security.alert" | "billing.usage_threshold" | "billing.payment_succeeded" | "billing.payment_failed" | "membership.invite_accepted" | "membership.invite_declined" | "subscription.updated" | "webhook.delivery_failed";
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
                            /** @enum {string} */
                            channel?: "EMAIL" | "SMS" | "WEB_PUSH" | "IN_APP";
                            is_enabled?: boolean;
                            notification_type?: string;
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
                            currency?: string;
                            id?: string;
                            logo_url?: string | null;
                            name?: string;
                            owner_user_id?: string | null;
                            slug?: string;
                            specialties?: ("skin" | "hair" | "dental" | "gynac" | "physio" | "general")[];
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
                            id?: string;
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
