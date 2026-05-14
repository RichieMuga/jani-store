"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Mail,
  Phone,
  MapPin,
  ShoppingBag,
  Wallet,
  Calendar,
  Users,
  Loader2,
} from "lucide-react";
import { openLoginModal } from "@/lib/frontend/features/modals/loginModalSlice";
import { useDispatch } from "react-redux";
import { useToast } from "@/hooks/use-toast";
import Link from "next/link";

interface UserData {
  id: string;
  email: string;
  name: string | null;
  firstName: string | null;
  lastName: string | null;
  fullName: string;
  phone: string | null;
  image: string | null;
  profileImage: string | null;
  role: string;
  status: string;
  joinDate: string;
  totalOrders: number;
  totalSpent: number;
  lastOrder: string | null;
  addresses: Address[];
  defaultAddress?: Address;
  emailVerified: boolean;
  seller: boolean;
}

interface Address {
  id: string;
  shippingId: string;
  isDefault: boolean;
  address1: string | null;
  address2: string | null;
  city: string;
  region: string;
  phoneNumber: string;
}

export default function MyAccountPage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { toast } = useToast();
  const [user, setUser] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/user/me");
      if (!response.ok) {
        if (response.status === 401) {
          dispatch(openLoginModal());
        }
        throw new Error("Failed to fetch user data");
      }
      const result = await response.json();
      setUser(result.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
      toast({
        title: "Error",
        description: "Failed to load profile data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleEditProfile = () => {
    router.push("/my-account/edit"); // This should work with next/navigation
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-background p-6">
        <div className="max-w-2xl mx-auto flex justify-center items-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-teal-700" />
        </div>
      </main>
    );
  }

  if (error || !user) {
    return (
      <main className="min-h-screen bg-background p-6">
        <div className="max-w-2xl mx-auto text-center">
          <p className="text-red-500">Error: {error || "User not found"}</p>
          <Button onClick={fetchUserData} className="mt-4">
            Try Again
          </Button>
        </div>
      </main>
    );
  }

  const defaultAddress = user.defaultAddress || user.addresses[0];

  return (
    <main className="min-h-screen bg-background p-6">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-3xl font-bold">My Account</h1>
          <p className="text-muted-foreground mt-1">
            View and manage your profile information
          </p>
        </div>

        {/* Profile Card */}
        <Card className="p-8 text-center mb-6 border border-border">
          <div className="w-24 h-24 rounded-full bg-gray-200 mx-auto mb-4 flex items-center justify-center overflow-hidden">
            {user.profileImage || user.image ? (
              <Image
                src={user.profileImage || user.image || ""}
                alt={user.fullName}
                className="w-full h-full object-cover"
              />
            ) : (
              <Users className="h-12 w-12 text-gray-400" />
            )}
          </div>
          <h2 className="text-2xl font-bold">{user.fullName}</h2>
          <p className="text-muted-foreground">{user.email}</p>
          <div className="flex gap-2 justify-center mt-3">
            <Badge className="bg-green-100 text-green-800 hover:bg-green-100">
              {user.status}
            </Badge>
            {user.role !== "USER" && (
              <Badge
                variant="outline"
                className="bg-blue-100 text-blue-800 hover:bg-blue-100"
              >
                {user.role}
              </Badge>
            )}
          </div>
        </Card>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <Card className="p-6 border border-border text-center">
            <ShoppingBag className="h-8 w-8 text-teal-700 mx-auto mb-2" />
            <p className="text-2xl font-bold">{user.totalOrders}</p>
            <p className="text-sm text-muted-foreground">Total orders</p>
          </Card>
          <Card className="p-6 border border-border text-center">
            <Wallet className="h-8 w-8 text-teal-700 mx-auto mb-2" />
            <p className="text-2xl font-bold">
              KES {user.totalSpent.toLocaleString()}
            </p>
            <p className="text-sm text-muted-foreground">Total spent</p>
          </Card>
          <Card className="p-6 border border-border text-center">
            <Calendar className="h-8 w-8 text-teal-700 mx-auto mb-2" />
            <p className="text-2xl font-bold">
              {user.lastOrder || "No orders"}
            </p>
            <p className="text-sm text-muted-foreground">Last order</p>
          </Card>
          <Card className="p-6 border border-border text-center">
            <Users className="h-8 w-8 text-teal-700 mx-auto mb-2" />
            <p className="text-2xl font-bold">{user.joinDate}</p>
            <p className="text-sm text-muted-foreground">Customer since</p>
          </Card>
        </div>

        {/* Contact Information */}
        <Card className="p-6 border border-border mb-6">
          <h3 className="text-lg font-semibold mb-4">Contact Information</h3>
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <Mail className="h-5 w-5 text-teal-700 mt-1" />
              <div>
                <p className="text-sm font-medium">Email</p>
                <p className="text-sm text-muted-foreground">{user.email}</p>
                {!user.emailVerified && (
                  <Badge variant="outline" className="mt-1 text-xs">
                    Not verified
                  </Badge>
                )}
              </div>
            </div>

            {user.phone && (
              <div className="flex items-start gap-3">
                <Phone className="h-5 w-5 text-teal-700 mt-1" />
                <div>
                  <p className="text-sm font-medium">Phone number</p>
                  <p className="text-sm text-muted-foreground">{user.phone}</p>
                </div>
              </div>
            )}

            {defaultAddress && (
              <>
                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-teal-700 mt-1" />
                  <div>
                    <p className="text-sm font-medium">
                      Default Address {defaultAddress.isDefault && "(Default)"}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {defaultAddress.address1}
                      {defaultAddress.address2 &&
                        `, ${defaultAddress.address2}`}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {defaultAddress.city}, {defaultAddress.region}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Phone: {defaultAddress.phoneNumber}
                    </p>
                  </div>
                </div>

                {user.addresses.length > 1 && (
                  <div className="ml-8 mt-2">
                    <p className="text-sm font-medium text-muted-foreground">
                      +{user.addresses.length - 1} more address(es)
                    </p>
                  </div>
                )}
              </>
            )}
          </div>
        </Card>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <Button
            variant="outline"
            className="flex-1"
            onClick={handleEditProfile}
          >
            Edit Profile
          </Button>
          <Button className="flex-1 bg-teal-700 hover:bg-teal-800 text-white">
            <Link href="/orders">View Orders</Link>
          </Button>
        </div>
      </div>
    </main>
  );
}
