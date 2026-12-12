import { ConversationPage } from './ConversationPage.tsx';

/**
 * Conversation route — lazy loaded; renders in the inbox layout's pane.
 * Exports `Component` for the router's lazy() resolution.
 */
export function Component() {
  return <ConversationPage />;
}
