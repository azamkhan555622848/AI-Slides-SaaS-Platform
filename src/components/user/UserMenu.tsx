
import React from "react";
import { useNavigate } from "react-router-dom";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Settings, HelpCircle, LogOut, User as LucideUser } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import UserAvatar from "./UserAvatar";
import { User } from "@/types";

interface UserMenuProps {
  user: User;
  profile?: {
    name?: string | null;
    email?: string | null;
    avatar_url?: string | null;
    subscription?: string | null;
    message_count?: number | null;
    message_limit?: number | null;
  };
  onSignOut: () => void;
  onOpenSubscription: () => void;
}

const UserMenu = ({ user, profile, onSignOut, onOpenSubscription }: UserMenuProps) => {
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleOpenSettings = () => {
    navigate("/dashboard");
  };

  const handleOpenHelpCenter = () => {
    toast({
      title: "Help Center",
      description: "Opening help center resources",
    });
    window.open("https://docs.lovable.dev/", "_blank");
  };

  // Format subscription for display
  const subscriptionDisplay = profile?.subscription 
    ? profile.subscription.charAt(0).toUpperCase() + profile.subscription.slice(1) 
    : "Free";

  // Format message usage
  const messageUsage = profile?.message_count !== undefined && profile?.message_limit !== undefined
    ? `${profile.message_count} / ${profile.message_limit || "∞"}`
    : "0 / 10";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="relative h-10 w-10 rounded-full">
          <UserAvatar user={user} profile={profile} />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-64" align="end">
        <DropdownMenuLabel>
          <div className="flex flex-col space-y-1">
            <p className="text-sm font-medium">{profile?.name || user.email}</p>
            <p className="text-xs text-muted-foreground">{profile?.email || user.email}</p>
            <div className="mt-2 flex justify-between items-center text-xs">
              <span className="text-muted-foreground">Plan:</span>
              <span className="font-medium">{subscriptionDisplay}</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-muted-foreground">Messages:</span>
              <span className="font-medium">{messageUsage}</span>
            </div>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem onClick={handleOpenSettings}>
            <Settings className="mr-2 h-4 w-4" />
            <span>Dashboard</span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleOpenHelpCenter}>
            <HelpCircle className="mr-2 h-4 w-4" />
            <span>Help Center</span>
          </DropdownMenuItem>
          <DropdownMenuItem onClick={onOpenSubscription}>
            <LucideUser className="mr-2 h-4 w-4" />
            <span>My Subscription</span>
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={onSignOut}>
          <LogOut className="mr-2 h-4 w-4" />
          <span>Sign Out</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default UserMenu;
