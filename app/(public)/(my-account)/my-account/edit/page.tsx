"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Loader2, Save, User, Mail, Phone } from "lucide-react"
import { useDispatch } from "react-redux"
import { openLoginModal } from "@/lib/frontend/features/modals/loginModalSlice"
import { useToast } from "@/hooks/use-toast"

interface UserData {
  id: string
  email: string
  name: string | null
  firstName: string | null
  lastName: string | null
  fullName: string
  phone: string | null
  image: string | null
  profileImage: string | null
  role: string
  status: string
  joinDate: string
  totalOrders: number
  totalSpent: number
  lastOrder: string | null
  emailVerified: boolean
  seller: boolean
}

interface FormData {
  firstName: string
  lastName: string
  phone: string
  name: string
}

export default function EditProfilePage() {
  const router = useRouter()
  const dispatch = useDispatch()
  const { toast } = useToast()
  const [user, setUser] = useState<UserData | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  
  const [formData, setFormData] = useState<FormData>({
    firstName: '',
    lastName: '',
    phone: '',
    name: ''
  })

  useEffect(() => {
    fetchUserData()
  }, [])

  const fetchUserData = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/user/me')
      if (!response.ok) {
        if (response.status === 401) {
          dispatch(openLoginModal())
        }
        throw new Error('Failed to fetch user data')
      }
      const result = await response.json()
      setUser(result.data)
      
      // Initialize form with existing data
      setFormData({
        firstName: result.data.firstName || '',
        lastName: result.data.lastName || '',
        phone: result.data.phone || '',
        name: result.data.name || ''
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
      toast({
        title: "Error",
        description: "Failed to load profile data",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validate required fields
    if (!formData.firstName.trim() || !formData.lastName.trim()) {
      toast({
        title: "Validation Error",
        description: "First name and last name are required",
        variant: "destructive",
      })
      return
    }

    setSaving(true)
    
    try {
      const response = await fetch('/api/user/me', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          firstName: formData.firstName.trim(),
          lastName: formData.lastName.trim(),
          phone_number: formData.phone.trim() || undefined,
          name: `${formData.firstName.trim()} ${formData.lastName.trim()}`,
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to update profile')
      }

      const result = await response.json()
      
      toast({
        title: "Success",
        description: "Your profile has been updated successfully",
        variant: "default",
        className: "bg-green-50 border-green-200",
      })
      
      // Redirect back to profile page
      router.push('/my-account')
      router.refresh() // Refresh the page data
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "Failed to update profile",
        variant: "destructive",
      })
    } finally {
      setSaving(false)
    }
  }

  const handleCancel = () => {
    router.back()
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-background p-6">
        <div className="max-w-2xl mx-auto flex justify-center items-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-teal-700" />
        </div>
      </main>
    )
  }

  if (error || !user) {
    return (
      <main className="min-h-screen bg-background p-6">
        <div className="max-w-2xl mx-auto text-center">
          <p className="text-red-500">Error: {error || 'User not found'}</p>
          <Button onClick={fetchUserData} className="mt-4">
            Try Again
          </Button>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-background p-6">
      <div className="max-w-2xl mx-auto">
        {/* Header with back button */}
        <div className="mb-6 flex items-center gap-4">
          <Button 
            variant="ghost" 
            size="icon"
            onClick={handleCancel}
            className="h-8 w-8"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold">Edit Profile</h1>
            <p className="text-muted-foreground mt-1">Update your personal information</p>
          </div>
        </div>

        {/* Edit Form */}
        <form onSubmit={handleSubmit}>
          <Card className="p-6 border border-border mb-6">
            {/* Profile Summary */}
            <div className="flex items-center gap-4 pb-6 mb-6 border-b">
              <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden">
                {user.profileImage || user.image ? (
                  <img 
                    src={user.profileImage || user.image || ''} 
                    alt={user.fullName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User className="h-8 w-8 text-gray-400" />
                )}
              </div>
              <div>
                <h2 className="text-xl font-semibold">{user.fullName}</h2>
                <p className="text-sm text-muted-foreground">Member since {user.joinDate}</p>
                <Badge className="mt-1 bg-green-100 text-green-800 hover:bg-green-100">
                  {user.status}
                </Badge>
              </div>
            </div>

            {/* Editable Fields */}
            <div className="space-y-6">
              {/* Name Fields */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName" className="flex items-center gap-2">
                    <User className="h-4 w-4" />
                    First Name <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="firstName"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleInputChange}
                    placeholder="Enter your first name"
                    required
                    disabled={saving}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="lastName" className="flex items-center gap-2">
                    <User className="h-4 w-4" />
                    Last Name <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="lastName"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleInputChange}
                    placeholder="Enter your last name"
                    required
                    disabled={saving}
                  />
                </div>
              </div>

              {/* Email (Read-only) */}
              <div className="space-y-2">
                <Label htmlFor="email" className="flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  Email
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={user.email}
                  disabled
                  className="bg-gray-50"
                />
                <p className="text-xs text-muted-foreground">
                  Email cannot be changed. Contact support if you need to update your email.
                </p>
              </div>

              {/* Phone Number */}
              <div className="space-y-2">
                <Label htmlFor="phone" className="flex items-center gap-2">
                  <Phone className="h-4 w-4" />
                  Phone Number
                </Label>
                <Input
                  id="phone"
                  name="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder="Enter your phone number"
                  disabled={saving}
                />
              </div>

              {/* Additional Info - Read-only fields */}
              <div className="bg-gray-50 p-4 rounded-lg space-y-3">
                <h3 className="text-sm font-medium text-gray-700">Account Information</h3>
                
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Email Verified</p>
                    <p className="font-medium">
                      {user.emailVerified ? (
                        <Badge className="bg-green-100 text-green-800">Verified</Badge>
                      ) : (
                        <Badge variant="outline" className="text-amber-600 border-amber-200 bg-amber-50">
                          Not Verified
                        </Badge>
                      )}
                    </p>
                  </div>
                  
                  <div>
                    <p className="text-muted-foreground">Account Type</p>
                    <p className="font-medium capitalize">{user.role.toLowerCase()}</p>
                  </div>
                  
                  <div>
                    <p className="text-muted-foreground">Seller Account</p>
                    <p className="font-medium">{user.seller ? 'Yes' : 'No'}</p>
                  </div>
                  
                  <div>
                    <p className="text-muted-foreground">Total Orders</p>
                    <p className="font-medium">{user.totalOrders}</p>
                  </div>
                </div>
              </div>
            </div>
          </Card>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button 
              type="button" 
              variant="outline" 
              className="flex-1"
              onClick={handleCancel}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              className="flex-1 bg-teal-700 hover:bg-teal-800 text-white"
              disabled={saving}
            >
              {saving ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" />
                  Save Changes
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </main>
  )
}
