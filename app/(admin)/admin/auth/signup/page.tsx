"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FaFacebook } from "react-icons/fa6";
import { FcGoogle } from "react-icons/fc";
import OrangeBtn from "@/app/common/buttons/orangeBtn";
import IconAndBtn from "@/app/common/buttons/IconAndBtn";
import { authClient } from "@/lib/frontend/auth-client";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

export default function SignUp() {
  const [step, setStep] = useState<"email" | "password">("email");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const router = useRouter();

  const handleContinueEmail = async () => {
    if (!email) {
      toast({
        title: "Email Required",
        description: "Please enter an email address",
        variant: "destructive",
      });
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      toast({
        title: "Invalid Email",
        description: "Please enter a valid email address",
        variant: "destructive",
      });
      return;
    }
    setStep("password");
  };

  const handleSignup = async () => {
    if (!password) {
      toast({
        title: "Password Required",
        description: "Please enter a password",
        variant: "destructive",
      });
      return;
    }
    if (password.length < 8) {
      toast({
        title: "Password Too Short",
        description: "Password must be at least 8 characters",
        variant: "destructive",
      });
      return;
    }
    if (password !== confirmPassword) {
      toast({
        title: "Passwords Don't Match",
        description: "Please make sure your passwords match",
        variant: "destructive",
      });
      return;
    }

    try {
      setLoading(true);
      const response = await authClient.signUp.email({
        email,
        password,
        name: email.split("@")[0],
      });

      if (response?.error) {
        if (
          response.error.message?.includes("already exists") ||
          response.error.status === 422
        ) {
          toast({
            title: "Account Already Exists",
            description:
              "This email is already registered. Please sign in instead.",
            variant: "destructive",
          });
        } else {
          toast({
            title: "Signup Failed",
            description:
              response.error.message || "An error occurred during signup",
            variant: "destructive",
          });
        }
        return;
      }
      // upgrade role from USER to SELLER
      await fetch("/api/seller/upgrade-role", { method: "POST" });

      toast({
        title: "Success!",
        description: "Your account has been created",
        variant: "default",
      });
      setTimeout(() => router.push("/seller/onboarding"), 1500);
    } catch (err: any) {
      if (err?.status === 422 || err?.message?.includes("already exists")) {
        toast({
          title: "Account Already Exists",
          description:
            "This email is already registered. Please sign in instead.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Signup Failed",
          description:
            err instanceof Error
              ? err.message
              : "An error occurred during signup",
          variant: "destructive",
        });
      }
      console.error("Email signup error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignup = async () => {
    try {
      setLoading(true);
      await authClient.signIn.social({
        provider: "google",
        callbackURL: "/seller/upgrade-and-redirect",
      });
    } catch (err: any) {
      toast({
        title: "Google Signup Failed",
        description: err instanceof Error ? err.message : "An error occurred",
        variant: "destructive",
      });
      console.error("Google signup error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleFacebookSignup = async () => {
    try {
      setLoading(true);
      await authClient.signIn.social({
        provider: "facebook",
        callbackURL: "/seller/upgrade-and-redirect",
      });
    } catch (err: any) {
      toast({
        title: "Facebook Signup Failed",
        description: err instanceof Error ? err.message : "An error occurred",
        variant: "destructive",
      });
      console.error("Facebook signup error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="flex justify-center flex-col">
      <div className="flex justify-center mt-6">
        <Image width={150} height={100} src="/jani_logo.svg" alt="Jani Store" />
      </div>
      <div className="flex justify-center mt-4">
        <p className="px-4">
          Please input your details below to sign up for a seller account
        </p>
      </div>

      {step === "email" && (
        <div className="flex justify-center mt-6 animate-in fade-in duration-300">
          <div className="py-4 px-2 bg-primaryGreen flex justify-center mx-4 border-md shadow-md w-11/12 md:w-8/12">
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter email..."
              className="w-6/12 px-3 py-2 text-sm bg-white border border-white rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-transparent text-white placeholder-gray-500"
              onKeyDown={(e) => e.key === "Enter" && handleContinueEmail()}
            />
          </div>
        </div>
      )}

      <div className="flex justify-center">
        <div className="border-2 border-gray w-11/12 md:w-8/12 pb-6 shadow-md">
          {step === "email" && (
            <div className="animate-in fade-in duration-300">
              <div className="flex justify-center mt-6">
                <OrangeBtn
                  btnText={loading ? "Loading..." : "Continue"}
                  onClick={handleContinueEmail}
                  disabled={loading}
                />
              </div>
            </div>
          )}

          {step === "password" && (
            <div className="animate-in slide-in-from-bottom duration-300">
              <div className="flex justify-center mt-6 px-4">
                <div className="w-full">
                  <div className="mb-4">
                    <label className="block text-sm text-gray-700 mb-2">
                      Password
                    </label>
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter password..."
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div className="mb-6">
                    <label className="block text-sm text-gray-700 mb-2">
                      Confirm Password
                    </label>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Confirm password..."
                      className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      onKeyDown={(e) => e.key === "Enter" && handleSignup()}
                    />
                  </div>
                </div>
              </div>
              <div className="flex justify-center gap-3">
                <button
                  onClick={() => setStep("email")}
                  disabled={loading}
                  className="px-6 py-2 text-sm border border-gray-400 rounded-md hover:bg-gray-100 disabled:opacity-50"
                >
                  Back
                </button>
                <OrangeBtn
                  btnText={loading ? "Creating..." : "Sign Up"}
                  onClick={handleSignup}
                  disabled={loading}
                />
              </div>
            </div>
          )}

          {/* Line with OR */}
          <div className="flex items-center gap-4 my-8 px-4">
            <div className="h-px bg-gray flex-grow"></div>
            <span className="text-gray-500 text-sm">OR</span>
            <div className="h-px bg-gray flex-grow"></div>
          </div>

          <div className="flex justify-center mt-8">
            <IconAndBtn
              btnText="Sign up with Facebook"
              icon={<FaFacebook size={25} color="#FFFFFF" />}
              textColor="#FFFFFF"
              backgroundColor="#1877F2"
              onClick={handleFacebookSignup}
              disabled={loading}
            />
          </div>
          <div className="flex justify-center mt-4">
            <IconAndBtn
              btnText="Sign up with Google"
              icon={<FcGoogle size={25} />}
              textColor="#000000"
              backgroundColor="#FFFFFF"
              onClick={handleGoogleSignup}
              disabled={loading}
            />
          </div>

          <div className="flex items-center gap-4 mt-8 px-4">
            <div className="flex-1 border-t border-gray-300"></div>
            <span className="text-sm text-gray-500">
              Already have an account?
            </span>
            <div className="flex-1 border-t border-gray-300"></div>
          </div>

          <div className="flex justify-center mt-6 mb-4">
            <Link href="/seller/auth/login">
              <button className="px-8 py-2 text-sm font-medium text-primaryGreen border-2 border-primaryGreen rounded-md hover:bg-primaryGreen hover:text-white transition-colors">
                Sign In
              </button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
