<template>
  <!--begin::List Widget 2-->
  <div class="pt-8" :class="widgetClasses">
    <!--begin::Body-->
    <div class="card-body pt-2">
      <template v-for="(item, index) in list" :key="index">
        <!--begin::Item-->
        <div class="flex justify-between items-center">
          <div
            :class="{ 'mb-7': list.length - 1 !== index }"
            class="flex sm:flex-row flex-col items-center"
          >
            <div class="flex gap-4 items-center">
              <div class="symbol symbol-50px me-5">
                <img :src="item.user.image" class="" alt="" />
              </div>
            </div>

            <div class="flex-grow-1">
              <a href="#" class="text-gray-900 fw-bold text-hover-primary fs-6">
                {{ item.user.name }}
              </a>
              <span class="text-muted d-block fw-semibold">
                {{ item.last_message.message }}
              </span>
            </div>
          </div>

          <div class="flex gap-2">
            <router-link
              :to="`/apps/messages/${item.id}`"
              class="bg-blue-500 block px-4 py-3 text-white hover:bg-yellow-500 transition-all duration-300 rounded-lg cursor-pointer"
            >
              {{ $t("show") }}
            </router-link>
            <div
              @click="emit('del', id)"
              class="bg-red-500 px-4 py-3 hover:bg-purple-500 transition-all duration-300 text-white rounded-lg cursor-pointer"
            >
              {{ $t("delete") }}
            </div>
          </div>
        </div>
        <!--end::Item-->
      </template>
    </div>
    <!--end::Body-->
  </div>
</template>

<script setup>
// Props
defineProps({
  widgetClasses: String,
  list: Array,
});
const emit = defineEmits(["del"]);
</script>
