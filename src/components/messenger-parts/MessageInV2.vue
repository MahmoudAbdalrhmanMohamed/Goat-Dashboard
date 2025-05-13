<template>
  <div class="d-flex justify-content-start mb-10">
    <!--begin::Wrapper-->
    <div class="d-flex flex-column align-items-start">
      <!--begin::User-->
      <div class="d-flex align-items-center mb-2">
        <div class="symbol symbol-35px symbol-circle">
          <img alt="Pic" :src="props.data.image || getDefaultAvatar()" />
        </div>

        <!--begin::Details-->
        <div class="ms-3">
          <a
            href="#"
            class="fs-5 fw-bold text-gray-900 text-hover-primary me-1"
            >{{ props.data.sender_type }}</a
          >
          <span class="text-muted fs-7 mb-1">{{
            formatDate(props.data.created_at)
          }}</span>
        </div>
        <!--end::Details-->
      </div>
      <!--end::User-->

      <!--begin::Text-->
      <div
        class="p-5 rounded bg-light-info text-gray-900 fw-semibold mw-lg-400px text-start position-relative"
        data-kt-element="message-text"
      >
        {{ props.data.message }}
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
  return props.data.sender_type === "user"
    ? "/media/avatars/blank.png"
    : "/media/avatars/admin.png";
};

const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
};
</script>
