import Image from "next/image";
import Link from "next/link";
import { FaFacebook } from "react-icons/fa6";
import { FcGoogle } from "react-icons/fc";

import Logo from "@/public/jani_logo.svg";
import NameInputGreen from "@/app/components/input/form-NameInput-GreenBG";
import OrangeBtn from "@/app/components/buttons/orangeBtn";
import GreenBtn from "@/app/components/buttons/greenBtn";
import IconAndBtn from "@/app/components/buttons/IconAndBtn";

export default function Login() {
  return (
    <section className="flex justify-center flex-col">
      <div className="flex justify-center mt-6">
        <Image src={Logo} alt="Jani Store" />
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
              href="/login/phoneNumber"
              className="text-primaryGreen underline"
            >
              {" "}
              Login with phone number instead?
            </Link>
          </div>
          <div className="flex justify-center mt-8">
            <IconAndBtn
              btnText="Login with Facebook"
              icon={<FaFacebook size={25} color="#FFFFFF" />}
              textColor="#FFFFFF"
              backgroundColor="#1877F2"
            />
          </div>
          <div className="flex justify-center mt-6">
            <IconAndBtn
              btnText="Login with Google"
              icon={<FcGoogle size={25} />}
              backgroundColor="#D9D9D9"
              textColor="#000000"
            />
          </div>
          <div className="flex justify-center items-center mt-6 px-6">
            <div className="flex-grow border-t border-gray"></div>
            <p className="text-center mx-4">New to jani</p>
            <div className="flex-grow border-t border-gray"></div>
          </div>
          <div className="flex justify-center mt-6">
            <GreenBtn btnText="Create new account" />
          </div>
        </div>
      </div>
    </section>
  );
}
