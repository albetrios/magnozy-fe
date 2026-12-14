/**
 * Single icon surface for app code. Every icon import goes through here
 * (enforced by eslint no-restricted-imports), so the app names its icons in one
 * file: each export is the Lucide glyph under the app's name for it (a
 * one-file icon-library swap, should one ever be wanted). Vendored shadcn
 * primitives (components/ui) import lucide directly.
 */
import {
  AlertCircle as LuAlertCircle,
  AlertTriangle as LuAlertTriangle,
  ArrowDown as LuArrowDown,
  ArrowDownLeft as LuArrowDownLeft,
  ArrowLeft as LuArrowLeft,
  ArrowLeftRight as LuArrowLeftRight,
  ArrowRight as LuArrowRight,
  ArrowUp as LuArrowUp,
  ArrowUpDown as LuArrowUpDown,
  ArrowUpRight as LuArrowUpRight,
  Bell as LuBell,
  BellOff as LuBellOff,
  Bookmark as LuBookmark,
  Boxes as LuBoxes,
  Brush as LuBrush,
  BrushCleaning as LuBrushCleaning,
  Bug as LuBug,
  Building2 as LuBuilding,
  Calendar as LuCalendar,
  Camera as LuCamera,
  Check as LuCheck,
  CheckCircle2 as LuCheckCircle,
  ChevronDown as LuChevronDown,
  ChevronLeft as LuChevronLeft,
  ChevronRight as LuChevronRight,
  ChevronsLeft as LuChevronsLeft,
  ChevronsRight as LuChevronsRight,
  ChevronsUpDown as LuChevronsUpDown,
  ChevronUp as LuChevronUp,
  CircleHelp as LuCircleHelp,
  Clapperboard as LuClapperboard,
  ClipboardList as LuClipboardList,
  Clock as LuClock,
  Code as LuCode,
  Columns3 as LuColumns,
  Compass as LuCompass,
  Copy as LuCopy,
  CreditCard as LuCreditCard,
  Crown as LuCrown,
  Download as LuDownload,
  EllipsisVertical as LuMoreVertical,
  ExternalLink as LuExternalLink,
  Eye as LuEye,
  EyeOff as LuEyeOff,
  Factory as LuFactory,
  File as LuFile,
  Fingerprint as LuFingerprint,
  FolderOpen as LuFolderOpen,
  Funnel as LuFunnel,
  GripVertical as LuGripVertical,
  Hand as LuHand,
  Hash as LuHash,
  Heart as LuHeart,
  HeartPulse as LuHeartPulse,
  House as LuHouse,
  Image as LuImage,
  Inbox as LuInbox,
  Info as LuInfo,
  Key as LuKey,
  Keyboard as LuKeyboard,
  Laptop as LuLaptop,
  Layers as LuLayers,
  LayoutGrid as LuLayoutGrid,
  Link as LuLink,
  ListFilter as LuListFilter,
  Lock as LuLock,
  LogOut as LuLogOut,
  Mail as LuMail,
  MapPin as LuMapPin,
  Maximize2 as LuMaximize,
  Megaphone as LuMegaphone,
  Menu as LuMenu,
  MessageCircle as LuMessageCircle,
  MessageSquare as LuMessageSquare,
  MessageSquareReply as LuMessageSquareReply,
  Mic as LuMic,
  Minimize as LuMinimize,
  Minus as LuMinus,
  Monitor as LuMonitor,
  MonitorSmartphone as LuMonitorSmartphone,
  Moon as LuMoon,
  MoreHorizontal as LuMoreHorizontal,
  OctagonAlert as LuOctagonAlert,
  Package as LuPackage,
  Palette as LuPalette,
  PanelRightClose as LuPanelRightClose,
  PanelRightOpen as LuPanelRightOpen,
  Paperclip as LuPaperclip,
  Pause as LuPause,
  Pencil as LuPencil,
  PenLine as LuPenLine,
  Phone as LuPhone,
  Pill as LuPill,
  Play as LuPlay,
  Plug as LuPlug,
  Plus as LuPlus,
  Printer as LuPrinter,
  Radio as LuRadio,
  ReceiptText as LuReceiptText,
  RefreshCw as LuRefreshCw,
  Rocket as LuRocket,
  RotateCw as LuRotateCw,
  Rows3 as LuRows,
  ScrollText as LuScrollText,
  Search as LuSearch,
  Send as LuSend,
  Settings as LuSettings,
  Shield as LuShield,
  ShieldAlert as LuShieldAlert,
  ShieldCheck as LuShieldCheck,
  ShoppingCart as LuShoppingCart,
  SlidersHorizontal as LuSlidersHorizontal,
  Smartphone as LuSmartphone,
  Sparkles as LuSparkles,
  SquareCheck as LuSquareCheck,
  Star as LuStar,
  Stethoscope as LuStethoscope,
  Sun as LuSun,
  Tag as LuTag,
  Target as LuTarget,
  Trash2 as LuTrash,
  TriangleAlert as LuTriangleAlert,
  Truck as LuTruck,
  Upload as LuUpload,
  User as LuUser,
  UserCog as LuUserCog,
  UserPlus as LuUserPlus,
  Users as LuUsers,
  UserX as LuUserX,
  Video as LuVideo,
  Wallet as LuWallet,
  Wrench as LuWrench,
  X as LuX,
  XCircle as LuXCircle,
  Zap as LuZap,
} from 'lucide-react';

// lucide-react 1.0 removed brand icons — the GitHub, Instagram, WhatsApp,
// Meta, Facebook, Messenger and Google marks are vendored locally
// (`*-mark.tsx`, `instagram-glyph.tsx`; Simple Icons, CC0).
import { FacebookMark as LuFacebookMark } from './facebook-mark.tsx';
import { GithubMark as LuGithub } from './github-mark.tsx';
import { GoogleMark as LuGoogleMark } from './google-mark.tsx';
import type { AppIcon } from './icon-types.ts';
import { InstagramGlyph as LuInstagramGlyph } from './instagram-glyph.tsx';
import { InstagramMark as LuInstagramMark } from './instagram-mark.tsx';
import { MessengerMark as LuMessengerMark } from './messenger-mark.tsx';
import { MetaMark as LuMetaMark } from './meta-mark.tsx';
import { PauseGlyph as LuPauseGlyph } from './pause-glyph.tsx';
import { WhatsAppMark as LuWhatsAppMark } from './whatsapp-mark.tsx';

export type { AppIcon, IconProps } from './icon-types.ts';
/** Alias for {@link AppIcon} — the type used by `icon` props across the app. */
export type LucideIcon = AppIcon;

/** Lucide `alert-circle`: inline error marker for form errors, failed messages and invite problems. */
export const AlertCircle: AppIcon = LuAlertCircle;
/** Lucide `alert-triangle`: warning glyph on widget and lazy-overlay error fallbacks and retry prompts. */
export const AlertTriangle: AppIcon = LuAlertTriangle;
/** Lucide `arrow-down`: move-down / descending-sort cue in table headers, number steppers and keyboard hints. */
export const ArrowDown: AppIcon = LuArrowDown;
/** Lucide `arrow-down-left`: down-left arrow glyph, kept for inbound or incoming-direction cues. */
export const ArrowDownLeft: AppIcon = LuArrowDownLeft;
/** Lucide `arrow-left`: back action in the auth email panel, MFA form, callback error page and onboarding. */
export const ArrowLeft: AppIcon = LuArrowLeft;
/** Lucide `arrow-left-right`: swap / switch cue on the invite card when changing accounts. */
export const ArrowLeftRight: AppIcon = LuArrowLeftRight;
/** Lucide `arrow-right`: forward / continue action on auth, onboarding, status pages and settings links. */
export const ArrowRight: AppIcon = LuArrowRight;
/** Lucide `arrow-up`: move-up / ascending-sort cue in table headers, number steppers and keyboard hints. */
export const ArrowUp: AppIcon = LuArrowUp;
/** Lucide `arrow-up-down`: unsorted-column and sort-order control in data tables and toolbars. */
export const ArrowUpDown: AppIcon = LuArrowUpDown;
/** Lucide `arrow-up-right`: up-right arrow glyph, kept for outbound or trend-up cues. */
export const ArrowUpRight: AppIcon = LuArrowUpRight;
/** Lucide `bell`: notification center trigger and the default notification category icon. */
export const Bell: AppIcon = LuBell;
/** Lucide `bell-off`: crossed-out bell glyph for muted notifications. */
export const BellOff: AppIcon = LuBellOff;
/** Lucide `bookmark`: the save glyph under a post preview (automation builder). */
export const Bookmark: AppIcon = LuBookmark;
/** Lucide `boxes`: stacked boxes glyph for inventory or grouped items. */
export const Boxes: AppIcon = LuBoxes;
/** Lucide `brush`: paintbrush glyph for styling or customisation. */
export const Brush: AppIcon = LuBrush;
/** Lucide `brush-cleaning`: the broom glyph for clearing or tidying (automation builder). */
export const BrushCleaning: AppIcon = LuBrushCleaning;
/** Lucide `bug`: bug report entry in the You menu and the bug report dialog. */
export const Bug: AppIcon = LuBug;
/** Lucide `building-2`: organization / workspace marker in the switcher, command palette, settings and identity menu. */
export const Building: AppIcon = LuBuilding;
/** Lucide `calendar`: date picker trigger and scheduled-date cue on broadcasts and billing notices. */
export const Calendar: AppIcon = LuCalendar;
/** Lucide `camera`: media upload, story triggers and brand carousel slides. */
export const Camera: AppIcon = LuCamera;
/** Lucide `check`: selected / done tick in pickers, menus, steps and bulk-selection bars. */
export const Check: AppIcon = LuCheck;
/** Lucide `check-circle-2`: completed-step marker in the channel-connect progress stage. */
export const CheckCircle: AppIcon = LuCheckCircle;
/** Lucide `chevron-down`: expand / dropdown affordance on pickers, menus, tabs and collapsible steps. */
export const ChevronDown: AppIcon = LuChevronDown;
/** Lucide `chevron-left`: previous / back navigation in calendars, settings panes and thread headers. */
export const ChevronLeft: AppIcon = LuChevronLeft;
/** Lucide `chevron-right`: next / drill-in affordance in calendars, settings nav and list rows. */
export const ChevronRight: AppIcon = LuChevronRight;
/** Lucide `chevrons-left`: double-left chevron glyph for jumping to the first page. */
export const ChevronsLeft: AppIcon = LuChevronsLeft;
/** Lucide `chevrons-right`: double-right chevron glyph for jumping to the last page. */
export const ChevronsRight: AppIcon = LuChevronsRight;
/** Lucide `chevrons-up-down`: open-list affordance on the organization switcher trigger. */
export const ChevronsUpDown: AppIcon = LuChevronsUpDown;
/** Lucide `chevron-up`: collapse / move-up chevron glyph. */
export const ChevronUp: AppIcon = LuChevronUp;
/** Lucide `circle-help`: help and support entry in the You menu. */
export const CircleHelp: AppIcon = LuCircleHelp;
/** Lucide `clapperboard`: video / reels slide in the auth brand carousel. */
export const Clapperboard: AppIcon = LuClapperboard;
/** Lucide `clipboard-list`: checklist clipboard glyph for task lists. */
export const ClipboardList: AppIcon = LuClipboardList;
/** Lucide `clock`: time picker, pending / scheduled states and setup-in-progress notices. */
export const Clock: AppIcon = LuClock;
/** Lucide `code`: angle-brackets glyph for code or developer features. */
export const Code: AppIcon = LuCode;
/** Lucide `columns-3`: column chooser in the audience table toolbar. */
export const Columns: AppIcon = LuColumns;
/** Lucide `compass`: explore / not-found mood and discovery-style automation starts. */
export const Compass: AppIcon = LuCompass;
/** Lucide `copy`: copy-to-clipboard action for IDs, API keys, recovery codes and contact fields. */
export const Copy: AppIcon = LuCopy;
/** Lucide `credit-card`: billing section, payment methods and plan-access notices. */
export const CreditCard: AppIcon = LuCreditCard;
/** Lucide `crown`: owner role marker in roles, members, audit log and role chips. */
export const Crown: AppIcon = LuCrown;
/** Lucide `download`: download / export action for recovery codes and audience exports. */
export const Download: AppIcon = LuDownload;
/** Lucide `external-link`: opens-in-new-tab cue on the broadcast editor preview. */
export const ExternalLink: AppIcon = LuExternalLink;
/** Lucide `eye`: show / preview / viewer-role cue for recovery codes, integrations and messages. */
export const Eye: AppIcon = LuEye;
/** Lucide `eye-off`: hide toggle for revealed recovery codes. */
export const EyeOff: AppIcon = LuEyeOff;
/** Vendored Facebook brand mark (Simple Icons) for Facebook channel surfaces. */
export const FacebookMark: AppIcon = LuFacebookMark;
/** Lucide `factory`: factory glyph for manufacturing or industry choices. */
export const Factory: AppIcon = LuFactory;
/** Lucide `file`: generic file attachment in the upload tray and message bubbles. */
export const FileIcon: AppIcon = LuFile;
/** Lucide `fingerprint`: passkey sign-in method on the auth form. */
export const Fingerprint: AppIcon = LuFingerprint;
/** Lucide `folder-open`: empty-state illustration in the shared data table. */
export const FolderOpen: AppIcon = LuFolderOpen;
/** Lucide `funnel`: filter trigger in the audience filter popover. */
export const Funnel: AppIcon = LuFunnel;
/** Vendored GitHub brand mark (Simple Icons) for the GitHub sign-in provider button. */
export const Github: AppIcon = LuGithub;
/** Vendored Google brand mark (Simple Icons) for Google sign-in and linked-account rows. */
export const GoogleMark: AppIcon = LuGoogleMark;
/** Lucide `grip-vertical`: vertical grip handle glyph for drag-to-reorder. */
export const GripVertical: AppIcon = LuGripVertical;
/** Lucide `hand`: lazy-overlay hand cue and manual-step marker in the automation editor rail. */
export const Hand: AppIcon = LuHand;
/** Lucide `hash`: identifier / hashtag cue in settings, account IDs and automation keyword starts. */
export const Hash: AppIcon = LuHash;
/** Lucide `heart`: likes, interests and engagement cues in onboarding, audience filters and automation starts. */
export const Heart: AppIcon = LuHeart;
/** Lucide `heart-pulse`: health status cue in the automations control rail. */
export const HeartPulse: AppIcon = LuHeartPulse;
/** Lucide `house`: house glyph for home navigation. */
export const House: AppIcon = LuHouse;
/** Lucide `image`: image attachments, media starts and preview screens in inbox and automations. */
export const ImageIcon: AppIcon = LuImage;
/** Lucide `inbox`: Inbox section in the dock, conversation list and contact actions. */
export const Inbox: AppIcon = LuInbox;
/** Lucide `info`: informational circle-i glyph for hints and notes. */
export const Info: AppIcon = LuInfo;
/** Vendored Instagram glyph (Simple Icons) marking Instagram accounts in channel connect, settings and menus. */
export const InstagramGlyph: AppIcon = LuInstagramGlyph;
/** Vendored full-colour Instagram brand mark (Simple Icons) for Instagram channel surfaces. */
export const InstagramMark: AppIcon = LuInstagramMark;
/** Lucide `key`: API keys, passwords and security entries in settings and the audit log. */
export const Key: AppIcon = LuKey;
/** Lucide `keyboard`: keyboard shortcuts in the command palette, workspaces page and connect step. */
export const Keyboard: AppIcon = LuKeyboard;
/** Lucide `laptop`: desktop device marker in active sessions and account security. */
export const Laptop: AppIcon = LuLaptop;
/** Lucide `layers`: stacked layers glyph for grouped or layered content. */
export const Layers: AppIcon = LuLayers;
/** Lucide `layout-grid`: grid layout glyph for grid views. */
export const LayoutGrid: AppIcon = LuLayoutGrid;
/** Lucide `link`: links and connected integrations in settings, identity menu and channel connect. */
export const LinkIcon: AppIcon = LuLink;
/** Lucide `list-filter`: filter-list glyph for list filtering controls. */
export const ListFilter: AppIcon = LuListFilter;
/** Lucide `lock`: locked / restricted state on fields, roles, members and security settings. */
export const Lock: AppIcon = LuLock;
/** Lucide `log-out`: sign-out action in the You menu and session revocation. */
export const LogOut: AppIcon = LuLogOut;
/** Lucide `mail`: email address, verification and invite cues across account and member settings. */
export const Mail: AppIcon = LuMail;
/** Lucide `map-pin`: map pin glyph for locations. */
export const MapPin: AppIcon = LuMapPin;
/** Lucide `maximize-2`: expand-to-full-view toggle in the data table footer. */
export const Maximize: AppIcon = LuMaximize;
/** Lucide `megaphone`: Broadcasts section and broadcast cues in nav, onboarding, inbox and audit log. */
export const Megaphone: AppIcon = LuMegaphone;
/** Lucide `menu`: hamburger menu glyph in the automation editor's where section. */
export const Menu: AppIcon = LuMenu;
/** Lucide `message-circle`: messages / DM cues in app sections, recipients and automation starts. */
export const MessageCircle: AppIcon = LuMessageCircle;
/** Lucide `message-square`: square speech-bubble glyph for comments or messages. */
export const MessageSquare: AppIcon = LuMessageSquare;
/** Lucide `message-square-reply`: reply step marker in the automation editor rail. */
export const MessageSquareReply: AppIcon = LuMessageSquareReply;
/** Vendored Messenger brand mark (Simple Icons) for Messenger channel surfaces. */
export const MessengerMark: AppIcon = LuMessengerMark;
/** Vendored Meta brand mark (Simple Icons) for Meta account surfaces. */
export const MetaMark: AppIcon = LuMetaMark;
/** Lucide `mic`: voice input button and voice-message bubbles. */
export const Mic: AppIcon = LuMic;
/** Lucide `minimize`: collapse-from-full-view toggle in the data table footer. */
export const Minimize: AppIcon = LuMinimize;
/** Lucide `minus`: decrement in number steppers and not-included marker in billing plan comparisons. */
export const Minus: AppIcon = LuMinus;
/** Lucide `monitor`: system theme mode in appearance settings, theme toggles and the command palette. */
export const Monitor: AppIcon = LuMonitor;
/** Lucide `monitor-smartphone`: monitor-plus-phone glyph for responsive or cross-device cues. */
export const MonitorSmartphone: AppIcon = LuMonitorSmartphone;
/** Lucide `moon`: dark theme mode in appearance settings, theme toggles and the You menu. */
export const Moon: AppIcon = LuMoon;
/** Lucide `more-horizontal`: overflow menu trigger on table rows, thread headers and toolbars. */
export const MoreHorizontal: AppIcon = LuMoreHorizontal;
/** Lucide `ellipsis-vertical`: vertical-ellipsis overflow menu glyph. */
export const MoreVertical: AppIcon = LuMoreVertical;
/** Lucide `octagon-alert`: problem / error status on automation status pills and the problems banner. */
export const OctagonAlert: AppIcon = LuOctagonAlert;
/** Lucide `package`: package box glyph for products or plans. */
export const Package: AppIcon = LuPackage;
/** Lucide `palette`: appearance section in settings and the You menu. */
export const Palette: AppIcon = LuPalette;
/** Lucide `panel-right-close`: glyph for collapsing a right-hand side panel. */
export const PanelRightClose: AppIcon = LuPanelRightClose;
/** Lucide `panel-right-open`: glyph for expanding a right-hand side panel. */
export const PanelRightOpen: AppIcon = LuPanelRightOpen;
/** Lucide `paperclip`: paperclip glyph for attachments. */
export const Paperclip: AppIcon = LuPaperclip;
/** Lucide `pause`: pause action and paused state for accounts, automations and the brand carousel. */
export const Pause: AppIcon = LuPause;
/** Vendored design pause (two thin strokes, H:5053) for the paused status mood and the brand carousel. */
export const PauseGlyph: AppIcon = LuPauseGlyph;
/** Lucide `pencil`: edit action on onboarding, broadcasts and the automation builder. */
export const Pencil: AppIcon = LuPencil;
/** Lucide `pen-line`: pen-with-line glyph for writing or signing. */
export const PenLine: AppIcon = LuPenLine;
/** Lucide `phone`: phone numbers in data tables, audience cells, filters and contact details. */
export const Phone: AppIcon = LuPhone;
/** Lucide `pill`: capsule pill glyph for health or pharmacy choices. */
export const Pill: AppIcon = LuPill;
/** Lucide `play`: resume / start action for accounts, automations, triggers and the brand carousel. */
export const Play: AppIcon = LuPlay;
/** Lucide `plug`: integrations cue in the organization integrations panel. */
export const Plug: AppIcon = LuPlug;
/** Lucide `plus`: add / create action in pickers, empty states, switchers, steppers and settings lists. */
export const Plus: AppIcon = LuPlus;
/** Lucide `printer`: printer glyph for print actions. */
export const Printer: AppIcon = LuPrinter;
/** Lucide `radio`: live / broadcast-signal cue in the brand carousel and automation starts. */
export const Radio: AppIcon = LuRadio;
/** Lucide `receipt-text`: invoice marker in the billing invoices table. */
export const Receipt: AppIcon = LuReceiptText;
/** Lucide `refresh-cw`: reconnect / refresh action for connected accounts. */
export const RefreshCw: AppIcon = LuRefreshCw;
/** Lucide `rocket`: higher plan tier look in billing plan comparisons. */
export const Rocket: AppIcon = LuRocket;
/** Lucide `rotate-cw`: retry action in the upload tray and widget error boundary. */
export const RotateCw: AppIcon = LuRotateCw;
/** Lucide `rows-3`: rows / records cue in data tables, bulk bars and the command palette. */
export const Rows: AppIcon = LuRows;
/** Lucide `scroll-text`: audit log section and story / caption cues in automations. */
export const ScrollText: AppIcon = LuScrollText;
/** Lucide `search`: search fields, the command palette trigger and no-results empty states. */
export const Search: AppIcon = LuSearch;
/** Lucide `send`: send / submit action for invites, email changes, uploads and webhook redelivery. */
export const Send: AppIcon = LuSend;
/** Lucide `settings`: settings entry points on cards, menus, toolbars and the notification center. */
export const Settings: AppIcon = LuSettings;
/** Lucide `shield`: security and admin role cues in settings, role chips and the You menu. */
export const Shield: AppIcon = LuShield;
/** Lucide `shield-alert`: shield-with-exclamation glyph for security warnings. */
export const ShieldAlert: AppIcon = LuShieldAlert;
/** Lucide `shield-check`: security notification category icon. */
export const ShieldCheck: AppIcon = LuShieldCheck;
/** Lucide `shopping-cart`: shopping cart glyph for commerce choices. */
export const ShoppingCart: AppIcon = LuShoppingCart;
/** Lucide `sliders-horizontal`: settings-adjustment cue in integrations and the broadcast audience step. */
export const SlidersHorizontal: AppIcon = LuSlidersHorizontal;
/** Lucide `smartphone`: mobile device marker in active sessions and message bubbles. */
export const Smartphone: AppIcon = LuSmartphone;
/** Lucide `sparkles`: premium plan tier look and AI / smart automation starts. */
export const Sparkles: AppIcon = LuSparkles;
/** Lucide `square-check`: select-all chip control in drawer fields. */
export const SquareCheck: AppIcon = LuSquareCheck;
/** Lucide `star`: favourite / default marker on workspace rows. */
export const Star: AppIcon = LuStar;
/** Lucide `stethoscope`: stethoscope glyph for healthcare choices. */
export const Stethoscope: AppIcon = LuStethoscope;
/** Lucide `sun`: light theme mode in appearance settings, theme toggles and the You menu. */
export const Sun: AppIcon = LuSun;
/** Lucide `tag`: tags and role labels in audience, onboarding, role chips and the brand carousel. */
export const Tag: AppIcon = LuTag;
/** Lucide `target`: goals and targeting in onboarding, role chips, connected accounts and automation starts. */
export const Target: AppIcon = LuTarget;
/** Lucide `trash-2`: delete action for API keys, integrations, contacts and broadcasts. */
export const Trash: AppIcon = LuTrash;
/** Lucide `triangle-alert`: warning cue in account, billing and connected-account notices. */
export const TriangleAlert: AppIcon = LuTriangleAlert;
/** Lucide `truck`: delivery truck glyph for shipping or logistics choices. */
export const Truck: AppIcon = LuTruck;
/** Lucide `upload`: logo upload action in organization general settings. */
export const Upload: AppIcon = LuUpload;
/** Lucide `user`: person / account cue in settings, the You menu, onboarding and the inbox. */
export const User: AppIcon = LuUser;
/** Lucide `user-cog`: user-with-gear glyph for account or member management. */
export const UserCog: AppIcon = LuUserCog;
/** Lucide `user-plus`: invite / new-follower cue in invites, notifications, audience and automation starts. */
export const UserPlus: AppIcon = LuUserPlus;
/** Lucide `users`: members, team size and audience tabs across settings and billing. */
export const Users: AppIcon = LuUsers;
/** Lucide `user-x`: user-with-cross glyph for removed or blocked members. */
export const UserX: AppIcon = LuUserX;
/** Lucide `video`: video camera glyph for reels and video messages. */
export const Video: AppIcon = LuVideo;
/** Lucide `wallet`: wallet glyph for payments or balances. */
export const Wallet: AppIcon = LuWallet;
/** Vendored WhatsApp brand mark (Simple Icons) for WhatsApp channel surfaces. */
export const WhatsAppMark: AppIcon = LuWhatsAppMark;
/** Lucide `wrench`: wrench glyph for tools or maintenance. */
export const Wrench: AppIcon = LuWrench;
/** Lucide `x`: close / dismiss / clear action on banners, dialogs, trays, pickers and bulk bars. */
export const X: AppIcon = LuX;
/** Lucide `xcircle`: circled-cross glyph for failed or rejected states. */
export const XCircle: AppIcon = LuXCircle;
/** Lucide `zap`: quick-fill, automation and instant-action cues in drawers and settings. */
export const Zap: AppIcon = LuZap;
