import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";
import GooglePayButton from "@/components/payment/GooglePayButton";
import { useAuth } from "@/contexts/AuthContext";
import LoginModal from "./LoginModal";

const plans = [
  {
    name: "Starter",
    price: "$10",
    priceValue: 10,
    description: "Perfect for individuals and small projects",
    features: [
      "10 AI-generated presentations",
      "10 AI messages per month",
      "Basic templates",
      "Export to PDF",
      "24/7 Email support"
    ],
    buttonText: "Get Started",
    popular: false,
    planType: "free" as const
  },
  {
    name: "Pro",
    price: "$20",
    priceValue: 20,
    description: "Ideal for professionals and growing teams",
    features: [
      "30 AI-generated presentations",
      "100 AI messages per month",
      "Premium templates",
      "Export to PDF & PowerPoint",
      "Advanced customization options",
      "Priority support"
    ],
    buttonText: "Upgrade to Pro",
    popular: true,
    planType: "premium" as const
  },
  {
    name: "Enterprise",
    price: "$100",
    priceValue: 100,
    description: "For organizations with advanced needs",
    features: [
      "Unlimited AI-generated presentations",
      "Unlimited AI messages",
      "Custom branded templates",
      "Advanced analytics",
      "Team collaboration",
      "Dedicated account manager",
      "API access"
    ],
    buttonText: "Contact Sales",
    popular: false,
    planType: "enterprise" as const
  }
];

const Pricing = () => {
  const { user, profile } = useAuth();
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  const handlePlanSelection = (planType: "free" | "premium" | "enterprise") => {
    if (!user) {
      setIsLoginModalOpen(true);
      return;
    }
  };

  return (
    <section id="pricing" className="py-20 px-4">
      <div className="container mx-auto max-w-6xl">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold mb-4">Simple, Transparent Pricing</h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Choose the plan that's right for you and start creating amazing presentations today.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {plans.map((plan, index) => (
            <div 
              key={index} 
              className={`bg-background rounded-xl border ${plan.popular ? 'border-primary shadow-md' : 'border-border'} p-8 flex flex-col relative`}
            >
              {plan.popular && (
                <div className="absolute top-0 right-0 bg-primary text-primary-foreground text-xs font-semibold px-3 py-1 rounded-bl-lg rounded-tr-lg">
                  Most Popular
                </div>
              )}
              <div className="mb-6">
                <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                <div className="flex items-baseline mb-2">
                  <span className="text-4xl font-extrabold">{plan.price}</span>
                  <span className="text-muted-foreground ml-2">/month</span>
                </div>
                <p className="text-muted-foreground">{plan.description}</p>
              </div>
              
              <ul className="mb-8 flex-grow">
                {plan.features.map((feature, featureIndex) => (
                  <li key={featureIndex} className="flex items-center mb-3">
                    <Check className="h-5 w-5 text-primary mr-2 flex-shrink-0" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
              
              {user && profile?.subscription === plan.planType ? (
                <Button 
                  className="w-full"
                  variant="outline"
                  disabled
                >
                  Current Plan
                </Button>
              ) : (
                <GooglePayButton
                  price={plan.priceValue}
                  subscriptionPlan={plan.planType === "free" ? "premium" : plan.planType}
                  className="w-full"
                  disabled={profile?.subscription === "enterprise" && plan.planType === "premium"}
                />
              )}
            </div>
          ))}
        </div>
        
        <div className="mt-12 text-center">
          <p className="text-muted-foreground">
            All plans include a 14-day free trial. No credit card required.
          </p>
        </div>
      </div>
      
      <LoginModal isOpen={isLoginModalOpen} onClose={() => setIsLoginModalOpen(false)} />
    </section>
  );
};

export default Pricing;
