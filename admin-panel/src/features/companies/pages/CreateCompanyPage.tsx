import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useMutation } from '@tanstack/react-query'
import { useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, Copy, Check } from 'lucide-react'
import { useState } from 'react'
import { companiesApi } from '../api/companiesApi'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Label, Card, CardHeader, CardTitle, CardContent } from '@/components/ui/index'

const schema = z.object({
  company_name: z.string().min(1, 'Company name is required'),
  owner_name:   z.string().min(1, 'Owner name is required'),
  mobile:       z.string().min(10, 'Valid mobile number required'),
  email:        z.string().email('Invalid email').optional().or(z.literal('')),
  city:         z.string().min(1, 'City is required'),
  state:        z.string().min(1, 'State is required'),
  address:      z.string().optional(),
  pincode:      z.string().optional(),
  gst_number:   z.string().optional(),
  full_name:    z.string().min(1, 'Admin full name is required'),
  username:     z.string().min(3, 'Username must be at least 3 characters').regex(/^[a-z0-9_]+$/, 'Lowercase letters, numbers, underscores only'),
  password:     z.string().min(8, 'Password must be at least 8 characters'),
})
type FormValues = z.infer<typeof schema>

interface CreatedCredentials {
  company: { code: string; name: string }
  username: string
  password: string
}

export default function CreateCompanyPage() {
  const navigate = useNavigate()
  const [credentials, setCredentials] = useState<CreatedCredentials | null>(null)
  const [copied, setCopied] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  })

  const mutation = useMutation({
    mutationFn: companiesApi.create,
    onSuccess: (data) => setCredentials(data),
  })

  const onSubmit = (values: FormValues) => mutation.mutate(values)

  const copyCredentials = () => {
    if (!credentials) return
    const text = `Company: ${credentials.company.name} (${credentials.company.code})\nUsername: ${credentials.username}\nPassword: ${credentials.password}\nLogin URL: ${window.location.origin.replace('5174', '5173')}`
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (credentials) {
    return (
      <div className="mx-auto max-w-lg space-y-6">
        <div className="rounded-lg border border-green-200 bg-green-50 p-6">
          <h2 className="text-lg font-semibold text-green-900">Company registered successfully!</h2>
          <p className="mt-1 text-sm text-green-700">Share these credentials with the company owner:</p>

          <div className="mt-4 space-y-3 rounded-md border border-green-200 bg-white p-4 font-mono text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500">Company</span>
              <span className="font-semibold text-gray-900">{credentials.company.name} ({credentials.company.code})</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Username</span>
              <span className="font-semibold text-gray-900">{credentials.username}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Password</span>
              <span className="font-semibold text-gray-900">{credentials.password}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-500">Login URL</span>
              <span className="font-semibold text-blue-600">{import.meta.env.VITE_FRONTEND_URL || 'http://localhost:5173'}</span>
            </div>
          </div>

          <div className="mt-4 flex gap-3">
            <Button onClick={copyCredentials} variant="secondary" className="flex items-center gap-2">
              {copied ? <Check className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied!' : 'Copy credentials'}
            </Button>
            <Button onClick={() => navigate('/companies')}>Back to Companies</Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/companies">
          <Button variant="ghost" size="sm"><ArrowLeft className="h-4 w-4" /></Button>
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">Register New Company</h1>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
        {/* Company Info */}
        <Card>
          <CardHeader><CardTitle>Company Information</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            <div className="col-span-2 flex flex-col gap-1.5">
              <Label>Company Name *</Label>
              <Input placeholder="Bapa Sitaram Diamond" {...register('company_name')} />
              {errors.company_name && <p className="text-xs text-red-600">{errors.company_name.message}</p>}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Owner Name *</Label>
              <Input placeholder="Ramesh Patel" {...register('owner_name')} />
              {errors.owner_name && <p className="text-xs text-red-600">{errors.owner_name.message}</p>}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Mobile *</Label>
              <Input placeholder="9876543210" {...register('mobile')} />
              {errors.mobile && <p className="text-xs text-red-600">{errors.mobile.message}</p>}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Email</Label>
              <Input type="email" placeholder="owner@company.com" {...register('email')} />
              {errors.email && <p className="text-xs text-red-600">{errors.email.message}</p>}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>GST Number</Label>
              <Input placeholder="22AAAAA0000A1Z5" {...register('gst_number')} />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>City *</Label>
              <Input placeholder="Surat" {...register('city')} />
              {errors.city && <p className="text-xs text-red-600">{errors.city.message}</p>}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>State *</Label>
              <Input placeholder="Gujarat" {...register('state')} />
              {errors.state && <p className="text-xs text-red-600">{errors.state.message}</p>}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Pincode</Label>
              <Input placeholder="395001" {...register('pincode')} />
            </div>
            <div className="col-span-2 flex flex-col gap-1.5">
              <Label>Address</Label>
              <Input placeholder="123, Diamond Market, Ring Road" {...register('address')} />
            </div>
          </CardContent>
        </Card>

        {/* Admin Account */}
        <Card>
          <CardHeader>
            <CardTitle>Admin Account Credentials</CardTitle>
            <p className="mt-1 text-sm text-gray-500">These credentials will be shared with the company owner to log in.</p>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4">
            <div className="col-span-2 flex flex-col gap-1.5">
              <Label>Admin Full Name *</Label>
              <Input placeholder="Ramesh Patel" {...register('full_name')} />
              {errors.full_name && <p className="text-xs text-red-600">{errors.full_name.message}</p>}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Username *</Label>
              <Input placeholder="ramesh_bsd" {...register('username')} />
              {errors.username && <p className="text-xs text-red-600">{errors.username.message}</p>}
            </div>
            <div className="flex flex-col gap-1.5">
              <Label>Password *</Label>
              <Input type="text" placeholder="min 8 characters" {...register('password')} />
              {errors.password && <p className="text-xs text-red-600">{errors.password.message}</p>}
            </div>
          </CardContent>
        </Card>

        {mutation.isError && (
          <p className="rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">
            Failed to create company. Please check the details and try again.
          </p>
        )}

        <div className="flex justify-end gap-3">
          <Link to="/companies"><Button variant="secondary" type="button">Cancel</Button></Link>
          <Button type="submit" disabled={mutation.isPending}>
            {mutation.isPending ? 'Creating…' : 'Register Company'}
          </Button>
        </div>
      </form>
    </div>
  )
}
