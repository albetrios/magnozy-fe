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
  Boxes as LuBoxes,
  Brush as LuBrush,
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
import { WhatsAppMark as LuWhatsAppMark } from './whatsapp-mark.tsx';

export type { AppIcon, IconProps } from './icon-types.ts';
/** Alias for {@link AppIcon} — the type used by `icon` props across the app. */
export type LucideIcon = AppIcon;

export const AlertCircle: AppIcon = LuAlertCircle;
export const AlertTriangle: AppIcon = LuAlertTriangle;
export const ArrowDown: AppIcon = LuArrowDown;
export const ArrowDownLeft: AppIcon = LuArrowDownLeft;
export const ArrowLeft: AppIcon = LuArrowLeft;
export const ArrowLeftRight: AppIcon = LuArrowLeftRight;
export const ArrowRight: AppIcon = LuArrowRight;
export const ArrowUp: AppIcon = LuArrowUp;
export const ArrowUpDown: AppIcon = LuArrowUpDown;
export const ArrowUpRight: AppIcon = LuArrowUpRight;
export const Bell: AppIcon = LuBell;
export const BellOff: AppIcon = LuBellOff;
export const Boxes: AppIcon = LuBoxes;
export const Brush: AppIcon = LuBrush;
export const Bug: AppIcon = LuBug;
export const Building: AppIcon = LuBuilding;
export const Calendar: AppIcon = LuCalendar;
export const Camera: AppIcon = LuCamera;
export const Check: AppIcon = LuCheck;
export const CheckCircle: AppIcon = LuCheckCircle;
export const ChevronDown: AppIcon = LuChevronDown;
export const ChevronLeft: AppIcon = LuChevronLeft;
export const ChevronRight: AppIcon = LuChevronRight;
export const ChevronsLeft: AppIcon = LuChevronsLeft;
export const ChevronsRight: AppIcon = LuChevronsRight;
export const ChevronsUpDown: AppIcon = LuChevronsUpDown;
export const ChevronUp: AppIcon = LuChevronUp;
export const CircleHelp: AppIcon = LuCircleHelp;
export const Clapperboard: AppIcon = LuClapperboard;
export const ClipboardList: AppIcon = LuClipboardList;
export const Clock: AppIcon = LuClock;
export const Code: AppIcon = LuCode;
export const Columns: AppIcon = LuColumns;
export const Compass: AppIcon = LuCompass;
export const Copy: AppIcon = LuCopy;
export const CreditCard: AppIcon = LuCreditCard;
export const Crown: AppIcon = LuCrown;
export const Download: AppIcon = LuDownload;
export const ExternalLink: AppIcon = LuExternalLink;
export const Eye: AppIcon = LuEye;
export const EyeOff: AppIcon = LuEyeOff;
export const FacebookMark: AppIcon = LuFacebookMark;
export const Factory: AppIcon = LuFactory;
export const FileIcon: AppIcon = LuFile;
export const Fingerprint: AppIcon = LuFingerprint;
export const FolderOpen: AppIcon = LuFolderOpen;
export const Funnel: AppIcon = LuFunnel;
export const Github: AppIcon = LuGithub;
export const GoogleMark: AppIcon = LuGoogleMark;
export const GripVertical: AppIcon = LuGripVertical;
export const Hand: AppIcon = LuHand;
export const Hash: AppIcon = LuHash;
export const Heart: AppIcon = LuHeart;
export const HeartPulse: AppIcon = LuHeartPulse;
export const House: AppIcon = LuHouse;
export const ImageIcon: AppIcon = LuImage;
export const Inbox: AppIcon = LuInbox;
export const Info: AppIcon = LuInfo;
export const InstagramGlyph: AppIcon = LuInstagramGlyph;
export const InstagramMark: AppIcon = LuInstagramMark;
export const Key: AppIcon = LuKey;
export const Keyboard: AppIcon = LuKeyboard;
export const Laptop: AppIcon = LuLaptop;
export const Layers: AppIcon = LuLayers;
export const LayoutGrid: AppIcon = LuLayoutGrid;
export const LinkIcon: AppIcon = LuLink;
export const ListFilter: AppIcon = LuListFilter;
export const Lock: AppIcon = LuLock;
export const LogOut: AppIcon = LuLogOut;
export const Mail: AppIcon = LuMail;
export const MapPin: AppIcon = LuMapPin;
export const Maximize: AppIcon = LuMaximize;
export const Megaphone: AppIcon = LuMegaphone;
export const Menu: AppIcon = LuMenu;
export const MessageCircle: AppIcon = LuMessageCircle;
export const MessageSquare: AppIcon = LuMessageSquare;
export const MessageSquareReply: AppIcon = LuMessageSquareReply;
export const MessengerMark: AppIcon = LuMessengerMark;
export const MetaMark: AppIcon = LuMetaMark;
export const Mic: AppIcon = LuMic;
export const Minimize: AppIcon = LuMinimize;
export const Minus: AppIcon = LuMinus;
export const Monitor: AppIcon = LuMonitor;
export const MonitorSmartphone: AppIcon = LuMonitorSmartphone;
export const Moon: AppIcon = LuMoon;
export const MoreHorizontal: AppIcon = LuMoreHorizontal;
export const MoreVertical: AppIcon = LuMoreVertical;
export const OctagonAlert: AppIcon = LuOctagonAlert;
export const Package: AppIcon = LuPackage;
export const Palette: AppIcon = LuPalette;
export const PanelRightClose: AppIcon = LuPanelRightClose;
export const PanelRightOpen: AppIcon = LuPanelRightOpen;
export const Paperclip: AppIcon = LuPaperclip;
export const Pause: AppIcon = LuPause;
export const Pencil: AppIcon = LuPencil;
export const PenLine: AppIcon = LuPenLine;
export const Phone: AppIcon = LuPhone;
export const Pill: AppIcon = LuPill;
export const Play: AppIcon = LuPlay;
export const Plug: AppIcon = LuPlug;
export const Plus: AppIcon = LuPlus;
export const Printer: AppIcon = LuPrinter;
export const Radio: AppIcon = LuRadio;
export const Receipt: AppIcon = LuReceiptText;
export const RefreshCw: AppIcon = LuRefreshCw;
export const Rocket: AppIcon = LuRocket;
export const RotateCw: AppIcon = LuRotateCw;
export const Rows: AppIcon = LuRows;
export const ScrollText: AppIcon = LuScrollText;
export const Search: AppIcon = LuSearch;
export const Send: AppIcon = LuSend;
export const Settings: AppIcon = LuSettings;
export const Shield: AppIcon = LuShield;
export const ShieldAlert: AppIcon = LuShieldAlert;
export const ShieldCheck: AppIcon = LuShieldCheck;
export const ShoppingCart: AppIcon = LuShoppingCart;
export const SlidersHorizontal: AppIcon = LuSlidersHorizontal;
export const Smartphone: AppIcon = LuSmartphone;
export const Sparkles: AppIcon = LuSparkles;
export const SquareCheck: AppIcon = LuSquareCheck;
export const Star: AppIcon = LuStar;
export const Stethoscope: AppIcon = LuStethoscope;
export const Sun: AppIcon = LuSun;
export const Tag: AppIcon = LuTag;
export const Target: AppIcon = LuTarget;
export const Trash: AppIcon = LuTrash;
export const TriangleAlert: AppIcon = LuTriangleAlert;
export const Truck: AppIcon = LuTruck;
export const Upload: AppIcon = LuUpload;
export const User: AppIcon = LuUser;
export const UserCog: AppIcon = LuUserCog;
export const UserPlus: AppIcon = LuUserPlus;
export const Users: AppIcon = LuUsers;
export const UserX: AppIcon = LuUserX;
export const Wallet: AppIcon = LuWallet;
export const WhatsAppMark: AppIcon = LuWhatsAppMark;
export const Wrench: AppIcon = LuWrench;
export const X: AppIcon = LuX;
export const XCircle: AppIcon = LuXCircle;
export const Zap: AppIcon = LuZap;
