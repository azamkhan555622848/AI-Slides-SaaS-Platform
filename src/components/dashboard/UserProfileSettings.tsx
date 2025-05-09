
import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/contexts/AuthContext";

// Import refactored components
import ProfileForm from "./profile/ProfileForm";
import SubscriptionOverview from "./subscriptions/SubscriptionOverview";
import SubscriptionPlans from "./subscriptions/SubscriptionPlans";
import NotificationsSettings from "./notifications/NotificationsSettings";

const UserProfileSettings = () => {
  const { user } = useAuth();
  const [selectedTab, setSelectedTab] = useState("profile");

  if (!user) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Account Settings</CardTitle>
        <CardDescription>Manage your profile and subscription</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs value={selectedTab} onValueChange={setSelectedTab}>
          <TabsList className="mb-6">
            <TabsTrigger value="profile">Profile</TabsTrigger>
            <TabsTrigger value="subscription">Subscription</TabsTrigger>
            <TabsTrigger value="notifications">Notifications</TabsTrigger>
          </TabsList>
          
          <TabsContent value="profile">
            <ProfileForm />
          </TabsContent>
          
          <TabsContent value="subscription">
            <div className="space-y-6">
              <SubscriptionOverview />
              <SubscriptionPlans />
            </div>
          </TabsContent>
          
          <TabsContent value="notifications">
            <NotificationsSettings />
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default UserProfileSettings;
