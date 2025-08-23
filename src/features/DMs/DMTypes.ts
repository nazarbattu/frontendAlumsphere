export interface DirectMessage {
  id: string;
  name: string;
  isOnline: boolean;
  lastSeen?: string;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  avatarUrl?: string;
}

export interface DMSidebarProps {
  selectedDMId?: string;
  onDMSelect: (dm: DirectMessage) => void;
  onFilterClick?: () => void;
  onNewDMClick?: () => void;
}

export interface DMPanelProps {
  name: string;
  avatarUrl?: string;
  isOnline?: boolean;
  lastSeen?: string;
}

export interface DMHeaderProps {
  name: string;
  avatarUrl?: string;
  isOnline?: boolean;
  lastSeen?: string;
}
