
import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import GooglePayButton from "@/components/payment/GooglePayButton";

interface SubscriptionCardProps {
  title: string;
  price: number;
  description: string;
  features: string[];
  subscriptionPlan: "premium" | "enterprise";
  isCurrentPlan: boolean;
}

const SubscriptionCard = ({
  title,
  price,
  description,
  features,
  subscriptionPlan,
  isCurrentPlan
}: SubscriptionCardProps) => {
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle>{title}</CardTitle>
        <div className="text-3xl font-bold">${price}<span className="text-sm font-normal text-muted-foreground">/month</span></div>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-muted-foreground">{description}</p>
        <ul className="text-sm space-y-1 list-disc pl-4">
          {features.map((feature, index) => (
            <li key={index}>{feature}</li>
          ))}
        </ul>
        {isCurrentPlan ? (
          <Button className="w-full" disabled>
            Current Plan
          </Button>
        ) : (
          <GooglePayButton
            price={price}
            subscriptionPlan={subscriptionPlan}
            className="w-full"
          />
        )}
      </CardContent>
    </Card>
  );
};

export default SubscriptionCard;
