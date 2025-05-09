
import React from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User } from "@/types";

interface UserAvatarProps {
  user?: User;
  profile?: {
    name?: string | null;
    avatar_url?: string | null;
    email?: string | null;
  };
  size?: "sm" | "md" | "lg";
}

const UserAvatar = ({ user, profile, size = "md" }: UserAvatarProps) => {
  const sizeClasses = {
    sm: "h-8 w-8",
    md: "h-10 w-10",
    lg: "h-16 w-16",
  };

  return (
    <Avatar className={sizeClasses[size]}>
      <AvatarImage 
        src={profile?.avatar_url || undefined} 
        alt={profile?.name || "User"} 
      />
      <AvatarFallback className="bg-primary text-primary-foreground">
        {profile?.name?.charAt(0) || user?.email?.charAt(0) || "U"}
      </AvatarFallback>
    </Avatar>
  );
};

export default UserAvatar;
