<script setup lang="ts">
import type { Union } from 'ts-toolbelt';

defineProps<{
  error: Union.Nullable<Error>;
}>();
</script>

<template>
  <div>{{ error?.message }}</div>
</template>
