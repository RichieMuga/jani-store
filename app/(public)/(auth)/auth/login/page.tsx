"use client";
import Image from "next/image";
import Link from "next/link";
import { FaFacebook } from "react-icons/fa6";
import { FcGoogle } from "react-icons/fc";
import NameInputGreen from "@/app/common/input/form-NameInput-GreenBG";
import OrangeBtn from "@/app/common/buttons/orangeBtn";
import GreenBtn from "@/app/common/buttons/greenBtn";
import IconAndBtn from "@/app/common/buttons/IconAndBtn";
import { signIn } from "@/lib/frontend/auth-client";

export default function SignUp() {
  const handleGoogleSignup = async () => {
    try {
      await signIn.social({
        provider: "google",
        callbackURL: "/"
      });
    } catch (error) {
      console.error("Google signup error:", error);
    }
  };

  const handleFacebookSignup = async () => {
    try {
      await signIn.social({
        provider: "facebook",
        callbackURL: "/"
      });
    } catch (error) {
      console.error("Facebook signup error:", error);
    }
  };

  return (
    <section className="flex justify-center flex-col">
      <div className="flex justify-center mt-6">
        <Image width={100} height={100} src="/jani_logo.svg" alt="Jani Store" />
      </div>
      <div className="flex justify-center mt-6">
        <div className="py-4 px-2 bg-primaryGreen flex justify-center mx-4 border-md shadow-md w-11/12 md:w-8/12">
          <NameInputGreen
            id="email"
            label="Email"
            placeholder="Enter email..."
          />
        </div>
      </div>
      <div className="flex justify-center">
        <div className="border-2 border-gray w-11/12 md:w-8/12 pb-6 shadow-md">
          <div className="flex justify-center mt-6">
            <OrangeBtn btnText="Continue" />
          </div>
            <div className="flex justify-center mt-6">
              <Link
                href="/auth/signup/phone"
                className="text-primaryGreen underline"
              >
                Sign up with phone number instead?
              </Link>
            </div>
            <div className="flex justify-center mt-8">
              <IconAndBtn
                btnText="Sign up with Facebook"
                icon={<FaFacebook size={25} color="#FFFFFF" />}
                textColor="#FFFFFF"
                backgroundColor="#1877F2"
                onClick={handleFacebookSignup}
              />
            </div>
            <div className="flex justify-center mt-6">
              <IconAndBtn
                btnText="Sign up with Google"
                icon={<FcGoogle size={25} />}
                backgroundColor="#D9D9D9"
                textColor="#000000"
                onClick={handleGoogleSignup}
              />
            </div>
            <div className="flex justify-center items-center mt-6 px-6">
              <div className="flex-grow border-t border-gray"></div>
              <p className="text-center mx-4">Already have an account?</p>
              <div className="flex-grow border-t border-gray"></div>
            </div>
            <div className="flex justify-center mt-6">
              <Link href="/auth/login">
                <GreenBtn btnText="Login to account" />
              </Link>
            </div>
          </div>
        </div>
    </section>
  );
}
