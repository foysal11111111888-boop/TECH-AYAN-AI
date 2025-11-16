
import React from 'react';
import {
    LayoutDashboard,
    Image,
    CreditCard,
    Users,
    Settings,
    LogOut,
    CheckCircle,
    XCircle,
    Clock,
    PlusCircle,
    Trash2,
    Edit,
    ChevronDown,
    Menu,
    X,
    Download,
    Eye,
    EyeOff,
    Coins,
    User,
    Palette
} from 'lucide-react';

type IconProps = { className?: string };

export const DashboardIcon: React.FC<IconProps> = ({ className }) => <LayoutDashboard className={className} />;
export const GenerateIcon: React.FC<IconProps> = ({ className }) => <Image className={className} />;
export const BuyCreditsIcon: React.FC<IconProps> = ({ className }) => <CreditCard className={className} />;
export const UsersIcon: React.FC<IconProps> = ({ className }) => <Users className={className} />;
export const SettingsIcon: React.FC<IconProps> = ({ className }) => <Settings className={className} />;
export const LogoutIcon: React.FC<IconProps> = ({ className }) => <LogOut className={className} />;
export const ApproveIcon: React.FC<IconProps> = ({ className }) => <CheckCircle className={className} />;
export const RejectIcon: React.FC<IconProps> = ({ className }) => <XCircle className={className} />;
export const PendingIcon: React.FC<IconProps> = ({ className }) => <Clock className={className} />;
export const AddIcon: React.FC<IconProps> = ({ className }) => <PlusCircle className={className} />;
export const DeleteIcon: React.FC<IconProps> = ({ className }) => <Trash2 className={className} />;
export const EditIcon: React.FC<IconProps> = ({ className }) => <Edit className={className} />;
export const ChevronDownIcon: React.FC<IconProps> = ({ className }) => <ChevronDown className={className} />;
export const MenuIcon: React.FC<IconProps> = ({ className }) => <Menu className={className} />;
export const CloseIcon: React.FC<IconProps> = ({ className }) => <X className={className} />;
export const DownloadIcon: React.FC<IconProps> = ({ className }) => <Download className={className} />;
export const EyeIcon: React.FC<IconProps> = ({ className }) => <Eye className={className} />;
export const EyeOffIcon: React.FC<IconProps> = ({ className }) => <EyeOff className={className} />;
export const CoinsIcon: React.FC<IconProps> = ({ className }) => <Coins className={className} />;
export const UserIcon: React.FC<IconProps> = ({ className }) => <User className={className} />;
export const PaletteIcon: React.FC<IconProps> = ({ className }) => <Palette className={className} />;
