<script setup lang="ts">
import { onErrorCaptured, ref } from 'vue';

import type { Union } from 'ts-toolbelt';

const hasError = ref(false);
const error = ref<Union.Nullable<Error>>(null);

const emit = defineEmits<{
  errorCaptured: [Error];
}>();

onErrorCaptured((err) => {
  error.value = err;
  hasError.value = true;

  emit('errorCaptured', error.value);
  return false;
});

const slots = defineSlots<{
  default?: () => void;
  fallBack?: (props: { error: Error }) => void;
  boundary?: (props: { hasError: boolean; error: Union.Nullable<Error> }) => void;
}>();
</script>

<template>
  <template v-if="slots.boundary">
    <slot name="boundary" :has-error="hasError" :error="error" />
  </template>
  <template v-else-if="slots.fallBack">
    <slot v-if="!hasError" />
    <slot v-else name="fallBack" :error="error!" />
  </template>
  <template v-else>
    <slot />
  </template>
</template>
