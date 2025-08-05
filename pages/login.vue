<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../stores/auth'
import { FormField, FormItem, FormLabel, FormControl, FormMessage } from '../components/ui/form'
import { Input } from '../components/ui/input'
import { Button } from '../components/ui/button'

definePageMeta({
  layout: 'guest'
});

const showPassword = ref(false)
const email = ref('admin@klikarsip.com')
const password = ref('password')
const auth = useAuthStore()
const router = useRouter()
const isLoading = ref(false)

const handleLogin = async () => {
  try {
    isLoading.value = true
    const success = await auth.login(email.value, password.value)
    if (success) {
      router.push('/dashboard')
    } else {
      alert('Invalid credentials')
    }
  } finally {
    isLoading.value = false
  }
}

</script>

<template>
  <div class="min-h-screen flex-col lg:flex items-center justify-center bg-gray-100">
    <img src="../assets/images/klikarsip-logo.png" alt="Logo" class="mx-auto mb-6 lg:w-1/2 lg:px-36 p-8" />
    <form class="lg:w-1/2 lg:px-36 p-8" @submit.prevent="handleLogin">
      <FormField v-slot="{ componentField }" name="username">
        <FormItem>
          <FormLabel>{{ $t('email') }}</FormLabel>
          <FormControl>
            <Input type="email" placeholder="you@example.com" v-bind="componentField" v-model="email" />
          </FormControl>
          <FormMessage />
        </FormItem>
      </FormField>
      <FormField label="Password" name="password">
        <FormItem>
          <FormLabel>{{$t('password')}}</FormLabel>
          <FormControl>
            <div class="relative">
              <Input
                :type="showPassword ? 'text' : 'password'"
                placeholder="••••••••"
                class="pr-10"
                v-model="password"
              />
              <button
                type="button"
                class="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400"
                @click="showPassword = !showPassword"
              >
                <Icon :name="showPassword ? 'lucide:eye-off' : 'lucide:eye'" style="color: black" />
              </button>
            </div>
          </FormControl>
          <FormMessage />
        </FormItem>
      </FormField>

      <Button type="submit" class="w-full mt-6" :disabled="isLoading">
        <template v-if="isLoading">
          <Icon name="lucide:loader-2" class="animate-spin mr-2" />
          Signing in...
        </template>
        <template v-else>
          Sign In
        </template>
      </Button>
    </form>
  </div>
</template>
