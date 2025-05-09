
import React from "react";
import { useAuth } from "@/contexts/AuthContext";
import SubscriptionCard from "./SubscriptionCard";

const SubscriptionPlans = () => {
  const { profile } = useAuth();
  const currentSubscription = profile?.subscription || "free";
  
  return (
    <div className="grid gap-6 sm:grid-cols-2">
      <SubscriptionCard
        title="Premium"
        price={20}
        description="Access to 30 presentations and premium features"
        features={[
          "30 presentation limit",
          "Premium templates",
          "Export to PDF & PowerPoint",
          "Advanced customization"
        ]}
        subscriptionPlan="premium"
        isCurrentPlan={currentSubscription === "premium" || currentSubscription === "enterprise"}
      />
      
      <SubscriptionCard
        title="Enterprise"
        price={100}
        description="Unlimited presentations and priority support"
        features={[
          "Unlimited presentations",
          "Custom branded templates",
          "Advanced analytics",
          "Team collaboration"
        ]}
        subscriptionPlan="enterprise"
        isCurrentPlan={currentSubscription === "enterprise"}
      />
    </div>
  );
};

export default SubscriptionPlans;
