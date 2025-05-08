<template>
  <tbody class="fw-semibold text-gray-600">
    <template v-for="(row, i) in data" :key="i">
      <tr>
        <td v-if="checkboxEnabled">
          <div
            class="form-check form-check-sm form-check-custom form-check-solid"
          >
            <input
              class="form-check-input"
              type="checkbox"
              :checked="isSelected(row)"
              @change="() => toggleSelection(row)"
            />
          </div>
        </td>
        <template v-for="(properties, j) in header" :key="j">
          <td
            :class="locale === 'ar' ? 'px-0' : ''"
            v-if="properties.columnLabel === 'image'"
          >
            <img
              alt="test"
              :src="row.image"
              class="rounded-full w-16 h-16 object-cover"
            />
          </td>
          <td
            v-else
            :class="[
              locale === 'ar' ? 'text-end px-0' : 'text-start',
              j === header.length - 1 ? 'text-end' : '',
            ]"
          >
            <slot :name="`${properties.columnLabel}`" :row="row">
              {{ row }}
            </slot>
          </td>
        </template>
      </tr>
    </template>
  </tbody>
</template>

<script setup lang="ts">
import { ref, watch } from "vue";
import { useI18n } from "vue-i18n";

const props = defineProps({
  header: { type: Array as () => Array<any>, required: true },
  data: { type: Array as () => Array<any>, required: true },
  currentlySelectedItems: {
    type: Array as () => Array<any>,
    default: () => [],
  },
  checkboxEnabled: { type: Boolean, default: false },
  checkboxLabel: { type: String, default: "id" },
});

const emit = defineEmits(["on-select"]);
const { locale } = useI18n();

// Hold full selected objects
const selectedItems = ref<any[]>([...props.currentlySelectedItems]);

// Keep internal selection in sync with external changes
watch(
  () => props.currentlySelectedItems,
  (newVal) => {
    selectedItems.value = [...newVal];
  },
  { deep: true },
);

// Check if a row is selected
const isSelected = (row: any) => {
  return selectedItems.value.some(
    (item) => item[props.checkboxLabel] === row[props.checkboxLabel],
  );
};

// Toggle selection
const toggleSelection = (row: any) => {
  const index = selectedItems.value.findIndex(
    (item) => item[props.checkboxLabel] === row[props.checkboxLabel],
  );
  if (index === -1) {
    selectedItems.value.push(row);
  } else {
    selectedItems.value.splice(index, 1);
  }

  emit("on-select", [...selectedItems.value]); // Emit full objects
};
</script>
