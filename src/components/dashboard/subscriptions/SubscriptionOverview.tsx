
import React from "react";
import { useAuth } from "@/contexts/AuthContext";

const SubscriptionOverview = () => {
  const { profile } = useAuth();
  
  return (
    <div className="bg-muted p-4 rounded-md">
      <h3 className="font-semibold mb-1 capitalize">Current Plan: {profile?.subscription || "free"}</h3>
      <p className="text-sm text-muted-foreground mb-3">
        {profile?.subscription === "premium" ? "You have access to all premium templates and features." :
         profile?.subscription === "enterprise" ? "You have access to all enterprise features and unlimited presentations." :
         "Upgrade to unlock premium templates and features."}
      </p>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm">Presentation limit: <span className="font-medium">{profile?.presentations_created || 0}/{profile?.presentations_limit || 10}</span></p>
        </div>
      </div>
    </div>
  );
};

export default SubscriptionOverview;
