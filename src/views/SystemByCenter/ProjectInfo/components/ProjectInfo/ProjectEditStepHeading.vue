<template>
  <header class="step-heading">
    <span class="step-heading__bar"></span>
    <div>
      <h3>{{ title }}</h3>
      <p>{{ description }}</p>
    </div>
  </header>
</template>

<script setup>
defineProps({
  title: { type: String, required: true },
  description: { type: String, default: '' },
});
</script>

<style scoped>
.step-heading {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin-bottom: 22px;
  padding-bottom: 14px;
  border-bottom: 1px solid #edf1f7;
}

.step-heading__bar {
  width: 3px;
  height: 18px;
  margin-top: 2px;
  border-radius: 3px;
  background: #2f80ff;
}

h3,
p {
  margin: 0;
}

h3 {
  color: #1f2937;
  font-size: 16px;
}

p {
  margin-top: 4px;
  color: #9ca3af;
  font-size: 12px;
}
</style>
