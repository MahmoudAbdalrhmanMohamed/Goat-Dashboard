<template>
  <div class="d-flex justify-content-end mb-10">
    <!--begin::Wrapper-->
    <div class="d-flex flex-column align-items-end">
      <!--begin::User-->
      <div class="d-flex align-items-center mb-2">
        <!--begin::Details-->
        <div class="me-3">
          <span class="text-muted fs-7 mb-1">{{
            formatDate(props.data.created_at)
          }}</span>
          <a
            href="#"
            class="fs-5 fw-bold text-gray-900 text-hover-primary ms-1"
            >{{ props.data.sender_type }}</a
          >
        </div>
        <!--end::Details-->

        <div class="symbol symbol-35px symbol-circle">
          <img alt="Pic" :src="getDefaultAvatar()" />
        </div>
      </div>
      <!--end::User-->

      <!--begin::Text-->
      <div
        class="p-5 rounded bg-light-primary text-gray-900 fw-semibold mw-lg-400px text-end position-relative"
        data-kt-element="message-text"
      >
        {{ props.data.message }}
        <button
          v-if="props.data.sender_type === 'admin'"
          @click="$emit('delete')"
          class="btn btn-sm btn-icon btn-active-light-danger absolute top-0 end-0 mt-1 ms-1"
          title="Delete message"
        >
          <i class="bi bi-trash fs-5"></i>
        </button>
      </div>
    </div>
  </div>
  <!--end::Wrapper-->
</template>

<script setup>
import { defineProps } from "vue";

const props = defineProps({
  data: Object,
});

const getDefaultAvatar = () => {
  return "/media/avatars/blank.png";
};

const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
};
</script>
