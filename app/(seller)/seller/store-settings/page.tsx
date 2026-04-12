"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { mockStoreSettings, mockNotificationSettings } from "@/lib/frontend/mockData/store-settings-dummy-data"
import { Save } from "lucide-react"

export default function StoreSettingsPage() {
  const [storeSettings, setStoreSettings] = useState(mockStoreSettings)
  const [notifications, setNotifications] = useState(mockNotificationSettings)

  const handleStoreSettingChange = (field: keyof typeof storeSettings, value: string) => {
    setStoreSettings((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const handleNotificationChange = (field: keyof typeof notifications) => {
    setNotifications((prev) => ({
      ...prev,
      [field]: !prev[field],
    }))
  }

  const handleSave = () => {
    // Handle save logic here
    console.log("Saving settings:", { storeSettings, notifications })
  }

  return (
    <div className="space-y-6 p-6">
      {/* Store Information Card */}
      <Card className="border border-gray-200 rounded-lg shadow-sm">
        <CardHeader className="px-6 pt-6 pb-4">
          <CardTitle className="text-lg font-semibold text-gray-900">Store Information</CardTitle>
          <CardDescription className="text-sm text-gray-600">Basic information about your store</CardDescription>
        </CardHeader>
        <CardContent className="px-6 pb-6">
          <div className="space-y-6">
            {/* Store Name */}
            <div>
              <Label htmlFor="store-name" className="text-sm font-medium text-gray-900">
                Store name <span className="text-red-500">*</span>
              </Label>
              <Input
                id="store-name"
                value={storeSettings.storeName}
                onChange={(e) => handleStoreSettingChange("storeName", e.target.value)}
                className="mt-2 border-gray-300"
              />
            </div>

            {/* Email */}
            <div>
              <Label htmlFor="email" className="text-sm font-medium text-gray-900">
                Email <span className="text-red-500">*</span>
              </Label>
              <Input
                id="email"
                type="email"
                value={storeSettings.email}
                onChange={(e) => handleStoreSettingChange("email", e.target.value)}
                className="mt-2 border-gray-300"
              />
            </div>

            {/* Phone */}
            <div>
              <Label htmlFor="phone" className="text-sm font-medium text-gray-900">
                Phone <span className="text-red-500">*</span>
              </Label>
              <Input
                id="phone"
                value={storeSettings.phone}
                onChange={(e) => handleStoreSettingChange("phone", e.target.value)}
                className="mt-2 border-gray-300"
              />
            </div>

            {/* Address */}
            <div>
              <Label htmlFor="address" className="text-sm font-medium text-gray-900">
                Address <span className="text-red-500">*</span>
              </Label>
              <Input
                id="address"
                value={storeSettings.address}
                onChange={(e) => handleStoreSettingChange("address", e.target.value)}
                className="mt-2 border-gray-300"
              />
            </div>

            {/* Description */}
            <div>
              <Label htmlFor="description" className="text-sm font-medium text-gray-900">
                Description <span className="text-gray-500 font-normal">(Optional)</span>
              </Label>
              <Textarea
                id="description"
                value={storeSettings.description}
                onChange={(e) => handleStoreSettingChange("description", e.target.value)}
                placeholder="Add a description for your store..."
                className="mt-2 border-gray-300 min-h-24"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Notification Settings Card */}
      <Card className="border border-gray-200 rounded-lg shadow-sm">
        <CardHeader className="px-6 pt-6 pb-4">
          <CardTitle className="text-lg font-semibold text-gray-900">Notification Settings</CardTitle>
          <CardDescription className="text-sm text-gray-600">Manage your notification preferences</CardDescription>
        </CardHeader>
        <CardContent className="px-6 pb-6">
          <div className="space-y-6">
            {/* Email Notifications */}
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">Email notifications</p>
                <p className="text-xs text-gray-600 mt-1">Receive email notifications for important events</p>
              </div>
              <Switch
                checked={notifications.emailNotifications}
                onCheckedChange={() => handleNotificationChange("emailNotifications")}
                className="ml-4"
              />
            </div>

            {/* New Order Notifications */}
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">New order notifications</p>
                <p className="text-xs text-gray-600 mt-1">Get notified when new orders are placed</p>
              </div>
              <Switch
                checked={notifications.newOrderNotifications}
                onCheckedChange={() => handleNotificationChange("newOrderNotifications")}
                className="ml-4"
              />
            </div>

            {/* Low Stock Notifications */}
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">Low stock notifications</p>
                <p className="text-xs text-gray-600 mt-1">Get notified when products are running low</p>
              </div>
              <Switch
                checked={notifications.lowStockNotifications}
                onCheckedChange={() => handleNotificationChange("lowStockNotifications")}
                className="ml-4"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button
          onClick={handleSave}
          className="bg-primaryGreen hover:bg-primaryGreen/90 text-white flex items-center gap-2"
        >
          <Save className="w-4 h-4" />
          Save change
        </Button>
      </div>
    </div>
  )
}
