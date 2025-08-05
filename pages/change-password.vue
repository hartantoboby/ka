<template>
  <div class="max-w-md mx-auto mt-20 p-6 border rounded-2xl shadow w-full">
    <h1 class="text-2xl font-semibold mb-4 text-center">{{ $t('change_password') }}</h1>

    <form @submit="onSubmit" class="space-y-4">
      <FormField name="oldPassword" :label="$t('current_password')" v-slot="{ field, errors }">
        <Input type="password" v-bind="field" :placeholder="$t('current_password')" />
        <FormMessage v-if="errors.length">{{ errors[0] }}</FormMessage>
      </FormField>

      <FormField name="newPassword" :label="$t('new_password')" v-slot="{ field, errors }">
        <Input type="password" v-bind="field" :placeholder="$t('new_password')" />
        <FormMessage v-if="errors.length">{{ errors[0] }}</FormMessage>
      </FormField>

      <FormField name="confirmPassword" :label="$t('confirm_new_password')" v-slot="{ field, errors }">
        <Input type="password" v-bind="field" :placeholder="$t('confirm_new_password')" />
        <FormMessage v-if="errors.length">{{ errors[0] }}</FormMessage>
      </FormField>

      <Button type="submit" class="w-full mt-4">{{ $t('change_password') }}</Button>
    </form>
  </div>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useForm } from 'vee-validate'
import { z } from 'zod'
import { toTypedSchema } from '@vee-validate/zod'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { FormField, FormMessage } from '@/components/ui/form'
import { toast, Toaster } from 'vue-sonner'
import 'vue-sonner/style.css'
import { useApi } from '../lib/api' // adjust if needed

const router = useRouter()

// ✅ Define validation schema with zod
const schema = z
  .object({
    oldPassword: z.string().min(1, 'Current password is required'),
    newPassword: z.string().min(6, 'New password must be at least 6 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  })

// ✅ Setup form
const { handleSubmit } = useForm({
  validationSchema: toTypedSchema(schema),
})

// ✅ Form submit
const onSubmit = handleSubmit(async (values) => {
  try {
    const api = useApi()
    await api('/user/change-password', {
      method: 'POST',
      body: {
        oldPassword: values.oldPassword,
        newPassword: values.newPassword,
      },
    })

    toast('Password has been successfully changed', {
      description: 'You will be redirected to login',
      action: {
        label: 'OK',
        onClick: () => router.push('/logout'),
      },
    })

    // Auto-redirect after 5 seconds if user doesn't click OK
    const timer = setTimeout(() => {
      router.push('/logout')
    }, 5000)
  } catch (err: any) {
    toast({
      title: 'Failed',
      description: err.response?.data?.error || 'Failed to change password',
      variant: 'destructive',
    })
  }
})
</script>
