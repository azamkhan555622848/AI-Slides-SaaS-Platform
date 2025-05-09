
import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Wallet } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { isGooglePayAvailable, initializeGooglePay, getGooglePaymentDataRequest, processGooglePayPayment } from "@/services/googlePayService";
import { useAuth } from "@/contexts/AuthContext";

interface GooglePayButtonProps {
  price: number;
  subscriptionPlan: "free" | "premium" | "enterprise";
  disabled?: boolean;
  className?: string;
  onPaymentSuccess?: () => void;
  onPaymentError?: (error: any) => void;
}

const GooglePayButton = ({
  price,
  subscriptionPlan,
  disabled = false,
  className = "",
  onPaymentSuccess,
  onPaymentError
}: GooglePayButtonProps) => {
  const [isGooglePayReady, setIsGooglePayReady] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();
  const { profile } = useAuth();

  useEffect(() => {
    const checkGooglePayAvailability = async () => {
      const available = await isGooglePayAvailable();
      setIsGooglePayReady(available);
    };

    // Add Google Pay script if not already present
    if (!document.querySelector('script[src*="pay.google.com"]')) {
      const script = document.createElement('script');
      script.src = 'https://pay.google.com/gp/p/js/pay.js';
      script.onload = () => checkGooglePayAvailability();
      document.head.appendChild(script);
    } else {
      checkGooglePayAvailability();
    }
  }, []);

  const handlePayment = async () => {
    if (!isGooglePayReady || isProcessing) return;
    
    // Convert "free" plan to "premium" for payment processing
    const actualPlan = subscriptionPlan === "free" ? "premium" : subscriptionPlan;
    
    if (profile?.subscription === actualPlan) {
      toast({
        title: "Already subscribed",
        description: `You already have a ${actualPlan} subscription.`,
        variant: "default",
      });
      return;
    }
    
    try {
      setIsProcessing(true);
      const paymentsClient = await initializeGooglePay();
      const paymentDataRequest = getGooglePaymentDataRequest(price);
      
      const paymentData = await paymentsClient.loadPaymentData(paymentDataRequest);
      const success = await processGooglePayPayment(paymentData, actualPlan as "premium" | "enterprise");
      
      if (success) {
        toast({
          title: "Payment Successful",
          description: `Your ${actualPlan} subscription has been activated.`,
          variant: "default",
        });
        if (onPaymentSuccess) onPaymentSuccess();
      }
    } catch (error: any) {
      console.error("Google Pay error:", error);
      
      // Don't show error toast for user cancellations
      if (error.statusCode !== "CANCELED") {
        toast({
          title: "Payment Failed",
          description: error.message || "An error occurred during payment processing.",
          variant: "destructive",
        });
      }
      
      if (onPaymentError) onPaymentError(error);
    } finally {
      setIsProcessing(false);
    }
  };

  // Update the button text based on the plan
  const buttonText = isProcessing 
    ? "Processing..." 
    : subscriptionPlan === "free" 
      ? "Get Started with Google Pay" 
      : `Pay with Google Pay`;

  return (
    <Button
      onClick={handlePayment}
      disabled={disabled || !isGooglePayReady || isProcessing}
      className={`flex items-center gap-2 ${className}`}
    >
      <Wallet className="h-4 w-4" />
      {buttonText}
    </Button>
  );
};

export default GooglePayButton;
