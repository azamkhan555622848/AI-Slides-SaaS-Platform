
import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import LoginModal from "@/components/landing/LoginModal";
import { User } from "@/types";
import UserMenu from "./user/UserMenu";
import SubscriptionDialog from "./user/SubscriptionDialog";
import { getUserDetails } from "@/services/userService";
import { useToast } from "@/hooks/use-toast";

interface UserProfileProps {
  user?: User;
  onSignOut?: () => void;
}

const UserProfile = ({ onSignOut, user: propUser }: UserProfileProps) => {
  const { user: authUser, profile, signOut } = useAuth();
  const [isSubscriptionDialogOpen, setIsSubscriptionDialogOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [detailedProfile, setDetailedProfile] = useState(profile);
  const { toast } = useToast();
  
  // Use the prop user if provided, otherwise use the auth context user
  const currentUser = propUser || (authUser ? authUser as unknown as User : null);

  // Fetch detailed profile information when the component mounts
  useEffect(() => {
    if (currentUser) {
      const fetchDetailedProfile = async () => {
        try {
          const userDetails = await getUserDetails();
          setDetailedProfile({
            ...profile,
            ...userDetails
          });
        } catch (error) {
          console.error("Error fetching detailed profile:", error);
          // Don't show error toast as this may happen during normal operation when not authenticated
        }
      };

      fetchDetailedProfile();
    }
  }, [currentUser, profile]);

  const handleSignOut = async () => {
    try {
      await signOut();
      toast({
        title: "Signed out",
        description: "You have been successfully signed out"
      });
      if (onSignOut) {
        onSignOut();
      }
    } catch (error) {
      console.error("Error signing out:", error);
      toast({
        title: "Error",
        description: "Failed to sign out",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="flex items-center gap-2">
      {currentUser ? (
        <>
          <UserMenu 
            user={currentUser} 
            profile={detailedProfile || profile}
            onSignOut={handleSignOut}
            onOpenSubscription={() => setIsSubscriptionDialogOpen(true)}
          />

          <SubscriptionDialog
            isOpen={isSubscriptionDialogOpen}
            onOpenChange={setIsSubscriptionDialogOpen}
            subscriptionPlan={detailedProfile?.subscription || profile?.subscription || "free"}
            presentationsCreated={detailedProfile?.presentations_created || profile?.presentations_created || 0}
            presentationsLimit={detailedProfile?.presentations_limit || profile?.presentations_limit || 10}
            messageCount={detailedProfile?.message_count || profile?.message_count || 0}
            messageLimit={detailedProfile?.message_limit || profile?.message_limit}
          />
        </>
      ) : (
        <Button variant="outline" onClick={() => setIsLoginModalOpen(true)}>
          Sign In
        </Button>
      )}

      <LoginModal 
        isOpen={isLoginModalOpen} 
        onClose={() => setIsLoginModalOpen(false)} 
      />
    </div>
  );
};

export default UserProfile;
