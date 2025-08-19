<script setup lang="ts">
import { ref, Text, watch } from "vue"
import { Button } from "@/components/ui/button"
import { FormField, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Label } from "#components"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from "#components"
import { RadioGroup, RadioGroupItem } from "#components"

const props = defineProps<{
  initial?: Record<string, any>
  fields: {
    name: string
    label: string
    type: "text" | "number" | "file" | "select" | "radio" | "textarea"
    options?: { value: string; label: string }[]
    required?: boolean
    placeholder?: string
  }[]
  onSubmit: (values: Record<string, any>) => Promise<void>
}>()

const emit = defineEmits<{ (e: "success"): void }>()

const loading = ref(false)
const error = ref("")
const form = ref<Record<string, any>>({ ...props.initial })

// file preview state
const previewUrl = ref<Record<string, string | null>>({})
const isImage = ref<Record<string, boolean>>({})

// watch form initial to set preview if editing
watch(
  () => props.initial,
  (val) => {
    if (!val) return
    form.value = { ...val }
    props.fields.forEach(field => {
      if (field.type === "file" && val[field.name]) {
        previewUrl.value[field.name] = val[field.name]
        const lower = val[field.name].toLowerCase()
        isImage.value[field.name] = /\.(jpg|jpeg|png|gif|webp|svg)$/.test(lower)
      }
    })
  },
  { immediate: true }
)

async function handleSubmit() {
  loading.value = true
  try {
    await props.onSubmit(form.value)
    emit("success")
  } catch (err: any) {
    error.value = err.message || "Submit failed"
  } finally {
    loading.value = false
  }
}

function onFileChange(e: Event, fieldName: string) {
  const target = e.target as HTMLInputElement
  const file = target.files?.[0]
  if (!file) return

  form.value[fieldName] = file

  const reader = new FileReader()
  reader.onload = () => {
    previewUrl.value[fieldName] = reader.result as string
    isImage.value[fieldName] = file.type.startsWith("image/")
  }
  reader.readAsDataURL(file)
}
</script>

<template>
  <form @submit.prevent="handleSubmit" class="space-y-4">
    <div v-if="error" class="text-red-500 text-sm">{{ error }}</div>

    <FormField
      v-for="field in fields"
      :key="field.name"
      :name="field.name"
      :label="field.label"
    >
      <Label>{{ field.label }}</Label>

      <!-- Text Input -->
      <Input
        v-if="field.type === 'text'"
        v-model="form[field.name]"
        type="text"
        :required="field.required"
        :placeholder="field.placeholder || field.label"
      />

      <!-- Number Input -->
      <Input
        v-if="field.type === 'number'"
        v-model="form[field.name]"
        type="number"
        :required="field.required"
        :placeholder="field.placeholder || field.label"
      />

      <!-- Textarea Input -->
      <Textarea
        v-if="field.type === 'textarea'"
        v-model="form[field.name]"
        :required="field.required"
        :placeholder="field.placeholder || field.label"
      />

      <!-- File Input -->
      <div v-else-if="field.type === 'file'">
        <Input type="file" @change="(e: any) => onFileChange(e, field.name)" />
        <div v-if="previewUrl[field.name]" class="mt-2">
          <img
            v-if="isImage[field.name]"
            :src="previewUrl[field.name] ?? ''"
            alt="Preview"
            class="max-h-40 rounded border"
            />
          <a
            v-else
            :href="previewUrl[field.name] ?? ''"
            target="_blank"
            class="text-white bg-black p-2 rounded"
          >
            {{ $t('download') }}
          </a>
        </div>
      </div>

      <!-- Select -->
      <Select v-else-if="field.type === 'select'" v-model="form[field.name]">
        <SelectTrigger class="w-[180px]">
          <SelectValue :placeholder="field.placeholder || field.label" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem
            v-for="opt in field.options"
            :key="opt.value"
            :value="opt.value"
          >
            {{ opt.label }}
          </SelectItem>
        </SelectContent>
      </Select>

      <!-- Radio Group -->
      <RadioGroup
        v-else-if="field.type === 'radio'"
        v-model="form[field.name]"
        class="mt-2"
      >
        <div
          v-for="opt in field.options"
          :key="opt.value"
          class="flex items-center space-x-2"
        >
          <RadioGroupItem :id="`${field.name}-${opt.value}`" :value="opt.value" />
          <Label :for="`${field.name}-${opt.value}`">{{ opt.label }}</Label>
        </div>
      </RadioGroup>

      <FormMessage v-if="field.required && !form[field.name]">
        {{ field.label }} is required
      </FormMessage>
    </FormField>

    <div class="flex space-x-2">
      <Button type="submit" :disabled="loading">
        {{ loading ? "Saving..." : "Submit" }}
      </Button>
      <Button type="button" variant="destructive" @click="$router.back()">
        Cancel
      </Button>
    </div>
  </form>
</template>
