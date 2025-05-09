
import React from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import GooglePayButton from "@/components/payment/GooglePayButton";

interface SubscriptionDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  subscriptionPlan: string;
  presentationsCreated: number;
  presentationsLimit: number;
  messageCount?: number;
  messageLimit?: number | null;
}

const SubscriptionDialog = ({
  isOpen,
  onOpenChange,
  subscriptionPlan,
  presentationsCreated,
  presentationsLimit,
  messageCount = 0,
  messageLimit = 10
}: SubscriptionDialogProps) => {
  const navigate = useNavigate();
  const presentationsPercentage = (presentationsCreated / presentationsLimit) * 100;
  const messagePercentage = messageLimit ? (messageCount / messageLimit) * 100 : 0;

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>My Subscription</DialogTitle>
          <DialogDescription>
            View and manage your current subscription plan and usage.
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-6 py-4">
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-medium">
                {subscriptionPlan === "premium" ? "Pro Plan" : 
                 subscriptionPlan === "enterprise" ? "Enterprise Plan" : "Starter Plan"}
              </h3>
              <span className={`px-2 py-1 rounded-md text-xs font-medium ${
                subscriptionPlan === "premium" ? "bg-blue-100 text-blue-700" : 
                subscriptionPlan === "enterprise" ? "bg-purple-100 text-purple-700" : 
                "bg-green-100 text-green-700"
              }`}>
                {subscriptionPlan === "premium" ? "$20/month" : 
                 subscriptionPlan === "enterprise" ? "$100/month" : 
                 "$10/month"}
              </span>
            </div>
            
            <p className="text-sm text-muted-foreground">
              {subscriptionPlan === "premium" ? "Access to 30 presentations and 100 messages" : 
               subscriptionPlan === "enterprise" ? "Unlimited presentations and messages" : 
               "Access to 10 presentations and 10 messages"}
            </p>
          </div>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Presentations Usage</span>
                <span className="font-medium">{presentationsCreated} of {presentationsLimit}</span>
              </div>
              <Progress value={presentationsPercentage} className="h-2" />
            </div>
            
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Message Usage</span>
                <span className="font-medium">
                  {messageCount} of {messageLimit === null ? "Unlimited" : messageLimit}
                </span>
              </div>
              {messageLimit !== null && (
                <Progress value={messagePercentage} className="h-2" />
              )}
            </div>
          </div>
          
          <div className="flex justify-between gap-3">
            <Button 
              variant="outline" 
              className="flex-1"
              onClick={() => {
                onOpenChange(false);
                navigate("/dashboard");
              }}
            >
              View Usage Details
            </Button>
            
            {subscriptionPlan !== "enterprise" && (
              <GooglePayButton
                price={subscriptionPlan === "premium" ? 100 : 20}
                subscriptionPlan={subscriptionPlan === "premium" ? "enterprise" : "premium"}
                className="flex-1"
                onPaymentSuccess={() => onOpenChange(false)}
              />
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default SubscriptionDialog;
